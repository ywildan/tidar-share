import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  FileText,
  GraduationCap,
  Search,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import { getFaculties, getPublicStats, searchMaterials } from "@/lib/queries";
import { totalProdi } from "@/lib/catalog";
import { formatCount } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { MaterialRow } from "@/components/materials/material-row";
import { PageContainer } from "@/components/shell/page-container";

const QUICK_LINKS = [
  { label: "Soal UAS", href: "/materi?type=soal_ujian" },
  { label: "Rangkuman", href: "/materi?type=rangkuman" },
  { label: "Laporan praktikum", href: "/materi?type=laporan_praktikum" },
  { label: "Slide kuliah", href: "/materi?type=slide_kuliah" },
];

const STEPS = [
  {
    title: "Cari & saring",
    body: "Ketik judul, mata kuliah, atau dosen. Saring per fakultas, semester, jenis, dan tahun ajaran.",
    icon: Search,
  },
  {
    title: "Unduh dengan akun kampus",
    body: "Verifikasi lewat email @students.untidar.ac.id. Tautan unduhan kedaluwarsa dalam 5 menit.",
    icon: Download,
  },
  {
    title: "Bagikan, moderator meninjau",
    body: "Unggahan diperiksa moderator prodi sebelum tayang. Materi melanggar hak cipta ditolak.",
    icon: Upload,
  },
];

