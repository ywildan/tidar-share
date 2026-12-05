import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { searchMaterials } from "@/lib/queries";
import { MATERIAL_TYPES, MATERIAL_TYPE_LABEL, type MaterialType } from "@/lib/catalog";
import { formatCount } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Cari Materi",
  description:
    "Cari slide, rangkuman, soal ujian, dan laporan praktikum mahasiswa Universitas Tidar.",
};

type Props = {
  searchParams: Promise<{
    q?: string;
    type?: string;
    semester?: string;
    sort?: string;
    page?: string;
  }>;
};

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total, configured } = await searchMaterials({
    q: sp.q,
    type: sp.type,
    semester: sp.semester,
    sort: sp.sort,
    page,
  });
  const perPage = 20;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const hasFilter = Boolean(sp.q || sp.type || sp.semester || sp.sort);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Beranda
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Cari materi</span>
      </nav>

      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
        Cari materi kuliah
      </h1>

      <form className="mt-5 flex flex-col gap-3" role="search">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">
              Kata kunci
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={sp.q ?? ""}
              placeholder="Judul, mata kuliah, tag, atau nama dosen"
              className="h-11 w-full rounded-lg border bg-card pl-10 pr-4 text-sm shadow-sm placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Cari
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <SlidersHorizontal className="size-3.5" aria-hidden /> Filter
          </span>

          <label htmlFor="type" className="sr-only">
            Jenis materi
          </label>
          <select
            id="type"
            name="type"
            defaultValue={sp.type ?? ""}
            className="h-9 rounded-lg border bg-card px-2.5 text-sm"
          >
            <option value="">Semua jenis</option>
            {MATERIAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          <label htmlFor="semester" className="sr-only">
            Semester
          </label>
          <select
            id="semester"
            name="semester"
            defaultValue={sp.semester ?? ""}
            className="h-9 rounded-lg border bg-card px-2.5 text-sm"
          >
            <option value="">Semua semester</option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </select>

          <label htmlFor="sort" className="sr-only">
            Urutkan
          </label>
          <select
            id="sort"
            name="sort"
            defaultValue={sp.sort ?? ""}
            className="h-9 rounded-lg border bg-card px-2.5 text-sm"
          >
            <option value="">Terbaru</option>
            <option value="downloads">Paling diunduh</option>
            <option value="likes">Paling disukai</option>
          </select>
        </div>
      </form>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {configured
          ? `${total} materi ditemukan${sp.q ? ` untuk “${sp.q}”` : ""}.`
          : "Pencarian aktif setelah database Supabase terhubung."}
      </p>

      {!configured ? (
        <NotConfigured />
      ) : rows.length === 0 ? (
        <EmptyState hasFilter={hasFilter} />
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((m) => (
            <li key={m.id}>
              <Link
                href={`/materi/${m.id}`}
                className="block rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type}
                  </span>
                  {m.course ? (
                    <span className="text-xs text-muted-foreground">
                      {m.course.name} · Semester {m.semester}
                    </span>
                  ) : null}
                </div>
                <h2 className="mt-2 font-semibold leading-snug">{m.title}</h2>
                {m.description ? (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {m.description}
                  </p>
                ) : null}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span>{m.uploader?.display_name ?? "Anonim"}</span>
                  <span>TA {m.academic_year}</span>
                  {m.lecturer_name ? <span>{m.lecturer_name}</span> : null}
                  <span>{formatCount(m.download_count)} unduhan</span>
                  <span>{formatCount(m.like_count)} suka</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {configured && totalPages > 1 ? (
        <nav
          aria-label="Navigasi halaman"
          className="mt-8 flex items-center justify-center gap-2 text-sm"
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (p) =>
                p === 1 ||
                p === totalPages ||
                Math.abs(p - page) <= 1,
            )
            .map((p, idx, arr) => (
              <span key={p} className="flex items-center gap-2">
                {idx > 0 && arr[idx - 1] !== p - 1 ? (
                  <span className="text-muted-foreground">…</span>
                ) : null}
                <Link
                  href={buildHref(sp, p)}
                  aria-current={p === page ? "page" : undefined}
                  className={`rounded-md px-3 py-1.5 ${
                    p === page
                      ? "bg-primary text-primary-foreground"
                      : "border bg-card hover:bg-muted"
                  }`}
                >
                  {p}
                </Link>
              </span>
            ))}
        </nav>
      ) : null}
    </div>
  );
}

function buildHref(
  sp: Record<string, string | undefined>,
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (v && k !== "page") params.set(k, v);
  }
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/materi?${qs}` : "/materi";
}

function EmptyState({ hasFilter }: { hasFilter: boolean }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed bg-card p-10 text-center">
      <Search className="mx-auto size-8 text-muted-foreground/60" aria-hidden />
      <h2 className="mt-3 font-semibold">
        {hasFilter ? "Tidak ada materi yang cocok" : "Belum ada materi tayang"}
      </h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
        {hasFilter
          ? "Coba kata kunci lain atau longgarkan filter jenis dan semester."
          : "Jadilah kontributor pertama — unggah materi pertamamu setelah verifikasi akun."}
      </p>
      <Link
        href="/daftar"
        className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        Jadi kontributor
      </Link>
    </div>
  );
}

function NotConfigured() {
  return (
    <div className="mt-4 rounded-xl border border-dashed bg-card p-8 text-center">
      <h2 className="font-semibold">Backend belum terhubung</h2>
      <p className="mx-auto mt-1 max-w-lg text-sm text-muted-foreground">
        Salin <code className="rounded bg-muted px-1 py-0.5">.env.example</code>{" "}
        menjadi <code className="rounded bg-muted px-1 py-0.5">.env.local</code>{" "}
        lalu isi URL dan anon key Supabase, kemudian jalankan migrasi di{" "}
        <code className="rounded bg-muted px-1 py-0.5">supabase/migrations</code>.
      </p>
    </div>
  );
}
