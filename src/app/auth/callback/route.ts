import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(new URL("/masuk?error=missing_code", url.origin));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL("/masuk?error=invalid_link", url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}

/** Cegah open redirect: hanya path relatif internal. */
function safeNext(value: string | null): string {
  if (!value) return "/lengkapi-profil";
  if (!value.startsWith("/") || value.startsWith("//")) return "/lengkapi-profil";
  return value;
}
