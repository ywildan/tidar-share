import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getFaculties } from "@/lib/queries";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatStrip } from "@/components/ui/stat-strip";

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
        <h1 className="font-sans text-h1 font-extrabold tracking-tight text-primary">Akses admin diperlukan</h1>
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
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <PageHeader
        title="Panel admin"
        description="Statistik global dan pengelolaan katalog TidarShare."
        actions={
          <Link href="/moderasi" className={buttonVariants({ variant: "secondary" })}>
            Buka moderasi
          </Link>
        }
      />

      <StatStrip
        className="mt-6"
        items={[
          { label: "Pengguna", value: String(users ?? 0) },
          { label: "Materi tayang", value: String(published ?? 0) },
          { label: "Menunggu review", value: String(pending ?? 0) },
          { label: "Laporan terbuka", value: String(reports ?? 0) },
        ]}
      />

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

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-h3 font-semibold">Struktur akademik</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {faculties.length} fakultas ·{" "}
            {faculties.reduce((a, f) => a + f.prodis.length, 0)} prodi
          </p>
          <ul className="mt-3 divide-y text-sm">
            {faculties.map((f) => (
              <li key={f.code} className="flex items-center justify-between gap-2 py-2.5">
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
          <h2 className="text-h3 font-semibold">Moderator &amp; admin</h2>
          <ul className="mt-3 divide-y text-sm">
            {(moderators ?? []).map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 py-2.5">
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
    </div>
  );
}

