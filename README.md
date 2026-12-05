# TidarShare

Pustaka materi kuliah mahasiswa Universitas Tidar — terstruktur per **Fakultas → Prodi → Semester → Mata Kuliah**.

> **TidarShare adalah inisiatif komunitas mahasiswa dan tidak berafiliasi resmi dengan Universitas Tidar.** Kami tidak memakai logo, lambang, atau atribut resmi kampus.

## Status: Sprint 0 selesai (scaffold)

Sudah ada:

- Next.js 15 (App Router) + TypeScript + Tailwind v4
- Skema database lengkap + RLS + seed 5 fakultas & 33 prodi
- Alur auth magic-link (email `@students.untidar.ac.id`), lengkapi profil
- Browse hierarkis: beranda → fakultas → prodi → matkul
- Pencarian full-text, halaman detail, download signed URL
- Upload materi (validasi file, checksum anti-duplikat, rate limit 10/hari, deklarasi hak cipta)
- Masuk dengan tautan email **atau** kata sandi
- Suka, simpan, lapor materi + halaman simpanan/notifikasi di dashboard
- Penghitung tampilan (`view_count`) yang aman dari pemalsuan
- Antrean moderasi (approve/reject + alasan + notifikasi + strike) dan panel admin
- Halaman kebijakan: hak cipta, privasi, pedoman, pelaporan
- Uji RLS otomatis (negatif + jalur sah + penghitung) di `supabase/tests/`
- Data + 9 akun demo siap pakai (`supabase/seed.sql`, lihat [DEMO.md](DEMO.md))

Antarmuka memakai **app shell modern** (sidebar + pencarian global ⌘K) dengan
sistem visual indigo/terang. Rincian perombakan ada di
[REDESIGN-REPORT.md](REDESIGN-REPORT.md); gaya lama diarsipkan di
[REDESIGN-REPORT-v2.md](REDESIGN-REPORT-v2.md).

Belum dikerjakan (Sprint berikutnya): CRUD katalog lewat UI, halaman
notifikasi mandiri, notifikasi email, pencarian lanjutan (filter tahun/tipe).

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi kredensial Supabase
npm run dev                  # http://localhost:3000
```

Tanpa `.env.local`, halaman publik tetap jalan memakai seed statis
(`src/data/catalog.json`); fitur yang butuh database menampilkan pesan
"backend belum terhubung".

### Coba cepat dengan data & akun demo

Tidak punya project Supabase? Jalankan semuanya secara lokal:

```bash
npm run db:start        # Supabase lokal via Docker
npm run db:reset        # skema + 9 akun & data demo
npm run demo:files      # berkas PDF contoh agar Unduh bekerja
npm run dev
```

Lalu masuk lewat tab **Kata sandi** dengan salah satu akun di
**[DEMO.md](DEMO.md)** (kata sandi semua akun: `demo1234`).
Rincian peran, alur yang menarik dicoba, dan cara mengubah datanya ada di
berkas itu.

## Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Jalankan migrasi (SQL Editor, urut):
   - `supabase/migrations/20251205000000_init.sql`
   - `supabase/migrations/20251205000100_seed.sql`
3. Ambil **Project URL**, **anon key**, dan **service_role key** dari
   Settings → API, isi ke `.env.local`.
4. Auth → URL Configuration: tambahkan `http://localhost:3000/auth/callback`
   (dan domain produksi) ke *Redirect URLs*.
5. Auth → Providers → Email: aktifkan, matikan "Confirm email" bila magic link
   dipakai sebagai verifikasi utama.

### Membuat admin pertama

Setelah mendaftar lewat aplikasi, jalankan di SQL Editor:

```sql
update public.users set role = 'admin' where email = 'kamu@students.untidar.ac.id';
```

Untuk moderator prodi:

```sql
update public.users
   set role = 'moderator'
 where email = 'moderator@students.untidar.ac.id';
```

## Struktur

