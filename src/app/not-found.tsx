import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-20 sm:px-6">
      <p className="font-sans text-display font-extrabold tracking-tight text-primary-strong">404</p>
      <h1 className="mt-2 font-sans text-h1 font-extrabold tracking-tight text-primary">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Tautan ini mungkin salah, atau materinya sudah diturunkan oleh
        moderator. Coba cari dari awal.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className={buttonVariants({ variant: "primary" })}>
          Ke beranda
        </Link>
        <Link href="/materi" className={buttonVariants({ variant: "secondary" })}>
          Cari materi
        </Link>
      </div>
    </div>
  );
}
