import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getFaculty } from "@/lib/queries";
import { FACULTY_ACCENT, JENJANG_LABEL, catalog } from "@/lib/catalog";

type Props = { params: Promise<{ kode: string }> };

export async function generateStaticParams() {
  return catalog.faculties.map((f) => ({ kode: f.code.toLowerCase() }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kode } = await params;
  const faculty = await getFaculty(kode);
  if (!faculty) return { title: "Fakultas tidak ditemukan" };
  return {
    title: faculty.name,
    description: `Program studi dan materi kuliah ${faculty.name}.`,
  };
}

export default async function FacultyPage({ params }: Props) {
  const { kode } = await params;
  const faculty = await getFaculty(kode);
  if (!faculty) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Beranda
        </Link>
        <span className="mx-2">/</span>
        <Link href="/fakultas" className="hover:text-foreground hover:underline">
          Fakultas
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{faculty.shortName}</span>
      </nav>

      <header className="mt-4 flex flex-wrap items-start gap-4">
        <span
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold ring-1 ${
            FACULTY_ACCENT[faculty.code] ?? "bg-muted text-foreground ring-border"
          }`}
        >
          {faculty.shortName}
        </span>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {faculty.name}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            {faculty.description}
          </p>
        </div>
      </header>

      <h2 className="mt-10 text-lg font-semibold tracking-tight">
        Program studi
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {faculty.prodis.map((prodi) => (
          <li key={prodi.code}>
            <Link
              href={`/fakultas/${faculty.code.toLowerCase()}/${prodi.code.toLowerCase()}`}
              className="group flex h-full flex-col rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-snug group-hover:text-primary">
                  {prodi.name}
                </h3>
                <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {JENJANG_LABEL[prodi.jenjang]}
                </span>
              </div>
              <p className="mt-3 text-xs font-medium text-muted-foreground">
                Lihat mata kuliah →
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-xs text-muted-foreground">
        Daftar prodi di atas mengikuti struktur resmi universitas; materi
        kuliahnya diisi oleh mahasiswa.
      </p>
    </div>
  );
}
