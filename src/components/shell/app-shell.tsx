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
 * Kerangka aplikasi soft-UI: satu kanvas abu sejuk, sidebar terangkat di
 * kiri, dan kolom konten di kanan. Top bar hanya di layar kecil.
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
      <div className="min-h-dvh bg-background">
        <a
          href="#konten"
          className="sr-only z-[80] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Lompat ke konten
        </a>

        <AppSidebar />

        <div className="lg:pl-[288px]">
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
    <footer className="px-4 pb-8 pt-2 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl rounded-2xl bg-background px-5 py-5 shadow-inset">
        <div className="flex flex-col gap-3 text-xs text-subtle lg:flex-row lg:items-center lg:justify-between">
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
                className="inline-flex min-h-11 items-center hover:text-foreground hover:underline sm:min-h-8"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
