"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageContainer } from "@/components/shell/page-container";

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
    <PageContainer className="max-w-xl">
      <div className="rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
        <h1 className="text-h1 font-extrabold text-foreground">
          Halaman gagal dimuat
        </h1>
        <Alert variant="danger" className="mt-4" title="Terjadi kesalahan">
          <p>
            Halaman tidak dapat dimuat saat ini. Coba muat ulang; bila masih
            bermasalah, kembali ke beranda atau pencarian materi.
          </p>
        </Alert>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button type="button" onClick={reset}>
            <RefreshCw className="size-4" aria-hidden />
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
    </PageContainer>
  );
}
