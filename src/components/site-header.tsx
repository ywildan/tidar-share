import Link from "next/link";
import { cookies } from "next/headers";
import { BookOpen } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { signOut } from "@/lib/actions/auth";

type Session = {
  displayName: string;
  isVerified: boolean;
  isModerator: boolean;
  isAdmin: boolean;
} | null;

async function getSession(): Promise<Session> {
  // Selalu sentuh cookies agar header tidak ikut diprerender statis saat
  // build tanpa env. Tanpa ini, build tanpa kredensial akan membekukan
  // header dalam keadaan "belum masuk" selamanya.
  await cookies();

  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("display_name, role, is_verified")
    .eq("id", user.id)
    .maybeSingle();

  return {
    displayName: profile?.display_name ?? user.email?.split("@")[0] ?? "Akun",
    isVerified: Boolean(profile?.is_verified),
    isModerator: profile?.role === "moderator" || profile?.role === "admin",
    isAdmin: profile?.role === "admin",
  };
}

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md font-semibold tracking-tight"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <BookOpen className="size-5" aria-hidden />
          </span>
          <span className="text-lg">TidarShare</span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="ml-2 hidden items-center gap-1 text-sm md:flex"
        >
          <Link
            href="/fakultas"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Fakultas
          </Link>
          <Link
            href="/materi"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Cari Materi
          </Link>
          <Link
            href="/tentang"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Tentang
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {session ? (
            <>
              <Link
                href="/unggah"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
              >
                Unggah
              </Link>
              {session.isModerator ? (
                <Link
                  href="/moderasi"
                  className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
                >
                  Moderasi
                </Link>
              ) : null}
              {session.isAdmin ? (
                <Link
                  href="/admin"
                  className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
                >
                  Admin
                </Link>
              ) : null}
              <Link
                href="/dashboard"
                className="inline-flex max-w-[9rem] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted"
                title={
                  session.isVerified ? "Akun terverifikasi" : "Akun belum terverifikasi"
                }
              >
                <span className="truncate">{session.displayName}</span>
                {!session.isVerified ? (
                  <span
                    className="size-1.5 shrink-0 rounded-full bg-amber-500"
                    aria-label="belum terverifikasi"
                  />
                ) : null}
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Keluar
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/masuk"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                Gabung
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
