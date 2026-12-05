"use client";

import { useActionState } from "react";
import { proposeCourse, type ActionState } from "@/lib/actions/courses";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const initial: ActionState = { ok: false, message: "" };

export function ProposeCourseForm({
  prodiOptions,
}: {
  prodiOptions: { id: string; label: string }[];
}) {
  const [state, formAction, pending] = useActionState(proposeCourse, initial);

  return (
    <form action={formAction} className="space-y-4">
      <Field
        id="prodi_id"
        label="Program studi"
        required
        error={state.fieldErrors?.prodi_id}
      >
        <Select id="prodi_id" name="prodi_id" required defaultValue="">
          <option value="" disabled>
            Pilih program studi
          </option>
          {prodiOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        id="name"
        label="Nama mata kuliah"
        required
        error={state.fieldErrors?.name}
        hint="Tulis seperti di KRS, tanpa singkatan tambahan."
      >
        <Input
          id="name"
          name="name"
          required
          maxLength={120}
          placeholder="Mis. Statistika"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field
          id="semester"
          label="Semester"
          required
          error={state.fieldErrors?.semester}
        >
          <Select id="semester" name="semester" required defaultValue="">
            <option value="" disabled>
              Pilih
            </option>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((s) => (
              <option key={s} value={s}>
                Semester {s}
              </option>
            ))}
          </Select>
        </Field>

        <Field id="sks" label="SKS (opsional)">
          <Input
            id="sks"
            name="sks"
            type="number"
            min={1}
            max={12}
          />
        </Field>
      </div>

      {state.message ? (
        <Alert variant={state.ok ? "success" : "danger"}>{state.message}</Alert>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {pending ? "Mengirim usulan…" : "Ajukan mata kuliah"}
      </Button>
    </form>
  );
}
