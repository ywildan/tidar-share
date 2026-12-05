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
  /*
   * Pratinjau berjalan di domain sandbox (bukan localhost), jadi HMR dan
   * aset /_next/* datang dari origin lain. Izinkan host pratinjau agar
   * peringatan cross-origin tidak memblokir apa pun di mode dev.
   */
  allowedDevOrigins: ["*.e2b.app", "localhost", "127.0.0.1"],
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
