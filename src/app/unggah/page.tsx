import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { UploadForm } from "@/components/upload/upload-form";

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
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <h1 className="text-xl font-semibold">Akun belum aktif</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Verifikasi email kampus diperlukan sebelum mengunggah.
        </p>
        <Link href="/dashboard" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
          ← Dashboard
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

      <h1 className="mt-4 text-2xl font-bold tracking-tight">Bagikan materi</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Materi akan ditinjau moderator prodi sebelum tayang.
      </p>

      {courses.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed bg-card p-8 text-center">
          <h2 className="font-semibold">Belum ada mata kuliah terdaftar</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Kamu bisa mengusulkan mata kuliah baru. Setelah disetujui moderator,
            materi langsung menempel ke matkul tersebut.
          </p>
          <Link
            href="/usulkan-matkul"
            className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Usulkan mata kuliah
          </Link>
        </div>
      ) : (
        <div className="mt-6">
          <UploadForm courses={courses} />
        </div>
      )}
    </div>
  );
}
