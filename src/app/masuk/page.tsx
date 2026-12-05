import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke TidarShare dengan email kampus Universitas Tidar.",
};

type Props = { searchParams: Promise<{ mode?: string }> };

export default async function MasukPage({ searchParams }: Props) {
  const { mode } = await searchParams;

  return renderPage(mode === "sandi" ? "sandi" : "tautan");
}

function renderPage(mode: "tautan" | "sandi") {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-14 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">Masuk</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Masuk dengan tautan sekali pakai ke email kampus, atau dengan kata sandi.
      </p>

      <div className="mt-6 rounded-xl border bg-card p-6 shadow-sm">
        <LoginForm defaultMode={mode} />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Dengan masuk, kamu menyetujui{" "}
        <Link href="/kebijakan/privasi" className="underline hover:text-foreground">
          kebijakan privasi
        </Link>{" "}
        dan{" "}
        <Link href="/kebijakan/pedoman" className="underline hover:text-foreground">
          pedoman komunitas
        </Link>
        . Belum punya akun?{" "}
        <Link href="/daftar" className="font-medium text-primary hover:underline">
          Daftar di sini
        </Link>
        .
      </p>
    </div>
  );
}
