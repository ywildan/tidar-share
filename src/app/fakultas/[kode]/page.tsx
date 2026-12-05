import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { getFaculty } from "@/lib/queries";
import { JENJANG_LABEL, catalog } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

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
    <PageContainer>
      <PageHeader
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: "Fakultas", href: "/fakultas" },
          { label: faculty.shortName },
        ]}
        eyebrow={faculty.shortName}
        title={faculty.name}
        description={faculty.description}
      />

      <h2 className="mt-8 flex items-center gap-2 text-[15px] font-bold text-foreground">
        <GraduationCap className="size-4 text-indigo-600" aria-hidden />
        Program studi
        <Badge variant="secondary">{faculty.prodis.length}</Badge>
      </h2>

      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {faculty.prodis.map((prodi) => (
          <li key={prodi.code}>
            <Link
              href={`/fakultas/${faculty.code.toLowerCase()}/${prodi.code.toLowerCase()}`}
              className="group flex min-h-[68px] items-center gap-3 rounded-2xl bg-card px-4 py-3.5 shadow-sm transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-inset"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-[11px] font-extrabold text-muted-foreground shadow-inset">
                {prodi.code.slice(0, 3)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-foreground group-hover:text-indigo-700">
                  {prodi.name}
                </span>
                <span className="mt-0.5 block text-xs text-subtle">
                  Jenjang {JENJANG_LABEL[prodi.jenjang]}
                </span>
              </span>
              <ArrowUpRight
                className="size-4 shrink-0 text-faint transition-colors group-hover:text-indigo-600"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 max-w-2xl text-xs leading-relaxed text-subtle">
        Daftar prodi mengikuti struktur resmi universitas; materi kuliahnya
        diisi oleh mahasiswa.
      </p>
    </PageContainer>
  );
}
