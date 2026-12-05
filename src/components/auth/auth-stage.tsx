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
 * Panggung halaman masuk/gabung: panel gelap berisi nilai produk di kiri,
 * formulir di kanan. Di layar kecil panel disembunyikan agar formulir
 * langsung terlihat.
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
    <div className="grid min-h-[calc(100dvh-56px)] lg:min-h-[calc(100dvh-64px)] lg:grid-cols-[1fr_minmax(420px,520px)]">
      <section className="bg-aurora relative hidden overflow-hidden bg-navy-900 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 rounded-lg text-small font-semibold text-navy-200 hover:text-white"
        >
          <TidarMark className="size-8" />
          TidarShare
        </Link>

        <div className="max-w-md">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-200">
            <Sparkles className="size-3.5" aria-hidden />
            Pustaka materi mahasiswa
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight">
            Simpan sekali, dipakai{" "}
            <span className="text-indigo-300">seluruh angkatan.</span>
          </h2>
          <ul className="mt-8 space-y-5">
            {POINTS.map((point) => (
              <li key={point.title} className="flex gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-indigo-300">
                  <point.icon className="size-[18px]" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{point.title}</p>
                  <p className="mt-0.5 text-small leading-relaxed text-navy-300">
                    {point.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs leading-relaxed text-navy-400">
          Inisiatif komunitas mahasiswa. Tidak berafiliasi resmi dengan
          Universitas Tidar.
        </p>
      </section>

      <section className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1.5 text-small font-semibold text-subtle hover:text-foreground"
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
