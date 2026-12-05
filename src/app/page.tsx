import Link from "next/link";
import { ArrowRight, ChevronRight, Search } from "lucide-react";
import { getFaculties, getPublicStats, searchMaterials } from "@/lib/queries";
import { totalProdi } from "@/lib/catalog";
import { formatCount } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatStrip } from "@/components/ui/stat-strip";
import { MaterialRow } from "@/components/materials/material-row";

const QUICK_LINKS = [
  { label: "Soal UAS", href: "/materi?type=soal_ujian" },
  { label: "Rangkuman", href: "/materi?type=rangkuman" },
  { label: "Laporan praktikum", href: "/materi?type=laporan_praktikum" },
  { label: "Slide kuliah", href: "/materi?type=slide_kuliah" },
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
    <>
      {/* Pencarian adalah jalur utama: pengguna datang untuk mencari berkas. */}
      <section className="bg-navy-800 text-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-caption font-bold uppercase tracking-widest text-gold-200">
            Pustaka materi mahasiswa · inisiatif komunitas
          </p>
          <h1 className="mt-3 max-w-3xl font-sans text-h1 font-extrabold tracking-tight text-white sm:text-display">
            Semua materi kuliah UnTidar, terstruktur per mata kuliah.
          </h1>
          <p className="mt-3 max-w-2xl text-lead leading-relaxed text-navy-100">
            Slide, rangkuman, soal ujian, dan laporan praktikum dari mahasiswa.
            Ketik judul, nama mata kuliah, atau dosen — tidak perlu menggali
            grup chat angkatan yang sudah lama.
          </p>

          <form action="/materi" className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <label htmlFor="q" className="sr-only">
              Cari materi, mata kuliah, atau dosen
            </label>
            <div className="flex-1">
              <Input
                id="q"
                name="q"
                type="search"
                placeholder="Cari “Statistika”, “soal UAS”, nama dosen…"
                icon={<Search aria-hidden />}
                className="h-12 text-base sm:text-base"
              />
            </div>
            <Button type="submit" size="lg" className="shrink-0 bg-gold-500 font-bold text-navy-950 hover:bg-gold-400">
              <Search aria-hidden />
              Cari materi
            </Button>
          </form>

          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-navy-200">
            <span>Populer:</span>
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-md border border-white/30 bg-white/10 px-2.5 py-1 text-xs font-medium text-white hover:bg-white/20 sm:min-h-8"
              >
                {link.label}
              </Link>
            ))}
          </p>

          <StatStrip
            className="mt-8 max-w-3xl"
            items={[
              { label: "Materi tayang", value: formatCount(stats.materials) },
              { label: "Kontributor", value: formatCount(stats.contributors) },
              { label: "Total unduhan", value: formatCount(stats.downloads) },
              { label: "Program studi", value: String(prodiCount || totalProdi()) },
            ]}
          />
        </div>
      </section>

      {/* Isi pustaka langsung terlihat, bukan janji fitur. */}
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Baru diunggah</h2>
              <Link
                href="/materi"
                className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md text-sm font-semibold text-primary-strong hover:underline sm:min-h-9"
              >
                Semua materi
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {latest.configured && latest.rows.length > 0 ? (
              <ul className="mt-4 divide-y rounded-lg border bg-card">
                {latest.rows.slice(0, 5).map((m) => (
                  <MaterialRow key={m.id} material={m} />
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed bg-card p-5 text-sm leading-relaxed text-muted-foreground">
                {latest.configured
                  ? "Belum ada materi tayang. Unggahan pertama dari kontributor akan muncul di sini."
                  : "Daftar materi terbaru aktif setelah database Supabase terhubung."}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-end justify-between gap-3">
              <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Paling diunduh</h2>
              <Link
                href="/materi?sort=downloads"
                className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md text-sm font-semibold text-primary-strong hover:underline sm:min-h-9"
              >
                Urutkan unduhan
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            {popular.configured && popular.rows.length > 0 ? (
              <ul className="mt-4 divide-y rounded-lg border bg-card">
                {popular.rows.slice(0, 5).map((m) => (
                  <MaterialRow key={m.id} material={m} />
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed bg-card p-5 text-sm leading-relaxed text-muted-foreground">
                {popular.configured
                  ? "Belum ada unduhan tercatat. Materi yang paling sering diunduh akan muncul di sini."
                  : "Daftar materi terpopuler aktif setelah database Supabase terhubung."}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Jalur alternatif per fakultas, sebagai daftar direktori yang padat. */}
      <section className="border-t">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">
                Jelajahi berdasarkan fakultas
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Pilih fakultas, lalu program studi, lalu mata kuliah.
              </p>
            </div>
            <Link
              href="/fakultas"
              className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md text-sm font-semibold text-primary-strong hover:underline sm:min-h-9"
            >
              Semua fakultas
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <ul className="mt-5 divide-y rounded-lg border bg-card">
            {faculties.map((faculty) => (
              <li key={faculty.code}>
                <Link
                  href={`/fakultas/${faculty.code.toLowerCase()}`}
                  className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-muted/60 sm:px-5"
                >
                  <span className="w-16 shrink-0 font-sans text-h3 font-semibold text-primary-strong sm:w-20">
                    {faculty.shortName}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium group-hover:text-primary-strong group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
                      {faculty.name}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                      {faculty.description}
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-xs font-medium text-muted-foreground sm:inline">
                    {faculty.prodis.length} program studi
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Cara kerjanya</h2>
            <ol className="mt-2 divide-y">
              {[
                {
                  title: "Cari dan saring",
                  body: "Ketik judul, mata kuliah, atau dosen di pencarian, lalu saring menurut fakultas, semester, jenis materi, dan tahun ajaran.",
                },
                {
                  title: "Unduh dengan akun terverifikasi",
                  body: "Verifikasi memakai email kampus @students.untidar.ac.id. Tautan unduhan bertanda tangan dan kedaluwarsa dalam 5 menit.",
                },
                {
                  title: "Bagikan, lalu ditinjau moderator",
                  body: "Unggahan diperiksa moderator prodimu sebelum tayang. Materi yang melanggar hak cipta ditolak dan pengunggahnya menerima strike.",
                },
              ].map((step, i) => (
                <li key={step.title} className="flex gap-4 py-4">
                  <span
                    aria-hidden
                    className="w-8 shrink-0 font-sans text-h2 font-extrabold tracking-tight text-primary-strong"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <Alert variant="warning" title="Soal hak cipta" className="self-start">
            <p>
              Yang boleh dibagikan hanya materi buatan sendiri, karya teman
              yang kamu punya izinnya, atau materi dosen yang memang boleh
              disebar.{" "}
              <strong className="font-semibold">
                Dilarang mengunggah buku berhak cipta atau buku ajar komersial
                secara utuh.
              </strong>{" "}
              Setiap unggahan wajib disertai pernyataan tanggung jawab, dan
              pemilik hak cipta dapat mengajukan takedown.
            </p>
            <Link
              href="/kebijakan/hak-cipta"
              className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-md font-semibold underline sm:min-h-9"
            >
              Baca kebijakan hak cipta
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Alert>
        </div>
      </section>
    </>
  );
}
