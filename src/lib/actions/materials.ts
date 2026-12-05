"use server";

import { z } from "zod";
import { createHash } from "node:crypto";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const MAX_BYTES = 25 * 1024 * 1024;

const ALLOWED = new Map<string, string[]>([
  ["application/pdf", ["pdf"]],
  ["application/msword", ["doc"]],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", ["docx"]],
  ["application/vnd.ms-powerpoint", ["ppt"]],
  ["application/vnd.openxmlformats-officedocument.presentationml.presentation", ["pptx"]],
  ["application/vnd.ms-excel", ["xls"]],
  ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ["xlsx"]],
  ["image/jpeg", ["jpg", "jpeg"]],
  ["image/png", ["png"]],
  ["application/zip", ["zip"]],
  ["application/x-zip-compressed", ["zip"]],
]);

export type UploadState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

const materialSchema = z.object({
  course_id: z.string().uuid("Pilih mata kuliah."),
  type: z.enum([
    "slide_kuliah", "rangkuman", "soal_ujian", "jawaban_ujian",
    "laporan_praktikum", "modul_praktikum", "catatan",
    "presentasi_mahasiswa", "e_book_legal", "lainnya",
  ]),
  title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(200),
  description: z.string().trim().max(2000).optional(),
  academic_year: z.string().regex(/^\d{4}\/\d{4}$/, "Format tahun akademik: 2024/2025."),
  semester: z.coerce.number().int().min(1).max(8),
  lecturer_name: z.string().trim().max(120).optional(),
  declaration: z.literal("on", {
    errorMap: () => ({ message: "Deklarasi hak cipta wajib dicentang." }),
  }),
});

export async function uploadMaterial(
  _prev: UploadState,
  formData: FormData,
): Promise<UploadState> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Backend belum dikonfigurasi." };
  }

  const parsed = materialSchema.safeParse({
    course_id: formData.get("course_id"),
    type: formData.get("type"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    academic_year: formData.get("academic_year"),
    semester: formData.get("semester"),
    lecturer_name: formData.get("lecturer_name") || undefined,
    declaration: formData.get("declaration"),
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return { ok: false, message: "Periksa kembali isian form.", fieldErrors };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Berkas wajib diunggah.", fieldErrors: { file: "Berkas wajib diunggah." } };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, message: "Ukuran berkas melebihi 25 MB.", fieldErrors: { file: "Maksimal 25 MB." } };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedExts = ALLOWED.get(file.type);
  if (!allowedExts || !allowedExts.includes(ext)) {
    return {
      ok: false,
      message: "Tipe berkas tidak diizinkan.",
      fieldErrors: { file: "Gunakan PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG, PNG, atau ZIP." },
    };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, message: "Sesi berakhir. Masuk ulang." };

  const { data: profile } = await supabase
    .from("users")
    .select("is_verified, status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_verified || profile.status !== "active") {
    return { ok: false, message: "Akun belum terverifikasi atau sedang dibatasi." };
  }

  // Batas 10 unggahan/hari.
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("materials")
    .select("id", { count: "exact", head: true })
    .eq("uploader_id", user.id)
    .gte("created_at", since);

  if ((count ?? 0) >= 10) {
    return { ok: false, message: "Batas 10 unggahan per hari tercapai. Coba lagi besok." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const checksum = createHash("sha256").update(buffer).digest("hex");

  const { data: duplicate } = await supabase
    .from("materials")
    .select("id, title")
    .eq("checksum", checksum)
    .maybeSingle();

  if (duplicate) {
    return {
      ok: false,
      message: `Berkas identik sudah ada di perpustakaan: “${duplicate.title}”.`,
    };
  }

  const objectPath = `${user.id}/${crypto.randomUUID()}.${ext}`;

  const { error: storageError } = await supabase.storage
    .from("materials")
    .upload(objectPath, buffer, { contentType: file.type, upsert: false });

  if (storageError) {
    return { ok: false, message: "Gagal mengunggah berkas. Coba lagi." };
  }

  const { error: insertError } = await supabase.from("materials").insert({
    uploader_id: user.id,
    course_id: parsed.data.course_id,
    title: parsed.data.title,
    description: parsed.data.description ?? null,
    type: parsed.data.type,
    academic_year: parsed.data.academic_year,
    semester: parsed.data.semester,
    lecturer_name: parsed.data.lecturer_name ?? null,
    file_path: objectPath,
    file_name_original: file.name.slice(0, 200),
    file_size_bytes: file.size,
    mime_type: file.type,
    checksum,
    status: "pending",
  });

  if (insertError) {
    // Rollback: jangan tinggalkan berkas yatim.
    await supabase.storage.from("materials").remove([objectPath]);
    return {
      ok: false,
      message:
        insertError.code === "23505"
          ? "Berkas ini sudah pernah diunggah."
          : "Gagal menyimpan metadata. Coba lagi.",
    };
  }

  return {
    ok: true,
    message: "Materi terkirim dan menunggu moderasi. Biasanya kurang dari 24 jam.",
  };
}
