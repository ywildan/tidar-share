"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ShellContext,
  type ShellBadges,
  type ShellSession,
} from "@/components/shell/app-shell-context";
import { AppSidebar } from "@/components/shell/app-sidebar";
import { CommandDialog } from "@/components/shell/command-dialog";

/**
 * Kerangka aplikasi: sidebar kiri, top bar di layar kecil, dan dialog
 * pencarian global. Halaman di dalamnya dirender di kolom kanan.
 */
export function AppShell({
  session,
  badges,
  children,
}: {
  session: ShellSession;
  badges: ShellBadges;
  children: React.ReactNode;
}) {
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const toggleSearch = useCallback((open: boolean) => setSearchOpen(open), []);

  // Pintasan ⌘K / Ctrl+K membuka pencarian di mana saja.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(
    () => ({
      session,
      badges,
      navOpen,
      setNavOpen,
      searchOpen,
      setSearchOpen: toggleSearch,
    }),
    [session, badges, navOpen, searchOpen, toggleSearch],
  );

  return (
    <ShellContext.Provider value={value}>
      <div className="min-h-dvh">
        <a
          href="#konten"
          className="sr-only z-[80] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Lompat ke konten
        </a>

        <AppSidebar />

        <div className="lg:pl-[264px]">
          <main id="konten" className="min-h-[calc(100dvh-56px)] lg:min-h-dvh">
            {children}
          </main>
          <ShellFooter />
        </div>

        <CommandDialog />
      </div>
    </ShellContext.Provider>
  );
}

function ShellFooter() {
  return (
    <footer className="border-t bg-card/50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-subtle sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <p className="max-w-xl leading-relaxed">
          <span className="font-semibold text-muted-foreground">TidarShare</span>{" "}
          adalah inisiatif komunitas mahasiswa dan tidak berafiliasi resmi dengan
          Universitas Tidar. Materi diunggah oleh mahasiswa.
        </p>
        <nav aria-label="Tautan kaki halaman" className="flex flex-wrap gap-x-4 gap-y-1">
          {[
            { href: "/kebijakan/hak-cipta", label: "Hak cipta" },
            { href: "/kebijakan/privasi", label: "Privasi" },
            { href: "/kebijakan/pedoman", label: "Pedoman" },
            { href: "/kebijakan/pelaporan", label: "Lapor konten" },
            { href: "/tentang", label: "Tentang" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-8 items-center hover:text-foreground hover:underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
