"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type ActionState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

const courseSchema = z.object({
  prodi_id: z.string().uuid("Pilih program studi."),
  name: z.string().trim().min(3, "Nama mata kuliah minimal 3 karakter.").max(120),
  semester: z.coerce.number().int().min(1, "Semester 1–8.").max(8, "Semester 1–8."),
  sks: z
    .union([z.coerce.number().int().min(1).max(12), z.literal("")])
    .optional(),
});

/** Usulkan mata kuliah baru → masuk antrean moderator (status pending). */
export async function proposeCourse(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Backend belum dikonfigurasi." };
  }

  const parsed = courseSchema.safeParse({
    prodi_id: formData.get("prodi_id"),
    name: formData.get("name"),
    semester: formData.get("semester"),
    sks: formData.get("sks") || undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { ok: false, message: "Periksa kembali isian form.", fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Masuk ulang." };

  const { data: profile } = await supabase
    .from("users")
    .select("is_verified, status, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_verified || profile.status !== "active") {
    return { ok: false, message: "Akun belum terverifikasi." };
  }

  const isPrivileged = profile.role === "admin" || profile.role === "moderator";

  const { error } = await supabase.from("courses").insert({
    prodi_id: parsed.data.prodi_id,
    name: parsed.data.name,
    semester: parsed.data.semester,
    sks: typeof parsed.data.sks === "number" ? parsed.data.sks : null,
    is_general: false,
    status: isPrivileged ? "approved" : "pending",
    proposed_by: user.id,
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message: "Mata kuliah dengan nama ini sudah ada di prodi tersebut.",
        fieldErrors: { name: "Sudah terdaftar." },
      };
    }
    return { ok: false, message: "Gagal menyimpan usulan. Coba lagi." };
  }

  revalidatePath("/usulkan-matkul");
  return {
    ok: true,
    message: isPrivileged
      ? "Mata kuliah langsung ditambahkan."
      : "Usulan terkirim. Moderator prodi akan meninjau.",
  };
}

/** Setujui / tolak usulan matkul (moderator prodi atau admin). */
export async function reviewCourse(
  courseId: string,
  approve: boolean,
): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Backend belum dikonfigurasi." };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .update({ status: approve ? "approved" : "pending" })
    .eq("id", courseId);

  if (error) return { ok: false, message: "Gagal memperbarui matkul." };
  revalidatePath("/moderasi");
  return { ok: true, message: approve ? "Matkul disetujui." : "Matkul ditolak." };
}
