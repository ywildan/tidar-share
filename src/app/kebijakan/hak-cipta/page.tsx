import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/policy-layout";

export const metadata: Metadata = {
  title: "Hak Cipta & Takedown",
  description:
    "Kebijakan hak cipta TidarShare: materi yang boleh dibagikan, larangan buku berhak cipta, dan alur takedown.",
};

export default function CopyrightPolicyPage() {
  return (
    <PolicyLayout
      activeLabel="Hak cipta"
      title="Kebijakan Hak Cipta & Takedown"
      updated="5 Desember 2025"
      intro="TidarShare menghormati hak cipta. Halaman ini menjelaskan apa yang boleh dibagikan, apa yang dilarang, dan bagaimana pemilik hak cipta dapat meminta penghapusan."
    >
      <h2>1. Yang boleh dibagikan</h2>
      <ul>
        <li>Materi yang kamu buat sendiri (rangkuman, catatan, slide, laporan praktikum).</li>
        <li>Materi buatan teman yang sudah kamu dapatkan izinnya untuk dibagikan.</li>
        <li>Materi dosen yang memang boleh disebarkan ke mahasiswa (mis. slide kuliah yang dibagikan terbuka di kelas).</li>
        <li>E-book yang lisensinya memang mengizinkan distribusi ulang (open access, CC).</li>
      </ul>

      <h2>2. Yang dilarang keras</h2>
      <ul>
        <li>
          <strong>Buku berhak cipta atau buku ajar komersial dalam bentuk utuh</strong>,
          baik hasil scan maupun PDF bajakan.
        </li>
        <li>Materi berbayar (kursus, bank soal komersial) yang kamu tidak punya hak mendistribusikannya.</li>
        <li>Konten yang memuat data pribadi orang lain tanpa izin.</li>
      </ul>
      <p>
        Setiap unggahan mewajibkan pernyataan tanggung jawab. Pelanggaran dapat
        berujung pada penolakan materi, strike, suspensi, hingga ban.
      </p>

      <h2>3. Lisensi default</h2>
      <p>
        Materi yang kamu unggah secara default memakai lisensi{" "}
        <strong>CC BY-NC 4.0</strong> — boleh dibagikan untuk keperluan
        non-komersial dengan atribusi ke pembuatnya. Kamu tetap pemegang hak
        cipta karyamu.
      </p>

      <h2>4. Alur takedown</h2>
      <ol>
        <li>
          Kirim laporan lewat tombol <strong>Lapor</strong> pada halaman materi,
          atau email ke alamat kontak yang tercantum di halaman{" "}
          <Link href="/kebijakan/pelaporan">Pelaporan</Link>.
        </li>
        <li>Sertakan tautan materi, bukti kepemilikan, dan dasar klaim.</li>
        <li>
          Tim moderasi menindaklanjuti dalam <strong>1×24 jam</strong>. Materi yang
          diklaim akan disembunyikan sementara selama peninjauan.
        </li>
        <li>
          Bila klaim valid, materi dihapus permanen dan pengunggah menerima
          strike sesuai aturan komunitas.
        </li>
      </ol>

      <h2>5. Banding</h2>
      <p>
        Pengunggah yang merasa materinya sah dapat mengajukan banding ke admin
        dengan menyertakan bukti izin atau kepemilikan.
      </p>

      <div className="not-prose mt-8 rounded-xl bg-primary-soft p-4 text-sm shadow-[inset_3px_3px_7px_rgb(163_177_198/0.4),inset_-3px_-3px_7px_rgb(255_255_255/0.7)]">
        <p className="font-bold text-accent-foreground">Catatan non-afiliasi</p>
        <p className="mt-1 text-accent-foreground/80">
          TidarShare adalah inisiatif komunitas mahasiswa dan tidak berafiliasi
          resmi dengan Universitas Tidar. Kebijakan ini berlaku untuk platform
          kami, bukan untuk layanan resmi kampus.
        </p>
      </div>
    </PolicyLayout>
  );
}
