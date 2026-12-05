import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MATERIAL_TYPE_LABEL, type MaterialType } from "@/lib/catalog";
import { ModerationQueue } from "@/components/moderation/moderation-queue";
import { PageHeader } from "@/components/ui/page-header";
import { buttonVariants } from "@/components/ui/button";
import { PageContainer } from "@/components/shell/page-container";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Moderasi" };

export default async function ModerationPage() {
  if (!isSupabaseConfigured()) redirect("/masuk");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk?next=/moderasi");

  const { data: profile } = await supabase
    .from("users")
    .select("role, prodi_id, display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || (profile.role !== "moderator" && profile.role !== "admin")) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <h1 className="text-h1 font-extrabold text-foreground">Akses terbatas</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Halaman ini hanya untuk moderator dan admin. Jika kamu moderator
          prodi, masuk dengan akun yang sudah ditetapkan oleh admin.
        </p>
        <Link href="/" className={buttonVariants({ variant: "secondary" }) + " mt-5"}>
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const { data: queue } = await supabase
    .from("materials")
    .select(
      "id, title, description, type, academic_year, semester, lecturer_name, created_at, file_name_original, uploader_id, course:courses(id, name, prodi_id)",
    )
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  // Profil pengunggah diambil terpisah (view publik tidak disematkan).
  const uploaderIds = [...new Set((queue ?? []).map((m) => m.uploader_id))];
  const { data: profiles } = uploaderIds.length
    ? await supabase
        .from("public_profiles")
        .select("id, display_name, angkatan")
        .in("id", uploaderIds)
    : { data: [] as { id: string; display_name: string; angkatan: number }[] };

  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

  const { data: reports } = await supabase
    .from("reports")
    .select("id, reason, note, created_at, material:materials(id, title, status)")
    .eq("status", "open")
    .order("created_at", { ascending: true });

  const { data: pendingCourses } = await supabase
    .from("courses")
    .select("id, name, semester, created_at, prodi:prodis(name, code)")
    .eq("status", "pending")
    .order("created_at");

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Kelola"
        title="Moderasi"
        description={`${profile.display_name} · ${profile.role === "admin" ? "Admin" : "Moderator prodi"}. Tinjau materi yang menunggu, tangani laporan, dan setujui usulan mata kuliah.`}
        actions={
          profile.role === "admin" ? (
            <Link href="/admin" className={buttonVariants({ variant: "secondary" })}>
              Panel admin
            </Link>
          ) : null
        }
      />

      <ModerationQueue
        items={(queue ?? []).map((m) => ({
          id: m.id,
          title: m.title,
          description: m.description,
          type: MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type,
          academicYear: m.academic_year,
          semester: m.semester,
          lecturerName: m.lecturer_name,
          fileName: m.file_name_original,
          createdAt: m.created_at,
          uploaderName: profileById.get(m.uploader_id)?.display_name ?? "Anonim",
          uploaderAngkatan: profileById.get(m.uploader_id)?.angkatan ?? null,
          courseName: (m.course as unknown as { name: string } | null)?.name ?? "—",
        }))}
        reports={(reports ?? []).map((r) => ({
          id: r.id,
          reason: r.reason,
          note: r.note,
          createdAt: r.created_at,
          materialId: (r.material as unknown as { id: string } | null)?.id ?? "",
          materialTitle: (r.material as unknown as { title: string } | null)?.title ?? "—",
        }))}
        pendingCourses={(pendingCourses ?? []).map((c) => ({
          id: c.id,
          name: c.name,
          semester: c.semester,
          prodiName: (c.prodi as unknown as { name: string } | null)?.name ?? "—",
          createdAt: c.created_at,
        }))}
      />
    </PageContainer>
  );
}
