import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { MagicLinkForm } from "@/components/auth/magic-link-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Gabung",
  description:
    "Daftar TidarShare dengan email kampus Universitas Tidar dan mulai berbagi materi kuliah.",
};

export default function DaftarPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-14 sm:px-6">
      <h1 className="font-sans text-h1 font-extrabold tracking-tight text-primary">Gabung TidarShare</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Gratis, hanya untuk mahasiswa aktif Universitas Tidar.
      </p>

      <ul className="mt-5 space-y-2.5 text-sm">
        {[
          "Verifikasi lewat email @students.untidar.ac.id",
          "Unduh materi setelah akun terverifikasi",
          "Unggah materi — moderasi oleh senior prodi",
          "Data minimal: nama, NPM, email. Bisa dihapus kapan saja.",
        ].map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary-strong" aria-hidden />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <Card className="mt-6 p-5 sm:p-6">
        <p className="mb-4 text-sm font-semibold">Langkah 1 — verifikasi email</p>
        <MagicLinkForm />
      </Card>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Setelah mengklik tautan di email, kamu akan diminta melengkapi NPM,
        program studi, dan angkatan. Baca{" "}
        <Link href="/kebijakan/privasi" className="underline hover:text-foreground">
          kebijakan privasi
        </Link>{" "}
        dulu bila perlu. Sudah punya akun?{" "}
        <Link href="/masuk" className="font-semibold text-primary-strong hover:underline">
          Masuk
        </Link>
        .
      </p>
    </div>
  );
}
