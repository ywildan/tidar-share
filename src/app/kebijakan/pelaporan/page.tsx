import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/policy-layout";

export const metadata: Metadata = {
  title: "Pelaporan",
  description:
    "Cara melaporkan materi yang melanggar hak cipta, memuat data pribadi, atau melanggar pedoman komunitas TidarShare.",
};

export default function ReportPolicyPage() {
  return (
    <PolicyLayout
      activeLabel="Pelaporan"
      title="Pelaporan & Takedown"
      updated="5 Desember 2025"
      intro="Kami menindaklanjuti laporan pelanggaran dalam 1×24 jam. Berikut cara melapor dan apa yang terjadi setelahnya."
    >
      <h2>1. Melapor dari halaman materi</h2>
      <ol>
        <li>Buka halaman materi yang bermasalah.</li>
        <li>Pilih tombol <strong>Lapor</strong>.</li>
        <li>Pilih alasan: hak cipta, bukan materi kuliah, kualitas buruk, spam, duplikat, atau lainnya.</li>
        <li>Tambahkan catatan singkat bila perlu. Laporan masuk antrean moderator prodi.</li>
      </ol>

      <h2>2. Melapor sebagai pemilik hak cipta</h2>
      <p>
        Sertakan: tautan materi, nama karya asli, bukti kepemilikan (tautan
        publikasi, halaman hak cipta, atau kontrak), dan pernyataan itikad baik.
        Materi yang diklaim akan disembunyikan sementara selama peninjauan.
      </p>

      <h2>3. Yang terjadi setelah laporan</h2>
      <ul>
        <li>Moderator meninjau dalam 1×24 jam.</li>
        <li>Laporan dapat diabaikan (tidak terbukti) atau ditindaklanjuti (materi diturunkan).</li>
        <li>Pengunggah menerima notifikasi dan dapat mengajukan banding ke admin.</li>
        <li>Laporan yang terbukti valid memberi 1 strike kepada pengunggah.</li>
      </ul>

      <h2>4. Kasus mendesak</h2>
      <p>
        Untuk data pribadi yang tersebar atau ancaman, tandai laporan dengan
        kategori <strong>lainnya</strong> dan tulis “URGENT” di catatan. Admin
        akan memprioritaskan.
      </p>

      <p className="not-prose mt-6 rounded-lg bg-background p-4 text-xs shadow-inset">
        Fitur formulir laporan publik (tanpa login) tersedia pada fase berikutnya.
        Untuk MVP, pelaporan dilakukan oleh pengguna terverifikasi lewat tombol
        Lapor; pemilik hak cipta eksternal dapat menghubungi admin lewat kanal
        yang dicantumkan di halaman{" "}
        <Link href="/tentang" className="underline">Tentang</Link>.
      </p>
    </PolicyLayout>
  );
}
