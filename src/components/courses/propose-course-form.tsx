"use client";

import { useActionState } from "react";
import { proposeCourse, type ActionState } from "@/lib/actions/courses";

const initial: ActionState = { ok: false, message: "" };

export function ProposeCourseForm({
  prodiOptions,
}: {
  prodiOptions: { id: string; label: string }[];
}) {
  const [state, formAction, pending] = useActionState(proposeCourse, initial);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="prodi_id" className="block text-sm font-medium">
          Program studi <span className="text-red-600">*</span>
        </label>
        <select
          id="prodi_id"
          name="prodi_id"
          required
          defaultValue=""
          className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
        >
          <option value="" disabled>Pilih program studi</option>
          {prodiOptions.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
        {state.fieldErrors?.prodi_id ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.prodi_id}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Nama mata kuliah <span className="text-red-600">*</span>
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={120}
          placeholder="Mis. Statistika"
          className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
        />
        {state.fieldErrors?.name ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.name}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-3">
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
            <option value="" disabled>Pilih</option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>
          {state.fieldErrors?.semester ? (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.semester}</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="sks" className="block text-sm font-medium">
            SKS <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
          </label>
          <input
            id="sks"
            name="sks"
            type="number"
            min={1}
            max={12}
            className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
          />
        </div>
      </div>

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
        {pending ? "Mengirim…" : "Ajukan mata kuliah"}
      </button>
    </form>
  );
}
