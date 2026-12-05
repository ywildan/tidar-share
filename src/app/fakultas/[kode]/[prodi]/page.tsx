import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import {
  getCoursesByProdi,
  getFaculty,
  getGeneralCourses,
  type CourseRow,
} from "@/lib/queries";
import { JENJANG_LABEL } from "@/lib/catalog";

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
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Beranda
        </Link>
        <span className="mx-2">/</span>
        <Link href="/fakultas" className="hover:text-foreground hover:underline">
          Fakultas
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/fakultas/${faculty.code.toLowerCase()}`}
          className="hover:text-foreground hover:underline"
        >
          {faculty.shortName}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{found.name}</span>
      </nav>

      <header className="mt-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {found.name}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {faculty.name} · Jenjang {JENJANG_LABEL[found.jenjang]}
        </p>
      </header>

      {general.length > 0 && (
        <section className="mt-8">
          <h2 className="text-base font-semibold tracking-tight">
            Mata kuliah umum
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Berlaku lintas program studi.
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {general.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-base font-semibold tracking-tight">
          Mata kuliah per semester
        </h2>

        {!hasAnyCourse ? (
          <EmptyCourses prodiName={found.name} />
        ) : (
          <div className="mt-4 space-y-6">
            {Array.from({ length: 8 }, (_, i) => i + 1).map((semester) => {
              const rows = courses[semester] ?? [];
              if (rows.length === 0) return null;
              return (
                <div key={semester}>
                  <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                    Semester {semester}
                  </h3>
                  <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {rows.map((course) => (
                      <li key={course.id}>
                        <CourseCard course={course} />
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

function CourseCard({ course }: { course: CourseRow }) {
  return (
    <Link
      href={`/materi?matkul=${course.id}`}
      className="flex h-full items-start gap-3 rounded-lg border bg-card p-3.5 shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/40"
    >
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary">
        <BookOpen className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium leading-snug">
          {course.name}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
          <span>Semester {course.semester}</span>
          {course.sks ? <span>· {course.sks} SKS</span> : null}
          <span>
            · {course.material_count > 0
              ? `${course.material_count} materi`
              : "belum ada materi"}
          </span>
        </span>
      </span>
    </Link>
  );
}

function EmptyCourses({ prodiName }: { prodiName: string }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed bg-card p-8 text-center">
      <BookOpen className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
      <h3 className="mt-3 font-semibold">Katalog mata kuliah belum diisi</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
        Mata kuliah {prodiName} belum didaftarkan oleh moderator. Kamu bisa
        mengusulkan mata kuliah saat mengunggah materi pertama.
      </p>
      <Link
        href="/usulkan-matkul"
        className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        Usulkan mata kuliah
      </Link>
    </div>
  );
}
