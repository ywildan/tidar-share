import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getFaculties } from "@/lib/queries";
import { ProposeCourseForm } from "@/components/courses/propose-course-form";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Usulkan Mata Kuliah" };

export default async function ProposeCoursePage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Backend belum terhubung</h1>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk?next=/usulkan-matkul");

  const faculties = await getFaculties();
  const prodiOptions = faculties.flatMap((f) =>
    f.prodis.map((p) => ({ id: p.id, label: `${p.name} — ${f.shortName}` })),
  );

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-foreground hover:underline">Dashboard</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Usulkan mata kuliah</span>
      </nav>

      <h1 className="mt-4 text-2xl font-bold tracking-tight">Usulkan mata kuliah</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Gunakan bila matkul yang ingin kamu unggahi belum terdaftar. Moderator
        prodi meninjau usulan sebelum materi bisa menempel.
      </p>

      <div className="mt-6 rounded-xl border bg-card p-6 shadow-sm">
        <ProposeCourseForm prodiOptions={prodiOptions} />
      </div>
    </div>
  );
}
