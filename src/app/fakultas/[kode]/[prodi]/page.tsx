import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, BookOpen } from "lucide-react";
import {
  getCoursesByProdi,
  getFaculty,
  getGeneralCourses,
  type CourseRow,
} from "@/lib/queries";
import { JENJANG_LABEL } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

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
    <PageContainer>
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
        eyebrow={faculty.shortName}
        title={found.name}
        description={`${faculty.name} · Jenjang ${JENJANG_LABEL[found.jenjang]} · ${coursesCount(courses) + general.length} mata kuliah terdaftar`}
        actions={
          <Link href={`/materi?matkul=&fakultas=${faculty.code.toLowerCase()}`} className={buttonVariants({ variant: "secondary" })}>
            Cari materi prodi ini
          </Link>
        }
      />

      {general.length > 0 && (
        <section className="mt-8">
          <h2 className="text-[15px] font-bold text-foreground">Mata kuliah umum</h2>
          <p className="mt-0.5 text-xs text-subtle">
            Berlaku lintas program studi.
          </p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {general.map((course) => (
              <li key={course.id}>
                <CourseRow course={course} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-[15px] font-bold text-foreground">Mata kuliah per semester</h2>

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
          <div className="mt-4 space-y-6">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((semester) => {
              const rows = courses[semester] ?? [];
              if (rows.length === 0) return null;
              return (
                <div key={semester}>
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-faint">
                    <span className="h-[3px] w-6 rounded-full bg-background shadow-inset" aria-hidden />
                    Semester {semester}
                  </h3>
                  <ul className="mt-2 grid gap-3 sm:grid-cols-2">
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
    </PageContainer>
  );
}

function coursesCount(courses: Record<number, CourseRow[]>): number {
  return Object.values(courses).reduce((acc, rows) => acc + rows.length, 0);
}

function CourseRow({ course }: { course: CourseRow }) {
  return (
    <Link
      href={`/materi?matkul=${course.id}`}
      className="group flex min-h-[64px] items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-sm transition-[box-shadow,transform] hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:shadow-inset"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium group-hover:text-primary-strong group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
          {course.name}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-subtle">
          <Badge variant="secondary">Sem {course.semester}</Badge>
          {course.sks ? <span>{course.sks} SKS</span> : null}
          {course.material_count > 0 ? (
            <span className="font-semibold text-teal">
              {course.material_count} materi
            </span>
          ) : (
            <span className="text-faint">belum ada materi</span>
          )}
        </span>
      </span>
      <ArrowUpRight
        className="size-4 shrink-0 text-faint transition-colors group-hover:text-indigo-600"
        aria-hidden
      />
    </Link>
  );
}
