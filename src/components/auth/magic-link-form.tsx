"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import { requestMagicLink, type AuthState } from "@/lib/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const initial: AuthState = { ok: false, message: "" };

export function MagicLinkForm() {
  const [state, formAction, pending] = useActionState(requestMagicLink, initial);

  return (
    <form action={formAction} className="space-y-4">
      <Field
        id="email"
        label="Email kampus"
        required
        error={state.fieldErrors?.email}
        hint={
          <>
            Hanya email{" "}
            <code className="rounded bg-background px-1.5 py-0.5 shadow-[inset_1px_1px_3px_rgb(163_177_198/0.45),inset_-1px_-1px_3px_rgb(255_255_255/0.8)]">@students.untidar.ac.id</code>{" "}
            yang diterima. Buat lewat portal SMART bila belum punya.
          </>
        }
      >
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="nama@students.untidar.ac.id"
          icon={<Mail aria-hidden />}
        />
      </Field>

      <Button type="submit" size="lg" loading={pending} className="w-full">
        {pending ? "Mengirim tautan…" : "Kirim tautan masuk"}
      </Button>

      {state.message ? (
        <Alert variant={state.ok ? "success" : "danger"}>{state.message}</Alert>
      ) : null}
    </form>
  );
}
