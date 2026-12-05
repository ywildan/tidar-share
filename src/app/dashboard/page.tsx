import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { Ban, Check, Clock, Upload, X } from "lucide-react";
import {
  MATERIAL_TYPE_LABEL,
  REJECTION_REASONS,
  type MaterialType,
} from "@/lib/catalog";
import { markNotificationsRead } from "@/lib/actions/engagement";
import { formatCount } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatStrip } from "@/components/ui/stat-strip";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard Kontributor" };

const STATUS_META: Record<
  string,
  { variant: "warning" | "success" | "danger" | "secondary"; label: string; Icon: typeof Clock }
> = {
  pending: { variant: "warning", label: "Menunggu review", Icon: Clock },
  published: { variant: "success", label: "Tayang", Icon: Check },
  rejected: { variant: "danger", label: "Ditolak", Icon: X },
  removed: { variant: "secondary", label: "Diturunkan", Icon: Ban },
};

const REJECTION_LABEL: Record<string, string> = Object.fromEntries(
  REJECTION_REASONS.map((r) => [r.value, r.label]),
);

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
      <PageHeader
        title={`Halo, ${profile.display_name}`}
        description="Ringkasan kontribusi, status materi, simpanan, dan notifikasi akunmu."
        actions={
          <Link href="/unggah" className={buttonVariants({ variant: "primary" })}>
            <Upload className="size-4" aria-hidden />
            Bagikan materi
          </Link>
        }
      />

      <StatStrip
        className="mt-6"
        items={[
          { label: "Materi tayang", value: String(published.length) },
          {
            label: "Menunggu review",
            value: String(rows.filter((m) => m.status === "pending").length),
          },
          { label: "Total unduhan", value: formatCount(totalDownloads) },
          { label: "Total suka", value: formatCount(totalLikes) },
        ]}
      />

      <h2 className="mt-10 font-sans text-h2 font-extrabold tracking-tight text-primary">Materi saya</h2>

      {rows.length === 0 ? (
        <EmptyState
          className="mt-3"
          icon={Upload}
          title="Belum ada materi"
          description="Unggah rangkuman, slide, atau catatan pertamamu agar junior di prodimu bisa memanfaatkannya."
        >
          <Link href="/unggah" className={buttonVariants({ variant: "primary" })}>
            Bagikan materi pertama
          </Link>
        </EmptyState>
      ) : (
        <ul className="mt-3 divide-y rounded-lg border bg-card">
          {rows.map((m) => {
            const meta = STATUS_META[m.status] ?? {
              variant: "secondary" as const,
              label: m.status,
              Icon: Clock,
            };
            const StatusIcon = meta.Icon;
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{m.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type} ·{" "}
                    {formatCount(m.download_count)} unduhan ·{" "}
                    {formatCount(m.like_count)} suka ·{" "}
                    {new Date(m.created_at).toLocaleDateString("id-ID", {
                      dateStyle: "medium",
                    })}
                  </p>
                  {m.rejection_reason ? (
                    <p className="mt-0.5 text-xs font-medium text-danger">
                      {meta.label}: {REJECTION_LABEL[m.rejection_reason] ?? m.rejection_reason}
                    </p>
                  ) : null}
                </div>
                <Badge variant={meta.variant}>
                  <StatusIcon aria-hidden />
                  {meta.label}
                </Badge>
                {m.status === "published" ? (
                  <Link
                    href={`/materi/${m.id}`}
                    aria-label={`Buka materi ${m.title}`}
                    className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-primary-strong hover:underline sm:min-h-9"
                  >
                    Buka materi
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Disimpan</h2>
          {(saved ?? []).length === 0 ? (
            <div className="mt-3 rounded-lg border border-dashed bg-card p-6 text-sm leading-relaxed text-muted-foreground">
              Belum ada materi tersimpan. Tekan tombol{" "}
              <strong className="font-semibold text-foreground">Simpan</strong>{" "}
              pada halaman materi untuk menemukannya kembali di sini.
            </div>
          ) : (
            <ul className="mt-3 divide-y rounded-lg border bg-card">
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
                      <Link
                        href={`/materi/${m.id}`}
                        aria-label={`Buka materi ${m.title}`}
                        className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2 text-sm font-semibold text-primary-strong hover:underline sm:min-h-9"
                      >
                        Buka materi
                      </Link>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-sans text-h2 font-extrabold tracking-tight text-primary">Notifikasi</h2>
            {(notifs ?? []).some((n) => !n.is_read) ? (
              <form action={markNotificationsRead}>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-primary-strong hover:underline sm:min-h-9"
                >
                  Tandai semua dibaca
                </button>
              </form>
            ) : null}
          </div>
          {(notifs ?? []).length === 0 ? (
            <div className="mt-3 rounded-lg border border-dashed bg-card p-6 text-sm leading-relaxed text-muted-foreground">
              Belum ada notifikasi. Status materi dan laporanmu akan muncul
              di sini.
            </div>
          ) : (
            <ul className="mt-3 divide-y rounded-lg border bg-card">
              {(notifs ?? []).map((n) => {
                const p = (n.payload ?? {}) as Record<string, unknown>;
                return (
                  <li key={n.id} className="p-4">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                      {NOTIF_LABEL[n.type] ?? n.type}
                      {!n.is_read ? <Badge variant="primary">Baru</Badge> : null}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {typeof p.title === "string" ? p.title : ""}
                      {typeof p.reason === "string"
                        ? ` · alasan: ${REJECTION_LABEL[p.reason] ?? p.reason}`
                        : ""}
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

