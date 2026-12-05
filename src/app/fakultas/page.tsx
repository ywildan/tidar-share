import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getFaculties } from "@/lib/queries";
import { JENJANG_LABEL } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Jelajahi Fakultas",
  description:
    "Daftar fakultas dan program studi Universitas Tidar beserta struktur materi kuliahnya.",
};

export default async function FacultiesPage() {
  const faculties = await getFaculties();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: "Fakultas" },
        ]}
        title="Fakultas & program studi"
        description={`${faculties.length} fakultas, ${faculties.reduce(
          (acc, f) => acc + f.prodis.length,
          0,
        )} program studi. Pilih prodi untuk melihat mata kuliah per semester, atau gunakan pencarian untuk langsung menemukan materi.`}
      />

      <div className="mt-8 space-y-10">
        {faculties.map((faculty) => (
          <section key={faculty.code} aria-labelledby={`fakultas-${faculty.code}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id={`fakultas-${faculty.code}`}
                  className="font-sans text-h2 font-extrabold tracking-tight text-primary"
                >
                  {faculty.name}
                </h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {faculty.description}
                </p>
              </div>
              <Badge variant="secondary">{faculty.shortName}</Badge>
            </div>

            <ul className="mt-3 divide-y rounded-lg border bg-card">
              {faculty.prodis.map((prodi) => (
                <li key={prodi.code}>
                  <Link
                    href={`/fakultas/${faculty.code.toLowerCase()}/${prodi.code.toLowerCase()}`}
                    className="group flex min-h-11 items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/60 sm:px-5"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-medium group-hover:text-primary-strong group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
                        {prodi.name}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline">{JENJANG_LABEL[prodi.jenjang]}</Badge>
                      <ChevronRight
                        className="size-4 text-muted-foreground"
                        aria-hidden
                      />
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
