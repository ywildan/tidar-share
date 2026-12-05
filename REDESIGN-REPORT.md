# Laporan Perombakan Desain TidarShare — v3 "Clean App"

Cabang: `arena/b22a595f-tidar-share`, diturunkan dari commit `74e75df`
(ujung cabang v2 `arena/0feee6db-tidar-share`).

Permintaan pemilik produk: **"masih kurang suka dengan tampilan web-nya,
rombak total dari style UI dan peletakan UX."** Arah yang dipilih lewat
pertanyaan klarifikasi:

| Pertanyaan | Pilihan |
| --- | --- |
| Arah visual | **Bersih & modern ala aplikasi** (putih/abu terang, kartu lembut, sudut membulat, satu aksen, banyak ruang) |
| Struktur navigasi | **App shell dengan sidebar kiri** + topbar pencarian |
| Cakupan | **Semua halaman** (publik, auth, dashboard, moderasi, admin, kebijakan) |

Laporan gaya v2 (navy-emas institusional) diarsipkan di
[REDESIGN-REPORT-v2.md](REDESIGN-REPORT-v2.md) dan **tidak lagi berlaku**.

---

## 1. Apa yang dibuang

Gaya v2 sepenuhnya diganti — bukan ditambal:

- Palet navy/emas institusional (`navy-*`, `gold-*`, `primary #2c4e7a`,
  latar `#f2f4f7`) → **indigo `#4f46e5` + ink slate + kanvas `#f6f7fb`**.
- Pita header navy dengan garis emas 3px, footer navy-900, judul halaman
  bergaris emas → **sidebar gelap, header ringan, judul tanpa ornamen**.
- Sudut "tegas" 2–8px, bayangan nyaris datar → **radius 6–24px, bayangan
  lembut bernuansa biru-abu, elevasi saat hover**.
- Tipografi Plus Jakarta Sans untuk semuanya → **Manrope Variable** untuk
  judul (bobot 800, tracking rapat) dan antarmuka.
- Komponen `site-header.tsx` & `site-footer.tsx` lama → dihapus, digantikan
  app shell.

## 2. Sistem visual baru

### Token (`src/app/globals.css`)

- **Aksen:** skala indigo 50–950, jangkar `primary #4f46e5`. Teks tombol
  putih di atasnya 6.29:1.
- **Netral:** `background #f6f7fb`, `foreground #0f172a`, `card #ffffff`,
  `muted #f2f4f7`, `muted-foreground #475467`, `subtle #667085`,
  `faint #98a2b3`, `border #e4e7ec`, `border-strong #d0d5dd`.
- **Gelap (sidebar/panel auth/hero):** `navy-900 #0b1220`,
  `navy-800 #111827`. Dipertahankan sebagai nama token agar kompatibel,
  tetapi nilainya kini abu-biru gelap, bukan biru institusional.
- **Semantik:** success/warning/danger/info + `teal` untuk penanda jumlah
  materi; setiap varian punya `-bg` dan `-border`.
- **Radius:** 4/6/10/12/16/20/24px (`xs`→`3xl`).
- **Bayangan:** `xs`…`xl`, semuanya tipis dan bernuansa `rgb(16 24 40)`.
- **Tipografi:** caption 12 · small 13 · body 15 · lead 17 · h3 16 ·
  h2 22 · h1 30 · display 40 · hero `clamp(34px…54px)`.
- **Utilitas merek:** `.bg-aurora` (kisi titik + dua cahaya indigo/amber
  redup), `.bg-dots`, `.text-gradient`.

### Kontras terukur (skrip node atas nilai hex token)

