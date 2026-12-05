"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { completeProfile, type AuthState } from "@/lib/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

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
        required
        error={state.fieldErrors?.full_name}
        hint="Sesuai KTM, dipakai untuk verifikasi akun."
      >
        <Input
          id="full_name"
          name="full_name"
          required
          placeholder="Nama lengkap sesuai KTM"
          autoComplete="name"
        />
      </Field>

      <Field
        id="display_name"
        label="Nama tampilan"
        required
        error={state.fieldErrors?.display_name}
        hint="Nama yang terlihat publik pada materi yang kamu unggah."
      >
        <Input
          id="display_name"
          name="display_name"
          required
          placeholder="Nama yang terlihat publik"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field id="npm" label="NPM" required error={state.fieldErrors?.npm}>
          <Input
            id="npm"
            name="npm"
            required
            placeholder="123456789"
            inputMode="numeric"
          />
        </Field>
        <Field
          id="angkatan"
          label="Angkatan"
          required
          error={state.fieldErrors?.angkatan}
        >
          <Input
            id="angkatan"
            name="angkatan"
            required
            placeholder="2024"
            inputMode="numeric"
          />
        </Field>
      </div>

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

      <label className="flex items-start gap-2.5 rounded-xl bg-background p-3 text-xs leading-relaxed shadow-inset">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 size-4 shrink-0 accent-primary"
        />
        <span>
          Saya menyetujui pengumpulan data minimum (nama, NPM, email) untuk
          keperluan verifikasi dan kebijakan privasi.
        </span>
      </label>

      <label className="flex items-start gap-2.5 rounded-xl bg-background p-3 text-xs leading-relaxed shadow-inset">
        <input
          type="checkbox"
          name="copyright"
          required
          className="mt-0.5 size-4 shrink-0 accent-primary"
        />
        <span>
          Saya berjanji hanya mengunggah materi yang boleh saya bagikan dan tidak
          melanggar hak cipta pihak lain.
        </span>
      </label>

      {state.message && !state.ok ? (
        <Alert variant="danger">{state.message}</Alert>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {pending ? "Menyimpan profil…" : "Simpan profil dan lanjut ke dashboard"}
      </Button>
    </form>
  );
}
