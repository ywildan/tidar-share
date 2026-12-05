# Laporan Perombakan Desain TidarShare

Cabang: `arena/0feee6db-tidar-share` (13 commit kecil, urut: token → komponen
dasar → chrome → materi → moderasi/dashboard/admin → beranda → formulir →
fakultas → sisa halaman → loading/error → perbaikan aksesibilitas).

## Rombakan gaya kedua — institusional (menggantikan gaya v1 di atas)

Atas permintaan pemilik produk (PR #1 belum di-merge): gaya v1 yang krem-teal
editorial dibuang total dan diganti **formal institusional**. Struktur,
komponen, dan perbaikan kegunaan v1 dipertahankan; yang berubah adalah
sistem visualnya.

- **Palet dari logo Universitas Tidar** (hanya warnanya; logo/lambang tidak
  ditampilkan). Warna dominan diukur dari berkas logo dengan skrip piksel:
  biru `#365E95`, emas `#CD9934`, hitam `#050708`, putih. Skala navy
  dibangun dari biru itu (primary `#2C4E7A` agar teks tombol ≥ AA), skala
  gold dari emas logo. Emas dipakai hemat: garis tepi header/footer, garis
  judul halaman, tombol "Gabung"/"Cari materi" di atas biru.
- **Tipografi:** Plus Jakarta Sans Variable untuk semuanya (self-host
  Fontsource); judul extrabold tracking-tight navy — tidak ada serif lagi.
  Paket Source Sans/Serif v1 dicabut.
- **Bentuk:** radius dipertajam 2/4/6/8px; latar abu kebiruan `#F2F4F7`,
  kartu putih, teks tinta `#14181D` (dari hitam logo).
- **Struktur khas:** header pita navy-700 + garis emas 3px di bawahnya;
  hero beranda pita navy-800 dengan tombol emas; footer navy-900; judul
  halaman diberi garis emas 56px di bawahnya (`PageHeader`).
- **Kontras v2 terukur:** teks isi 16.18:1, teks sekunder 6.13:1, putih di
  atas primary 8.47:1, navy-950 di atas emas 6.06:1, emas-700 di atas putih
  5.30:1, semua pasangan semantik ≥ 5.40:1.
- Build v2: lint + typecheck + build hijau; First Load JS tidak berubah
  (shared 103 kB, `/moderasi` 120 kB).

## Langkah A — Audit (sebelum mengubah kode)

Metode: inspeksi seluruh 19 rute dan 11 komponen di kode, ditambah render
HTML build awal. **Keterbatasan lingkungan:** sandbox ini tidak memiliki
Docker maupun binary Chromium, dan host unduhannya di luar allowlist
(github/npm/pypi), sehingga screenshot 375/768/1440px **tidak dapat diambil
di sini**. Daftar di bawah berasal dari kode dan HTML hasil render; cara
mengambil screenshot sesudahnya tercantum di bagian Verifikasi.

10 masalah kegunaan paling mengganggu:

1. Beranda bergaya landing SaaS: hero bergradien → 4 kartu statistik → 3 kartu
   fitur berikon kotak → banner. Pencarian bukan jalur utama dan isi pustaka
   tidak terlihat sama sekali.
2. `/materi`: label filter `sr-only`, tinggi kontrol 36px (< 44px), tidak ada
   filter fakultas/tahun ajaran, hasil berupa kartu besar berjarak `space-y-3`
   yang lambat dipindai.
3. Tautan matkul dari halaman prodi (`/materi?matkul=…`) tidak ditangani
   `searchMaterials` — pengguna mendarat di daftar tak tersaring.
4. Tidak ada `loading.tsx`/`error.tsx` di seluruh aplikasi.
5. Keadaan kosong generik, rata tengah, dan satu-satunya CTA `/materi` kosong
   selalu "Jadi kontributor" ke `/daftar` — salah untuk pengguna yang sudah
   masuk.
6. Moderasi: "Setujui" dan "Tolak" berdampingan setara; tidak ada penjelasan
   bahwa alasan hak cipta = 2 strike; emoji `📎`; keberhasilan aksi diam
   (tanpa umpan balik); tab kecil untuk sentuh.
7. Header: `backdrop-blur`; navigasi utama hilang total di <768px (Fakultas,
   Cari Materi, Tentang tak terjangkau dari header); status verifikasi hanya
   titik amber (warna saja).
8. Hampir semua panel memakai `rounded-xl` + `shadow-sm/md` — bobot visual
   seragam, hierarki hanya dari kotak. Chip `FACULTY_ACCENT` memakai lima hue
   berbeda (pelangi) di beranda/fakultas.
9. Tipografi bawaan sistem, ukuran ditebak per komponen (`text-2xl`/`3xl`
   bold di mana-mana), tanpa identitas editorial.
10. Formulir: pesan galat tidak terhubung `aria-describedby` (hanya satu
    kolom yang benar), gaya kotak berhasil/gagal berbeda-beda per formulir,
    fokus input berkas tak terlihat (`sr-only` tanpa indikator), label
    tombol sebagian tidak menjelaskan akibat ("Lihat", "Buka").

## Keputusan besar

- **Font:** Source Sans 3 Variable (antarmuka) + Source Serif 4 Variable
  (judul halaman, judul materi, angka langkah) dari paket Fontsource —
  di-host sendiri, tanpa panggilan Google Fonts saat build, dan bukan Inter.
  Serif memberi karakter katalog/jurnal; sans variable menjaga kepadatan UI.
- **Palet:** nuansa lama dipertahankan persis — kertas `#fbfaf8`, teks
  stone-900, aksen tunggal teal-700 `#0f766e` (teks tautan memakai teal-800
  agar ≥7:1). Warna lain hanya token semantik hemat pakai. Pemakaian
  `FACULTY_ACCENT` pelangi dihentikan di UI (definisinya di `src/lib/catalog.ts`
  tidak disentuh sesuai batasan; tinggal tidak dipakai).
- **Struktur beranda:** pencarian besar di atas (jalur utama pengguna yang
  datang untuk mencari berkas), strip statistik datar, dua daftar isi
  pustaka nyata ("Baru diunggah", "Paling diunduh" dari `searchMaterials`
  yang sudah ada), direktori fakultas sebagai baris, lalu "Cara kerjanya"
  bernomor dan catatan hak cipta sebagai Alert. Tanpa gradien, tanpa kartu
  fitur, tanpa banner ajakan.
- **Bentuk:** radius maks 10px, bayangan token praktis datar — hierarki dari
  tipografi, garis batas 1px, dan ritme spasi (antar-bagian besar,
  antar-elemen terkait kecil).

## Token & kontras (Langkah B)

`src/app/globals.css`: skala stone & teal 50–950 eksplisit, token semantik
(`success/warning/danger/info` + varian `-bg/-border/-solid`), radius
4/6/8/10px, bayangan nyaris datar, skala tipografi 7 tingkat
(caption→display). Rasio kontras terukur (skrip node atas nilai hex token):

| Pasangan | Rasio |
| --- | --- |
| teks `#1c1917` / latar `#fbfaf8` | 16.77:1 |
| teks sekunder `#57534e` / latar | 7.31:1 |
| teal-700 sbg teks / latar | 5.25:1 |
| teal-800 sbg teks tautan / latar | 7.27:1 |
| putih / teal-700 (tombol) | 5.47:1 |
| putih / danger-solid `#b91c1c` | 6.47:1 |
| danger `#b91c1c` / danger-bg | 5.91:1 |
| success `#047857` / success-bg | 5.21:1 |
| warning `#92400e` / warning-bg | 6.84:1 |
| info `#075985` / info-bg | 7.09:1 |
| placeholder stone-500 / kartu | 4.80:1 |
| indikator fokus teal-700 / latar (perlu ≥3:1) | 5.25:1 |

Semua teks ≥ 4.5:1 (AA). Satu sistem fokus global: outline teal 2px.

## Yang berubah per area

- **Komponen dasar** (`src/components/ui/`): Button (primary/secondary/ghost/
  danger/dangerOutline × sm/default/lg, keadaan loading berspinner + teks),
  Input/Select/Textarea, Badge, Alert, Card, Field (label + hint + galat
  terhubung otomatis lewat `aria-describedby`/`aria-invalid`), EmptyState
  (rata kiri, menjelaskan sebab + langkah berikut), PageHeader + Breadcrumbs,
  StatStrip, Skeleton. Semua interaktif ≥44px di layar kecil.
- **/materi:** panel filter berlabel terlihat (fakultas, jenis, semester,
  tahun ajaran, urutan), chip filter aktif yang bisa dihapus satu per satu,
  hasil sebagai baris padat (judul, jenis, matkul, semester, TA, dosen,
  pengunggah, unduhan/suka). Filter fakultas/tahun/matkul ditangani kueri
  lokal di halaman (lihat catatan), jalur umum tetap `searchMaterials`.
- **Detail materi:** judul serif, panel berkas datar, catatan hak cipta
  Alert warning, aksi suka/simpan/lapor dengan Alert konsisten.
- **Moderasi:** "Setujui & terbitkan" (primer) terpisah jauh dari "Tolak
  materi" (dangerOutline); formulir tolak menjelaskan akibat per alasan —
  hak cipta memunculkan Alert "2 strike; 3 strike = ditangguhkan; 5 =
  diblokir"; "Turunkan materi" dua langkah (konfirmasi sebaris); emoji 📎 →
  ikon `Paperclip`; setiap aksi memberi Alert berhasil/gagal; tab ≥44px.
- **Dashboard/admin:** strip statistik datar, status materi Badge berikon +
  teks (bukan warna saja), alasan penolakan diterjemahkan ke label manusia,
  label tautan menjadi "Buka materi" + `aria-label` berjudul.
- **Formulir** (unggah, masuk, daftar, profil, usulan): satu pola Field +
  Alert + Button; galat per kolom terhubung; tombol menyatakan akibat
  ("Kirim untuk ditinjau moderator", "Masuk dengan kata sandi").
- **Header/footer:** header solid tanpa blur, baris navigasi kedua di mobile,
  status "Belum terverifikasi" berikon + teks; kalimat penyangkalan tetap
  persis dan tampil di footer setiap halaman.
- **Loading/error:** skeleton menyerupai konten akhir di beranda, materi,
  detail, dashboard, moderasi, admin, fakultas (3 rute), unggah,
  usulkan-matkul, lengkapi-profil; `error.tsx` + `global-error.tsx` dengan
  tombol "Coba lagi" dan jalan keluar.
- **Sapuan slop (§3):** nol emoji (diperiksa per codepoint), nol gradien,
  nol `backdrop-blur`, nol `rounded-xl/2xl/full`, nol kelas `shadow-*`, nol
  `text-center`, nol kata pemasaran, nol ikon-dalam-kotak untuk butir daftar.

## Verifikasi (§9)

| Perintah | Hasil |
| --- | --- |
| `npm run lint` | ✅ hijau |
| `npx tsc --noEmit` | ✅ hijau |
| `npm run build` | ✅ hijau — First Load JS shared tetap **103 kB**; rute terberat `/moderasi` 110 → **120 kB (+9,1%)**, semua rute ≤ +10% |
| `npm run test:db` | ⚠️ tidak dapat dijalankan di sandbox: `docker: command not found`. Pengganti: `git diff` terhadap base membuktikan `supabase/`, `src/lib/**`, `src/middleware.ts`, `src/app/api/**`, `src/data/catalog.json`, `scripts/`, dan berkas konfigurasi **tidak tersentuh sama sekali** — logika RLS tidak berubah |
| `npm run e2e:demo` | ⚠️ tidak dapat dijalankan di sandbox: Chromium tidak ada dan `demo.helux.web.id` di luar allowlist jaringan. Pengganti: semua teks yang diandalkan skrip tetap ada di sumber — "Disimpan", "Materi saya", "Moderasi", "Panel admin", "Struktur akademik", "Akun belum aktif" terverifikasi via grep; judul materi demo adalah data DB dan jalur rendernya tidak berubah |

Uji runtime tambahan: build produksi dijalankan dan **seluruh 19 rute**
diakses — semuanya 200 (rute terproteksi mengarah ke `/masuk` sesuai perilaku
lama; `/tidak-ada` → 404 dengan halaman baru). Keadaan tanpa Supabase
terkonfigurasi (fallback statis) ikut ter-render tanpa error.

Untuk screenshot sebelum/sesudah dan dua uji terblokir di atas, jalankan di
mesin dengan Docker + Chromium:

```bash
npm run db:start && npm run db:reset && npm run demo:files && npm run dev
npm run test:db
npm run e2e:demo -- http://localhost:3000
```

## Catatan & keputusan yang disengaja

- **Filter fakultas/tahun/matkul (§6.2 vs §8):** ada konflik — §6.2 meminta
  filter ini tampil, §8 melarang mengubah kueri/`src/lib`. Resolusi:
  `searchMaterials` tidak diubah; halaman `/materi` menjalankan kueri
  tambahan lokalnya sendiri (pola yang sudah dipakai halaman detail dan
  moderasi) **hanya** bila parameter fakultas/tahun/matkul hadir. Sekaligus
  memperbaiki tautan `?matkul=` dari halaman prodi yang sebelumnya diabaikan.
- **Dependensi baru:** hanya `@fontsource-variable/source-sans-3` dan
  `@fontsource-variable/source-serif-4` — cara self-host font sesuai §4
  tanpa jaringan Google Fonts saat build. Tidak ada dependensi JS baru
  selain itu; `class-variance-authority` yang sudah terpasang kini dipakai.
- **Mode gelap:** tidak dikerjakan — syaratnya "di seluruh 19 rute dan
  diuji" (§7) tidak dapat dipenuhi dari sandbox ini; setengah jadi lebih
  buruk daripada tidak ada.
- Tidak ada logika pengambilan data, server action, atau teks uji e2e yang
  berubah; perubahan murni presentasi kecuali dua hal di atas.