| Pasangan | Rasio |
| --- | --- |
| teks `#0f172a` / kanvas `#f6f7fb` | 16.68:1 |
| sekunder `#475467` / kanvas | 7.18:1 |
| sekunder / kartu putih | 7.69:1 |
| subtle `#667085` / kartu (placeholder) | 4.97:1 |
| putih / primary `#4f46e5` (tombol) | 6.29:1 |
| indigo-700 `#4338ca` sbg tautan / kanvas | 7.38:1 |
| indigo-700 / indigo-50 | 7.07:1 |
| teal-700 `#0f766e` / kanvas | 5.11:1 |
| success `#067647` / `#ecfdf3` | 5.40:1 |
| warning `#b54708` / `#fffaeb` | 5.20:1 |
| danger `#b42318` / `#fef3f2` | 6.05:1 |
| info `#0b4a6f` / `#f0f9ff` | 8.86:1 |
| putih / danger `#b42318` | 6.57:1 |
| amber-300 `#fcd34d` / navy `#111827` (badge moderasi) | 12.30:1 |
| slate-400 `#94a3b8` / navy-900 (teks redup sidebar) | 7.30:1 |
| cincin fokus indigo / kanvas (perlu ≥3:1) | 6.29:1 |

Semua teks ≥ 4.5:1 (AA). Sistem fokus global: outline indigo 2px; input
juga diberi cincin `0 0 0 3px indigo-100` saat fokus.

## 3. UX & tata letak baru — arsitektur app shell

Sebelumnya setiap halaman adalah "halaman web" dengan header pita di atas.
Sekarang aplikasi punya kerangka tetap:

```
┌────────────┬──────────────────────────────────────────────┐
│ SIDEBAR    │  konten halaman (maks 1152px)                │
│ (264px)    │  ┌─────────────────────────────────────────┐ │
│ gelap      │  │ PageHeader: breadcrumb/eyebrow/judul    │ │
│ • pencarian│  │ + aksi di kanan                         │ │
│ • Jelajahi │  │ konten …                                │ │
│ • Ruang    │  └─────────────────────────────────────────┘ │
│ • Kelola   │  footer ringkas + tautan kebijakan           │
│ • kartu    │                                              │
│   akun     │                                              │
└────────────┴──────────────────────────────────────────────┘
   < lg: drawer + topbar 56px (menu, pencarian, avatar/masuk)
```

- **Sidebar** (`src/components/shell/app-sidebar.tsx`): navigasi
  berkelompok (Jelajahi / Ruang kerja / Kelola / Info) dengan penanda aktif
  garis indigo, **badge jumlah** — notifikasi belum dibaca dan antrean
  moderasi yang menunggu — plus kartu akun di bawah (avatar inisial, status
  terverifikasi, tombol keluar) atau kartu ajakan masuk untuk tamu.
- **Pencarian global ⌘K / Ctrl+K** (`command-dialog.tsx`): dialog dengan
  input besar, pintasan ke fakultas/unggah/dashboard/moderasi, dan chip
  jenis materi populer. Di mobile dapat dibuka dari tombol kaca pembesar.
- **Shell menyediakan sesi** (`layout.tsx` → `AppShell`): nama, email,
  prodi, status verifikasi, peran, dua hitungan badge. Semua terjadi di
  server; peran yang tidak berhak tidak pernah melihat tautannya.
- **PageContainer** (`src/components/shell/page-container.tsx`) — komponen
  server murni, jadi tidak membawa JS klien ke halaman.

### Beranda — dari landing page menjadi dashboard pustaka

- **Hero gelap** (satu-satunya area gelap besar di halaman publik) berisi
  kalimat nilai + **pencarian besar** + chip jenis populer.
- **Kartu ringkasan pustaka** di kanan (materi tayang, kontributor, total
  unduhan, prodi) dan **kartu ajakan unggah** indigo muda.
- **Grid direktori fakultas** 5 kartu (bukan lagi baris memanjang):
  inisial fakultas, nama, deskripsi 2 baris, jumlah prodi, panah muncul saat
  hover.
- **Dua panel materi nyata** — "Baru diunggah" dan "Paling diunduh" —
  memakai `MaterialRow compact` dengan tag jenis berwarna konsisten
  (`TYPE_TONE`: soal ujian merah, rangkuman indigo, slide teal, laporan
  hijau, e-book amber).
- "Cara kerjanya" 3 langkah + kartu hak cipta, keduanya sebagai kartu
  ringkas.

