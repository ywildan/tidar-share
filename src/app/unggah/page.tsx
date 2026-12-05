import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { BookOpen } from "lucide-react";
import { UploadForm } from "@/components/upload/upload-form";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Bagikan Materi" };

export default async function UploadPage() {
  if (!isSupabaseConfigured()) redirect("/masuk");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk?next=/unggah");

  const { data: profile } = await supabase
    .from("users")
    .select("is_verified, status, prodi_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) redirect("/lengkapi-profil");

  if (!profile.is_verified || profile.status !== "active") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <h1 className="font-sans text-h1 font-extrabold tracking-tight text-primary">Akun belum aktif</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Verifikasi email kampus (@students.untidar.ac.id) diperlukan sebelum
          mengunggah materi. Akun yang ditangguhkan juga tidak dapat mengunggah
          sampai batasnya selesai.
        </p>
        <Link href="/dashboard" className={buttonVariants({ variant: "secondary" }) + " mt-5"}>
          Ke dashboard
        </Link>
      </div>
    );
  }

  // Matkul dari prodi user + matkul umum.
  const [{ data: ownCourses }, { data: generalCourses }] = await Promise.all([
    supabase
      .from("courses")
      .select("id, name, semester, prodi_id")
      .eq("prodi_id", profile.prodi_id)
      .eq("status", "approved")
      .order("semester")
      .order("name"),
    supabase
      .from("courses")
      .select("id, name, semester, prodi_id")
      .eq("is_general", true)
      .eq("status", "approved")
      .order("name"),
  ]);

  const courses = [...(generalCourses ?? []), ...(ownCourses ?? [])];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/dashboard" className="hover:text-foreground hover:underline">
          Dashboard
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Bagikan materi</span>
      </nav>

      <PageHeader
        className="mt-3"
        title="Bagikan materi"
        description="Materi akan ditinjau moderator prodimu sebelum tayang. Pastikan berkas adalah karya sendiri atau yang kamu punya izin membagikannya."
      />

      {courses.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={BookOpen}
          title="Belum ada mata kuliah terdaftar"
          description="Kamu bisa mengusulkan mata kuliah baru. Setelah disetujui moderator, materi langsung menempel ke mata kuliah tersebut."
        >
          <Link href="/usulkan-matkul" className={buttonVariants({ variant: "primary" })}>
            Usulkan mata kuliah
          </Link>
        </EmptyState>
      ) : (
        <div className="mt-6">
          <UploadForm courses={courses} />
        </div>
      )}
    </div>
  );
}
