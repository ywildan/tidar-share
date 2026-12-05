"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, FileUp } from "lucide-react";
import { uploadMaterial, type UploadState } from "@/lib/actions/materials";
import { MATERIAL_TYPES } from "@/lib/catalog";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const initial: UploadState = { ok: false, message: "" };

export function UploadForm({
  courses,
}: {
  courses: { id: string; name: string; semester: number; prodi_id: string | null }[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(uploadMaterial, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const currentYear = new Date().getFullYear();
  const defaultAy = `${currentYear}/${currentYear + 1}`;

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setFileName(null);
      router.refresh();
    }
  }, [state.ok, router]);

  const fileError = state.fieldErrors?.file;

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-5 rounded-2xl bg-card p-5 shadow-sm sm:p-6"
    >
      <Field
        id="course_id"
        label="Mata kuliah"
        required
        error={state.fieldErrors?.course_id}
        hint={
          <>
            Matkul tidak ada di daftar?{" "}
            <a href="/usulkan-matkul" className="font-semibold text-primary-strong underline">
              Usulkan dulu
            </a>
            .
          </>
        }
      >
        <Select id="course_id" name="course_id" required defaultValue="">
          <option value="" disabled>
            Pilih mata kuliah
          </option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (Semester {c.semester})
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="type" label="Jenis materi" required error={state.fieldErrors?.type}>
          <Select id="type" name="type" required defaultValue="">
            <option value="" disabled>
              Pilih jenis
            </option>
            {MATERIAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          id="semester"
          label="Semester"
          required
          error={state.fieldErrors?.semester}
        >
          <Select id="semester" name="semester" required defaultValue="">
            <option value="" disabled>
              Pilih semester
            </option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field id="title" label="Judul materi" required error={state.fieldErrors?.title}>
        <Input
          id="title"
          name="title"
          required
          maxLength={200}
          placeholder="Mis. Rangkuman UTS Statistika Bab 1–4"
        />
      </Field>

      <Field id="description" label="Deskripsi (opsional)">
        <Textarea
          id="description"
          name="description"
          rows={3}
          maxLength={2000}
          placeholder="Isi materi, bab yang dicakup, catatan penting…"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="academic_year"
          label="Tahun akademik"
          required
          error={state.fieldErrors?.academic_year}
          hint="Format: 2024/2025"
        >
          <Input
            id="academic_year"
            name="academic_year"
            required
            defaultValue={defaultAy}
            pattern="\d{4}/\d{4}"
            placeholder="2024/2025"
            inputMode="numeric"
          />
        </Field>

        <Field id="lecturer_name" label="Nama dosen (opsional)">
          <Input
            id="lecturer_name"
            name="lecturer_name"
            maxLength={120}
            placeholder="Mis. Dr. Siti Rahayu"
          />
        </Field>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="file" className="block text-sm font-medium">
          Berkas
          <span aria-hidden className="text-danger"> *</span>
          <span className="sr-only">(wajib diisi)</span>
        </label>
        <label
          htmlFor="file"
          className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-control-border bg-background px-4 py-7 text-center shadow-inset transition-[box-shadow,border-color] hover:border-control-border-hover hover:shadow-inset-deep has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring"
        >
          <span className="grid size-11 place-items-center rounded-full bg-card text-indigo-600 shadow-sm">
            <FileUp className="size-5" aria-hidden />
          </span>
          <span className="mt-1 text-sm font-semibold">{fileName ?? "Klik untuk memilih berkas"}</span>
          <span className="text-xs text-muted-foreground">
            PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG, PNG, ZIP · maks 25 MB
          </span>
          <input
            id="file"
            name="file"
            type="file"
            required
            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.zip"
            aria-invalid={Boolean(fileError)}
            aria-describedby={fileError ? "file-error" : undefined}
            className="sr-only"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
        {fileError ? (
          <p
            id="file-error"
            className="flex items-center gap-1 text-xs font-medium text-danger"
          >
            <CircleAlert className="size-3.5 shrink-0" aria-hidden />
            {fileError}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <label className="flex items-start gap-2.5 rounded-xl bg-warning-bg p-3.5 text-xs leading-relaxed shadow-[inset_2px_2px_5px_rgb(163_177_198/0.35),inset_-2px_-2px_5px_rgb(255_255_255/0.6)]">
          <input
            type="checkbox"
            name="declaration"
            required
            className="mt-0.5 size-4 shrink-0 accent-primary"
            aria-invalid={Boolean(state.fieldErrors?.declaration)}
            aria-describedby={
              state.fieldErrors?.declaration ? "declaration-error" : undefined
            }
          />
          <span>
            <strong className="font-semibold text-foreground">Deklarasi hak cipta.</strong>{" "}
            Saya menyatakan materi ini adalah karya saya / karya yang saya izinkan
            dibagikan, bukan buku atau materi berhak cipta yang dilarang
            didistribusikan. Saya bertanggung jawab penuh atas konten ini.
          </span>
        </label>
        {state.fieldErrors?.declaration ? (
          <p
            id="declaration-error"
            className="flex items-center gap-1 text-xs font-medium text-danger"
          >
            <CircleAlert className="size-3.5 shrink-0" aria-hidden />
            {state.fieldErrors.declaration}
          </p>
        ) : null}
      </div>

      {state.message ? (
        <Alert variant={state.ok ? "success" : "danger"}>{state.message}</Alert>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {pending ? "Mengunggah berkas…" : "Kirim untuk ditinjau moderator"}
      </Button>
    </form>
  );
}