```
src/
  app/
    page.tsx                     beranda
    fakultas/…                   browse hierarkis
    materi/…                     pencarian & detail (suka/simpan/lapor)
    unggah/                      form upload
    usulkan-matkul/              usulan matkul
    dashboard/                   materi saya, simpanan, notifikasi
    moderasi/                    antrean moderator
    admin/                       panel admin
    kebijakan/…                  halaman legal
    api/materials/[id]/download/ signed URL + counter
    api/materials/[id]/view/     penghitung tampilan
  components/                    UI
  lib/
    actions/                     server actions (auth, upload, engagement, moderasi, matkul)
    supabase/                    client, server, admin client
    queries.ts                   query baca + fallback statis
    catalog.ts                   tipe & label katalog
scripts/
  seed-demo-files.mjs            unggah berkas PDF contoh ke Storage
supabase/
  config.jsonc                   konfigurasi Supabase lokal
  migrations/                    skema + seed katalog
  seed.sql                       akun & data demo
  tests/                         uji RLS + runner Docker
```

## Aturan keamanan kunci

- Semua tabel memakai RLS. Moderator hanya melihat antrean prodi-nya
  (`is_moderator_of`), diverifikasi di database, bukan hanya UI.
- Bucket `materials` privat; download lewat signed URL 5 menit yang dibuat
  server dengan service role. Counter download lewat RPC khusus.
- NPM & email tidak pernah tampil publik (`public_profiles` view). Peran
  (`role`) juga tidak diekspos ke publik.
- Profil hanya bisa didaftarkan memakai email kampus milik akun yang sedang
  login (`email = auth_email()`), sehingga email orang lain tidak bisa dipakai.
- Trigger penjaga (`guard_*`) sengaja **bukan** `SECURITY DEFINER`: di dalam
  fungsi `SECURITY DEFINER`, `current_user` selalu bernilai pemilik fungsi
  sehingga pengecekan konteks akan selalu lolos. Konteks istimewa hanya
  dideteksi dari klaim JWT PostgREST dan flag internal RPC.
- Setiap RPC mencabut hak dari **PUBLIC** lebih dulu. Postgres memberi
  `EXECUTE` ke PUBLIC secara default, jadi `revoke ... from anon,
  authenticated` saja tidak cukup — tanpa mencabut PUBLIC, anon tetap bisa
  memanggil `increment_download` lewat warisan tersebut.
- Upload: validasi ekstensi + MIME + ukuran 25 MB, checksum SHA-256 unik,
  rollback file bila insert metadata gagal.

## Perintah

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
./supabase/tests/run.sh     # uji migrasi + RLS di Postgres 16 (butuh Docker)
```

### Uji database

`supabase/tests/run.sh` membuat container Postgres 16 sementara, memuat stub
Supabase (skema `auth`/`storage` minimal), menjalankan semua migrasi + seed,
lalu tiga suite:

| Berkas | Isi |
| --- | --- |
| `10_rls_negative.sql` | Penyalahgunaan yang harus ditolak: eskalasi peran, pendaftaran dengan email orang lain, self-publish, pemalsuan counter, moderator lintas prodi, kebocoran email/NPM, kebocoran daftar like |
| `20_rls_positive.sql` | Jalur sah yang harus tetap jalan: admin, service role, SQL Editor, RPC, resubmit materi |
| `30_view_counter.sql` | Penghitung tampilan: anon boleh menaikkan, tidak boleh mengubah kolom lain |

`05_fixtures.sql` menyiapkan state awal dan dijalankan ulang sebelum suite 20
dan 30, sehingga setiap suite mandiri dan bisa dijalankan dalam urutan apa pun.

Skrip keluar dengan kode non-nol bila ada assertion `FAIL` **atau** `ERROR`
tak terduga, sehingga bisa dipakai langsung di CI.

> **Catatan saat menulis uji:** pastikan assertion benar-benar bisa gagal.
> Dua jebakan yang pernah membuat suite ini memberi rasa aman palsu:
>
> 1. `select <kondisi> as "PASS ..."` hanya mencetak `t`/`f` dan **tidak**
>    menggagalkan apa pun — pakai `public.assert_true(label, kondisi)`.
> 2. `raise exception 'FAIL ...'` di dalam blok yang punya
>    `exception when others then raise notice 'PASS ...'` akan tertangkap
>    oleh handler-nya sendiri dan dilaporkan sebagai PASS.
>
> Selain itu, `set role anon` **tidak** menghapus klaim
> `request.jwt.claim.sub`; tanpa `set_config(..., '', false)` "anon" masih
> berperan sebagai user yang login sebelumnya.

## Lisensi & hak cipta

Materi yang diunggah tetap milik pengunggahnya (default CC BY-NC 4.0). Kode
proyek ini belum ditentukan lisensinya — putuskan sebelum publikasi.
