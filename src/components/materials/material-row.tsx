import Link from "next/link";
import { Download, Heart } from "lucide-react";
import { MATERIAL_TYPE_LABEL, type MaterialType } from "@/lib/catalog";
import { formatCount } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type MaterialListItem = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  academic_year: string;
  semester: number;
  lecturer_name: string | null;
  download_count: number;
  like_count: number;
  course: { name: string } | null;
  uploader: { display_name: string } | null;
};

/** Warna tag per jenis materi — konsisten lintas halaman. */
const TYPE_TONE: Record<string, "primary" | "teal" | "warning" | "success" | "danger" | "info" | "secondary"> = {
  soal_ujian: "danger",
  jawaban_ujian: "danger",
  rangkuman: "primary",
  catatan: "primary",
  slide_kuliah: "teal",
  presentasi_mahasiswa: "teal",
  laporan_praktikum: "success",
  modul_praktikum: "success",
  e_book_legal: "warning",
};

/**
 * Satu baris materi yang padat dan mudah dipindai: judul, jenis, matkul,
 * semester, tahun ajaran, dosen, pengunggah, dan statistik unduhan/suka.
 * Baris biasanya duduk di dalam cekungan; saat disentuh ia sedikit terangkat.
 * `compact` dipakai di panel beranda — metadata lebih ringkas.
 */
function MaterialRow({
  material: m,
  compact = false,
}: {
  material: MaterialListItem;
  compact?: boolean;
}) {
  const typeLabel = MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type;
  const tone = TYPE_TONE[m.type] ?? "secondary";

  return (
    <li className="px-1.5">
      <Link
        href={`/materi/${m.id}`}
        className="group flex gap-3 rounded-lg px-2.5 py-3 transition-[background-color,box-shadow] hover:bg-card hover:shadow-raised sm:px-3"
      >
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold leading-snug text-foreground group-hover:text-indigo-700 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
            {m.title}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-subtle">
            <Badge variant={tone}>{typeLabel}</Badge>
            {m.course ? (
              <span className="font-medium text-muted-foreground">{m.course.name}</span>
            ) : null}
            <span aria-hidden className="text-faint">·</span>
            <span>Sem {m.semester}</span>
            {compact ? null : (
              <>
                <span aria-hidden className="text-faint">·</span>
                <span>TA {m.academic_year}</span>
                {m.lecturer_name ? (
                  <>
                    <span aria-hidden className="text-faint">·</span>
                    <span className="truncate">{m.lecturer_name}</span>
                  </>
                ) : null}
              </>
            )}
          </p>
          {!compact && m.description ? (
            <p className="mt-1.5 line-clamp-2 text-small leading-relaxed text-muted-foreground">
              {m.description}
            </p>
          ) : null}
          {!compact ? (
            <p className="mt-1 text-xs text-faint">
              {m.uploader?.display_name ?? "Anonim"}
              <span aria-hidden> · </span>
              <span className="sm:hidden">
                {formatCount(m.download_count)} unduhan ·{" "}
                {formatCount(m.like_count)} suka
              </span>
            </p>
          ) : null}
        </div>
        <div className="hidden shrink-0 flex-col items-end justify-center gap-1 text-xs text-subtle sm:flex">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Download className="size-3.5" aria-hidden />
            {formatCount(m.download_count)}
            <span className="sr-only">unduhan</span>
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Heart className="size-3.5" aria-hidden />
            {formatCount(m.like_count)}
            <span className="sr-only">suka</span>
          </span>
        </div>
      </Link>
    </li>
  );
}

export { MaterialRow };
