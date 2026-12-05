"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Flag, Heart } from "lucide-react";
import { reportMaterial, toggleBookmark, toggleLike } from "@/lib/actions/engagement";
import { REPORT_REASONS } from "@/lib/catalog";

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
  const [message, setMessage] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);

  function requireAuth(action: string): boolean {
    if (signedIn) return true;
    setMessage(`Masuk dulu untuk ${action}.`);
    return false;
  }

  return (
    <div className="mt-6 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          disabled={pending}
          aria-pressed={liked}
          onClick={() => {
            if (!requireAuth("menyukai materi")) return;
            startTransition(async () => {
              const res = await toggleLike(materialId);
              if (res.ok) {
                const next = res.active ?? !liked;
                setLiked(next);
                setLikeCount((c) => c + (next ? 1 : -1));
              }
              setMessage(res.message);
              router.refresh();
            });
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
            liked ? "border-primary/40 bg-primary/10 text-primary" : "hover:bg-muted"
          }`}
        >
          <Heart className={`size-4 ${liked ? "fill-current" : ""}`} aria-hidden />
          {liked ? "Disukai" : "Suka"} · {likeCount}
        </button>

        <button
          disabled={pending}
          aria-pressed={bookmarked}
          onClick={() => {
            if (!requireAuth("menyimpan materi")) return;
            startTransition(async () => {
              const res = await toggleBookmark(materialId);
              if (res.ok) setBookmarked(res.active ?? !bookmarked);
              setMessage(res.message);
              router.refresh();
            });
          }}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
            bookmarked ? "border-primary/40 bg-primary/10 text-primary" : "hover:bg-muted"
          }`}
        >
          <Bookmark className={`size-4 ${bookmarked ? "fill-current" : ""}`} aria-hidden />
          {bookmarked ? "Tersimpan" : "Simpan"}
        </button>

        <button
          disabled={pending}
          onClick={() => {
            if (!requireAuth("melaporkan materi")) return;
            setShowReport((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted"
        >
          <Flag className="size-4" aria-hidden />
          Laporkan
        </button>
      </div>

      {message ? (
        <p role="status" className="mt-2 text-xs text-muted-foreground">
          {message}
        </p>
      ) : null}

      {showReport ? (
        <form
          className="mt-3 space-y-2 rounded-lg border bg-muted/30 p-3"
          action={(formData) => {
            startTransition(async () => {
              const res = await reportMaterial(materialId, { ok: false, message: "" }, formData);
              setMessage(res.message);
              if (res.ok) setShowReport(false);
            });
          }}
        >
          <div>
            <label htmlFor="report-reason" className="block text-xs font-medium">
              Alasan laporan
            </label>
            <select
              id="report-reason"
              name="reason"
              required
              defaultValue=""
              className="mt-1 h-9 w-full rounded-md border bg-card px-2 text-sm"
            >
              <option value="" disabled>Pilih alasan</option>
              {REPORT_REASONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="report-note" className="block text-xs font-medium">
              Keterangan (opsional)
            </label>
            <textarea
              id="report-note"
              name="note"
              rows={2}
              maxLength={1000}
              className="mt-1 w-full rounded-md border bg-card px-2 py-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {pending ? "Mengirim…" : "Kirim laporan"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
