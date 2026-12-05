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

/**
 * Satu baris materi yang padat dan mudah dipindai: judul, jenis, matkul,
 * semester, tahun ajaran, dosen, pengunggah, dan statistik unduhan/suka.
 */
function MaterialRow({ material: m }: { material: MaterialListItem }) {
  return (
    <li>
      <Link
        href={`/materi/${m.id}`}
        className="group flex gap-4 px-4 py-4 transition-colors hover:bg-muted/60 sm:px-5"
      >
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug group-hover:text-primary-strong group-hover:underline group-hover:decoration-2 group-hover:underline-offset-2">
            {m.title}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            <Badge variant="secondary">
              {MATERIAL_TYPE_LABEL[m.type as MaterialType] ?? m.type}
            </Badge>
            {m.course ? (
              <span className="font-medium text-foreground">{m.course.name}</span>
            ) : null}
            <span>Semester {m.semester}</span>
            <span aria-hidden>·</span>
            <span>TA {m.academic_year}</span>
            {m.lecturer_name ? (
              <>
                <span aria-hidden>·</span>
                <span>{m.lecturer_name}</span>
              </>
            ) : null}
          </p>
          {m.description ? (
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {m.description}
            </p>
          ) : null}
          <p className="mt-1.5 text-xs text-muted-foreground">
            {m.uploader?.display_name ?? "Anonim"}
            <span aria-hidden> · </span>
            <span className="sm:hidden">
              {formatCount(m.download_count)} unduhan · {formatCount(m.like_count)} suka
            </span>
          </p>
        </div>
        <div className="hidden shrink-0 flex-col items-end gap-1 pt-0.5 text-xs text-muted-foreground sm:flex">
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
