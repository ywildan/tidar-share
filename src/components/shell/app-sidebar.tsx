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

/** Tautan navigasi: saat aktif, baris tertekan ke dalam panel. */
function NavLink({ item, onNavigate }: { item: Item; onNavigate: () => void }) {
  const pathname = usePathname();
  const active = isActive(pathname, item);
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group relative flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-small font-semibold transition-[background-color,color,box-shadow] duration-150 sm:min-h-10",
        active
          ? "bg-background text-accent-foreground shadow-inset-sm"
          : "text-muted-foreground hover:bg-white/50 hover:text-foreground hover:shadow-raised",
      )}
    >
      <item.icon
        className={cn(
          "size-[18px] shrink-0 transition-colors",
          active
            ? "text-indigo-600"
            : "text-faint group-hover:text-muted-foreground",
        )}
        strokeWidth={active ? 2.25 : 2}
        aria-hidden
      />
      <span className="truncate">{item.label}</span>
      {item.badge && item.badge > 0 ? (
        <span
          className={cn(
            "ml-auto inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums shadow-[inset_1.5px_1.5px_3px_rgb(163_177_198/0.45),inset_-1.5px_-1.5px_3px_rgb(255_255_255/0.85)]",
            item.badgeTone === "amber"
              ? "bg-warning-bg text-warning"
              : "bg-primary-soft text-accent-foreground",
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
    <p className="px-3 pb-1.5 pt-4 text-[11px] font-bold uppercase tracking-[0.12em] text-faint">
      {children}
    </p>
  );
}

/** Pemicu pencarian: kolom cekung dengan kbd di kanan. */
function SearchTrigger() {
  const { setSearchOpen } = useShell();
  return (
    <button
      type="button"
      onClick={() => setSearchOpen(true)}
      aria-label="Buka pencarian materi (pintasan Ctrl+K)"
      className="group mt-3 flex h-11 w-full items-center gap-2.5 rounded-lg border border-control-border bg-background px-3 text-subtle shadow-inset-sm transition-[box-shadow,border-color] hover:border-control-border-hover hover:shadow-inset sm:h-10"
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <span className="text-small font-medium">Cari materi…</span>
      <kbd className="ml-auto rounded-md bg-card px-1.5 py-0.5 font-sans text-[10.5px] font-semibold text-subtle shadow-[2px_2px_4px_rgb(163_177_198/0.45),-2px_-2px_4px_rgb(255_255_255/0.9)]">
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
      <div className="flex h-[76px] items-center px-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg py-1"
        >
          <TidarMark className="size-10 rounded-xl" />
          <span className="leading-none">
            <span className="block text-[17px] font-extrabold tracking-tight text-foreground">
              TidarShare
            </span>
            <span className="mt-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-faint">
              Pustaka mahasiswa
            </span>
          </span>
        </Link>
      </div>

      <div className="px-4">
        <SearchTrigger />
      </div>

      <nav aria-label="Navigasi utama" className="mt-1 min-h-0 flex-1 overflow-y-auto px-3 pb-3">
        <SectionLabel>Jelajahi</SectionLabel>
        <ul className="space-y-1">
          {discover.map((item) => (
            <li key={item.href}>
              <NavLink item={item} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>

        {workspace.length > 0 ? (
          <>
            <SectionLabel>Ruang kerja</SectionLabel>
            <ul className="space-y-1">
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
            <ul className="space-y-1">
              {manage.map((item) => (
                <li key={item.href}>
                  <NavLink item={item} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <SectionLabel>Info</SectionLabel>
        <ul className="space-y-1">
          <li>
            <NavLink
              item={{ href: "/tentang", label: "Tentang proyek", icon: TriangleAlert }}
              onNavigate={onNavigate}
            />
          </li>
        </ul>
      </nav>

      <div className="shrink-0 p-3">
        <div className="soft-divider mb-3" aria-hidden />
        {session ? (
          <div className="rounded-xl bg-background p-3 shadow-inset">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-extrabold text-white shadow-sm">
                {initials(session.displayName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-small font-semibold text-foreground">
                  {session.displayName}
                </p>
                <p className="truncate text-[11px] text-subtle">
                  {session.prodiName ?? session.email ?? "Mahasiswa"}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              {session.isVerified ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                  <ShieldCheck className="size-3.5" aria-hidden />
                  Terverifikasi
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-warning">
                  <TriangleAlert className="size-3.5" aria-hidden />
                  Belum terverifikasi
                </span>
              )}
              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-[11px] font-semibold text-subtle transition-shadow hover:text-foreground hover:shadow-raised sm:min-h-8"
                >
                  <LogOut className="size-3.5" aria-hidden />
                  Keluar
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-background p-3 shadow-inset">
            <p className="text-small font-semibold leading-snug text-foreground">
              Punya materi kuliah? Bantu juniormu.
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-subtle">
              Masuk dengan email kampus untuk mengunggah dan menyimpan materi.
            </p>
            <Link
              href="/masuk"
              onClick={onNavigate}
              className="mt-2.5 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-control-border bg-card text-xs font-bold text-accent-foreground shadow-[3px_3px_7px_rgb(163_177_198/0.5),-3px_-3px_7px_rgb(255_255_255/0.95)] transition-[box-shadow,border-color] hover:border-control-border-hover hover:text-indigo-600 active:shadow-inset"
            >
              <LogIn className="size-3.5" aria-hidden />
              Masuk ke akun
            </Link>
          </div>
        )}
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
      {/* -------- Sidebar tetap (desktop): panel terangkat di kanvas -------- */}
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-[276px] flex-col rounded-3xl bg-card text-foreground shadow-lg lg:flex">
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
            "absolute inset-0 bg-[#1b2536]/25 backdrop-blur-[3px] transition-opacity duration-200",
            navOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          className={cn(
            "absolute inset-y-3 left-3 flex w-[86%] max-w-[312px] flex-col rounded-3xl bg-card shadow-xl transition-transform duration-200",
            navOpen ? "translate-x-0" : "-translate-x-[110%]",
          )}
        >
          <button
            type="button"
            onClick={() => setNavOpen(false)}
            aria-label="Tutup menu"
            className="absolute right-3 top-5 z-10 grid size-11 place-items-center rounded-lg border border-control-border bg-background text-subtle shadow-[2px_2px_5px_rgb(163_177_198/0.5),-2px_-2px_5px_rgb(255_255_255/0.9)] transition-shadow hover:text-foreground active:shadow-inset sm:size-10"
          >
            <X className="size-5" aria-hidden />
          </button>
          <SidebarContent onNavigate={() => setNavOpen(false)} />
        </div>
      </div>

      {/* -------- Top bar (mobile & tablet) -------- */}
      <header
        className={cn(
          "sticky top-0 z-30 flex h-14 items-center gap-1.5 bg-background/85 px-3 backdrop-blur-md lg:hidden",
          scrolled && "shadow-[0_10px_24px_-16px_rgb(120_140_165/0.7)]",
        )}
      >
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          aria-label="Buka menu navigasi"
          aria-expanded={navOpen}
          className="grid size-11 place-items-center rounded-lg border border-control-border bg-card text-muted-foreground shadow-sm transition-shadow hover:text-foreground active:shadow-inset"
        >
          <Menu className="size-5" aria-hidden />
        </button>
        <Link href="/" className="flex min-h-11 items-center gap-2 rounded-lg py-1 pr-2">
          <TidarMark className="size-8 rounded-[10px]" />
          <span className="text-[15px] font-extrabold tracking-tight text-foreground">
            TidarShare
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Cari materi"
            className="grid size-11 place-items-center rounded-lg border border-control-border bg-card text-muted-foreground shadow-sm transition-shadow hover:text-foreground active:shadow-inset"
          >
            <Search className="size-[18px]" aria-hidden />
          </button>
          {session ? (
            <Link
              href="/dashboard"
              aria-label="Buka dashboard"
              className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-extrabold text-white shadow-sm"
            >
              {initials(session.displayName)}
            </Link>
          ) : (
            <Link
              href="/masuk"
              className="inline-flex min-h-11 items-center rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground shadow-primary active:shadow-primary-inset"
            >
              Masuk
            </Link>
          )}
        </div>
      </header>
    </>
  );
}
