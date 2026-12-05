# Panduan Demo TidarShare

## 0. Akses publik (sedang berjalan)

**https://demo.helux.web.id**

Buka tautan itu, lalu masuk lewat tab **Kata sandi** dengan salah satu akun di
bawah. Tautan langsung ke tab kata sandi:
<https://demo.helux.web.id/masuk?mode=sandi>

Panduan ini juga menjelaskan cara menjalankannya sendiri di komputer lokal.

---

Menjalankan TidarShare lengkap di komputermu sendiri dengan **Supabase lokal**
(Docker) dan **9 akun yang sudah terdaftar**, supaya semua peran bisa langsung
dicoba tanpa mengurus email konfirmasi.

> **Peringatan:** seluruh isi berkas ini hanya untuk pengembangan lokal.
> Jangan pakai kata sandi demo atau `supabase/seed.sql` di server produksi.

## 1. Nyalakan

```bash
npm install
npm run db:start        # menyalakan Supabase lokal (Docker), pertama kali agak lama
npm run db:reset        # membuat ulang skema + memuat data demo
npm run demo:files      # mengunggah berkas PDF contoh agar tombol Unduh bekerja
npm run dev             # http://localhost:3000
```

Verifikasi cepat: buka <http://127.0.0.1:54323> untuk Supabase Studio, dan
<http://127.0.0.1:54324> untuk kotak surat lokal (Mailpit) bila ingin mencoba
tautan masuk lewat email.

> Studio dimatikan di `supabase/config.jsonc` supaya stack lokal ringan
> (sekitar 3,4 GB image dan 6 container, bukan 8,4 GB). Kalau butuh Studio,
> ubah `"studio": { "enabled": false }` menjadi `true` lalu jalankan
> `npm run db:start` sekali lagi. Layanan lain yang juga dimatikan: realtime,
> edge runtime, analytics, dan vector — tidak ada yang dipakai aplikasi ini.

Untuk menghentikan: `npx supabase stop`.

## 2. Akun demo

Kata sandi **semua** akun: `demo1234`

| Email | Peran | Yang bisa dicoba |
| --- | --- | --- |
| `admin@students.untidar.ac.id` | Admin | Panel admin, statistik, melihat antrean **semua** prodi |
| `mod.ti@students.untidar.ac.id` | Moderator Teknologi Informasi | Menyetujui/menolak materi prodi TI, menangani laporan |
| `mod.mnj@students.untidar.ac.id` | Moderator Manajemen | Antrean prodi MNJ — **tidak** melihat antrean TI |
| `kontributor@students.untidar.ac.id` | Mahasiswa aktif, sudah banyak berkontribusi | Dashboard berisi 4 materi tayang + statistik, 2 notifikasi |
| `mahasiswa@students.untidar.ac.id` | Mahasiswa biasa | 2 materi tersimpan, tombol suka/simpan/lapor, belum punya unggahan |
| `pending@students.untidar.ac.id` | Mahasiswa dengan materi menunggu | 1 materi menunggu review + 1 materi ditolak berisi alasan |
| `mahasiswa.mnj@students.untidar.ac.id` | Mahasiswa Manajemen | Sumber materi pending di antrean mod.mnj |
| `belumverifikasi@students.untidar.ac.id` | Belum verifikasi | Ditolak saat mengunggah/mengunduh — alur verifikasi email |
| `ditangguhkan@students.untidar.ac.id` | Ditangguhkan (3 strike) | Akun dibatasi karena pelanggaran hak cipta berulang |

Masuk lewat <https://demo.helux.web.id/masuk?mode=sandi> (atau
<http://localhost:3000/masuk> bila menjalankan sendiri), pilih tab
**Kata sandi**.

## 3. Alur yang paling menarik dicoba

**Moderasi.**

1. Masuk sebagai `mod.ti`, buka **Moderasi**. Akan terlihat
   *Laporan Praktikum Basis Data Modul 3* (prodi TI) dan satu laporan terbuka.
2. Masuk sebagai `mod.mnj` — materi TI tadi **tidak** muncul, yang muncul
   hanya *Ringkasan Manajemen Keuangan untuk Kuis*. Ini RLS bekerja, bukan
   sekadar filter di tampilan.
