import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Copyright,
  Flag,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

export const metadata: Metadata = {
  title: "Tentang TidarShare",
  description:
    "TidarShare adalah inisiatif komunitas mahasiswa Universitas Tidar — bukan produk resmi universitas.",
};

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Verifikasi mandiri",
    body: "Akun diverifikasi lewat email kampus @students.untidar.ac.id.",
  },
  {
    icon: Copyright,
    title: "Hormati hak cipta",
    body: "Buku komersial utuh dilarang. Alur takedown ditindaklanjuti 1×24 jam.",
  },
  {
    icon: Users,
    title: "Moderasi komunitas",
    body: "Senior prodi meninjau materi, dengan sistem strike untuk pelanggaran.",
  },
  {
    icon: Flag,
    title: "Data minimum",
    body: "Sesuai UU PDP: nama, NPM, email. Akun bisa dihapus kapan saja.",
  },
];

export default function AboutPage() {
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Tentang" }]}
        eyebrow="Tentang"
        title="Tentang TidarShare"
        description="Pustaka materi kuliah yang dibangun mahasiswa, untuk mahasiswa."
      />

      <Alert variant="warning" title="Bukan produk resmi Universitas Tidar" className="mt-5">
        <p>
          TidarShare adalah inisiatif independen sekelompok mahasiswa. Kami tidak
          mewakili, tidak didukung oleh, dan tidak berafiliasi resmi dengan
          Universitas Tidar. Kami tidak memakai logo, lambang, atau atribut resmi
          kampus.
        </p>
      </Alert>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-card p-5 shadow-sm sm:p-6">
          <h2 className="text-[15px] font-bold text-foreground">Masalah yang kami lihat</h2>
          <p className="mt-2 text-small leading-relaxed text-muted-foreground">
            Materi kuliah tersebar di grup WhatsApp per angkatan dan Google Drive
            pribadi. Ketika angkatan lulus, rangkuman dan soal ujian ikut hilang.
            Mahasiswa tingkat awal tidak tahu materi apa yang dipakai di semester
            atas. Tidak ada tempat terpusat yang bisa dicari lintas angkatan.
          </p>
        </section>

        <section className="rounded-2xl bg-primary-soft p-5 shadow-sm sm:p-6">
          <span className="grid size-10 place-items-center rounded-xl bg-card text-indigo-600 shadow-raised">
            <BookOpen className="size-5" aria-hidden />
          </span>
          <h2 className="mt-3 text-[15px] font-bold text-accent-foreground">
            Yang kami bangun
          </h2>
          <p className="mt-1.5 text-small leading-relaxed text-accent-foreground/80">
            Perpustakaan materi yang terstruktur fakultas → prodi → semester →
            mata kuliah. Diisi mahasiswa terverifikasi, ditinjau moderator dari
            prodi yang sama sebelum tayang.
          </p>
        </section>
      </div>

      <section className="mt-4">
        <h2 className="text-[15px] font-bold text-foreground">Prinsip kami</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="flex gap-3 rounded-2xl bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-background text-muted-foreground shadow-inset">
                <p.icon className="size-4" aria-hidden />
              </span>
              <div>
                <p className="text-small font-bold text-foreground">{p.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-subtle">{p.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 rounded-2xl bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-[15px] font-bold text-foreground">Kontak & pelaporan</h2>
        <p className="mt-1.5 text-small leading-relaxed text-muted-foreground">
          Kanal kontak resmi (email/Instagram) akan dicantumkan sebelum
          peluncuran. Sementara itu, gunakan halaman pelaporan untuk urusan
          konten dan hak cipta.
        </p>
        <Link
          href="/kebijakan/pelaporan"
          className="mt-3 inline-flex min-h-9 items-center gap-1 text-small font-bold text-indigo-700 hover:underline"
        >
          Buka halaman pelaporan
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>
    </PageContainer>
  );
}
