import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

type CookieToSet = { name: string; value: string; options?: CookieOptions };

/**
 * URL Supabase untuk panggilan dari server.
 *
 * Bila aplikasi diakses lewat tunnel/proxy, `NEXT_PUBLIC_SUPABASE_URL`
 * menunjuk ke URL publik (dipakai untuk menyusun tautan unduhan bertanda
 * tangan). Panggilan data & auth dari server tidak perlu keluar lewat
 * internet, jadi kalau `SUPABASE_INTERNAL_URL` diisi, pakai itu.
 */
function serverUrl(): string {
  return (
    process.env.SUPABASE_INTERNAL_URL ??
    process.env.NEXT_PUBLIC_SUPABASE_URL!
  );
}

/**
 * Supabase client untuk Server Component / Route Handler / Server Action.
 * Memakai cookie sesi sehingga RLS berjalan sebagai user yang login.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    serverUrl(),
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Dipanggil dari Server Component — middleware yang memperbarui sesi.
          }
        },
      },
    },
  );
}

/**
 * Client dengan service role. HANYA untuk server (signed URL, moderasi
 * lintas prodi, job admin). Jangan pernah diimpor ke komponen client.
 *
 * Sengaja memakai URL PUBLIK: `createSignedUrl` menyusun tautan dari URL
 * yang dikonfigurasi di sini, dan tautan itu dibuka oleh browser pengguna.
 */
export function createAdminClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: { getAll: () => [], setAll: () => {} },
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
