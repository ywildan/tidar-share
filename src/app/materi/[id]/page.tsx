import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Eye, FileText, Heart } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { MATERIAL_TYPE_LABEL, type MaterialType } from "@/lib/catalog";
import { formatCount } from "@/lib/utils";
import { MaterialActions } from "@/components/materials/material-actions";
import { ViewPing } from "@/components/materials/view-ping";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/shell/page-container";
import { initials } from "@/components/icons";
import { Breadcrumbs } from "@/components/ui/page-header";

type Props = { params: Promise<{ id: string }> };

export type MaterialDetail = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  academic_year: string;
  semester: number;
  lecturer_name: string | null;
  license: string;
  file_name_original: string;
  file_size_bytes: number;
  download_count: number;
  view_count: number;
  like_count: number;
  created_at: string;
  course: {
    id: string;
    name: string;
    prodi: {
      name: string;
      code: string;
      faculty: { name: string; code: string } | null;
    } | null;
  } | null;
  uploader: {
    display_name: string;
    angkatan: number;
    published_count: number;
    prodi_name: string | null;
  } | null;
};

async function getMaterial(id: string): Promise<MaterialDetail | null> {
  if (!isSupabaseConfigured()) return null;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("materials")
    .select(
      "id, title, description, type, academic_year, semester, lecturer_name, license, file_name_original, file_size_bytes, download_count, view_count, like_count, created_at, uploader_id, course:courses(id, name, prodi:prodis(name, code, faculty:faculties(name, code)))",
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (!data) return null;

  // Profil diambil terpisah dari view publik: PostgREST tidak selalu bisa
  // menyematkan view lewat sintaks relasi, jadi jangan bergantung pada itu.
  const { data: profile } = await supabase
    .from("public_profiles")
    .select("display_name, angkatan, published_count, prodi_name")
    .eq("id", data.uploader_id)
    .maybeSingle();

  const { uploader_id: _uploaderId, ...rest } = data as Record<string, unknown>;
  void _uploaderId;

  return { ...(rest as unknown as MaterialDetail), uploader: profile ?? null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const material = await getMaterial(id);
  if (!material) return { title: "Materi tidak ditemukan" };
  return {
    title: material.title,
    description:
      material.description ??
      `Materi ${MATERIAL_TYPE_LABEL[material.type as MaterialType]} untuk ${material.course?.name}.`,
  };
}

export default async function MaterialDetailPage({ params }: Props) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <Alert variant="warning" title="Backend belum terhubung">
          <p>
            Halaman detail materi memerlukan Supabase. Lihat README untuk
            langkah penyiapan.
          </p>
          <Link
            href="/materi"
            className="mt-2 inline-flex min-h-11 items-center font-semibold underline sm:min-h-0"
          >
            Kembali ke pencarian materi
          </Link>
        </Alert>
      </div>
    );
  }

  const material = await getMaterial(id);
  if (!material) notFound();

  const course = material.course;
  const uploader = material.uploader;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let initialLiked = false;
  let initialBookmarked = false;
  if (user) {
    const [{ data: like }, { data: bookmark }] = await Promise.all([
      supabase
        .from("likes")
        .select("material_id")
        .eq("material_id", id)
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("bookmarks")
        .select("material_id")
        .eq("material_id", id)
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);
    initialLiked = Boolean(like);
    initialBookmarked = Boolean(bookmark);
  }

  const typeLabel = MATERIAL_TYPE_LABEL[material.type as MaterialType] ?? material.type;
  const sizeMb = (Number(material.file_size_bytes) / 1024 / 1024).toFixed(2);

  const crumbs = [
    { label: "Beranda", href: "/" },
    ...(course?.prodi?.faculty
      ? [
          {
            label: course.prodi.faculty.code,
            href: `/fakultas/${course.prodi.faculty.code.toLowerCase()}`,
          },
          {
            label: course.prodi.name,
            href: `/fakultas/${course.prodi.faculty.code.toLowerCase()}/${course.prodi.code.toLowerCase()}`,
          },
        ]
      : []),
    { label: typeLabel },
  ];

  return (
    <PageContainer>
      <ViewPing materialId={material.id} />
      <Breadcrumbs items={crumbs} />

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <article className="rounded-2xl bg-card p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{typeLabel}</Badge>
              <span className="text-xs text-subtle">
                diunggah{" "}
                {new Date(material.created_at).toLocaleDateString("id-ID", {
                  dateStyle: "medium",
                })}
              </span>
            </div>
            <h1 className="mt-3 text-[clamp(1.5rem,1.2rem+1.6vw,2.25rem)] font-extrabold leading-tight text-foreground">
              {material.title}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-muted-foreground">
              {course?.name ? (
                <span className="font-semibold text-indigo-700">{course.name}</span>
              ) : null}
              <span aria-hidden className="text-faint">·</span>
              <span>Semester {material.semester}</span>
              <span aria-hidden className="text-faint">·</span>
              <span>TA {material.academic_year}</span>
              {material.lecturer_name ? (
                <>
                  <span aria-hidden className="text-faint">·</span>
                  <span>{material.lecturer_name}</span>
                </>
              ) : null}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { icon: Download, label: "Unduhan", value: formatCount(material.download_count) },
                { icon: Eye, label: "Dilihat", value: formatCount(material.view_count) },
                { icon: Heart, label: "Suka", value: formatCount(material.like_count) },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center gap-0.5 rounded-xl bg-background px-2 py-3 shadow-inset">
                  <stat.icon className="size-4 text-faint" aria-hidden />
                  <span className="text-[15px] font-extrabold tabular-nums text-foreground">
                    {stat.value}
                  </span>
                  <span className="text-[11px] text-subtle">{stat.label}</span>
                </div>
              ))}
            </div>

            {material.description ? (
              <section className="mt-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-faint">
                  Deskripsi
                </h2>
                <p className="mt-2 whitespace-pre-line text-body leading-relaxed text-muted-foreground">
                  {material.description}
                </p>
              </section>
            ) : null}
          </article>

          <MaterialActions
            materialId={material.id}
            initialLiked={initialLiked}
            initialBookmarked={initialBookmarked}
            initialLikeCount={material.like_count}
            signedIn={Boolean(user)}
          />

          <Alert variant="warning">
            <p>
              Materi diunggah oleh mahasiswa dan bukan materi resmi universitas.
              Lisensi: <strong className="font-semibold">{material.license}</strong>.
              Jika kamu pemilik hak cipta, gunakan tombol lapor atau halaman{" "}
              <Link href="/kebijakan/pelaporan" className="font-semibold underline">
                pelaporan
              </Link>
              .
            </p>
          </Alert>

          <section className="rounded-2xl bg-card p-5 shadow-sm">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-faint">
              Meta materi
            </h2>
            <dl className="mt-2 text-sm">
              <Row label="Fakultas" value={course?.prodi?.faculty?.name ?? "—"} />
              <Row label="Program studi" value={course?.prodi?.name ?? "—"} />
              <Row label="Mata kuliah" value={course?.name ?? "—"} />
              <Row label="Jenis" value={typeLabel} />
              <Row label="Semester" value={String(material.semester)} />
              <Row label="Tahun akademik" value={material.academic_year} />
              <Row label="Lisensi" value={material.license} />
            </dl>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl bg-primary-soft p-5 shadow-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-card text-indigo-600 shadow-raised">
              <FileText className="size-5" aria-hidden />
            </span>
            <p className="mt-3 break-all text-sm font-bold leading-snug text-foreground">
              {material.file_name_original}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              PDF/berkas · {sizeMb} MB
            </p>
            <a
              href={`/api/materials/${material.id}/download`}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground shadow-primary transition-[background-color,box-shadow] hover:bg-indigo-500 active:shadow-primary-inset"
            >
              <Download className="size-4" aria-hidden />
              Unduh berkas
            </a>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Perlu akun terverifikasi. Tautan bertanda tangan, kedaluwarsa 5
              menit.
            </p>
          </div>

          <div className="rounded-2xl bg-card p-5 shadow-sm">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-faint">
              Kontributor
            </h2>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-extrabold text-white">
                {initials(uploader?.display_name ?? "Anonim")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">
                  {uploader?.display_name ?? "Anonim"}
                </p>
                <p className="truncate text-xs text-subtle">
                  {uploader?.prodi_name ?? "—"} · Angkatan {uploader?.angkatan ?? "—"}
                </p>
              </div>
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-teal-bg px-2.5 py-1 text-[11px] font-bold text-teal shadow-[inset_1.5px_1.5px_3px_rgb(163_177_198/0.45),inset_-1.5px_-1.5px_3px_rgb(255_255_255/0.85)]">
              {uploader?.published_count ?? 0} materi tayang
            </p>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/60 py-2.5 last:border-b-0 last:pb-0">
      <dt className="text-subtle">{label}</dt>
      <dd className="text-right font-semibold text-foreground">{value}</dd>
    </div>
  );
}
