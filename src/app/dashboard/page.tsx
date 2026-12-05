import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { Ban, Bookmark, Check, Clock, Upload, X } from "lucide-react";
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
import { PageContainer } from "@/components/shell/page-container";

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
    <PageContainer>
      <PageHeader
        eyebrow="Ruang kerja"
        title={`Halo, ${profile.display_name}`}
        description="Ringkasan kontribusi, status materi, simpanan, dan notifikasi akunmu."
        actions={
          <Link href="/unggah" className={buttonVariants({ variant: "primary" })}>
            <Upload className="size-4" aria-hidden />
            Bagikan materi
          </Link>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Materi tayang", value: String(published.length) },
          {
            label: "Menunggu review",
            value: String(rows.filter((m) => m.status === "pending").length),
          },
          { label: "Total unduhan", value: formatCount(totalDownloads) },
          { label: "Total suka", value: formatCount(totalLikes) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-card px-4 py-3.5 shadow-sm"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              {stat.label}
            </p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <section className="overflow-hidden rounded-2xl bg-card shadow-sm">
            <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-4">
              <h2 className="text-[15px] font-bold text-foreground">Materi saya</h2>
              <span className="text-xs text-subtle">{rows.length} total</span>
            </div>

            {rows.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  icon={Upload}
                  title="Belum ada materi"
                  description="Unggah rangkuman, slide, atau catatan pertamamu agar junior di prodimu bisa memanfaatkannya."
                  className="border-0 bg-transparent px-2 py-4"
                >
                  <Link href="/unggah" className={buttonVariants({ variant: "primary" })}>
                    Bagikan materi pertama
                  </Link>
                </EmptyState>
              </div>
            ) : (
              <ul className="mx-2 mb-2 rounded-xl bg-background py-1 shadow-inset">
                {rows.map((m) => {
                  const meta = STATUS_META[m.status] ?? {
                    variant: "secondary" as const,
                    label: m.status,
                    Icon: Clock,
                  };
                  const StatusIcon = meta.Icon;
                  return (
                    <li key={m.id} className="flex flex-wrap items-center gap-3 rounded-lg px-3 py-3 transition-shadow hover:bg-card hover:shadow-raised">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {m.title}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-subtle">
                          {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type} ·{" "}
                          {formatCount(m.download_count)} unduhan ·{" "}
                          {formatCount(m.like_count)} suka ·{" "}
                          {new Date(m.created_at).toLocaleDateString("id-ID", {
                            dateStyle: "medium",
                          })}
                        </p>
                        {m.rejection_reason ? (
                          <p className="mt-0.5 text-xs font-medium text-danger">
                            {meta.label}:{" "}
                            {REJECTION_LABEL[m.rejection_reason] ?? m.rejection_reason}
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
                          className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-indigo-700 hover:underline sm:min-h-9"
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

          <section
            id="disimpan"
            className="scroll-mt-20 overflow-hidden rounded-2xl bg-card shadow-sm"
          >
            <div className="flex items-center gap-2 px-5 pb-2 pt-4">
              <Bookmark className="size-4 text-indigo-600" aria-hidden />
              <h2 className="text-[15px] font-bold text-foreground">Disimpan</h2>
            </div>
            {(saved ?? []).length === 0 ? (
              <p className="px-5 py-4 text-small leading-relaxed text-subtle">
                Belum ada materi tersimpan. Tekan tombol{" "}
                <strong className="font-semibold text-foreground">Simpan</strong>{" "}
                pada halaman materi untuk menemukannya kembali di sini.
              </p>
            ) : (
              <ul className="mx-2 mb-2 rounded-xl bg-background py-1 shadow-inset">
                {(saved ?? []).map((b) => {
                  const m = b.material as unknown as
                    | { id: string; title: string; type: string; status: string }
                    | null;
                  if (!m) return null;
                  return (
                    <li key={m.id} className="flex items-center gap-3 rounded-lg px-3 py-3 transition-shadow hover:bg-card hover:shadow-raised">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">
                          {m.title}
                        </p>
                        <p className="text-xs text-subtle">
                          {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type}
                          {m.status !== "published" ? " · tidak tersedia" : ""}
                        </p>
                      </div>
                      {m.status === "published" ? (
                        <Link
                          href={`/materi/${m.id}`}
                          aria-label={`Buka materi ${m.title}`}
                          className="inline-flex min-h-11 shrink-0 items-center rounded-md px-2 text-sm font-semibold text-indigo-700 hover:underline sm:min-h-9"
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
        </div>

        <aside className="space-y-4">
          <section className="overflow-hidden rounded-2xl bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 pb-2 pt-4">
              <h2 className="text-[15px] font-bold text-foreground">Notifikasi</h2>
              {(notifs ?? []).some((n) => !n.is_read) ? (
                <form action={markNotificationsRead}>
                  <button
                    type="submit"
                    className="inline-flex min-h-9 items-center rounded-md px-2 text-xs font-bold text-indigo-700 hover:underline"
                  >
                    Tandai semua dibaca
                  </button>
                </form>
              ) : null}
            </div>
            {(notifs ?? []).length === 0 ? (
              <p className="px-5 py-4 text-small leading-relaxed text-subtle">
                Belum ada notifikasi. Status materi dan laporanmu akan muncul di
                sini.
              </p>
            ) : (
              <ul className="mx-2 mb-2 space-y-1 rounded-xl bg-background py-1 shadow-inset">
                {(notifs ?? []).map((n) => {
                  const p = (n.payload ?? {}) as Record<string, unknown>;
                  return (
                    <li key={n.id} className="rounded-lg px-3 py-2.5 transition-shadow hover:bg-card hover:shadow-raised">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                        {NOTIF_LABEL[n.type] ?? n.type}
                        {!n.is_read ? <Badge variant="primary">Baru</Badge> : null}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-subtle">
                        {typeof p.title === "string" ? p.title : ""}
                        {typeof p.reason === "string"
                          ? ` · alasan: ${REJECTION_LABEL[p.reason] ?? p.reason}`
                          : ""}
                        {typeof p.message === "string" ? ` · ${p.message}` : ""}
                      </p>
                      <p className="mt-1 text-[11px] text-faint">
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

          <div className="rounded-2xl bg-primary-soft p-5 shadow-sm">
            <p className="text-sm font-bold text-accent-foreground">
              Punya rangkuman yang belum dibagikan?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-accent-foreground/80">
              Satu unggahan bisa dipakai satu angkatan penuh. Moderator prodi
              meninjau sebelum tayang.
            </p>
            <Link
              href="/unggah"
              className={buttonVariants({ variant: "primary", size: "sm" }) + " mt-3"}
            >
              <Upload className="size-4" aria-hidden />
              Bagikan materi
            </Link>
          </div>
        </aside>
      </div>
    </PageContainer>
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
