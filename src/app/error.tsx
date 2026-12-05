"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-20 sm:px-6">
      <h1 className="font-sans text-h1 font-extrabold tracking-tight text-primary">Halaman gagal dimuat</h1>
      <Alert variant="danger" className="mt-4" title="Terjadi kesalahan">
        <p>
          Halaman tidak dapat dimuat saat ini. Coba muat ulang; bila masih
          bermasalah, kembali ke beranda atau pencarian materi.
        </p>
      </Alert>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button type="button" onClick={reset}>
          Coba lagi
        </Button>
        <Link href="/" className={buttonVariants({ variant: "secondary" })}>
          Ke beranda
        </Link>
        <Link href="/materi" className={buttonVariants({ variant: "ghost" })}>
          Cari materi
        </Link>
      </div>
    </div>
  );
}
