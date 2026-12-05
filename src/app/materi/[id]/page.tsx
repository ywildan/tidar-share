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
import { Card } from "@/components/ui/card";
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
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <ViewPing materialId={material.id} />
      <Breadcrumbs items={crumbs} />

      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_320px]">
        <article className="min-w-0">
          <Badge variant="primary">{typeLabel}</Badge>
          <h1 className="mt-3 font-sans text-h1 font-extrabold tracking-tight text-primary sm:text-display">
            {material.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {course?.name} · Semester {material.semester} · TA{" "}
            {material.academic_year}
            {material.lecturer_name ? ` · ${material.lecturer_name}` : ""}
          </p>

          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Download className="size-4" aria-hidden />
              {formatCount(material.download_count)} unduhan
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Eye className="size-4" aria-hidden />
              {formatCount(material.view_count)} dilihat
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Heart className="size-4" aria-hidden />
              {formatCount(material.like_count)} suka
            </span>
          </p>

          {material.description ? (
            <section className="mt-8">
              <h2 className="text-h3 font-semibold">Deskripsi</h2>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-muted-foreground">
                {material.description}
              </p>
            </section>
          ) : null}

          <MaterialActions
            materialId={material.id}
            initialLiked={initialLiked}
            initialBookmarked={initialBookmarked}
            initialLikeCount={material.like_count}
            signedIn={Boolean(user)}
          />

          <Card className="mt-8 p-5">
            <h2 className="text-h3 font-semibold">Berkas</h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <FileText
                className="size-6 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="break-all text-sm font-medium">
                  {material.file_name_original}
                </p>
                <p className="text-xs text-muted-foreground">{sizeMb} MB</p>
              </div>
              <a
                href={`/api/materials/${material.id}/download`}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                <Download className="size-4" aria-hidden />
                Unduh berkas
              </a>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Unduhan memerlukan akun terverifikasi. Tautan unduhan bertanda
              tangan dan kedaluwarsa dalam 5 menit.
            </p>
          </Card>

          <Alert variant="warning" className="mt-6">
            <p>
              Materi diunggah oleh mahasiswa dan bukan materi resmi universitas.
              Lisensi: <strong className="font-semibold">{material.license}</strong>.
              Jika kamu pemilik hak cipta dan merasa dirugikan, gunakan tombol
              lapor atau halaman{" "}
              <Link href="/kebijakan/pelaporan" className="font-semibold underline">
                pelaporan
              </Link>
              .
            </p>
          </Alert>
        </article>

        <aside className="space-y-4">
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Kontributor</h2>
            <p className="mt-2 font-medium">{uploader?.display_name ?? "Anonim"}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {uploader?.prodi_name ?? "—"} · Angkatan {uploader?.angkatan ?? "—"}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {uploader?.published_count ?? 0} materi tayang
            </p>
          </Card>

          <Card className="p-5">
            <h2 className="text-sm font-semibold">Detail</h2>
            <dl className="mt-2 text-sm">
              <Row label="Jenis" value={typeLabel} />
              <Row label="Semester" value={String(material.semester)} />
              <Row label="Tahun akademik" value={material.academic_year} />
              <Row label="Lisensi" value={material.license} />
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b py-2.5 last:border-b-0 last:pb-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
