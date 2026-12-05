import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Tentang TidarShare",
  description:
    "TidarShare adalah inisiatif komunitas mahasiswa Universitas Tidar — bukan produk resmi universitas.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">Beranda</Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Tentang</span>
      </nav>

      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
        Tentang TidarShare
      </h1>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
        <p className="flex items-start gap-2 font-medium">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Bukan produk resmi Universitas Tidar
        </p>
        <p className="mt-1.5 pl-6">
          TidarShare adalah inisiatif independen sekelompok mahasiswa. Kami tidak
          mewakili, tidak didukung oleh, dan tidak berafiliasi resmi dengan
          Universitas Tidar. Kami tidak memakai logo, lambang, atau atribut resmi
          kampus.
        </p>
      </div>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-base font-semibold text-foreground">Masalah yang kami lihat</h2>
          <p className="mt-2">
            Materi kuliah tersebar di grup WhatsApp per angkatan dan Google Drive
            pribadi. Ketika angkatan lulus, rangkuman dan soal ujian ikut hilang.
            Mahasiswa tingkat awal tidak tahu materi apa yang dipakai di semester
            atas. Tidak ada tempat terpusat yang bisa dicari lintas angkatan.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Yang kami bangun</h2>
          <p className="mt-2">
            Perpustakaan materi yang terstruktur per fakultas → prodi → semester →
            mata kuliah. Diisi oleh mahasiswa terverifikasi, ditinjau oleh
            moderator dari prodi yang sama sebelum tayang.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Prinsip kami</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Non-afiliasi eksplisit dengan universitas.</li>
            <li>Verifikasi mandiri lewat email kampus @students.untidar.ac.id.</li>
            <li>Menghormati hak cipta; larangan buku komersial utuh; alur takedown 1×24 jam.</li>
            <li>Data minimum sesuai UU PDP; hak hapus akun.</li>
            <li>Moderasi komunitas dengan sistem strike.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">Kontak</h2>
          <p className="mt-2">
            Kanal kontak resmi (email/Instagram) akan dicantumkan di sini sebelum
            peluncuran. Sementara itu, gunakan halaman{" "}
            <Link href="/kebijakan/pelaporan" className="font-medium text-primary hover:underline">
              Pelaporan
            </Link>{" "}
            untuk urusan konten dan hak cipta.
          </p>
        </section>
      </div>
    </div>
  );
}
