import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/policy-layout";

export const metadata: Metadata = {
  title: "Pedoman Komunitas",
  description:
    "Aturan berbagi materi, standar moderasi, sistem strike, dan cara melaporkan konten di TidarShare.",
};

export default function GuidelinesPage() {
  return (
    <PolicyLayout
      activeLabel="Pedoman"
      title="Pedoman Komunitas"
      updated="5 Desember 2025"
      intro="TidarShare hidup dari kontribusi sukarela. Pedoman ini menjaga kualitas materi dan suasana yang aman bagi semua mahasiswa."
    >
      <h2>1. Prinsip dasar</h2>
      <ul>
        <li>Bantu juniormu, bukan sekadar mengumpulkan poin.</li>
        <li>Hormati hak cipta dan privasi orang lain.</li>
        <li>Jujur soal sumber dan kepemilikan materi.</li>
      </ul>

      <h2>2. Standar materi</h2>
      <ul>
        <li>Judul jelas: sebutkan matkul, topik, dan jenis (mis. “Rangkuman UTS Statistika Bab 1–4”).</li>
        <li>Pilih jenis materi dan semester yang tepat.</li>
        <li>Berkas bisa dibaca, tidak korup, dan tidak memuat malware.</li>
        <li>Maksimal 25 MB per berkas; format: PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG, PNG, ZIP.</li>
        <li>Maksimal 10 unggahan per hari per akun.</li>
      </ul>

      <h2>3. Moderasi</h2>
      <p>
        Setiap materi masuk antrean dan ditinjau moderator prodi sebelum tayang.
        Moderator dapat menolak dengan alasan: pelanggaran hak cipta, bukan materi
        kuliah, kualitas buruk/tidak relevan, spam, duplikat, atau lainnya.
        Keputusan tercatat di audit log dan pengunggah menerima notifikasi.
      </p>
      <p>
        Materi yang tidak ditinjau dalam 72 jam tetap berstatus menunggu; admin
        memantau antrean yang menua dan menindaklanjuti.
      </p>

      <h2>4. Sistem strike</h2>
      <ul>
        <li>Penolakan karena hak cipta: <strong>2 strike</strong>.</li>
        <li>Laporan yang terbukti valid: <strong>1 strike</strong>.</li>
        <li><strong>3 strike</strong> → suspensi otomatis.</li>
        <li><strong>5 strike</strong> → ban permanen.</li>
        <li>Strike kedaluwarsa setelah satu semester.</li>
      </ul>

      <h2>5. Larangan</h2>
      <ul>
        <li>Mengunggah buku berhak cipta atau materi komersial secara utuh.</li>
        <li>Menyebarkan data pribadi orang lain tanpa izin.</li>
        <li>Spam, judul menyesatkan, atau berkas yang tidak relevan.</li>
        <li>Mencoba mengakali sistem (multi-akun, manipulasi unduhan/suka).</li>
      </ul>

      <h2>6. Melapor</h2>
      <p>
        Gunakan tombol <strong>Lapor</strong> di halaman materi. Satu pengguna
        dapat melapor satu kali per materi. Untuk kasus mendesak (mis. data
        pribadi), lihat halaman{" "}
        <Link href="/kebijakan/pelaporan">Pelaporan</Link>.
      </p>
    </PolicyLayout>
  );
}
