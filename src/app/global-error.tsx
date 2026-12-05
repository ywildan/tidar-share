"use client";

import "./globals.css";

export default function GlobalError() {
  return (
    <html lang="id">
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground antialiased">
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-20 sm:px-6">
          <h1 className="font-sans text-h1 font-extrabold tracking-tight text-primary">
            Terjadi kesalahan fatal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Aplikasi gagal dimuat. Muat ulang halaman; bila berlanjut,
            coba beberapa saat lagi.
          </p>
          {/* Navigasi penuh disengaja: router mungkin ikut rusak di global-error. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/"
            className="mt-6 inline-flex min-h-11 items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-strong"
          >
            Ke beranda
          </a>
        </main>
      </body>
    </html>
  );
}
