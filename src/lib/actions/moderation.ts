"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type ModerationState = { ok: boolean; message: string };

const rejectSchema = z.object({
  reason: z.enum([
    "hak_cipta",
    "bukan_materi_kuliah",
    "kualitas_buruk",
    "spam",
    "duplikat",
    "lainnya",
  ]),
  note: z.string().trim().max(1000).optional(),
});

/** Approve materi. RLS memastikan hanya moderator prodi terkait / admin. */
export async function approveMaterial(materialId: string): Promise<ModerationState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("materials")
    .update({ status: "published", reviewed_at: new Date().toISOString() })
    .eq("id", materialId)
    .eq("status", "pending");

  if (error) return { ok: false, message: "Gagal menyetujui materi." };

  await notifyUploader(materialId, "material_approved", {
    message: "Materimu sudah tayang di perpustakaan.",
  });

  revalidatePath("/moderasi");
  return { ok: true, message: "Materi diterbitkan." };
}

/** Reject dengan alasan wajib. Alasan hak_cipta memberi 2 strike. */
export async function rejectMaterial(
  materialId: string,
  _prev: ModerationState,
  formData: FormData,
): Promise<ModerationState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };

  const parsed = rejectSchema.safeParse({
    reason: formData.get("reason"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, message: "Pilih alasan penolakan." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Sesi berakhir." };

  const { data: material } = await supabase
    .from("materials")
    .select("uploader_id, title")
    .eq("id", materialId)
    .maybeSingle();

  const { error } = await supabase
    .from("materials")
    .update({
      status: "rejected",
      rejection_reason: parsed.data.reason,
      rejection_note: parsed.data.note ?? null,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", materialId)
    .eq("status", "pending");

  if (error) return { ok: false, message: "Gagal menolak materi." };

  if (parsed.data.reason === "hak_cipta" && material?.uploader_id) {
    // RPC memvalidasi peran moderator dan menaikkan strike_count + auto-suspend.
    await supabase.rpc("issue_strike", {
      target_user: material.uploader_id,
      target_material: materialId,
      strike_points: 2,
      strike_reason: "Materi ditolak karena pelanggaran hak cipta",
    });
  }

  await notifyUploader(materialId, "material_rejected", {
    reason: parsed.data.reason,
    note: parsed.data.note ?? null,
  });

  revalidatePath("/moderasi");
  return { ok: true, message: "Materi ditolak dan pengunggah dinotifikasi." };
}

/** Takedown materi published (laporan valid). */
export async function removeMaterial(
  materialId: string,
  reason: string,
  reportId?: string,
): Promise<ModerationState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("materials")
    .update({ status: "removed", rejection_note: reason })
    .eq("id", materialId)
    .eq("status", "published");

  if (error) return { ok: false, message: "Gagal menurunkan materi." };

  if (reportId) {
    await supabase
      .from("reports")
      .update({ status: "resolved", handled_at: new Date().toISOString() })
      .eq("id", reportId);
  }

  await notifyUploader(materialId, "material_removed", { reason });
  revalidatePath("/moderasi");
  return { ok: true, message: "Materi diturunkan." };
}

/** Tutup laporan tanpa menurunkan materi. */
export async function dismissReport(reportId: string): Promise<ModerationState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };
  const supabase = await createClient();

  const { error } = await supabase
    .from("reports")
    .update({ status: "dismissed", handled_at: new Date().toISOString() })
    .eq("id", reportId)
    .eq("status", "open");

  if (error) return { ok: false, message: "Gagal menutup laporan." };
  revalidatePath("/moderasi");
  return { ok: true, message: "Laporan diabaikan." };
}

async function notifyUploader(
  materialId: string,
  type: "material_approved" | "material_rejected" | "material_removed",
  payload: Record<string, unknown>,
) {
  const supabase = await createClient();
  const { data: material } = await supabase
    .from("materials")
    .select("title")
    .eq("id", materialId)
    .maybeSingle();

  // RPC memvalidasi peran moderator prodi; RLS tidak mengizinkan insert
  // notifikasi milik user lain secara langsung.
  await supabase.rpc("notify_material_uploader", {
    target_material: materialId,
    kind: type,
    payload: { ...payload, material_id: materialId, title: material?.title ?? null },
  });
}
