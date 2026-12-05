import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { getFaculties } from "@/lib/queries";
import { JENJANG_LABEL } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

export const metadata: Metadata = {
  title: "Fakultas & Program Studi",
  description:
    "Daftar fakultas dan program studi Universitas Tidar beserta struktur materi kuliahnya.",
};

export default async function FacultiesPage() {
  const faculties = await getFaculties();
  const prodiTotal = faculties.reduce((acc, f) => acc + f.prodis.length, 0);

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Fakultas" }]}
        eyebrow="Struktur akademik"
        title="Fakultas & program studi"
        description={`${faculties.length} fakultas · ${prodiTotal} program studi. Pilih prodi untuk melihat mata kuliah per semester, atau langsung cari materi.`}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {faculties.map((faculty) => (
          <section
            key={faculty.code}
            aria-labelledby={`fakultas-${faculty.code}`}
            className="overflow-hidden rounded-2xl bg-card shadow-sm"
          >
            <div className="flex items-start gap-3 px-5 pb-4 pt-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-xs font-extrabold text-accent-foreground shadow-sm">
                {faculty.shortName.slice(0, 4)}
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id={`fakultas-${faculty.code}`}
                  className="text-[15px] font-bold leading-snug text-foreground"
                >
                  {faculty.name}
                </h2>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-subtle">
                  {faculty.description}
                </p>
              </div>
              <Badge variant="outline" className="shrink-0">
                {faculty.shortName}
              </Badge>
            </div>

            <ul className="mx-2 mb-2 rounded-xl bg-background py-1 shadow-inset">
              {faculty.prodis.map((prodi) => (
                <li key={prodi.code}>
                  <Link
                    href={`/fakultas/${faculty.code.toLowerCase()}/${prodi.code.toLowerCase()}`}
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-3 transition-[background-color,box-shadow] hover:bg-card hover:shadow-raised"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <GraduationCap className="size-4 shrink-0 text-faint" aria-hidden />
                      <span className="truncate text-sm font-medium text-foreground group-hover:text-indigo-700 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
                        {prodi.name}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <Badge variant="secondary">{JENJANG_LABEL[prodi.jenjang]}</Badge>
                      <ArrowUpRight
                        className="size-3.5 text-faint transition-colors group-hover:text-indigo-600"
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
    </PageContainer>
  );
}
