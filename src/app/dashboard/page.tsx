import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MATERIAL_TYPE_LABEL, type MaterialType } from "@/lib/catalog";
import { markNotificationsRead } from "@/lib/actions/engagement";
import { formatCount } from "@/lib/utils";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard Kontributor" };

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  published: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-900",
  removed: "bg-stone-200 text-stone-800",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu review",
  published: "Tayang",
  rejected: "Ditolak",
  removed: "Diturunkan",
};

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) redirect("/masuk");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk?next=/dashboard");

  const [{ data: profile }, { data: materials }, { data: saved }, { data: notifs }] = await Promise.all([
    supabase.from("users").select("display_name, role, points, prodi_id").eq("id", user.id).maybeSingle(),
    supabase
      .from("materials")
      .select("id, title, type, status, rejection_reason, download_count, like_count, created_at")
      .eq("uploader_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("bookmarks")
      .select("created_at, material:materials(id, title, type, status)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("notifications")
      .select("id, type, payload, is_read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  if (!profile) redirect("/lengkapi-profil");

  const rows = materials ?? [];
  const published = rows.filter((m) => m.status === "published");
  const totalDownloads = published.reduce(
    (acc, m) => acc + Number(m.download_count ?? 0),
    0,
  );
  const totalLikes = published.reduce(
    (acc, m) => acc + Number(m.like_count ?? 0),
    0,
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Halo, {profile.display_name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ringkasan kontribusi dan status materimu.
          </p>
        </div>
        <Link
          href="/unggah"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          + Bagikan materi
        </Link>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Materi tayang" value={String(published.length)} />
        <Stat label="Menunggu review" value={String(rows.filter((m) => m.status === "pending").length)} />
        <Stat label="Total unduhan" value={formatCount(totalDownloads)} />
        <Stat label="Total suka" value={formatCount(totalLikes)} />
      </dl>

      <h2 className="mt-10 text-lg font-semibold tracking-tight">Materi saya</h2>

      {rows.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Belum ada materi. Unggah rangkuman pertamamu dan bantu juniormu.
          </p>
          <Link
            href="/unggah"
            className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Unggah materi
          </Link>
        </div>
      ) : (
        <ul className="mt-3 divide-y rounded-xl border bg-card">
          {rows.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{m.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type} ·{" "}
                  {formatCount(m.download_count)} unduhan ·{" "}
                  {formatCount(m.like_count)} suka
                  {m.rejection_reason ? ` · alasan: ${m.rejection_reason}` : ""}
                </p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  STATUS_STYLE[m.status] ?? "bg-muted text-foreground"
                }`}
              >
                {STATUS_LABEL[m.status] ?? m.status}
              </span>
              {m.status === "published" ? (
                <Link
                  href={`/materi/${m.id}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Lihat
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold tracking-tight">Disimpan</h2>
          {(saved ?? []).length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed bg-card p-6 text-sm text-muted-foreground">
              Belum ada materi tersimpan. Tekan “Simpan” pada halaman materi.
            </div>
          ) : (
            <ul className="mt-3 divide-y rounded-xl border bg-card">
              {(saved ?? []).map((b) => {
                const m = b.material as unknown as
                  | { id: string; title: string; type: string; status: string }
                  | null;
                if (!m) return null;
                return (
                  <li key={m.id} className="flex items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{m.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type}
                        {m.status !== "published" ? " · tidak tersedia" : ""}
                      </p>
                    </div>
                    {m.status === "published" ? (
                      <Link href={`/materi/${m.id}`} className="text-sm font-medium text-primary hover:underline">
                        Buka
                      </Link>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight">Notifikasi</h2>
            {(notifs ?? []).some((n) => !n.is_read) ? (
              <form action={markNotificationsRead}>
                <button
                  type="submit"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Tandai semua dibaca
                </button>
              </form>
            ) : null}
          </div>
          {(notifs ?? []).length === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed bg-card p-6 text-sm text-muted-foreground">
              Belum ada notifikasi.
            </div>
          ) : (
            <ul className="mt-3 divide-y rounded-xl border bg-card">
              {(notifs ?? []).map((n) => {
                const p = (n.payload ?? {}) as Record<string, unknown>;
                return (
                  <li key={n.id} className="p-4">
                    <p className="text-sm font-medium">
                      {NOTIF_LABEL[n.type] ?? n.type}
                      {!n.is_read ? (
                        <span className="ml-2 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          baru
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {typeof p.title === "string" ? p.title : ""}
                      {typeof p.reason === "string" ? ` · alasan: ${p.reason}` : ""}
                      {typeof p.message === "string" ? ` · ${p.message}` : ""}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {new Date(n.created_at).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

const NOTIF_LABEL: Record<string, string> = {
  material_approved: "Materi disetujui",
  material_rejected: "Materi ditolak",
  material_removed: "Materi diturunkan",
  report_resolved: "Laporan selesai",
  course_approved: "Mata kuliah disetujui",
  course_rejected: "Mata kuliah ditolak",
  strike_issued: "Peringatan diterima",
  account_suspended: "Akun ditangguhkan",
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card px-4 py-3">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-xl font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