### Pencarian materi

- Kotak pencarian kartu: input 48px dengan ikon, tombol Cari, dan **5
  filter berlabel terlihat** (fakultas, jenis, semester, tahun ajaran,
  urutan).
- Baris hasil: jumlah ditemukan + "Hapus semua filter" sejajar; chip filter
  aktif berbentuk pil indigo yang bisa dilepas satu per satu.
- Hasil sebagai daftar padat dalam kartu membulat; paginasi berbentuk tombol
  persegi membulat.

### Detail materi

- Kolom kiri: kartu judul (tag jenis, judul besar, metadata, **strip
  statistik 3 sel**: unduhan/dilihat/suka, deskripsi), tindakan
  suka/simpan/lapor, peringatan hak cipta, tabel meta.
- Kolom kanan **sticky**: kartu unduh indigo muda dengan tombol besar dan
  kartu kontributor (avatar inisial, prodi/angkatan, jumlah materi tayang).
- Keterangan berkas tidak lagi "PDF/berkas" generik — sudah diperbaiki
  menjadi label ukuran saja (lihat §7).

### Dashboard, moderasi, admin

- Dashboard: 4 kartu statistik, panel "Materi saya" (badge status berikon +
  teks), kartu "Disimpan" dan "Notifikasi" di kolom kanan, plus kartu
  ajakan unggah. Anchor `#disimpan` bisa dituju langsung dari sidebar.
- Moderasi: **tab bersegmen** (Antrean materi / Laporan / Usulan matkul)
  dengan ikon dan hitungan; setiap item adalah kartu membulat, "Setujui &
  terbitkan" tetap terpisah dari "Tolak materi", dan umpan balik sukses/gagal
  tetap berupa Alert.
- Admin: kartu statistik 4 kolom dan dua panel daftar.

### Auth, kebijakan, fallback

- **Panggung auth dua kolom** (`AuthStage`): panel gelap berisi tiga nilai
  produk (terstruktur per matkul, diverifikasi email kampus, gratis) di
  kiri, formulir kartu di kanan; di mobile panel disembunyikan dan logo
  muncul di atas judul. Dipakai `/masuk` dan `/daftar`.
- **Kebijakan** mendapat navigasi samping 4 kebijakan (dengan penanda
  aktif berbasis prop `activeLabel`, bukan pencocokan judul yang rapuh) dan
  isi dalam kartu baca.
- **404, error, global-error** memakai kartu dan ikon; semua skeleton
  loading ditulis ulang mengikuti bentuk tata letak baru
  (`page-skeleton.tsx`: `PageSkeleton`, `StatSkeleton`, `RowsSkeleton`).

## 4. Aksesibilitas yang dipertahankan/diperbaiki

- Semua kontrol sentuh ≥44px di layar kecil (`min-h-11`), menyusut hanya
  di ≥sm.
- Satu sistem fokus global + cincin fokus input; `has-[:focus-visible]`
  pada kotak unggah berkas.
- `Field` tetap menyuntikkan `aria-describedby`/`aria-invalid` otomatis.
- Status tidak hanya warna: badge selalu berikon + teks; status
  terverifikasi di sidebar bertuliskan "Terverifikasi"/"Belum
  terverifikasi".
- Drawer mobile: `inert` saat tertutup (tidak bisa di-Tab), `Escape`
  menutup, latar tidak bisa digulir, fokus kembali ke tombol menu.
- `aria-current="page"` pada item sidebar aktif; `<kbd>` untuk pintasan.
- `prefers-reduced-motion` mematikan animasi pulse/spin.
- Teks disclaimer non-afiliasi tetap persis kata demi kata: di footer
  setiap halaman, sidebar, panggung auth, halaman tentang, dan kebijakan.

## 5. Berkas yang berubah

- **Baru:** `src/components/shell/{app-shell,app-sidebar,command-dialog,app-shell-context,page-container,page-skeleton}.tsx`,
  `src/components/auth/auth-stage.tsx`, `src/components/icons.tsx`
  (`TidarMark` + `initials`).
