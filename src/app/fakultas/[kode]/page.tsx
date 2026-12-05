import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getFaculty } from "@/lib/queries";
import { JENJANG_LABEL, catalog } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";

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

      <h2 className="mt-10 font-sans text-h2 font-extrabold tracking-tight text-primary">Program studi</h2>
      <ul className="mt-4 divide-y rounded-lg border bg-card">
        {faculty.prodis.map((prodi) => (
          <li key={prodi.code}>
            <Link
              href={`/fakultas/${faculty.code.toLowerCase()}/${prodi.code.toLowerCase()}`}
              className="group flex min-h-11 items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-muted/60 sm:px-5"
            >
              <span className="min-w-0 truncate font-medium group-hover:text-primary-strong group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
                {prodi.name}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <Badge variant="outline">{JENJANG_LABEL[prodi.jenjang]}</Badge>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">
        Daftar prodi di atas mengikuti struktur resmi universitas; materi
        kuliahnya diisi oleh mahasiswa.
      </p>
    </div>
  );
}
