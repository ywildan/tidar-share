import type { NextConfig } from "next";

/**
 * Saat aplikasi diakses lewat tunnel, browser tetap perlu menjangkau
 * Supabase untuk membuka tautan unduhan bertanda tangan. Supaya cukup SATU
 * domain publik, permintaan ke `/sb/*` diteruskan ke Supabase lokal.
 *
 * `NEXT_PUBLIC_SUPABASE_URL` diisi `<url-publik>/sb` sehingga tautan bertanda
 * tangan yang dibuat Storage otomatis memakai domain publik ini.
 */
const SUPABASE_ORIGIN =
  process.env.SUPABASE_INTERNAL_URL ?? "http://127.0.0.1:54321";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/sb/:path*",
        destination: `${SUPABASE_ORIGIN}/:path*`,
      },
    ];
  },
};

export default nextConfig;
