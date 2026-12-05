import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Mungkin tautannya salah, atau materinya sudah diturunkan.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Ke beranda
        </Link>
        <Link
          href="/materi"
          className="rounded-lg border bg-card px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Cari materi
        </Link>
      </div>
    </div>
  );
}