- **Ditulis ulang:** `globals.css`, `layout.tsx`, `page.tsx` (beranda),
  seluruh komponen `ui/*`, `dashboard`, `moderasi`, `admin`, `materi/*`,
  `fakultas/*`, `tentang`, `masuk`, `daftar`, `unggah`, `usulkan-matkul`,
  `lengkapi-profil`, `policy-layout`, `kebijakan/*`, `not-found`, `error`,
  `global-error`, 12 berkas `loading.tsx`.
- **Dihapus:** `src/components/site-header.tsx`, `site-footer.tsx`.
- **Dependensi:** `@fontsource-variable/manrope` menggantikan
  `@fontsource-variable/plus-jakarta-sans`. Tidak ada dependensi JS baru.

## 6. Verifikasi

| Perintah | Hasil |
| --- | --- |
| `npx tsc --noEmit` | ✅ hijau |
| `npm run lint` | ✅ hijau, 0 warning |
| `npm run build` | ✅ hijau. First Load JS shared tetap **103 kB**; semua rute **106 kB** (v2: 120 kB, turun ~12%). Rute terberat `/moderasi` 126 → **121 kB** |
| `git diff -- supabase src/lib src/middleware.ts src/app/api scripts src/data` | ✅ kosong — tidak ada logika data, RLS, server action, atau teks uji e2e yang berubah |
| Smoke test runtime (dev server) | ✅ **18 rute diakses, semuanya 200**; `/tidak-ada` → 404 dengan halaman baru. Diuji di kondisi tanpa Supabase (fallback statis) |
| Periksa CSS hasil kompilasi | ✅ `--color-primary:#4f46e5`, `--color-background:#f6f7fb`, `--font-sans:"Manrope Variable"`, `.bg-aurora`, `.bg-dots`, `.text-gradient`, kelas token baru semuanya ter-compile |
| Periksa HTML hasil render | ✅ sidebar + topbar + hero + kartu ringkasan + 5 kartu fakultas + dua panel materi + auth dua kolom, ter-render sesuai rancangan |

Tidak dapat dijalankan di sandbox ini: `npm run test:db` (tidak ada
Docker) dan `npm run e2e:demo` (tidak ada Chromium, domain demo di luar
allowlist jaringan). Karena `git diff` membuktikan `supabase/` dan
`src/lib/**` tidak tersentuh, perilaku RLS dan akun demo tidak berubah;
teks yang dicari skrip e2e ("Disimpan", "Materi saya", "Moderasi",
"Panel admin", "Struktur akademik", "Akun belum aktif") terverifikasi
masih ada di sumber.

## 7. Catatan & keputusan

- **Tidak ada mode gelap penuh.** Panel gelap (sidebar, hero, auth) adalah
  bagian dari desain, bukan tema gelap; tema gelap menyeluruh butuh uji
  kontras di seluruh rute dan belum dikerjakan.
- **Ikhtisar sidebar memakai `navy-*`.** Nilai token diganti, nama
  dipertahankan agar diff lebih kecil; kalau nanti ingin token `ink-*` yang
  lebih jujur, penggantiannya satu kali cari-ganti.
- **Hitungan badge di layout** menambah dua kueri ringan (`head: true`) per
  render untuk pengguna login. Keduanya memakai RLS yang sama dengan
  halaman moderasi, jadi moderator prodi lain tetap hanya melihat antrean
  wilayahnya.
- **Pintasan ⌘K** memakai listener global di `AppShell`, sehingga hanya
  aktif pada klien dan tidak memengaruhi render server.
- **`/materi` tetap mempertahankan kueri lokal** untuk filter
  fakultas/tahun/matkul (batasan "jangan ubah `src/lib`" dari perombakan
  sebelumnya); hanya tampilannya yang berubah.
- **Kartu ringkasan beranda** menampilkan 0 saat Supabase belum terhubung;
  panel materi menampilkan pesan "aktif setelah database terhubung" seperti
  sebelumnya.