3. Setujui salah satu materi: pengunggahnya langsung menerima notifikasi.

**Hak cipta.** Tolak materi dengan alasan *Melanggar hak cipta* — sistem
otomatis memberi 2 strike. Akumulasi 3 strike membuat akun ditangguhkan,
5 strike membuatnya diblokir.

**Unduhan.** Masuk sebagai `mahasiswa`, buka salah satu materi, klik **Unduh**.
Tautan bertanda tangan berlaku 5 menit; penghitung unduhan ikut naik.

**Pembatasan.** Coba unggah sebagai `belumverifikasi` atau `ditangguhkan` —
keduanya ditolak, dan alasannya ditampilkan.

## 4. Isi data demo

- 5 fakultas dan 33 program studi (dari migrasi)
- 11 mata kuliah: 4 mata kuliah umum + 7 mata kuliah prodi
- 7 materi: 4 tayang, 2 menunggu review, 1 ditolak
- 4 suka, 2 simpanan, 1 laporan terbuka, 1 strike, 5 notifikasi
- 7 berkas PDF contoh di bucket `materials` (privat, hanya lewat signed URL)

Berkasnya sengaja kecil (sekitar 1 KB) karena hanya untuk mencoba alur, bukan
materi sungguhan.

## 5. Mengubah data demo

- Data akun & materi: `supabase/seed.sql`, lalu `npm run db:reset`.
- Berkas contoh: `scripts/seed-demo-files.mjs`, lalu `npm run demo:files`.
- Ganti kata sandi akun demo: ubah `crypt('demo1234', ...)` di `seed.sql`.

`supabase db reset` menghapus seluruh isi database lokal dan membangunnya ulang
dari migrasi + seed, jadi selalu aman diulang.

## 6. Uji asap lewat browser

```bash
node scripts/e2e-demo.mjs https://demo.helux.web.id
```

Skrip ini membuka Chromium sungguhan, masuk sebagai setiap akun demo, lalu
memeriksa isi halaman yang relevan — termasuk memastikan moderator TI **tidak**
melihat antrean prodi Manajemen, dan sebaliknya. Diakhiri dengan mengunduh satu
berkas untuk memastikan tautan bertanda tangan mengarah ke domain publik.

Butuh Chromium. Atur lokasinya lewat `CHROME_PATH` bila bukan di lokasi bawaan.

## 7. Cara akses publik ini disiapkan

Demo ini dilayani dari sandbox pengembangan lewat tunnel Cloudflare bernama
**`tidarshare-demo`**, terpisah dari tunnel GUI (`dsh-raw18`).

| Bagian | Nilai |
| --- | --- |
| Hostname publik | `demo.helux.web.id` (CNAME ke tunnel `tidarshare-demo`) |
| Aplikasi | `next start` di `127.0.0.1:3000` |
| Supabase | stack lokal Docker di `127.0.0.1:54321` |
| Jembatan browser → Supabase | rewrite `/sb/*` di `next.config.ts` |

Kenapa perlu rewrite: tautan unduhan bertanda tangan dibuka langsung oleh
browser, sedangkan Supabase lokal tidak punya alamat publik sendiri. Dengan
`NEXT_PUBLIC_SUPABASE_URL=<domain publik>/sb`, tautan yang dibuat Storage
otomatis memakai domain publik itu, dan Next meneruskannya ke Supabase.

Panggilan dari server tidak ikut keluar internet: `SUPABASE_INTERNAL_URL`
mengarahkan langsung ke `127.0.0.1:54321`.

**Batasannya:** ini berjalan di sandbox, bukan server produksi. Kalau sandbox
berhenti, demo ikut mati. Data juga tidak persisten di luar volume Docker.

## 8. Sebelum dipakai sungguhan

- Hentikan tunnel demo: `npx cloudflared tunnel --config .cloudflared/config.yml`
  dihentikan, lalu hapus CNAME `demo.helux.web.id` dan tunnel `tidarshare-demo`.
- Ganti kata sandi demo atau hapus akun demo.
- Jangan pernah memuat `supabase/seed.sql` ke project produksi.
- `.env.local` berisi kunci lokal; berkas ini tidak ikut ter-commit.
