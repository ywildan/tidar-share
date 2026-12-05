"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Flag, Heart } from "lucide-react";
import { reportMaterial, toggleBookmark, toggleLike } from "@/lib/actions/engagement";
import { REPORT_REASONS } from "@/lib/catalog";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Notice = { kind: "success" | "danger" | "info"; text: string } | null;

export function MaterialActions({
  materialId,
  initialLiked,
  initialBookmarked,
  initialLikeCount,
  signedIn,
}: {
  materialId: string;
  initialLiked: boolean;
  initialBookmarked: boolean;
  initialLikeCount: number;
  signedIn: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [liked, setLiked] = useState(initialLiked);
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [notice, setNotice] = useState<Notice>(null);
  const [showReport, setShowReport] = useState(false);

  function requireAuth(action: string): boolean {
    if (signedIn) return true;
    setNotice({ kind: "info", text: `Masuk dulu untuk ${action}.` });
    return false;
  }

  const toggleClass = (active: boolean) =>
    active
      ? "bg-primary-soft text-accent-foreground shadow-soft-inset hover:bg-indigo-100"
      : undefined;

  return (
    <section aria-label="Tindakan pada materi">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          aria-pressed={liked}
          className={toggleClass(liked)}
          onClick={() => {
            if (!requireAuth("menyukai materi")) return;
            startTransition(async () => {
              const res = await toggleLike(materialId);
              if (res.ok) {
                const next = res.active ?? !liked;
                setLiked(next);
                setLikeCount((c) => c + (next ? 1 : -1));
                setNotice({
                  kind: "success",
                  text: next ? "Materi ditandai disukai." : "Tanda suka dihapus.",
                });
              } else {
                setNotice({ kind: "danger", text: res.message });
              }
              router.refresh();
            });
          }}
        >
          <Heart className={cn("size-4", liked && "fill-current")} aria-hidden />
          {liked ? "Disukai" : "Suka"} · {likeCount}
        </Button>

        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          aria-pressed={bookmarked}
          className={toggleClass(bookmarked)}
          onClick={() => {
            if (!requireAuth("menyimpan materi")) return;
            startTransition(async () => {
              const res = await toggleBookmark(materialId);
              if (res.ok) {
                const next = res.active ?? !bookmarked;
                setBookmarked(next);
                setNotice({
                  kind: "success",
                  text: next
                    ? "Materi disimpan. Lihat di dashboard pada bagian Disimpan."
                    : "Simpanan dihapus.",
                });
              } else {
                setNotice({ kind: "danger", text: res.message });
              }
              router.refresh();
            });
          }}
        >
          <Bookmark className={cn("size-4", bookmarked && "fill-current")} aria-hidden />
          {bookmarked ? "Tersimpan" : "Simpan"}
        </Button>

        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          className="sm:ml-auto"
          aria-expanded={showReport}
          onClick={() => {
            if (!requireAuth("melaporkan materi")) return;
            setShowReport((v) => !v);
          }}
        >
          <Flag aria-hidden />
          Laporkan materi
        </Button>
      </div>

      {notice ? (
        <Alert variant={notice.kind} className="mt-3">
          {notice.text}
        </Alert>
      ) : null}

      {showReport ? (
        <form
          className="mt-4 space-y-3 rounded-xl bg-background p-4 shadow-inset"
          action={(formData) => {
            startTransition(async () => {
              const res = await reportMaterial(materialId, { ok: false, message: "" }, formData);
              setNotice({
                kind: res.ok ? "success" : "danger",
                text: res.message,
              });
              if (res.ok) setShowReport(false);
            });
          }}
        >
          <div>
            <h3 className="text-sm font-semibold">Laporkan materi ini</h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Laporan ditinjau moderator prodi terkait. Isi alasan agar
              tindak lanjut tepat.
            </p>
          </div>
          <Field id="report-reason" label="Alasan laporan" required>
            <Select id="report-reason" name="reason" required defaultValue="">
              <option value="" disabled>
                Pilih alasan
              </option>
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field id="report-note" label="Keterangan (opsional)">
            <Textarea
              id="report-note"
              name="note"
              rows={2}
              maxLength={1000}
              placeholder="Contoh: halaman 4 memuat scan buku berhak cipta"
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="danger" loading={pending}>
              Kirim laporan
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => setShowReport(false)}
            >
              Batal
            </Button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
