"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import { requestMagicLink, type AuthState } from "@/lib/actions/auth";

const initial: AuthState = { ok: false, message: "" };

export function MagicLinkForm() {
  const [state, formAction, pending] = useActionState(requestMagicLink, initial);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email kampus
        </label>
        <div className="relative mt-1.5">
          <Mail
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="nama@students.untidar.ac.id"
            aria-invalid={Boolean(state.fieldErrors?.email)}
            aria-describedby="email-hint"
            className="h-11 w-full rounded-lg border bg-card pl-10 pr-3 text-sm"
          />
        </div>
        <p id="email-hint" className="mt-1.5 text-xs text-muted-foreground">
          Hanya email <code className="rounded bg-muted px-1">@students.untidar.ac.id</code>{" "}
          yang diterima. Buat lewat portal SMART bila belum punya.
        </p>
        {state.fieldErrors?.email ? (
          <p className="mt-1 text-xs text-red-600">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={pending}
        className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? "Mengirim…" : "Kirim tautan masuk"}
      </button>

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
    </form>
  );
}
