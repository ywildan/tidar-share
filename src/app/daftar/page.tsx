import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { MagicLinkForm } from "@/components/auth/magic-link-form";
import { AuthStage } from "@/components/auth/auth-stage";

export const metadata: Metadata = {
  title: "Gabung",
  description:
    "Daftar TidarShare dengan email kampus Universitas Tidar dan mulai berbagi materi kuliah.",
};

const BENEFITS = [
  "Verifikasi lewat email @students.untidar.ac.id",
  "Unduh materi setelah akun terverifikasi",
  "Unggah materi — ditinjau moderator prodi",
  "Data minimal: nama, NPM, email. Bisa dihapus kapan saja.",
];

export default function DaftarPage() {
  return (
    <AuthStage
      title="Gabung TidarShare"
      description="Gratis, hanya untuk mahasiswa aktif Universitas Tidar."
      aside={
        <p className="mt-6 text-xs leading-relaxed text-subtle">
          Setelah tautan email diklik, kamu melengkapi NPM, program studi, dan
          angkatan. Baca{" "}
          <Link href="/kebijakan/privasi" className="font-medium underline hover:text-foreground">
            kebijakan privasi
          </Link>{" "}
          bila perlu. Sudah punya akun?{" "}
          <Link href="/masuk" className="font-bold text-indigo-700 hover:underline">
            Masuk
          </Link>
          .
        </p>
      }
    >
      <ul className="space-y-2">
        {BENEFITS.map((item) => (
          <li key={item} className="flex items-start gap-2 text-small text-muted-foreground">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-teal-bg text-teal">
              <Check className="size-3" aria-hidden strokeWidth={3} />
            </span>
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
        <p className="mb-4 flex items-center gap-2 text-sm font-bold">
          <span className="grid size-6 place-items-center rounded-full bg-primary text-[11px] text-white">
            1
          </span>
          Verifikasi email kampus
        </p>
        <MagicLinkForm />
      </div>
    </AuthStage>
  );
}
