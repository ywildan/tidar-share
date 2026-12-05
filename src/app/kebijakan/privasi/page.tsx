import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/policy-layout";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Data apa yang dikumpulkan TidarShare, dasar hukumnya, dan cara menghapus akun Anda.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      activeLabel="Privasi"
      title="Kebijakan Privasi"
      updated="5 Desember 2025"
      intro="Kami mengumpulkan data sesedikit mungkin. Halaman ini menjelaskan data apa yang kami simpan, mengapa, dan hak Anda berdasarkan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi."
    >
      <h2>1. Data yang kami kumpulkan</h2>
      <ul>
        <li><strong>Email kampus</strong> (@students.untidar.ac.id) — untuk verifikasi identitas mahasiswa dan masuk lewat tautan sekali pakai.</li>
        <li><strong>NPM</strong> — untuk memastikan satu akun per mahasiswa. <em>Tidak pernah ditampilkan ke publik.</em></li>
        <li><strong>Nama lengkap &amp; nama tampilan</strong> — nama tampilan muncul di profil publik dan halaman materi.</li>
        <li><strong>Program studi &amp; angkatan</strong> — untuk menampilkan konteks kontribusi dan statistik prodi.</li>
        <li><strong>Data aktivitas</strong> — materi yang diunggah, unduhan, suka, bookmark, laporan.</li>
        <li><strong>Log teknis</strong> — waktu akses dan aksi admin (audit log) untuk keamanan.</li>
      </ul>

      <h2>2. Dasar pemrosesan</h2>
      <p>
        Persetujuan Anda saat mendaftar (consent), pelaksanaan layanan yang Anda
        minta, serta kepentingan sah kami untuk menjaga keamanan platform dan
        mencegah penyalahgunaan.
      </p>

      <h2>3. Yang tidak kami lakukan</h2>
      <ul>
        <li>Kami tidak menjual data Anda kepada pihak ketiga.</li>
        <li>Kami tidak menampilkan NPM atau email Anda di halaman publik.</li>
        <li>Kami tidak memakai pelacak iklan pihak ketiga.</li>
      </ul>

      <h2>4. Penyimpanan &amp; keamanan</h2>
      <p>
        Data disimpan di penyedia basis data terkelola dengan enkripsi at-rest.
        Akses dibatasi lewat Row Level Security: moderator hanya dapat melihat
        data prodi terkait, admin memiliki akses terbatas dengan pencatatan log.
      </p>

      <h2>5. Hak Anda</h2>
      <ul>
        <li><strong>Akses &amp; koreksi</strong> — perbarui profil kapan saja.</li>
        <li>
          <strong>Penghapusan</strong> — minta hapus akun beserta seluruh
          kontribusi. Kami memproses dalam 30 hari; kontribusi dihapus permanen
          atau dianonimkan sesuai pilihan Anda.
        </li>
        <li><strong>Penarikan persetujuan</strong> — hubungi admin melalui halaman pelaporan.</li>
      </ul>

      <h2>6. Retensi</h2>
      <p>
        Data akun disimpan selama akun aktif. Setelah penghapusan, data pribadi
        dihapus; log audit anonim disimpan hingga 12 bulan untuk keperluan
        keamanan.
      </p>

      <h2>7. Kontak</h2>
      <p>
        Pertanyaan privasi: gunakan halaman{" "}
        <Link href="/kebijakan/pelaporan">Pelaporan</Link> dengan kategori
        “privasi”.
      </p>
    </PolicyLayout>
  );
}
