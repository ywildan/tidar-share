"use client";

import { useActionState, useState } from "react";
import { KeyRound, Mail } from "lucide-react";
import {
  requestMagicLink,
  signInWithPassword,
  type AuthState,
} from "@/lib/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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

  const tabClass = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm font-medium transition-colors",
      active
        ? "border border-border bg-card text-foreground"
        : "border border-transparent text-muted-foreground hover:text-foreground",
    );

  return (
    <div>
      <div
        role="tablist"
        aria-label="Cara masuk"
        className="mb-5 grid grid-cols-2 gap-1 rounded-lg border bg-muted/60 p-1"
      >
        <button
          type="button"
          role="tab"
          id="tab-tautan"
          aria-selected={mode === "tautan"}
          aria-controls="panel-masuk"
          onClick={() => setMode("tautan")}
          className={tabClass(mode === "tautan")}
        >
          Tautan email
        </button>
        <button
          type="button"
          role="tab"
          id="tab-sandi"
          aria-selected={mode === "sandi"}
          aria-controls="panel-masuk"
          onClick={() => setMode("sandi")}
          className={tabClass(mode === "sandi")}
        >
          Kata sandi
        </button>
      </div>

      <form
        key={mode}
        id="panel-masuk"
        role="tabpanel"
        aria-labelledby={`tab-${mode}`}
        action={formAction}
        className="space-y-4"
      >
        <Field
          id="email"
          label="Email kampus"
          required
          error={state.fieldErrors?.email}
          hint={
            mode === "tautan" ? (
              <>
                Kami kirim tautan sekali pakai ke email{" "}
                <code className="rounded bg-muted px-1">@students.untidar.ac.id</code>.
                Tanpa kata sandi.
              </>
            ) : undefined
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

        {mode === "sandi" ? (
          <Field
            id="password"
            label="Kata sandi"
            required
            error={state.fieldErrors?.password}
          >
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              icon={<KeyRound aria-hidden />}
            />
          </Field>
        ) : null}

        <Button type="submit" size="lg" loading={pending} className="w-full">
          {pending
            ? "Memproses…"
            : mode === "tautan"
              ? "Kirim tautan masuk"
              : "Masuk dengan kata sandi"}
        </Button>

        {state.message ? (
          <Alert variant={state.ok ? "success" : "danger"}>{state.message}</Alert>
        ) : null}
      </form>
    </div>
  );
}
