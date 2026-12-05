import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getFaculties } from "@/lib/queries";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Panel Admin" };

export default async function AdminPage() {
  if (!isSupabaseConfigured()) redirect("/masuk");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/masuk?next=/admin");

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <h1 className="text-h1 font-extrabold text-foreground">Akses admin diperlukan</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Halaman ini hanya untuk admin TidarShare.
        </p>
        <Link href="/" className={buttonVariants({ variant: "secondary" }) + " mt-5"}>
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  const [
    { count: users },
    { count: published },
    { count: pending },
    { count: reports },
    faculties,
    { data: moderators },
  ] = await Promise.all([
    supabase.from("users").select("id", { count: "exact", head: true }),
    supabase.from("materials").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("materials").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    getFaculties(),
    supabase
      .from("users")
      .select("id, display_name, role, prodi:prodis(name)")
      .in("role", ["moderator", "admin"]),
  ]);

  const agingCutoff = new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString();
  const { count: aging } = await supabase
    .from("materials")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending")
    .lt("created_at", agingCutoff);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Kelola"
        title="Panel admin"
        description="Statistik global dan pengelolaan katalog TidarShare."
        actions={
          <Link href="/moderasi" className={buttonVariants({ variant: "secondary" })}>
            Buka moderasi
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Pengguna", value: String(users ?? 0) },
          { label: "Materi tayang", value: String(published ?? 0) },
          { label: "Menunggu review", value: String(pending ?? 0) },
          { label: "Laporan terbuka", value: String(reports ?? 0) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-card px-4 py-3.5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              {stat.label}
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {Number(aging ?? 0) > 0 ? (
        <Alert variant="warning" className="mt-4">
          <p>
            {aging} materi menunggu lebih dari 72 jam. Tinjau antrean{" "}
            <Link href="/moderasi" className="font-semibold underline">
              moderasi
            </Link>
            .
          </p>
        </Alert>
      ) : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-[15px] font-bold text-foreground">Struktur akademik</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {faculties.length} fakultas ·{" "}
            {faculties.reduce((a, f) => a + f.prodis.length, 0)} prodi
          </p>
          <ul className="mt-3 text-sm">
            {faculties.map((f) => (
              <li key={f.code} className="flex items-center justify-between gap-2 border-b border-white/60 py-2.5 last:border-b-0">
                <span className="font-medium">{f.name}</span>
                <span className="shrink-0 text-muted-foreground">{f.prodis.length} prodi</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            CRUD fakultas/prodi/matkul dikelola lewat Supabase Table Editor pada
            Sprint 1; UI khusus menyusul.
          </p>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-[15px] font-bold text-foreground">Moderator &amp; admin</h2>
          <ul className="mt-3 text-sm">
            {(moderators ?? []).map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 border-b border-white/60 py-2.5 last:border-b-0">
                <span className="font-medium">{m.display_name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {(m.prodi as unknown as { name: string } | null)?.name ?? "—"} · {m.role}
                </span>
              </li>
            ))}
            {(moderators ?? []).length === 0 ? (
              <li className="py-2.5 text-muted-foreground">Belum ada moderator.</li>
            ) : null}
          </ul>
        </Card>
      </div>
    </PageContainer>
  );
}

