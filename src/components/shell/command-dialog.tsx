"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FileText,
  GraduationCap,
  LayoutGrid,
  Search,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import { useShell } from "@/components/shell/app-shell-context";

const SUGGESTIONS = [
  { label: "Soal UAS", href: "/materi?type=soal_ujian", icon: FileText },
  { label: "Rangkuman", href: "/materi?type=rangkuman", icon: FileText },
  { label: "Laporan praktikum", href: "/materi?type=laporan_praktikum", icon: FileText },
  { label: "Slide kuliah", href: "/materi?type=slide_kuliah", icon: FileText },
];

/**
 * Dialog pencarian global (⌘K / Ctrl+K). Satu jalur cepat: ketik kata
 * kunci → Enter → halaman hasil. Tautan pintas mengarah ke halaman
 * berikutnya yang paling sering dibutuhkan.
 */
export function CommandDialog() {
  const { searchOpen, setSearchOpen, session } = useShell();
  const [value, setValue] = useState("");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen, setSearchOpen]);

  if (!searchOpen) return null;

  const submit = () => {
    const q = value.trim();
    setSearchOpen(false);
    setValue("");
    router.push(q ? `/materi?q=${encodeURIComponent(q)}` : "/materi");
  };

  const shortcuts = [
    { label: "Jelajahi fakultas", href: "/fakultas", icon: GraduationCap },
    ...(session
      ? [
          { label: "Bagikan materi", href: "/unggah", icon: UploadCloud },
          { label: "Dashboard kontribusi", href: "/dashboard", icon: LayoutGrid },
        ]
      : []),
    ...(session?.isModerator
      ? [{ label: "Antrean moderasi", href: "/moderasi", icon: ShieldCheck }]
      : []),
  ];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-navy-950/40 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setSearchOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cari materi"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/60 bg-card shadow-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-center gap-3 border-b px-4"
        >
          <Search className="size-5 shrink-0 text-faint" aria-hidden />
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            type="search"
            placeholder="Cari judul, mata kuliah, atau dosen…"
            aria-label="Kata kunci pencarian"
            className="h-14 w-full bg-transparent text-base text-foreground placeholder:text-subtle focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Tutup pencarian"
            className="grid size-8 shrink-0 place-items-center rounded-md text-faint hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" aria-hidden />
          </button>
        </form>

        <div className="max-h-[52vh] overflow-y-auto p-2">
          <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-faint">
            Pintasan
          </p>
          <ul>
            {shortcuts.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  onClick={() => setSearchOpen(false)}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-foreground hover:bg-muted"
                >
                  <s.icon className="size-4 text-subtle" aria-hidden />
                  {s.label}
                  <ArrowRight className="ml-auto size-3.5 text-faint" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>

          <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-faint">
            Jenis materi populer
          </p>
          <div className="flex flex-wrap gap-1.5 px-3 pb-2 pt-1">
            {SUGGESTIONS.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                onClick={() => setSearchOpen(false)}
                className="inline-flex min-h-9 items-center rounded-full border bg-card px-3 text-xs font-semibold text-muted-foreground hover:border-indigo-200 hover:bg-primary-soft hover:text-accent-foreground"
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t bg-muted/50 px-4 py-2.5 text-[11px] text-subtle">
          <span>
            <kbd className="rounded border bg-card px-1 py-0.5 font-sans font-semibold">Enter</kbd>{" "}
            untuk mencari
          </span>
          <span>
            <kbd className="rounded border bg-card px-1 py-0.5 font-sans font-semibold">Esc</kbd>{" "}
            untuk menutup
          </span>
        </div>
      </div>
    </div>
  );
}
