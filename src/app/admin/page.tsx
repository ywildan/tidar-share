import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getFaculties } from "@/lib/queries";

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
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Akses admin diperlukan</h1>
        <Link href="/" className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
          ← Beranda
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Panel admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Statistik global dan pengelolaan katalog.
          </p>
        </div>
        <Link href="/moderasi" className="rounded-lg border bg-card px-3 py-2 text-sm font-medium hover:bg-muted">
          Buka moderasi
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Pengguna" value={String(users ?? 0)} />
        <Stat label="Materi tayang" value={String(published ?? 0)} />
        <Stat label="Menunggu review" value={String(pending ?? 0)} />
        <Stat label="Laporan terbuka" value={String(reports ?? 0)} />
      </dl>

      {Number(aging ?? 0) > 0 ? (
        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          {aging} materi menunggu lebih dari 72 jam. Tinjau antrean{" "}
          <Link href="/moderasi" className="font-medium underline">moderasi</Link>.
        </div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Struktur akademik</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {faculties.length} fakultas ·{" "}
            {faculties.reduce((a, f) => a + f.prodis.length, 0)} prodi
          </p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {faculties.map((f) => (
              <li key={f.code} className="flex justify-between gap-2">
                <span>{f.name}</span>
                <span className="text-muted-foreground">{f.prodis.length} prodi</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            CRUD fakultas/prodi/matkul dikelola lewat Supabase Table Editor pada
            Sprint 1; UI khusus menyusul.
          </p>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Moderator &amp; admin</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {(moderators ?? []).map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2">
                <span>{m.display_name}</span>
                <span className="text-xs text-muted-foreground">
                  {(m.prodi as unknown as { name: string } | null)?.name ?? "—"} · {m.role}
                </span>
              </li>
            ))}
            {(moderators ?? []).length === 0 ? (
              <li className="text-muted-foreground">Belum ada moderator.</li>
            ) : null}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
