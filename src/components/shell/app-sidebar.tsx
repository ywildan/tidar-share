"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  GraduationCap,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Search,
  SearchCode,
  Settings2,
  ShieldCheck,
  TriangleAlert,
  UploadCloud,
  X,
} from "lucide-react";
import { signOut } from "@/lib/actions/auth";
import { TidarMark, initials } from "@/components/icons";
import { useShell } from "@/components/shell/app-shell-context";
import { cn } from "@/lib/utils";

type Item = {
  href: string;
  label: string;
  icon: typeof Home;
  exact?: boolean;
  badge?: number;
  badgeTone?: "indigo" | "amber";
};

function isActive(pathname: string, item: Item) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavLink({ item, onNavigate }: { item: Item; onNavigate: () => void }) {
  const pathname = usePathname();
  const active = isActive(pathname, item);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex min-h-10 items-center gap-2.5 rounded-lg px-3 text-small font-medium transition-colors",
        active
          ? "bg-white/10 text-white"
          : "text-navy-200 hover:bg-white/[0.06] hover:text-white",
      )}
    >
      {active ? (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-indigo-400"
        />
      ) : null}
      <item.icon
        className={cn(
          "size-[18px] shrink-0",
          active ? "text-indigo-300" : "text-navy-300 group-hover:text-navy-200",
        )}
        strokeWidth={2}
        aria-hidden
      />
      <span className="truncate">{item.label}</span>
      {item.badge && item.badge > 0 ? (
        <span
          className={cn(
            "ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
            item.badgeTone === "amber"
              ? "bg-amber-400/20 text-amber-300"
              : "bg-indigo-500/25 text-indigo-200",
          )}
        >
          {item.badge > 99 ? "99+" : item.badge}
        </span>
      ) : null}
    </Link>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-3 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-navy-400">
      {children}
    </p>
  );
}

function SearchTrigger() {
  const { setSearchOpen } = useShell();
  return (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      aria-label="Buka pencarian materi (pintasan Ctrl+K)"
      className="group mt-3 flex h-10 w-full items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 text-navy-300 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-white"
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <span className="text-small font-medium">Cari materi…</span>
      <kbd className="ml-auto rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-navy-300">
        ⌘K
      </kbd>
    </button>
  );
}

