"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp } from "lucide-react";
import { uploadMaterial, type UploadState } from "@/lib/actions/materials";
import { MATERIAL_TYPES } from "@/lib/catalog";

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

  return (
    <form ref={formRef} action={formAction} className="space-y-5 rounded-xl border bg-card p-6 shadow-sm">
      <div>
        <label htmlFor="course_id" className="block text-sm font-medium">
          Mata kuliah <span className="text-red-600">*</span>
        </label>
        <select
          id="course_id"
          name="course_id"
          required
          defaultValue=""
          className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
        >
          <option value="" disabled>Pilih mata kuliah</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (Semester {c.semester})
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-muted-foreground">
          Matkul tidak ada?{" "}
          <a href="/usulkan-matkul" className="text-primary hover:underline">
            Usulkan dulu
          </a>
          .
        </p>
        {state.fieldErrors?.course_id ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.course_id}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="type" className="block text-sm font-medium">
            Jenis materi <span className="text-red-600">*</span>
          </label>
          <select
            id="type"
            name="type"
            required
            defaultValue=""
            className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
          >
            <option value="" disabled>Pilih jenis</option>
            {MATERIAL_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          {state.fieldErrors?.type ? (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.type}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="semester" className="block text-sm font-medium">
            Semester <span className="text-red-600">*</span>
          </label>
          <select
            id="semester"
            name="semester"
            required
            defaultValue=""
            className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
          >
            <option value="" disabled>Pilih semester</option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>
          {state.fieldErrors?.semester ? (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.semester}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="title" className="block text-sm font-medium">
          Judul materi <span className="text-red-600">*</span>
        </label>
        <input
          id="title"
          name="title"
          required
          maxLength={200}
          placeholder="Mis. Rangkuman UTS Statistika Bab 1–4"
          className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
        />
        {state.fieldErrors?.title ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.title}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium">
          Deskripsi <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={2000}
          placeholder="Isi materi, bab yang dicakup, catatan penting…"
          className="mt-1.5 w-full rounded-lg border bg-card px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="academic_year" className="block text-sm font-medium">
            Tahun akademik <span className="text-red-600">*</span>
          </label>
          <input
            id="academic_year"
            name="academic_year"
            required
            defaultValue={defaultAy}
            pattern="\d{4}/\d{4}"
            placeholder="2024/2025"
            className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
          />
          {state.fieldErrors?.academic_year ? (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.academic_year}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="lecturer_name" className="block text-sm font-medium">
            Nama dosen <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
          </label>
          <input
            id="lecturer_name"
            name="lecturer_name"
            maxLength={120}
            placeholder="Mis. Dr. Siti Rahayu"
            className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="file" className="block text-sm font-medium">
          Berkas <span className="text-red-600">*</span>
        </label>
        <label
          htmlFor="file"
          className="mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed bg-muted/30 px-4 py-6 text-center transition-colors hover:bg-muted/60"
        >
          <FileUp className="size-6 text-muted-foreground" aria-hidden />
          <span className="text-sm font-medium">
            {fileName ?? "Klik untuk memilih berkas"}
          </span>
          <span className="text-xs text-muted-foreground">
            PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG, PNG, ZIP · maks 25 MB
          </span>
          <input
            id="file"
            name="file"
            type="file"
            required
            accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.zip"
            className="sr-only"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
          />
        </label>
        {state.fieldErrors?.file ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.file}</p>
        ) : null}
      </div>

      <label className="flex items-start gap-2.5 rounded-lg border bg-accent/40 p-3.5 text-xs leading-relaxed">
        <input type="checkbox" name="declaration" required className="mt-0.5 size-4 shrink-0" />
        <span>
          <strong className="text-foreground">Deklarasi hak cipta.</strong> Saya
          menyatakan materi ini adalah karya saya / karya yang saya izinkan
          dibagikan, bukan buku atau materi berhak cipta yang dilarang
          didistribusikan. Saya bertanggung jawab penuh atas konten ini.
        </span>
      </label>
      {state.fieldErrors?.declaration ? (
        <p className="text-xs text-red-600">{state.fieldErrors.declaration}</p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className={`rounded-lg border p-3 text-sm ${
            state.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Mengunggah…" : "Kirim untuk moderasi"}
      </button>
    </form>
  );
}
