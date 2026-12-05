"use client";

import "./globals.css";

export default function GlobalError() {
  return (
    <html lang="id">
      <body className="bg-background font-sans text-foreground antialiased">
        <main className="mx-auto w-full max-w-xl px-4 py-20 sm:px-6">
          <div className="rounded-2xl bg-card p-6 shadow-md sm:p-8">
            <h1 className="text-h1 font-extrabold text-foreground">
              Terjadi kesalahan fatal
            </h1>
            <p className="mt-2 text-small leading-relaxed text-muted-foreground">
              Aplikasi gagal dimuat. Muat ulang halaman; bila berlanjut, coba
              beberapa saat lagi.
            </p>
            {/* Navigasi penuh disengaja: router mungkin ikut rusak di global-error. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-primary hover:bg-indigo-500 active:shadow-primary-inset"
            >
              Ke beranda
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