function SidebarContent({ onNavigate }: { onNavigate: () => void }) {
  const { session, badges } = useShell();

  const discover: Item[] = [
    { href: "/", label: "Beranda", icon: Home, exact: true },
    { href: "/fakultas", label: "Fakultas & Prodi", icon: GraduationCap },
    { href: "/materi", label: "Pustaka materi", icon: SearchCode },
  ];

  const workspace: Item[] = session
    ? [
        { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
        { href: "/unggah", label: "Bagikan materi", icon: UploadCloud },
        { href: "/dashboard#disimpan", label: "Disimpan", icon: Bookmark },
      ]
    : [];

  const manage: Item[] = session
    ? [
        ...(session.isModerator
          ? [
              {
                href: "/moderasi",
                label: "Moderasi",
                icon: ShieldCheck,
                badge: badges.pending,
                badgeTone: "amber" as const,
              },
            ]
          : []),
        ...(session.isAdmin
          ? [{ href: "/admin", label: "Panel admin", icon: Settings2 }]
          : []),
      ]
    : [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg py-1 text-white"
        >
          <TidarMark className="size-9" />
          <span className="leading-none">
            <span className="block text-[17px] font-extrabold tracking-tight">
              TidarShare
            </span>
            <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-navy-400">
              Pustaka mahasiswa
            </span>
          </span>
        </Link>
      </div>

      <div className="px-4">
        <SearchTrigger />
      </div>

      <nav aria-label="Navigasi utama" className="mt-1 flex-1 overflow-y-auto px-3 pb-4">
        <SectionLabel>Jelajahi</SectionLabel>
        <ul className="space-y-0.5">
          {discover.map((item) => (
            <li key={item.href}>
              <NavLink item={item} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        {workspace.length > 0 ? (
          <>
            <SectionLabel>Ruang kerja</SectionLabel>
            <ul className="space-y-0.5">
              {workspace.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {manage.length > 0 ? (
          <>
            <SectionLabel>Kelola</SectionLabel>
            <ul className="space-y-0.5">
              {manage.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <SectionLabel>Info</SectionLabel>
        <ul className="space-y-0.5">
          <li>
            <NavLink
              item={{ href: "/tentang", label: "Tentang proyek", icon: TriangleAlert }}
              onNavigate={onNavigate}
            />
          </li>
        </ul>
      </nav>

      <div className="border-t border-white/[0.07] p-3">
        {session ? (
          <div className="rounded-xl bg-white/[0.05] p-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 text-xs font-extrabold text-white">
                {initials(session.displayName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-small font-semibold text-white">
                  {session.displayName}
                </p>
                <p className="truncate text-[11px] text-navy-300">
                  {session.prodiName ?? session.email ?? "Mahasiswa"}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              {session.isVerified ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
                  <ShieldCheck className="size-3.5" aria-hidden />
                  Terverifikasi
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
                  <TriangleAlert className="size-3.5" aria-hidden />
                  Belum terverifikasi
                </span>
              )}
              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex min-h-8 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-navy-300 hover:bg-white/10 hover:text-white"
                >
                  <LogOut className="size-3.5" aria-hidden />
                  Keluar
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-white/[0.05] p-3">
            <p className="text-small font-semibold leading-snug text-white">
              Punya materi kuliah? Bantu juniormu.
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-navy-300">
              Masuk dengan email kampus untuk mengunggah dan menyimpan materi.
            </p>
            <Link
              href="/masuk"
              onClick={onNavigate}
              className="mt-2.5 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-white text-xs font-bold text-navy-900 hover:bg-navy-50"
            >
              <LogIn className="size-3.5" aria-hidden />
              Masuk ke akun
            </Link>
          </div>
        )}
        <p className="mt-2.5 px-1 text-[10.5px] leading-relaxed text-navy-400">
          Inisiatif komunitas mahasiswa. Tidak berafiliasi resmi dengan
          Universitas Tidar.
        </p>
      </div>
    </div>
  );
}

export function AppSidebar() {
  const pathname = usePathname();
  const { navOpen, setNavOpen, session, setSearchOpen } = useShell();
  const [scrolled, setScrolled] = useState(false);

  // Tutup sidebar setiap pindah halaman.
  useEffect(() => {
    setNavOpen(false);
  }, [pathname, setNavOpen]);

  // Cegah gulir latar saat drawer terbuka di layar kecil.
  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setNavOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* -------- Sidebar tetap (desktop) -------- */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col bg-navy-900 bg-dots text-white lg:flex">
        <SidebarContent onNavigate={() => {}} />
      </aside>

      {/* -------- Drawer (mobile) -------- */}
      <div
        className={cn(
          "fixed inset-0 z-[60] lg:hidden",
          navOpen ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!navOpen}
        inert={!navOpen}
      >
        <button
          type="button"
          tabIndex={navOpen ? 0 : -1}
          aria-label="Tutup menu"
          onClick={() => setNavOpen(false)}
          className={cn(
            "absolute inset-0 bg-navy-950/50 transition-opacity duration-200",
            navOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 flex w-[86%] max-w-[312px] flex-col bg-navy-900 bg-dots text-white shadow-2xl transition-transform duration-200",
            navOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Tutup menu"
            className="absolute right-3 top-4 z-10 grid size-9 place-items-center rounded-lg text-navy-300 hover:bg-white/10 hover:text-white"
          >
            <X className="size-5" aria-hidden />
          </button>
          <SidebarContent onNavigate={() => setNavOpen(false)} />
        </div>
      </div>

      {/* -------- Top bar (mobile & tablet) -------- */}
      <header
        className={cn(
          "sticky top-0 z-30 flex h-14 items-center gap-1.5 border-b bg-background/90 px-3 backdrop-blur lg:hidden",
          scrolled && "shadow-xs",
        )}
      >
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={navOpen}
          className="grid size-10 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <Link href="/" className="flex items-center gap-2 rounded-lg py-1 pr-2">
          <TidarMark className="size-8" />
          <span className="text-[15px] font-extrabold tracking-tight text-foreground">
            TidarShare
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari materi"
            className="grid size-10 place-items-center rounded-lg border bg-card text-muted-foreground shadow-xs hover:text-foreground"
          >
            <Search className="size-[18px]" aria-hidden />
          </button>
          {session ? (
            <Link
              href="/dashboard"
              aria-label="Buka dashboard"
              className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-extrabold text-white shadow-sm"
            >
              {initials(session.displayName)}
            </Link>
          ) : (
            <Link
              href="/masuk"
              className="inline-flex min-h-10 items-center rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground shadow-xs hover:bg-primary-strong"
            >
              Masuk
            </Link>
          )}
        </div>
      </header>
    </>
  );
}
