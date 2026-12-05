import Link from "next/link";
import { ArrowLeft, BookOpen, ShieldCheck, Sparkles } from "lucide-react";
import { TidarMark } from "@/components/icons";

const POINTS = [
  {
    icon: BookOpen,
    title: "Terstruktur per mata kuliah",
    body: "Fakultas → prodi → semester → matkul. Tidak perlu menggali grup chat angkatan.",
  },
  {
    icon: ShieldCheck,
    title: "Diverifikasi email kampus",
    body: "Hanya mahasiswa @students.untidar.ac.id. Unggahan ditinjau moderator prodi.",
  },
  {
    icon: Sparkles,
    title: "Gratis & bebas iklan",
    body: "Dijalankan mahasiswa untuk mahasiswa. Bukan produk resmi universitas.",
  },
];

/**
 * Panggung halaman masuk/gabung: panel nilai produk yang terangkat di kiri,
 * formulir di kanan — dua lempeng soft-UI di atas kanvas yang sama.
 * Di layar kecil panel disembunyikan agar formulir langsung terlihat.
 */
export function AuthStage({
  title,
  description,
  children,
  aside,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100dvh-56px)] gap-4 px-4 py-6 sm:px-6 lg:min-h-dvh lg:grid-cols-[1fr_minmax(420px,520px)] lg:px-8 lg:py-8">
      {/* ------------------------------------------- panel nilai (kiri) */}
      <section className="bg-aurora-soft relative hidden overflow-hidden rounded-3xl bg-card p-10 shadow-md lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-indigo-300/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -left-16 size-72 rounded-full bg-amber-200/20 blur-3xl"
        />

        <Link
          href="/"
          className="relative inline-flex w-fit items-center gap-2 rounded-lg text-small font-semibold text-muted-foreground hover:text-foreground"
        >
          <TidarMark className="size-9" />
          TidarShare
        </Link>

        <div className="relative max-w-md">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-foreground shadow-inset">
            <Sparkles className="size-3.5" aria-hidden />
            Pustaka materi mahasiswa
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground">
            Simpan sekali, dipakai{" "}
            <span className="text-gradient">seluruh angkatan.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map((point) => (
              <li
                key={point.title}
                className="flex gap-3.5 rounded-2xl bg-card/60 p-3.5 shadow-sm backdrop-blur-sm"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-background text-indigo-600 shadow-inset">
                  <point.icon className="size-[18px]" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">{point.title}</p>
                  <p className="mt-0.5 text-small leading-relaxed text-muted-foreground">
                    {point.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs leading-relaxed text-subtle">
          Inisiatif komunitas mahasiswa. Tidak berafiliasi resmi dengan
          Universitas Tidar.
        </p>
      </section>

      {/* ------------------------------------------------ formulir (kanan) */}
      <section className="flex flex-col justify-center">
        <div className="mx-auto w-full max-w-sm rounded-3xl bg-card p-6 shadow-lg sm:p-8">
          <Link
            href="/"
            className="mb-6 inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-subtle hover:text-foreground sm:min-h-0"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke pustaka
          </Link>
          <div className="flex items-center gap-2.5 lg:hidden">
            <TidarMark className="size-9" />
            <span className="text-[17px] font-extrabold tracking-tight">TidarShare</span>
          </div>
          <h1 className="mt-4 text-h1 font-extrabold text-foreground lg:mt-0">{title}</h1>
          <p className="mt-1.5 text-small leading-relaxed text-muted-foreground">
            {description}
          </p>
          <div className="mt-6">{children}</div>
          {aside}
        </div>
      </section>
    </div>
  );
}
