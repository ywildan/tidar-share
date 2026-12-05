import Link from "next/link";
import { cookies } from "next/headers";
import { BookOpen, TriangleAlert } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { signOut } from "@/lib/actions/auth";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

const navLinkClass =
  "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-navy-100 transition-colors hover:bg-white/10 hover:text-white";

export async function SiteHeader() {
  const session = await getSession();

  const primaryNav = [
    { href: "/fakultas", label: "Fakultas" },
    { href: "/materi", label: "Cari Materi" },
    { href: "/tentang", label: "Tentang" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-gold-500 bg-primary text-white">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2 rounded-md py-2 font-semibold tracking-tight"
        >
          <span className="grid size-9 place-items-center rounded-md bg-gold-500 text-navy-950">
            <BookOpen className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">TidarShare</span>
        </Link>

        <nav aria-label="Navigasi utama" className="ml-2 hidden items-center gap-1 md:flex">
          {primaryNav.map((item) => (
            <Link key={item.href} href={item.href} className={navLinkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {session ? (
            <>
              <Link
                href="/unggah"
                className={cn(navLinkClass, "hidden sm:inline-flex")}
              >
                Unggah
              </Link>
              {session.isModerator ? (
                <Link
                  href="/moderasi"
                  className={cn(navLinkClass, "hidden lg:inline-flex")}
                >
                  Moderasi
                </Link>
              ) : null}
              {session.isAdmin ? (
                <Link
                  href="/admin"
                  className={cn(navLinkClass, "hidden lg:inline-flex")}
                >
                  Admin
                </Link>
              ) : null}
              <Link
                href="/dashboard"
                aria-label={
                  session.isVerified
                    ? `Akun ${session.displayName}, terverifikasi. Buka dashboard`
                    : `Akun ${session.displayName}, belum terverifikasi. Buka dashboard`
                }
                className="inline-flex min-h-11 max-w-[11rem] items-center gap-1.5 rounded-md border border-white/40 bg-white/10 px-3 text-sm font-medium text-white transition-colors hover:bg-white/20"
              >
                <span className="truncate">{session.displayName}</span>
                {!session.isVerified ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold-300">
                    <TriangleAlert className="size-3.5" aria-hidden />
                    <span className="hidden xl:inline">Belum terverifikasi</span>
                  </span>
                ) : null}
              </Link>
              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-navy-100 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Keluar
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/masuk" className={cn(navLinkClass, "hidden sm:inline-flex")}>
                Masuk
              </Link>
              <Link
                href="/daftar"
                className={cn(buttonVariants({ variant: "primary" }), "min-h-11 bg-gold-500 px-4 font-bold text-navy-950 hover:bg-gold-400")}
              >
                Gabung
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Baris navigasi kedua di layar kecil — menu utama tetap terjangkau. */}
      <nav
        aria-label="Navigasi utama (layar kecil)"
        className="border-t border-white/15 bg-navy-800 md:hidden"
      >
        <div className="mx-auto flex w-full max-w-6xl items-center gap-1 overflow-x-auto px-4 sm:px-6">
          {primaryNav.map((item) => (
            <Link key={item.href} href={item.href} className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium text-navy-100 hover:bg-white/10 hover:text-white">
              {item.label}
            </Link>
          ))}
          {session ? (
            <>
              <Link href="/unggah" className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium text-navy-100 hover:bg-white/10 hover:text-white sm:hidden">
                Unggah
              </Link>
              {session.isModerator ? (
                <Link href="/moderasi" className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium text-navy-100 hover:bg-white/10 hover:text-white lg:hidden">
                  Moderasi
                </Link>
              ) : null}
              {session.isAdmin ? (
                <Link href="/admin" className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium text-navy-100 hover:bg-white/10 hover:text-white lg:hidden">
                  Admin
                </Link>
              ) : null}
            </>
          ) : (
            <Link href="/masuk" className="inline-flex min-h-11 shrink-0 items-center rounded-md px-3 text-sm font-medium text-navy-100 hover:bg-white/10 hover:text-white sm:hidden">
              Masuk
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
