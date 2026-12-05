import type { Metadata } from "next";
import Link from "next/link";
import { getFaculties } from "@/lib/queries";
import { FACULTY_ACCENT, JENJANG_LABEL } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Jelajahi Fakultas",
  description:
    "Daftar fakultas dan program studi Universitas Tidar beserta struktur materi kuliahnya.",
};

export default async function FacultiesPage() {
  const faculties = await getFaculties();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Beranda
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Fakultas</span>
      </nav>

      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
        Fakultas &amp; Program Studi
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        {faculties.length} fakultas,{" "}
        {faculties.reduce((acc, f) => acc + f.prodis.length, 0)} program studi.
        Pilih prodi untuk melihat mata kuliah per semester.
      </p>

      <div className="mt-8 space-y-6">
        {faculties.map((faculty) => (
          <section
            key={faculty.code}
            aria-labelledby={`fakultas-${faculty.code}`}
            className="rounded-xl border bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id={`fakultas-${faculty.code}`}
                  className="text-lg font-semibold tracking-tight"
                >
                  {faculty.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {faculty.description}
                </p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ${
                  FACULTY_ACCENT[faculty.code] ??
                  "bg-muted text-foreground ring-border"
                }`}
              >
                {faculty.shortName}
              </span>
            </div>

            <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {faculty.prodis.map((prodi) => (
                <li key={prodi.code}>
                  <Link
                    href={`/fakultas/${faculty.code.toLowerCase()}/${prodi.code.toLowerCase()}`}
                    className="flex items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-muted/60"
                  >
                    <span className="font-medium">{prodi.name}</span>
                    <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      {JENJANG_LABEL[prodi.jenjang]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
