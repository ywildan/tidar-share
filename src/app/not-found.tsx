import Link from "next/link";
import { Compass, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageContainer } from "@/components/shell/page-container";

export default function NotFound() {
  return (
    <PageContainer className="max-w-xl">
      <div className="rounded-2xl bg-card p-6 shadow-md sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-background text-accent-foreground shadow-inset">
          <Compass className="size-6" aria-hidden />
        </span>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.16em] text-faint">
          Galat 404
        </p>
        <h1 className="mt-1 text-h1 font-extrabold text-foreground">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-small leading-relaxed text-muted-foreground">
          Tautan ini mungkin salah, atau materinya sudah diturunkan moderator.
          Coba cari dari awal.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/materi" className={buttonVariants({ variant: "primary" })}>
            <Search className="size-4" aria-hidden />
            Cari materi
          </Link>
          <Link href="/" className={buttonVariants({ variant: "secondary" })}>
            Ke beranda
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
