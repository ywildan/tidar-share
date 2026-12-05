import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getFaculties } from "@/lib/queries";
import { ProposeCourseForm } from "@/components/courses/propose-course-form";
import { Alert } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Usulkan Mata Kuliah" };

export default async function ProposeCoursePage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <Alert variant="warning" title="Backend belum terhubung">
          Lengkapi konfigurasi Supabase untuk melanjutkan.
        </Alert>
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
    <PageContainer className="max-w-lg">
      <PageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard" },
          { label: "Usulkan mata kuliah" },
        ]}
        title="Usulkan mata kuliah"
        description="Gunakan bila matkul yang ingin kamu unggahi belum terdaftar. Moderator prodi meninjau usulan sebelum materi bisa menempel."
      />

      <div className="mt-6 rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <ProposeCourseForm prodiOptions={prodiOptions} />
      </div>
    </PageContainer>
  );
}
