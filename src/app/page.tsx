import Link from "next/link";
import { ArrowRight, BookMarked, Search, ShieldCheck, Upload } from "lucide-react";
import { getFaculties, getPublicStats } from "@/lib/queries";
import { FACULTY_ACCENT, totalProdi } from "@/lib/catalog";
import { formatCount } from "@/lib/utils";

export default async function HomePage() {
  const [faculties, stats] = await Promise.all([
    getFaculties(),
    getPublicStats(),
  ]);

  const prodiCount = faculties.reduce((acc, f) => acc + f.prodis.length, 0);

  return (
    <>
      <section className="border-b bg-gradient-to-b from-accent/60 to-background">
        <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden />
            Inisiatif komunitas mahasiswa · bukan produk resmi kampus
          </p>

          <h1 className="mt-5 max-w-3xl text-balance text-3xl font-bold tracking-tight sm:text-5xl">
            Semua materi kuliah UnTidar, terstruktur per mata kuliah.
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Slide, rangkuman, soal ujian, dan laporan praktikum dari senior —
            dikelompokkan rapi per fakultas, prodi, dan semester. Dibangun oleh
            mahasiswa, untuk mahasiswa.
          </p>

          <form action="/materi" className="mt-8 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <label htmlFor="q" className="sr-only">
              Cari materi, mata kuliah, atau dosen
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="q"
                name="q"
                type="search"
                placeholder="Cari “Statistika”, “soal UAS”, nama dosen…"
                className="h-12 w-full rounded-lg border bg-card pl-10 pr-4 text-sm shadow-sm placeholder:text-muted-foreground"
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              Cari materi
            </button>
          </form>

          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Materi tayang" value={formatCount(stats.materials)} />
            <Stat label="Kontributor" value={formatCount(stats.contributors)} />
            <Stat label="Total unduhan" value={formatCount(stats.downloads)} />
            <Stat label="Program studi" value={String(prodiCount || totalProdi())} />
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Jelajahi per fakultas
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pilih fakultas, lalu prodi, lalu mata kuliah. Tiga klik ke materi.
            </p>
          </div>
          <Link
            href="/fakultas"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Lihat semua <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {faculties.map((faculty) => (
            <li key={faculty.code}>
              <Link
                href={`/fakultas/${faculty.code.toLowerCase()}`}
                className="group flex h-full flex-col rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <span
                  className={`w-fit rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ${
                    FACULTY_ACCENT[faculty.code] ??
                    "bg-muted text-foreground ring-border"
                  }`}
                >
                  {faculty.shortName}
                </span>
                <h3 className="mt-3 text-base font-semibold leading-snug group-hover:text-primary">
                  {faculty.name}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {faculty.description}
                </p>
                <p className="mt-auto pt-4 text-xs font-medium text-muted-foreground">
                  {faculty.prodis.length} program studi
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3">
          <Feature
            icon={<Search className="size-5" aria-hidden />}
            title="Cari lintas angkatan"
            body="Tidak perlu lagi menggali grup WA angkatan yang sudah sunyi. Pencarian menyentuh judul, matkul, tag, dan nama dosen."
          />
          <Feature
            icon={<Upload className="size-5" aria-hidden />}
            title="Bagikan karyamu"
            body="Upload rangkuman atau soal latihan, pilih matkul, dan biarkan moderator prodi memverifikasi sebelum tayang."
          />
          <Feature
            icon={<BookMarked className="size-5" aria-hidden />}
            title="Simpan untuk nanti"
            body="Bookmark materi favorit, pantau statistik unduhan karyamu, dan kumpulkan poin kontribusi."
          />
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-xl border bg-accent/50 p-6 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">
            Penting: soal hak cipta
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Yang boleh dibagikan hanya materi buatan sendiri, karya teman yang
            kamu punya izinnya, atau materi dosen yang memang boleh disebar.
            <strong className="text-foreground">
              {" "}
              Dilarang mengunggah buku berhak cipta atau buku ajar komersial
              secara utuh.
            </strong>{" "}
            Setiap unggahan wajib disertai pernyataan tanggung jawab, dan pemilik
            hak cipta dapat mengajukan takedown.
          </p>
          <Link
            href="/kebijakan/hak-cipta"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Baca kebijakan hak cipta <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card/70 px-4 py-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div>
      <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  );
}
