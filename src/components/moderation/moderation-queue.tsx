"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Flag, X } from "lucide-react";
import { approveMaterial, dismissReport, rejectMaterial, removeMaterial } from "@/lib/actions/moderation";
import { reviewCourse } from "@/lib/actions/courses";
import { REJECTION_REASONS } from "@/lib/catalog";

type QueueItem = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  academicYear: string;
  semester: number;
  lecturerName: string | null;
  fileName: string;
  createdAt: string;
  uploaderName: string;
  uploaderAngkatan: number | null;
  courseName: string;
};

type ReportItem = {
  id: string;
  reason: string;
  note: string | null;
  createdAt: string;
  materialId: string;
  materialTitle: string;
};

type PendingCourse = {
  id: string;
  name: string;
  semester: number;
  prodiName: string;
  createdAt: string;
};

export function ModerationQueue({
  items,
  reports,
  pendingCourses,
}: {
  items: QueueItem[];
  reports: ReportItem[];
  pendingCourses: PendingCourse[];
}) {
  const [tab, setTab] = useState<"queue" | "reports" | "courses">("queue");

  return (
    <div className="mt-6">
      <div className="flex gap-1 rounded-lg border bg-muted/40 p-1 text-sm" role="tablist">
        <Tab active={tab === "queue"} onClick={() => setTab("queue")}>
          Antrean materi ({items.length})
        </Tab>
        <Tab active={tab === "reports"} onClick={() => setTab("reports")}>
          Laporan ({reports.length})
        </Tab>
        <Tab active={tab === "courses"} onClick={() => setTab("courses")}>
          Usulan matkul ({pendingCourses.length})
        </Tab>
      </div>

      <div className="mt-4">
        {tab === "queue" ? <QueueList items={items} /> : null}
        {tab === "reports" ? <ReportList reports={reports} /> : null}
        {tab === "courses" ? <CourseList courses={pendingCourses} /> : null}
      </div>
    </div>
  );
}

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
        active ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function QueueList({ items }: { items: QueueItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [rejecting, setRejecting] = useState<string | null>(null);

  if (items.length === 0) {
    return <Empty text="Tidak ada materi menunggu review. Kerja bagus!" />;
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="rounded bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                {item.type}
              </span>
              <h3 className="mt-1.5 font-semibold leading-snug">{item.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.courseName} · Semester {item.semester} · TA {item.academicYear}
                {item.lecturerName ? ` · ${item.lecturerName}` : ""}
              </p>
              {item.description ? (
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{item.description}</p>
              ) : null}
              <p className="mt-2 text-xs text-muted-foreground">
                Oleh {item.uploaderName}
                {item.uploaderAngkatan ? ` (${item.uploaderAngkatan})` : ""} ·{" "}
                {new Date(item.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                📎 {item.fileName}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await approveMaterial(item.id);
                  router.refresh();
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              <Check className="size-4" aria-hidden /> Setujui
            </button>
            <button
              disabled={pending}
              onClick={() => setRejecting(rejecting === item.id ? null : item.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              <X className="size-4" aria-hidden /> Tolak
            </button>
          </div>

          {rejecting === item.id ? (
            <RejectForm
              materialId={item.id}
              onDone={() => {
                setRejecting(null);
                router.refresh();
              }}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function RejectForm({
  materialId,
  onDone,
}: {
  materialId: string;
  onDone: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      className="mt-3 space-y-2 rounded-lg border bg-muted/30 p-3"
      action={(formData) => {
        startTransition(async () => {
          const res = await rejectMaterial(materialId, { ok: false, message: "" }, formData);
          setMessage(res.message);
          if (res.ok) onDone();
        });
      }}
    >
      <div>
        <label htmlFor={`reason-${materialId}`} className="block text-xs font-medium">
          Alasan penolakan
        </label>
        <select
          id={`reason-${materialId}`}
          name="reason"
          required
          defaultValue=""
          className="mt-1 h-9 w-full rounded-md border bg-card px-2 text-sm"
        >
          <option value="" disabled>Pilih alasan</option>
          {REJECTION_REASONS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`note-${materialId}`} className="block text-xs font-medium">
          Catatan (opsional)
        </label>
        <textarea
          id={`note-${materialId}`}
          name="note"
          rows={2}
          maxLength={1000}
          className="mt-1 w-full rounded-md border bg-card px-2 py-1.5 text-sm"
        />
      </div>
      {message ? <p className="text-xs text-red-600">{message}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
      >
        {pending ? "Mengirim…" : "Kirim penolakan"}
      </button>
    </form>
  );
}

function ReportList({ reports }: { reports: ReportItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (reports.length === 0) {
    return <Empty text="Tidak ada laporan terbuka." />;
  }

  return (
    <ul className="space-y-3">
      {reports.map((r) => (
        <li key={r.id} className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-start gap-2">
            <Flag className="mt-0.5 size-4 shrink-0 text-red-600" aria-hidden />
            <div className="min-w-0">
              <p className="text-sm font-medium">{r.materialTitle}</p>
              <p className="text-xs text-muted-foreground">
                Alasan: {r.reason}
                {r.note ? ` — ${r.note}` : ""}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(r.createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
              </p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {r.materialId ? (
              <a
                href={`/materi/${r.materialId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm hover:bg-muted"
              >
                <ExternalLink className="size-4" aria-hidden /> Lihat materi
              </a>
            ) : null}
            <button
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await removeMaterial(r.materialId, `Laporan: ${r.reason}`, r.id);
                  router.refresh();
                })
              }
              className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              Turunkan materi
            </button>
            <button
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await dismissReport(r.id);
                  router.refresh();
                })
              }
              className="rounded-lg border px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-60"
            >
              Abaikan laporan
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function CourseList({ courses }: { courses: PendingCourse[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  if (courses.length === 0) {
    return <Empty text="Tidak ada usulan mata kuliah." />;
  }

  return (
    <ul className="divide-y rounded-xl border bg-card">
      {courses.map((c) => (
        <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p className="font-medium">{c.name}</p>
            <p className="text-xs text-muted-foreground">
              {c.prodiName} · Semester {c.semester}
            </p>
          </div>
          <button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await reviewCourse(c.id, true);
                router.refresh();
              })
            }
            className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            Setujui
          </button>
        </li>
      ))}
    </ul>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}
