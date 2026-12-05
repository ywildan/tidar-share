"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type EngagementState = { ok: boolean; message: string; active?: boolean };

/**
 * Cek kelayakan aksi sosial. RLS tetap penentu akhir; ini hanya agar pesan
 * ke pengguna jelas (mis. akun belum terverifikasi).
 */
async function requireVerified(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<string | null> {
  const { data: profile } = await supabase
    .from("users")
    .select("is_verified, status")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) return "Lengkapi profil dulu sebelum berinteraksi.";
  if (profile.status !== "active") return "Akunmu sedang dibatasi.";
  if (!profile.is_verified) return "Verifikasi email kampus dulu untuk berinteraksi.";
  return null;
}

/** Toggle like. RLS memastikan hanya pemilik baris yang bisa insert/delete. */
export async function toggleLike(materialId: string): Promise<EngagementState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Masuk dulu untuk menyukai materi." };

  const blocked = await requireVerified(supabase, user.id);
  if (blocked) return { ok: false, message: blocked };

  const { data: existing } = await supabase
    .from("likes")
    .select("material_id")
    .eq("material_id", materialId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("likes")
      .delete()
      .eq("material_id", materialId)
      .eq("user_id", user.id);
    if (error) return { ok: false, message: "Gagal membatalkan suka." };
    revalidatePath(`/materi/${materialId}`);
    return { ok: true, message: "Suka dibatalkan.", active: false };
  }

  const { error } = await supabase
    .from("likes")
    .insert({ material_id: materialId, user_id: user.id });
  if (error) return { ok: false, message: "Gagal menyukai materi." };

  revalidatePath(`/materi/${materialId}`);
  return { ok: true, message: "Disukai.", active: true };
}

/** Toggle bookmark. */
export async function toggleBookmark(materialId: string): Promise<EngagementState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Masuk dulu untuk menyimpan materi." };

  const blocked = await requireVerified(supabase, user.id);
  if (blocked) return { ok: false, message: blocked };

  const { data: existing } = await supabase
    .from("bookmarks")
    .select("material_id")
    .eq("material_id", materialId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("bookmarks")
      .delete()
      .eq("material_id", materialId)
      .eq("user_id", user.id);
    if (error) return { ok: false, message: "Gagal menghapus simpanan." };
    revalidatePath(`/materi/${materialId}`);
    revalidatePath("/dashboard");
    return { ok: true, message: "Dihapus dari simpanan.", active: false };
  }

  const { error } = await supabase
    .from("bookmarks")
    .insert({ material_id: materialId, user_id: user.id });
  if (error) return { ok: false, message: "Gagal menyimpan materi." };

  revalidatePath(`/materi/${materialId}`);
  revalidatePath("/dashboard");
  return { ok: true, message: "Disimpan.", active: true };
}

const reportSchema = z.object({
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

export async function reportMaterial(
  materialId: string,
  _prev: EngagementState,
  formData: FormData,
): Promise<EngagementState> {
  if (!isSupabaseConfigured()) return { ok: false, message: "Backend belum dikonfigurasi." };

  const parsed = reportSchema.safeParse({
    reason: formData.get("reason"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return { ok: false, message: "Pilih alasan laporan." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Masuk dulu untuk melaporkan materi." };

  const { error } = await supabase.from("reports").insert({
    material_id: materialId,
    reporter_id: user.id,
    reason: parsed.data.reason,
    note: parsed.data.note ?? null,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "Kamu sudah melaporkan materi ini." };
    }
    return { ok: false, message: "Gagal mengirim laporan." };
  }

  return { ok: true, message: "Laporan terkirim. Moderator akan meninjau." };
}

/**
 * Tandai semua notifikasi milik pengguna sebagai sudah dibaca.
 * Mengembalikan void agar bisa dipakai langsung sebagai `form action`.
 */
export async function markNotificationsRead(): Promise<void> {
  if (!isSupabaseConfigured()) return;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  revalidatePath("/dashboard");
}
