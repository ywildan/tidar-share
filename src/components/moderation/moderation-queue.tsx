"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  BookOpen,
  Check,
  ExternalLink,
  Flag,
  Inbox,
  Paperclip,
  X,
} from "lucide-react";
import { approveMaterial, dismissReport, rejectMaterial, removeMaterial } from "@/lib/actions/moderation";
import { reviewCourse } from "@/lib/actions/courses";
import { REJECTION_REASONS } from "@/lib/catalog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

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

type Notice = { kind: "success" | "danger"; text: string } | null;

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

  const tabs = [
    { key: "queue" as const, label: "Antrean materi", count: items.length, icon: Inbox },
    { key: "reports" as const, label: "Laporan", count: reports.length, icon: Flag },
    { key: "courses" as const, label: "Usulan matkul", count: pendingCourses.length, icon: BookOpen },
  ];

  return (
    <div className="mt-6">
      <div
        className="flex gap-1 overflow-x-auto rounded-xl bg-card p-1.5 shadow-sm"
        role="tablist"
        aria-label="Jenis antrean"
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            id={`tab-${t.key}`}
            role="tab"
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            onClick={() => setTab(t.key)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-semibold transition-[background-color,box-shadow,color]",
              tab === t.key
                ? "bg-background text-accent-foreground shadow-inset-sm"
                : "text-muted-foreground hover:bg-white/50 hover:text-foreground hover:shadow-raised",
            )}
          >
            <t.icon className="size-4" aria-hidden />
            {t.label}
            <span
              className={cn(
                "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                t.count === 0
                  ? "bg-background text-faint"
                  : tab === t.key
                    ? "bg-primary text-white"
                    : "bg-background text-muted-foreground",
              )}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      <div
        id={`panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="mt-4"
      >
        {tab === "queue" ? <QueueList items={items} /> : null}
        {tab === "reports" ? <ReportList reports={reports} /> : null}
        {tab === "courses" ? <CourseList courses={pendingCourses} /> : null}
      </div>
    </div>
  );
}

function QueueList({ items }: { items: QueueItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Inbox}
        title="Tidak ada materi menunggu review"
        description="Materi baru dari kontributor akan muncul di sini untuk ditinjau. Tidak ada tindakan yang perlu dilakukan saat ini."
      />
    );
  }

  return (
    <div>
      {notice ? (
        <Alert variant={notice.kind} className="mb-4">
          {notice.text}
        </Alert>
      ) : null}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl bg-card p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="teal">{item.type}</Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(item.createdAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>
            <h3 className="mt-2 text-base font-semibold leading-snug">{item.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {item.courseName} · Semester {item.semester} · TA {item.academicYear}
              {item.lecturerName ? ` · ${item.lecturerName}` : ""}
            </p>
            {item.description ? (
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            ) : null}
            <p className="mt-2 text-xs text-muted-foreground">
              Oleh {item.uploaderName}
              {item.uploaderAngkatan ? ` (Angkatan ${item.uploaderAngkatan})` : ""}
            </p>
            <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <Paperclip className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{item.fileName}</span>
            </p>

            <div className="soft-divider mt-4" aria-hidden />
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                disabled={pending}
                loading={actingId === item.id && pending}
                onClick={() => {
                  setActingId(item.id);
                  startTransition(async () => {
                    const res = await approveMaterial(item.id);
                    setActingId(null);
                    setNotice(
                      res.ok
                        ? {
                            kind: "success",
                            text: `“${item.title}” disetujui dan diterbitkan. Pengunggah menerima notifikasi.`,
                          }
                        : { kind: "danger", text: res.message },
                    );
                    router.refresh();
                  });
                }}
              >
                <Check aria-hidden />
                Setujui &amp; terbitkan
              </Button>
              <Button
                type="button"
                variant="dangerOutline"
                disabled={pending}
                aria-expanded={rejecting === item.id}
                className="sm:ml-auto"
                onClick={() => setRejecting(rejecting === item.id ? null : item.id)}
              >
                <X aria-hidden />
                Tolak materi
              </Button>
            </div>

            {rejecting === item.id ? (
              <RejectForm
                materialId={item.id}
                onDone={() => {
                  setRejecting(null);
                  setNotice({
                    kind: "success",
                    text: `“${item.title}” ditolak. Pengunggah menerima alasan penolakan.`,
                  });
                  router.refresh();
                }}
              />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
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
  const [reason, setReason] = useState("");

  return (
    <form
      className="mt-4 space-y-3"
      action={(formData) => {
        startTransition(async () => {
          const res = await rejectMaterial(materialId, { ok: false, message: "" }, formData);
          if (res.ok) {
            onDone();
          } else {
            setMessage(res.message);
          }
        });
      }}
    >
      <div className="soft-divider" aria-hidden />
      <div>
        <h4 className="text-sm font-semibold">Tolak materi ini</h4>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          Materi tidak akan tayang dan pengunggah menerima alasan ini.
          Pilih alasan yang paling tepat.
        </p>
      </div>

      <Field id={`reason-${materialId}`} label="Alasan penolakan" required>
        <Select
          id={`reason-${materialId}`}
          name="reason"
          required
          defaultValue=""
          onChange={(e) => setReason(e.target.value)}
        >
          <option value="" disabled>
            Pilih alasan
          </option>
          {REJECTION_REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
              {r.value === "hak_cipta" ? " — 2 strike untuk pengunggah" : ""}
            </option>
          ))}
        </Select>
      </Field>

      {reason === "hak_cipta" ? (
        <Alert variant="warning">
          Penolakan karena hak cipta memberi pengunggah{" "}
          <strong className="font-semibold">2 strike</strong>. Akumulasi 3
          strike menangguhkan akun, dan 5 strike memblokir akun.
        </Alert>
      ) : null}

      <Field id={`note-${materialId}`} label="Catatan untuk pengunggah (opsional)">
        <Textarea
          id={`note-${materialId}`}
          name="note"
          rows={2}
          maxLength={1000}
          placeholder="Jelaskan bagian yang bermasalah agar pengunggah bisa memperbaiki"
        />
      </Field>

      {message ? <Alert variant="danger">{message}</Alert> : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="danger" loading={pending}>
          Kirim penolakan
        </Button>
      </div>
    </form>
  );
}

function ReportList({ reports }: { reports: ReportItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [actingId, setActingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  if (reports.length === 0) {
    return (
      <EmptyState
        icon={Flag}
        title="Tidak ada laporan terbuka"
        description="Laporan dari mahasiswa atas materi yang bermasalah akan muncul di sini untuk ditindaklanjuti."
      />
    );
  }

  return (
    <div>
      {notice ? (
        <Alert variant={notice.kind} className="mb-4">
          {notice.text}
        </Alert>
      ) : null}
      <ul className="space-y-3">
        {reports.map((r) => (
          <li key={r.id} className="rounded-2xl bg-card p-4 shadow-sm sm:p-5">
            <div className="flex items-start gap-2.5">
              <Flag className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-semibold">{r.materialTitle}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Alasan: {r.reason}
                  {r.note ? ` — ${r.note}` : ""}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(r.createdAt).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            </div>

            {confirmingId === r.id ? (
              <div className="mt-4">
                <Alert variant="warning">
                  Turunkan materi ini dari perpustakaan? Materi tidak lagi
                  dapat diunduh mahasiswa.
                </Alert>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={pending}
                    loading={actingId === r.id && pending}
                    onClick={() => {
                      setActingId(r.id);
                      startTransition(async () => {
                        const res = await removeMaterial(
                          r.materialId,
                          `Laporan: ${r.reason}`,
                          r.id,
                        );
                        setActingId(null);
                        setConfirmingId(null);
                        setNotice(
                          res.ok
                            ? {
                                kind: "success",
                                text: `“${r.materialTitle}” diturunkan. Laporan ditandai selesai.`,
                              }
                            : { kind: "danger", text: res.message },
                        );
                        router.refresh();
                      });
                    }}
                  >
                    <Ban aria-hidden />
                    Ya, turunkan materi
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pending}
                    onClick={() => setConfirmingId(null)}
                  >
                    Batal
                  </Button>
                </div>
              </div>
            ) : (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/70 pt-4">
                {r.materialId ? (
                  <a
                    href={`/materi/${r.materialId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-control-border bg-card px-4 text-sm font-semibold shadow-raised transition-shadow hover:shadow-md active:shadow-inset sm:min-h-9"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    Lihat materi
                  </a>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  disabled={pending}
                  loading={actingId === r.id && pending}
                  onClick={() => {
                    setActingId(r.id);
                    startTransition(async () => {
                      const res = await dismissReport(r.id);
                      setActingId(null);
                      setNotice(
                        res.ok
                          ? {
                              kind: "success",
                              text: `Laporan atas “${r.materialTitle}” diabaikan.`,
                            }
                          : { kind: "danger", text: res.message },
                      );
                      router.refresh();
                    });
                  }}
                >
                  Abaikan laporan
                </Button>
                <Button
                  type="button"
                  variant="dangerOutline"
                  disabled={pending}
                  className="sm:ml-auto"
                  onClick={() => setConfirmingId(r.id)}
                >
                  <Ban aria-hidden />
                  Turunkan materi
                </Button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CourseList({ courses }: { courses: PendingCourse[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [actingId, setActingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  if (courses.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Tidak ada usulan mata kuliah"
        description="Usulan mata kuliah baru dari kontributor akan muncul di sini untuk disetujui sebelum materi dapat menempel ke mata kuliah tersebut."
      />
    );
  }

  return (
    <div>
      {notice ? (
        <Alert variant={notice.kind} className="mb-4">
          {notice.text}
        </Alert>
      ) : null}
      <ul className="overflow-hidden rounded-2xl bg-card shadow-sm">
        {courses.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-4 transition-shadow hover:bg-background/60">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{c.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {c.prodiName} · Semester {c.semester} ·{" "}
                {new Date(c.createdAt).toLocaleString("id-ID", { dateStyle: "medium" })}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={pending}
              loading={actingId === c.id && pending}
              onClick={() => {
                setActingId(c.id);
                startTransition(async () => {
                  const res = await reviewCourse(c.id, true);
                  setActingId(null);
                  setNotice(
                    res.ok
                      ? {
                          kind: "success",
                          text: `Mata kuliah “${c.name}” disetujui dan dapat ditempeli materi.`,
                        }
                      : { kind: "danger", text: res.message },
                  );
                  router.refresh();
                });
              }}
            >
              <Check aria-hidden />
              Setujui matkul
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
