import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

type CookieToSet = { name: string; value: string; options?: CookieOptions };

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Sama seperti server.ts: pakai URL internal bila ada supaya refresh token
  // tidak menempuh perjalanan lewat internet saat diakses via tunnel.
  // Kedua tempat WAJIB memakai URL yang sama, karena nama cookie sesi
  // diturunkan dari URL tersebut.
  const url =
    process.env.SUPABASE_INTERNAL_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Tanpa kredensial (development awal) middleware cukup meloloskan request.
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet: CookieToSet[]) => {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Wajib: refresh token bila perlu agar Server Component melihat sesi terbaru.
  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    // `/sb` adalah proxy ke Supabase (lihat next.config.ts) — jangan
    // dilewatkan middleware aplikasi.
    "/((?!sb/|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
