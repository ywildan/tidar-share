import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { AuthStage } from "@/components/auth/auth-stage";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke TidarShare dengan email kampus Universitas Tidar.",
};

type Props = { searchParams: Promise<{ mode?: string }> };

export default async function MasukPage({ searchParams }: Props) {
  const { mode } = await searchParams;

  return (
    <AuthStage
      title="Masuk"
      description="Gunakan tautan sekali pakai ke email kampus, atau kata sandi."
      aside={
        <p className="mt-6 text-xs leading-relaxed text-subtle">
          Dengan masuk, kamu menyetujui{" "}
          <Link href="/kebijakan/privasi" className="font-medium underline hover:text-foreground">
            kebijakan privasi
          </Link>{" "}
          dan{" "}
          <Link href="/kebijakan/pedoman" className="font-medium underline hover:text-foreground">
            pedoman komunitas
          </Link>
          . Belum punya akun?{" "}
          <Link href="/daftar" className="font-bold text-indigo-700 hover:underline">
            Gabung di sini
          </Link>
          .
        </p>
      }
    >
      <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
        <LoginForm defaultMode={mode === "sandi" ? "sandi" : "tautan"} />
      </div>
    </AuthStage>
  );
}
