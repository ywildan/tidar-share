"use client";

import { useActionState, useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import {
  requestMagicLink,
  signInWithPassword,
  type AuthState,
} from "@/lib/actions/auth";

const initial: AuthState = { ok: false, message: "" };

type Mode = "tautan" | "sandi";

/**
 * @param defaultMode tab yang terbuka lebih dulu. Bisa diatur lewat
 *   `/masuk?mode=sandi` — memudahkan berbagi tautan untuk akun demo.
 */
export function LoginForm({ defaultMode = "tautan" }: { defaultMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [linkState, linkAction, linkPending] = useActionState(
    requestMagicLink,
    initial,
  );
  const [pwState, pwAction, pwPending] = useActionState(
    signInWithPassword,
    initial,
  );

  const state = mode === "tautan" ? linkState : pwState;
  const pending = mode === "tautan" ? linkPending : pwPending;
  const formAction = mode === "tautan" ? linkAction : pwAction;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Cara masuk"
        className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "tautan"}
          onClick={() => setMode("tautan")}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            mode === "tautan"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Tautan email
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "sandi"}
          onClick={() => setMode("sandi")}
          className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            mode === "sandi"
              ? "bg-card text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Kata sandi
        </button>
      </div>

      <form key={mode} action={formAction} className="space-y-4">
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
              className="h-11 w-full rounded-lg border bg-card pl-10 pr-3 text-sm"
            />
          </div>
          {state.fieldErrors?.email ? (
            <p className="mt-1 text-xs text-red-600">{state.fieldErrors.email}</p>
          ) : null}
        </div>

        {mode === "sandi" ? (
          <div>
            <label htmlFor="password" className="block text-sm font-medium">
              Kata sandi
            </label>
            <div className="relative mt-1.5">
              <KeyRound
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="h-11 w-full rounded-lg border bg-card pl-10 pr-3 text-sm"
              />
            </div>
            {state.fieldErrors?.password ? (
              <p className="mt-1 text-xs text-red-600">
                {state.fieldErrors.password}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Kami kirim tautan sekali pakai ke email{" "}
            <code className="rounded bg-muted px-1">@students.untidar.ac.id</code>
            . Tanpa kata sandi.
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending
            ? "Memproses…"
            : mode === "tautan"
              ? "Kirim tautan masuk"
              : "Masuk"}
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
    </div>
  );
}
