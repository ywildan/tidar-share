"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { completeProfile, type AuthState } from "@/lib/actions/auth";

const initial: AuthState = { ok: false, message: "" };

export function ProfileForm({
  prodiOptions,
}: {
  prodiOptions: { id: string; label: string; code: string }[];
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(completeProfile, initial);

  useEffect(() => {
    if (state.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }, [state.ok, router]);

  return (
    <form action={formAction} className="space-y-4">
      <Field
        id="full_name"
        label="Nama lengkap"
        placeholder="Sesuai KTM"
        error={state.fieldErrors?.full_name}
        autoComplete="name"
      />
      <Field
        id="display_name"
        label="Nama tampilan"
        placeholder="Nama yang terlihat publik"
        error={state.fieldErrors?.display_name}
      />

      <div className="grid grid-cols-2 gap-3">
        <Field
          id="npm"
          label="NPM"
          placeholder="123456789"
          error={state.fieldErrors?.npm}
          inputMode="numeric"
        />
        <Field
          id="angkatan"
          label="Angkatan"
          placeholder="2024"
          error={state.fieldErrors?.angkatan}
          inputMode="numeric"
        />
      </div>

      <div>
        <label htmlFor="prodi_id" className="block text-sm font-medium">
          Program studi
        </label>
        <select
          id="prodi_id"
          name="prodi_id"
          required
          defaultValue=""
          className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
        >
          <option value="" disabled>
            Pilih program studi
          </option>
          {prodiOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        {state.fieldErrors?.prodi_id ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.prodi_id}</p>
        ) : null}
      </div>

      <label className="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3 text-xs leading-relaxed">
        <input type="checkbox" name="consent" required className="mt-0.5 size-4" />
        <span>
          Saya menyetujui pengumpulan data minimum (nama, NPM, email) untuk
          keperluan verifikasi dan kebijakan privasi.
        </span>
      </label>

      <label className="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3 text-xs leading-relaxed">
        <input type="checkbox" name="copyright" required className="mt-0.5 size-4" />
        <span>
          Saya berjanji hanya mengunggah materi yang boleh saya bagikan dan tidak
          melanggar hak cipta pihak lain.
        </span>
      </label>

      {state.message && !state.ok ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Menyimpan…" : "Simpan profil"}
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  placeholder,
  error,
  autoComplete,
  inputMode,
}: {
  id: string;
  label: string;
  placeholder?: string;
  error?: string;
  autoComplete?: string;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        required
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
      />
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
