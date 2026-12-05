import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";
import {
  getCoursesByProdi,
  getFaculty,
  getGeneralCourses,
  type CourseRow,
} from "@/lib/queries";
import { JENJANG_LABEL } from "@/lib/catalog";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

type Props = { params: Promise<{ kode: string; prodi: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kode, prodi } = await params;
  const faculty = await getFaculty(kode);
  const found = faculty?.prodis.find(
    (p) => p.code.toLowerCase() === prodi.toLowerCase(),
  );
  if (!faculty || !found) return { title: "Prodi tidak ditemukan" };
  return {
    title: `${found.name} — ${faculty.shortName}`,
    description: `Mata kuliah dan materi ${found.name} Universitas Tidar per semester.`,
  };
}

export default async function ProdiPage({ params }: Props) {
  const { kode, prodi } = await params;
  const faculty = await getFaculty(kode);
  const found = faculty?.prodis.find(
    (p) => p.code.toLowerCase() === prodi.toLowerCase(),
  );
  if (!faculty || !found) notFound();

  const [courses, general] = await Promise.all([
    getCoursesByProdi(found.id),
    getGeneralCourses(),
  ]);

  const hasAnyCourse =
    Object.keys(courses).length > 0 || general.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: "Fakultas", href: "/fakultas" },
          {
            label: faculty.shortName,
            href: `/fakultas/${faculty.code.toLowerCase()}`,
          },
          { label: found.name },
        ]}
        title={found.name}
        description={`${faculty.name} · Jenjang ${JENJANG_LABEL[found.jenjang]}`}
      />

      {general.length > 0 && (
        <section className="mt-10">
          <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Mata kuliah umum</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Berlaku lintas program studi.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {general.map((course) => (
              <li key={course.id}>
                <CourseRow course={course} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Mata kuliah per semester</h2>

        {!hasAnyCourse ? (
          <EmptyState
            className="mt-4"
            icon={BookOpen}
            title="Katalog mata kuliah belum diisi"
            description={`Mata kuliah ${found.name} belum didaftarkan oleh moderator. Kamu bisa mengusulkan mata kuliah saat mengunggah materi pertama.`}
          >
            <Link
              href="/usulkan-matkul"
              className={buttonVariants({ variant: "primary" })}
            >
              Usulkan mata kuliah
            </Link>
          </EmptyState>
        ) : (
          <div className="mt-4 space-y-8">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((semester) => {
              const rows = courses[semester] ?? [];
              if (rows.length === 0) return null;
              return (
                <div key={semester}>
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    Semester {semester}
                  </h3>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {rows.map((course) => (
                      <li key={course.id}>
                        <CourseRow course={course} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function CourseRow({ course }: { course: CourseRow }) {
  return (
    <Link
      href={`/materi?matkul=${course.id}`}
      className="group flex min-h-11 items-center gap-3 rounded-lg border bg-card px-4 py-3.5 transition-colors hover:bg-muted/60"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium group-hover:text-primary-strong group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
          {course.name}
        </span>
        <span className="mt-0.5 block text-xs text-muted-foreground">
          Semester {course.semester}
          {course.sks ? ` · ${course.sks} SKS` : ""}
          {course.material_count > 0
            ? ` · ${course.material_count} materi`
            : " · belum ada materi"}
        </span>
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
    </Link>
  );
}
