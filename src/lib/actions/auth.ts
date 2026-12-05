"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

const STUDENT_DOMAIN = "@students.untidar.ac.id";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Format email tidak valid.")
  .refine(
    (v) => v.endsWith(STUDENT_DOMAIN),
    `Gunakan email kampus ${STUDENT_DOMAIN}.`,
  );

export type AuthState = {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
};

/** Kirim magic link ke email kampus. */
export async function requestMagicLink(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Email tidak valid.",
      fieldErrors: { email: parsed.error.issues[0]?.message ?? "" },
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Backend belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan anon key di .env.local.",
    };
  }

  const supabase = await createClient();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/lengkapi-profil`,
      shouldCreateUser: true,
    },
  });

  if (error) {
    return {
      ok: false,
      message:
        error.message.includes("rate limit")
          ? "Terlalu banyak percobaan. Coba lagi beberapa menit lagi."
          : "Gagal mengirim tautan masuk. Coba lagi.",
    };
  }

  return {
    ok: true,
    message: `Tautan masuk sudah dikirim ke ${parsed.data}. Periksa kotak masuk dan folder spam.`,
  };
}

const profileSchema = z.object({
  full_name: z.string().trim().min(3, "Nama lengkap minimal 3 karakter.").max(120),
  display_name: z.string().trim().min(2, "Nama tampilan minimal 2 karakter.").max(40),
  npm: z
    .string()
    .trim()
    .regex(/^\d{6,15}$/, "NPM harus berupa 6–15 digit angka."),
  angkatan: z.coerce
    .number()
    .int()
    .min(2000, "Angkatan tidak valid.")
    .max(2100, "Angkatan tidak valid."),
  prodi_id: z.string().uuid("Pilih program studi."),
  consent: z.literal("on", {
    errorMap: () => ({ message: "Persetujuan kebijakan privasi wajib." }),
  }),
  copyright: z.literal("on", {
    errorMap: () => ({ message: "Pernyataan kepatuhan hak cipta wajib." }),
  }),
});

/** Simpan profil setelah user mengklik magic link. */
export async function completeProfile(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const raw = {
    full_name: formData.get("full_name"),
    display_name: formData.get("display_name"),
    npm: formData.get("npm"),
    angkatan: formData.get("angkatan"),
    prodi_id: formData.get("prodi_id"),
    consent: formData.get("consent"),
    copyright: formData.get("copyright"),
  };

  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] = issue.message;
    }
    return {
      ok: false,
      message: "Periksa kembali data yang kamu isi.",
      fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Backend belum dikonfigurasi." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return { ok: false, message: "Sesi tidak ditemukan. Masuk ulang." };
  }
  if (!user.email.endsWith(STUDENT_DOMAIN)) {
    return {
      ok: false,
      message: `Akun ini memakai email non-kampus. Masuk dengan ${STUDENT_DOMAIN}.`,
    };
  }

  const { error } = await supabase.from("users").upsert({
    id: user.id,
    email: user.email,
    npm: parsed.data.npm,
    full_name: parsed.data.full_name,
    display_name: parsed.data.display_name,
    prodi_id: parsed.data.prodi_id,
    angkatan: parsed.data.angkatan,
    is_verified: true, // email kampus sudah terverifikasi lewat magic link
  });

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message: "NPM sudah dipakai akun lain. Hubungi admin bila ini keliru.",
        fieldErrors: { npm: "NPM sudah terdaftar." },
      };
    }
    return { ok: false, message: "Gagal menyimpan profil. Coba lagi." };
  }

  return { ok: true, message: "Profil tersimpan." };
}

export async function signOut() {
  if (!isSupabaseConfigured()) return;
  const supabase = await createClient();
  await supabase.auth.signOut();
}

/**
 * Masuk dengan email + kata sandi.
 *
 * Magic link tetap cara utama, tetapi kata sandi diperlukan untuk akun demo
 * dan berguna saat email kampus sedang tidak bisa diakses.
 */
export async function signInWithPassword(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  const password = String(formData.get("password") ?? "");

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Email tidak valid.",
      fieldErrors: { email: parsed.error.issues[0]?.message ?? "" },
    };
  }
  if (password.length < 6) {
    return {
      ok: false,
      message: "Kata sandi minimal 6 karakter.",
      fieldErrors: { password: "Kata sandi minimal 6 karakter." },
    };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Backend belum dikonfigurasi." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data,
    password,
  });

  if (error || !data.user) {
    return { ok: false, message: "Email atau kata sandi salah." };
  }

  // Akun bisa saja sudah ada di Auth tetapi belum punya profil.
  const { data: profile } = await supabase
    .from("users")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  revalidatePath("/", "layout");
  redirect(profile ? "/dashboard" : "/lengkapi-profil");
}
