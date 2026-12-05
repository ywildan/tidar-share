import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Search, SearchX, X } from "lucide-react";
import { getFaculties, searchMaterials, type MaterialRow as MaterialRowData } from "@/lib/queries";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MATERIAL_TYPES, MATERIAL_TYPE_LABEL, type MaterialType } from "@/lib/catalog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Field } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";
import { MaterialRow } from "@/components/materials/material-row";
import { cn } from "@/lib/utils";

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
    fakultas?: string;
    tahun?: string;
    matkul?: string;
  }>;
};

const perPage = 20;

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const faculties = await getFaculties();

  const needsExtended =
    Boolean(sp.fakultas || sp.tahun || sp.matkul) && isSupabaseConfigured();
  const { rows, total, configured } = needsExtended
    ? await searchMaterialsExtended(sp, page, faculties)
    : await searchMaterials({
        q: sp.q,
        type: sp.type,
        semester: sp.semester,
        sort: sp.sort,
        page,
      });

  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const hasFilter = Boolean(
    sp.q || sp.type || sp.semester || sp.sort || sp.fakultas || sp.tahun || sp.matkul,
  );
  const activeChips = buildChips(sp, faculties);

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Pustaka materi" }]}
        eyebrow="Pustaka"
        title="Cari materi"
        description="Slide, rangkuman, soal ujian, dan laporan praktikum dari mahasiswa. Cari berdasarkan judul, mata kuliah, tag, atau nama dosen."
      />

      {/* -------------------------------------------------- kotak pencarian */}
      <form
        action="/materi"
        method="get"
        role="search"
        className="mt-5 rounded-2xl bg-card p-4 shadow-sm sm:p-5"
      >
        {sp.matkul ? <input type="hidden" name="matkul" value={sp.matkul} /> : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">
              Kata kunci pencarian
            </label>
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-faint"
              aria-hidden
            />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={sp.q ?? ""}
              placeholder="Judul, mata kuliah, tag, atau nama dosen"
              className="h-12 w-full rounded-xl border border-control-border bg-background pl-11 pr-4 text-base text-foreground shadow-inset placeholder:text-subtle transition-[box-shadow,border-color] hover:shadow-inset-deep focus:border-primary"
            />
          </div>
          <Button type="submit" size="lg" className="shrink-0 rounded-xl">
            <Search aria-hidden />
            Cari materi
          </Button>
        </div>

        <div className="soft-divider mt-4" aria-hidden />
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Field id="fakultas" label="Fakultas">
            <Select id="fakultas" name="fakultas" defaultValue={sp.fakultas ?? ""}>
              <option value="">Semua fakultas</option>
              {faculties.map((f) => (
                <option key={f.code} value={f.code.toLowerCase()}>
                  {f.shortName} — {f.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field id="type" label="Jenis materi">
            <Select id="type" name="type" defaultValue={sp.type ?? ""}>
              <option value="">Semua jenis</option>
              {MATERIAL_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field id="semester" label="Semester">
            <Select id="semester" name="semester" defaultValue={sp.semester ?? ""}>
              <option value="">Semua semester</option>
              {Array.from({ length: 8 }, (_, i) => i + 1).map((s) => (
                <option key={s} value={s}>
                  Semester {s}
                </option>
              ))}
            </Select>
          </Field>

          <Field id="tahun" label="Tahun ajaran">
            <Select id="tahun" name="tahun" defaultValue={sp.tahun ?? ""}>
              <option value="">Semua tahun</option>
              {academicYears().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
          </Field>

          <Field id="sort" label="Urutkan" className="col-span-2 lg:col-span-1">
            <Select id="sort" name="sort" defaultValue={sp.sort ?? ""}>
              <option value="">Terbaru</option>
              <option value="downloads">Paling diunduh</option>
              <option value="likes">Paling disukai</option>
            </Select>
          </Field>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-small text-muted-foreground" aria-live="polite">
          {configured ? (
            <>
              <span className="font-bold text-foreground">{total}</span> materi
              ditemukan
              {sp.q ? (
                <>
                  {" "}untuk <span className="font-semibold text-foreground">“{sp.q}”</span>
                </>
              ) : null}
            </>
          ) : (
            "Pencarian aktif setelah database Supabase terhubung."
          )}
        </p>
        {activeChips.length > 0 ? (
          <Link
            href="/materi"
            className="inline-flex min-h-8 items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
          >
            <X className="size-3.5" aria-hidden />
            Hapus semua filter
          </Link>
        ) : null}
      </div>

      {activeChips.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {activeChips.map((chip) => (
            <Link
              key={chip.key}
              href={chip.href}
              aria-label={`Hapus filter ${chip.label}`}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-indigo-300 bg-primary-soft px-3 text-xs font-semibold text-accent-foreground shadow-[inset_2px_2px_4px_rgb(163_177_198/0.45),inset_-2px_-2px_4px_rgb(255_255_255/0.85)] transition-shadow hover:shadow-inset sm:min-h-8"
            >
              {chip.label}
              <X className="size-3.5" aria-hidden />
            </Link>
          ))}
        </div>
      ) : null}

      {!configured ? (
        <EmptyState
          className="mt-4"
          icon={BookOpen}
          title="Backend belum terhubung"
          description="Pencarian membutuhkan database Supabase. Salin .env.example menjadi .env.local, isi URL dan anon key, lalu jalankan migrasi di folder supabase/migrations."
        />
      ) : rows.length === 0 ? (
        hasFilter ? (
          <EmptyState
            className="mt-4"
            icon={SearchX}
            title="Tidak ada materi yang cocok"
            description="Kata kunci atau kombinasi filter ini tidak menghasilkan materi tayang. Coba kata kunci lain, longgarkan semester atau tahun ajaran, atau jelajahi berdasarkan fakultas."
          >
            <Link href="/materi" className={buttonVariants({ variant: "secondary" })}>
              Hapus semua filter
            </Link>
            <Link href="/fakultas" className={buttonVariants({ variant: "ghost" })}>
              Jelajahi fakultas
            </Link>
          </EmptyState>
        ) : (
          <EmptyState
            className="mt-4"
            icon={BookOpen}
            title="Belum ada materi tayang"
            description="Perpustakaan masih kosong. Jadilah kontributor pertama: unggah rangkuman, slide, atau soal latihan setelah akunmu terverifikasi."
          >
            <Link href="/unggah" className={buttonVariants({ variant: "primary" })}>
              Bagikan materi
            </Link>
          </EmptyState>
        )
      ) : (
        <ul className="mt-4 overflow-hidden rounded-2xl bg-card py-1.5 shadow-sm">
          {rows.map((m) => (
            <MaterialRow key={m.id} material={m} />
          ))}
        </ul>
      )}

      {configured && totalPages > 1 ? (
        <nav
          aria-label="Navigasi halaman"
          className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-sm"
        >
          {page > 1 ? (
            <Link
              href={buildHref(sp, page - 1)}
              className="inline-flex min-h-11 items-center rounded-lg border border-control-border bg-card px-3.5 font-medium shadow-raised transition-shadow hover:shadow-md active:shadow-inset sm:min-h-9"
            >
              Sebelumnya
            </Link>
          ) : null}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
            .map((p, idx, arr) => (
              <span key={p} className="flex items-center gap-1.5">
                {idx > 0 && arr[idx - 1] !== p - 1 ? (
                  <span className="text-faint" aria-hidden>
                    …
                  </span>
                ) : null}
                <Link
                  href={buildHref(sp, p)}
                  aria-current={p === page ? "page" : undefined}
                  aria-label={`Halaman ${p}`}
                  className={cn(
                    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 font-semibold transition-shadow sm:min-h-9 sm:min-w-9",
                    p === page
                      ? "bg-primary text-primary-foreground shadow-primary"
                      : "border border-control-border bg-card shadow-raised hover:shadow-md active:shadow-inset",
                  )}
                >
                  {p}
                </Link>
              </span>
            ))}
          {page < totalPages ? (
            <Link
              href={buildHref(sp, page + 1)}
              className="inline-flex min-h-11 items-center rounded-lg border border-control-border bg-card px-3.5 font-medium shadow-raised transition-shadow hover:shadow-md active:shadow-inset sm:min-h-9"
            >
              Berikutnya
            </Link>
          ) : null}
        </nav>
      ) : null}
    </PageContainer>
  );
}

type SearchSp = {
  q?: string;
  type?: string;
  semester?: string;
  sort?: string;
  fakultas?: string;
  tahun?: string;
  matkul?: string;
};

/**
 * Jalur pencarian lanjutan untuk filter fakultas / tahun ajaran / matkul.
 * searchMaterials di lib tidak menerima filter ini dan lib tidak boleh
 * diubah dalam perombakan desain, jadi kueri tambahan tinggal di halaman
 * ini (pola yang sama dengan halaman detail & moderasi). Tanpa filter
 * lanjutan, halaman tetap memakai searchMaterials apa adanya.
 */
async function searchMaterialsExtended(
  sp: SearchSp,
  page: number,
  faculties: Awaited<ReturnType<typeof getFaculties>>,
): Promise<{ rows: MaterialRowData[]; total: number; configured: boolean }> {
  const supabase = await createClient();
  const from = (page - 1) * perPage;

  let courseIds: string[] | null = null;
  if (sp.fakultas) {
    const faculty = faculties.find(
      (f) => f.code.toLowerCase() === sp.fakultas!.toLowerCase(),
    );
    const prodiIds = faculty?.prodis.map((p) => p.id) ?? [];
    if (prodiIds.length === 0) return { rows: [], total: 0, configured: true };
    const { data: courses } = await supabase
      .from("courses")
      .select("id")
      .in("prodi_id", prodiIds);
    courseIds = (courses ?? []).map((c) => c.id);
    if (courseIds.length === 0) return { rows: [], total: 0, configured: true };
  }

  let query = supabase
    .from("materials")
    .select(
      // Sama seperti searchMaterials: `users` ditolak RLS untuk pengunjung
      // (nama pengunggah jadi null), dan embed tanpa petunjuk FK ambigu
      // karena `materials` punya dua foreign key ke users.
      "id, title, description, type, academic_year, semester, lecturer_name, download_count, like_count, created_at, course:courses(id, name, prodi_id), uploader:public_profiles!materials_uploader_id_fkey(display_name, angkatan)",
      { count: "exact" },
    )
    .eq("status", "published");

  const q = sp.q?.trim();
  if (q) {
    const sanitized = q.replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
    if (sanitized) {
      query = query.textSearch("search_vector", sanitized, {
        type: "websearch",
        config: "indonesian",
      });
    }
  }
  if (sp.type) query = query.eq("type", sp.type);
  if (sp.semester) query = query.eq("semester", Number(sp.semester));
  if (sp.tahun) query = query.eq("academic_year", sp.tahun);
  if (sp.matkul) query = query.eq("course_id", sp.matkul);
  if (courseIds) query = query.in("course_id", courseIds);

  switch (sp.sort) {
    case "downloads":
      query = query.order("download_count", { ascending: false });
      break;
    case "likes":
      query = query.order("like_count", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, error, count } = await query.range(from, from + perPage - 1);
  if (error) return { rows: [], total: 0, configured: true };
  return {
    rows: (data ?? []) as unknown as MaterialRowData[],
    total: count ?? 0,
    configured: true,
  };
}

function academicYears(): string[] {
  const now = new Date();
  const startYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return Array.from({ length: 9 }, (_, i) => {
    const y = startYear - i;
    return `${y}/${y + 1}`;
  });
}

function buildChips(sp: SearchSp, faculties: Awaited<ReturnType<typeof getFaculties>>) {
  const chips: { key: string; label: string; href: string }[] = [];
  const without = (omit: string) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (v && k !== omit) params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/materi?${qs}` : "/materi";
  };
  if (sp.q) chips.push({ key: "q", label: `“${sp.q}”`, href: without("q") });
  if (sp.fakultas) {
    const f = faculties.find((x) => x.code.toLowerCase() === sp.fakultas!.toLowerCase());
    chips.push({
      key: "fakultas",
      label: f ? `${f.shortName} — ${f.name}` : sp.fakultas,
      href: without("fakultas"),
    });
  }
  if (sp.type)
    chips.push({
      key: "type",
      label: MATERIAL_TYPE_LABEL[sp.type as MaterialType] ?? sp.type,
      href: without("type"),
    });
  if (sp.semester)
    chips.push({ key: "semester", label: `Semester ${sp.semester}`, href: without("semester") });
  if (sp.tahun) chips.push({ key: "tahun", label: `TA ${sp.tahun}`, href: without("tahun") });
  if (sp.matkul)
    chips.push({ key: "matkul", label: "Mata kuliah terpilih", href: without("matkul") });
  return chips;
}

function buildHref(sp: Record<string, string | undefined>, page: number): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) {
    if (v && k !== "page") params.set(k, v);
  }
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/materi?${qs}` : "/materi";
}