export default async function HomePage() {
  const [faculties, stats, latest, popular] = await Promise.all([
    getFaculties(),
    getPublicStats(),
    searchMaterials({ page: 1 }),
    searchMaterials({ sort: "downloads", page: 1 }),
  ]);

  const prodiCount = faculties.reduce((acc, f) => acc + f.prodis.length, 0);

  return (
    <PageContainer>
      {/* ---------------------------------------------- sorotan + pencarian */}
      <section className="grid gap-4 lg:grid-cols-[1fr_320px]">
        {/* Hero: panel gelap yang ditekan ke dalam kanvas, dengan cahaya lembut. */}
        <div className="on-dark bg-aurora relative overflow-hidden rounded-3xl bg-navy-900 px-5 py-8 text-white shadow-inset-deep ring-1 ring-white/40 sm:px-8 sm:py-10">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-indigo-400/20 blur-3xl"
          />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-200 shadow-[inset_1px_1px_2px_rgb(0_0_0/0.35),inset_-1px_-1px_2px_rgb(255_255_255/0.08)]">
              <Sparkles className="size-3.5" aria-hidden />
              Pustaka mahasiswa · inisiatif komunitas
            </p>
            <h1 className="mt-4 text-hero font-extrabold text-white">
              Semua materi kuliah UnTidar,{" "}
              <span className="text-indigo-300">terstruktur per mata kuliah.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-navy-200 sm:text-[0.9375rem]">
              Slide, rangkuman, soal ujian, dan laporan praktikum dari mahasiswa
              — dari semester 1 sampai tugas akhir.
            </p>

            <form
              action="/materi"
              role="search"
              className="mt-6 flex flex-col gap-2 sm:flex-row"
            >
              <label htmlFor="q" className="sr-only">
                Cari materi, mata kuliah, atau dosen
              </label>
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-faint"
                  aria-hidden
                />
                <input
                  id="q"
                  name="q"
                  type="search"
                  placeholder="Cari “Statistika”, “soal UAS”, nama dosen…"
                  className="h-12 w-full rounded-xl border border-navy-200 bg-white/95 pl-11 pr-4 text-base text-foreground shadow-[inset_3px_3px_8px_rgb(163_177_198/0.45),inset_-3px_-3px_8px_rgb(255_255_255/0.9)] placeholder:text-subtle"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-primary transition-[background-color,box-shadow] hover:bg-indigo-500 active:shadow-primary-inset"
              >
                Cari materi
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-navy-300">
                Populer:
              </span>
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/25 bg-white/[0.06] px-3 text-xs font-semibold text-navy-100 shadow-[inset_1px_1px_2px_rgb(0_0_0/0.3),inset_-1px_-1px_2px_rgb(255_255_255/0.07)] transition-colors hover:bg-white/15 hover:text-white sm:min-h-8"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------- ringkasan */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground">Ringkasan pustaka</h2>
              <span
                className="size-2.5 rounded-full bg-emerald-500 shadow-[inset_1px_1px_2px_rgb(0_0_0/0.25),0_0_0_3px_rgb(255_255_255/0.5)]"
                aria-hidden
              />
            </div>
            <dl className="mt-4 space-y-2">
              {[
                { label: "Materi tayang", value: formatCount(stats.materials), icon: FileText },
                { label: "Kontributor", value: formatCount(stats.contributors), icon: Users },
                { label: "Total unduhan", value: formatCount(stats.downloads), icon: Download },
                {
                  label: "Program studi",
                  value: String(prodiCount || totalProdi()),
                  icon: GraduationCap,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl bg-background px-3 py-2 shadow-inset-sm"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-muted-foreground shadow-sm">
                    <item.icon className="size-4" aria-hidden />
                  </span>
                  <dt className="flex-1 text-small text-muted-foreground">{item.label}</dt>
                  <dd className="text-[15px] font-extrabold tabular-nums tracking-tight text-foreground">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <Link
            href="/unggah"
            className="group flex flex-1 flex-col justify-between gap-3 rounded-2xl bg-primary-soft p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-primary text-white shadow-primary">
              <Upload className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-sm font-bold text-accent-foreground">
                Punya materi? Bagikan.
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-accent-foreground/80">
                Satu unggahan bisa menyelamatkan satu angkatan.
              </span>
            </span>
            <span className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-indigo-700 sm:min-h-0">
              Mulai unggah
              <ArrowUpRight
                className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </Link>
        </div>
      </section>

      {/* --------------------------------------------------- fakultas */}
      <section className="mt-10" aria-labelledby="fakultas-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="fakultas-heading" className="text-h2 font-extrabold text-foreground">
              Jelajahi fakultas
            </h2>
            <p className="mt-0.5 text-small text-muted-foreground">
              Pilih fakultas → prodi → mata kuliah.
            </p>
          </div>
          <Link
            href="/fakultas"
            className="inline-flex min-h-11 items-center gap-1 rounded-md text-small font-bold text-indigo-700 hover:underline sm:min-h-9"
          >
            Semua fakultas
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {faculties.map((faculty) => (
            <li key={faculty.code}>
              <Link
                href={`/fakultas/${faculty.code.toLowerCase()}`}
                className="group flex h-full flex-col gap-3 rounded-2xl bg-card p-4 shadow-sm transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-inset"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="grid size-10 place-items-center rounded-xl bg-background text-accent-foreground shadow-inset">
                    <GraduationCap className="size-5" aria-hidden />
                  </span>
                  <ArrowUpRight
                    className="size-4 text-faint transition-colors group-hover:text-indigo-600"
                    aria-hidden
                  />
                </span>
                <span>
                  <span className="block text-small font-bold leading-snug text-foreground">
                    {faculty.shortName}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-subtle">
                    {faculty.name}
                  </span>
                </span>
                <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                  <BookOpen className="size-3.5" aria-hidden />
                  {faculty.prodis.length} program studi
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------ materi */}
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-foreground">
              <span className="grid size-8 place-items-center rounded-lg bg-primary-soft text-accent-foreground shadow-sm">
                <Sparkles className="size-4" aria-hidden />
              </span>
              Baru diunggah
            </h2>
            <Link
              href="/materi"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-indigo-700 hover:underline sm:min-h-8"
            >
              Lihat semua
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {latest.configured && latest.rows.length > 0 ? (
            <ul className="mx-2 mb-2 rounded-xl bg-background py-1 shadow-inset">
              {latest.rows.slice(0, 5).map((m) => (
                <MaterialRow key={m.id} material={m} compact />
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-small leading-relaxed text-subtle">
              {latest.configured
                ? "Belum ada materi tayang. Unggahan pertama dari kontributor akan muncul di sini."
                : "Daftar materi terbaru aktif setelah database Supabase terhubung."}
            </p>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-foreground">
              <span className="grid size-8 place-items-center rounded-lg bg-teal-bg text-teal shadow-sm">
                <Download className="size-4" aria-hidden />
              </span>
              Paling diunduh
            </h2>
            <Link
              href="/materi?sort=downloads"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-indigo-700 hover:underline sm:min-h-8"
            >
              Urutkan unduhan
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {popular.configured && popular.rows.length > 0 ? (
            <ul className="mx-2 mb-2 rounded-xl bg-background py-1 shadow-inset">
              {popular.rows.slice(0, 5).map((m) => (
                <MaterialRow key={m.id} material={m} compact />
              ))}
            </ul>
          ) : (
            <p className="px-5 py-6 text-small leading-relaxed text-subtle">
              {popular.configured
                ? "Belum ada unduhan tercatat. Materi yang paling sering diunduh akan muncul di sini."
                : "Daftar materi terpopuler aktif setelah database Supabase terhubung."}
            </p>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------ cara kerja */}
      <section className="mt-10 grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl bg-card p-5 shadow-sm sm:p-6">
          <h2 className="text-h2 font-extrabold text-foreground">Cara kerjanya</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="rounded-xl bg-background p-4 shadow-inset"
              >
                <span className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-card text-indigo-600 shadow-sm">
                    <step.icon className="size-4" aria-hidden />
                  </span>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-faint">
                    Langkah {i + 1}
                  </span>
                </span>
                <h3 className="mt-3 text-small font-bold leading-snug text-foreground">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl bg-warning-bg p-5 shadow-sm sm:p-6">
          <Badge variant="warning">Soal hak cipta</Badge>
          <h2 className="mt-2 text-[15px] font-bold text-warning">
            Bukan buku berhak cipta
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-warning/90">
            Bagikan hanya materi buatan sendiri, karya dengan izin, atau materi
            dosen yang boleh disebar. Buku ajar komersial utuh dilarang.
          </p>
          <Link
            href="/kebijakan/hak-cipta"
            className="mt-3 inline-flex min-h-11 items-center gap-1 text-xs font-bold text-warning underline sm:min-h-9"
          >
            Baca kebijakan
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </section>
    </PageContainer>
  );
}
