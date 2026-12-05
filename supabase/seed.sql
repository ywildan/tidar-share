-- =====================================================================
-- TidarShare — DATA DEMO
-- =====================================================================
-- Dimuat otomatis oleh `supabase db reset` (lihat db.seed.sql_paths di
-- supabase/config.jsonc).
--
-- Berisi 8 akun siap pakai + katalog, materi, suka, simpanan, laporan,
-- notifikasi, dan strike supaya semua alur bisa langsung dicoba.
--
-- Kata sandi SEMUA akun demo: demo1234
--
-- PERINGATAN: berkas ini hanya untuk pengembangan lokal. Jangan pernah
-- memuatnya ke project Supabase produksi.
-- =====================================================================

set search_path = public, extensions;

-- ---------------------------------------------------------------------
-- 1. AKUN DEMO (auth.users + auth.identities)
-- ---------------------------------------------------------------------
-- Dibuat langsung di skema auth agar tidak perlu konfirmasi email.
-- Kolom confirmed_at adalah generated column, jadi tidak boleh diisi.
do $$
declare
  akun record;
begin
  for akun in
    select * from (values
      ('11111111-1111-1111-1111-111111111101'::uuid, 'admin@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111102'::uuid, 'mod.ti@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111103'::uuid, 'mod.mnj@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111104'::uuid, 'kontributor@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111105'::uuid, 'mahasiswa@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111106'::uuid, 'pending@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111107'::uuid, 'belumverifikasi@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111108'::uuid, 'ditangguhkan@students.untidar.ac.id'),
      ('11111111-1111-1111-1111-111111111109'::uuid, 'mahasiswa.mnj@students.untidar.ac.id')
    ) as t(id, email)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change,
      is_sso_user, is_anonymous
    ) values (
      '00000000-0000-0000-0000-000000000000', akun.id, 'authenticated', 'authenticated',
      akun.email, crypt('demo1234', gen_salt('bf')),
      now(), now(), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', akun.email),
      '', '', '', '',
      false, false
    )
    on conflict (id) do nothing;

    insert into auth.identities (
      id, provider_id, user_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), akun.id::text, akun.id,
      jsonb_build_object('sub', akun.id::text, 'email', akun.email, 'email_verified', true),
      'email', now(), now(), now()
    )
    on conflict (provider_id, provider) do nothing;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 2. PROFIL (public.users)
-- ---------------------------------------------------------------------
insert into users (id, email, npm, full_name, display_name, prodi_id, angkatan,
                   role, is_verified, status, points, strike_count)
values
  ('11111111-1111-1111-1111-111111111101', 'admin@students.untidar.ac.id',
   '2021001', 'Rani Admin', 'Rani (Admin)', null, 2021, 'admin', true, 'active', 120, 0),

  ('11111111-1111-1111-1111-111111111102', 'mod.ti@students.untidar.ac.id',
   '2022002', 'Bagas Moderator', 'Bagas', (select id from prodis where code = 'TI'),
   2022, 'moderator', true, 'active', 80, 0),

  ('11111111-1111-1111-1111-111111111103', 'mod.mnj@students.untidar.ac.id',
   '2022003', 'Sari Moderator', 'Sari', (select id from prodis where code = 'MNJ'),
   2022, 'moderator', true, 'active', 75, 0),

  ('11111111-1111-1111-1111-111111111104', 'kontributor@students.untidar.ac.id',
   '2023010', 'Dimas Kontributor', 'Dimas', (select id from prodis where code = 'TI'),
   2023, 'member', true, 'active', 240, 0),

  ('11111111-1111-1111-1111-111111111105', 'mahasiswa@students.untidar.ac.id',
   '2024011', 'Ayu Mahasiswa', 'Ayu', (select id from prodis where code = 'TI'),
   2024, 'member', true, 'active', 15, 0),

  ('11111111-1111-1111-1111-111111111106', 'pending@students.untidar.ac.id',
   '2024012', 'Fajar Menunggu', 'Fajar', (select id from prodis where code = 'TI'),
   2024, 'member', true, 'active', 10, 0),

  ('11111111-1111-1111-1111-111111111107', 'belumverifikasi@students.untidar.ac.id',
   '2025013', 'Nia Belum Verifikasi', 'Nia', (select id from prodis where code = 'MNJ'),
   2025, 'member', false, 'active', 0, 0),

  ('11111111-1111-1111-1111-111111111108', 'ditangguhkan@students.untidar.ac.id',
   '2022014', 'Tio Ditangguhkan', 'Tio', (select id from prodis where code = 'TI'),
   2022, 'member', true, 'suspended', 5, 3),

  ('11111111-1111-1111-1111-111111111109', 'mahasiswa.mnj@students.untidar.ac.id',
   '2024015', 'Putri Mahasiswa', 'Putri', (select id from prodis where code = 'MNJ'),
   2024, 'member', true, 'active', 20, 0)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 3. MATA KULIAH CONTOH
-- ---------------------------------------------------------------------
insert into courses (id, prodi_id, name, semester, sks)
values
  ('cccccccc-0000-0000-0000-000000000001', (select id from prodis where code = 'TI'),    'Struktur Data', 3, 3),
  ('cccccccc-0000-0000-0000-000000000002', (select id from prodis where code = 'TI'),    'Basis Data', 4, 3),
  ('cccccccc-0000-0000-0000-000000000003', (select id from prodis where code = 'TI'),    'Pemrograman Web', 5, 3),
  ('cccccccc-0000-0000-0000-000000000004', (select id from prodis where code = 'MNJ'),   'Manajemen Keuangan', 4, 3),
  ('cccccccc-0000-0000-0000-000000000005', (select id from prodis where code = 'ILKOM'), 'Jaringan Komputer', 5, 3),
  ('cccccccc-0000-0000-0000-000000000006', (select id from prodis where code = 'HKM'),   'Hukum Pidana', 3, 3),
  ('cccccccc-0000-0000-0000-000000000007', (select id from prodis where code = 'AKT'),   'Akuntansi Biaya', 3, 3)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 4. MATERI
-- ---------------------------------------------------------------------
-- Sebagian besar tayang (published), satu menunggu review, satu ditolak,
-- supaya antrean moderasi dan dashboard punya isi.
insert into materials (
  id, uploader_id, course_id, title, description, type, academic_year, semester,
  lecturer_name, file_path, file_name_original, file_size_bytes, mime_type,
  checksum, status, rejection_reason, rejection_note,
  view_count, download_count, created_at
)
values
  ('aaaaaaaa-0000-0000-0000-000000000001',
   '11111111-1111-1111-1111-111111111104',
   'cccccccc-0000-0000-0000-000000000001',
   'Rangkuman Struktur Data untuk UTS',
   E'Ringkasan bab 1–6: array, linked list, stack, queue, tree, dan graph.\nDilengkapi contoh soal dan kompleksitas Big-O tiap struktur.',
   'rangkuman', '2024/2025', 3, 'Dr. Hendra Wijaya',
   'demo/rangkuman-struktur-data.pdf', 'Rangkuman Struktur Data UTS.pdf', 245760,
   'application/pdf', 'demo-checksum-0001', 'published', null, null,
   412, 137, now() - interval '21 days'),

  ('aaaaaaaa-0000-0000-0000-000000000002',
   '11111111-1111-1111-1111-111111111104',
   'cccccccc-0000-0000-0000-000000000003',
   'Slide Pemrograman Web — React Dasar',
   E'Slide pertemuan 1–7: komponen, props, state, hooks, dan fetching data.\nSudah disesuaikan dengan silabus 2024/2025.',
   'slide_kuliah', '2024/2025', 5, 'Ibu Retno Palupi',
   'demo/slide-react-dasar.pdf', 'Slide React Dasar.pdf', 1048576,
   'application/pdf', 'demo-checksum-0002', 'published', null, null,
   268, 91, now() - interval '14 days'),

  ('aaaaaaaa-0000-0000-0000-000000000003',
   '11111111-1111-1111-1111-111111111104',
   'cccccccc-0000-0000-0000-000000000002',
   'Soal UAS Basis Data 2023/2024 + Pembahasan',
   'Soal asli UAS beserta pembahasan normalisasi, SQL join, dan indeks.',
   'soal_ujian', '2023/2024', 4, 'Bapak Andi Nugroho',
   'demo/soal-uas-basis-data.pdf', 'Soal UAS Basis Data.pdf', 512000,
   'application/pdf', 'demo-checksum-0003', 'published', null, null,
   731, 305, now() - interval '9 days'),

  ('aaaaaaaa-0000-0000-0000-000000000004',
   '11111111-1111-1111-1111-111111111104',
   'cccccccc-0000-0000-0000-000000000004',
   'Catatan Manajemen Keuangan Bab 1–5',
   E'Catatan kuliah rapi: nilai waktu uang, analisis rasio, dan struktur modal.\nAda contoh perhitungan lengkap.',
   'catatan', '2024/2025', 4, 'Ibu Wulan Sari',
   'demo/catatan-manajemen-keuangan.pdf', 'Catatan Manajemen Keuangan.pdf', 327680,
   'application/pdf', 'demo-checksum-0004', 'published', null, null,
   189, 64, now() - interval '5 days'),

  ('aaaaaaaa-0000-0000-0000-000000000005',
   '11111111-1111-1111-1111-111111111106',
   'cccccccc-0000-0000-0000-000000000002',
   'Laporan Praktikum Basis Data Modul 3',
   'Laporan normalisasi hingga 3NF dan query SQL lanjutan, lengkap dengan screenshot.',
   'laporan_praktikum', '2024/2025', 4, 'Bapak Andi Nugroho',
   'demo/laporan-basis-data-modul3.pdf', 'Laporan Basis Data Modul 3.pdf', 786432,
   'application/pdf', 'demo-checksum-0005', 'pending', null, null,
   0, 0, now() - interval '2 days'),

  ('aaaaaaaa-0000-0000-0000-000000000006',
   '11111111-1111-1111-1111-111111111106',
   'cccccccc-0000-0000-0000-000000000001',
   'Kumpulan Soal Struktur Data (pindai buku)',
   'Hasil pindai buku soal yang dijual di toko.',
   'soal_ujian', '2024/2025', 3, null,
   'demo/soal-hukum-pidana.pdf', 'Kumpulan Soal Hukum Pidana.pdf', 1572864,
   'application/pdf', 'demo-checksum-0006', 'rejected', 'hak_cipta',
   'Hasil pindai buku berhak cipta. Unggah materi yang kamu susun sendiri, ya.',
   0, 0, now() - interval '4 days'),

  ('aaaaaaaa-0000-0000-0000-000000000007',
   '11111111-1111-1111-1111-111111111109',
   'cccccccc-0000-0000-0000-000000000004',
   'Ringkasan Manajemen Keuangan untuk Kuis',
   'Rangkuman rumus nilai waktu uang dan analisis rasio untuk kuis minggu depan.',
   'rangkuman', '2024/2025', 4, 'Ibu Wulan Sari',
   'demo/ringkasan-manajemen-keuangan.pdf', 'Ringkasan Manajemen Keuangan.pdf', 204800,
   'application/pdf', 'demo-checksum-0007', 'pending', null, null,
   0, 0, now() - interval '6 hours')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 5. SUKA & SIMPANAN
-- ---------------------------------------------------------------------
-- like_count pada materials ikut naik otomatis lewat trigger sync_like_count.
insert into likes (material_id, user_id, created_at)
values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111105', now() - interval '3 days'),
  ('aaaaaaaa-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111105', now() - interval '2 days'),
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111105', now() - interval '2 days'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111106', now() - interval '1 day')
on conflict do nothing;

insert into bookmarks (material_id, user_id, created_at)
values
  ('aaaaaaaa-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111105', now() - interval '2 days'),
  ('aaaaaaaa-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111105', now() - interval '1 day')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 6. LAPORAN (masuk antrean moderasi)
-- ---------------------------------------------------------------------
insert into reports (id, material_id, reporter_id, reason, note, status, created_at)
values
  ('bbbbbbbb-0000-0000-0000-000000000001',
   'aaaaaaaa-0000-0000-0000-000000000003',
   '11111111-1111-1111-1111-111111111105',
   'hak_cipta',
   'Sepertinya soal ini diambil dari bank soal dosen tanpa izin.',
   'open', now() - interval '1 day')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 7. STRIKE & NOTIFIKASI
-- ---------------------------------------------------------------------
insert into strikes (id, user_id, points, reason, material_id, issued_by, created_at)
values
  ('eeeeeeee-0000-0000-0000-000000000001',
   '11111111-1111-1111-1111-111111111108', 3,
   'Berulang kali mengunggah materi berhak cipta.',
   'aaaaaaaa-0000-0000-0000-000000000006',
   '11111111-1111-1111-1111-111111111102',
   now() - interval '6 days')
on conflict (id) do nothing;

insert into notifications (id, user_id, type, payload, is_read, created_at)
values
  ('ffffffff-0000-0000-0000-000000000001',
   '11111111-1111-1111-1111-111111111104', 'material_approved',
   jsonb_build_object('title', 'Rangkuman Struktur Data untuk UTS'),
   true, now() - interval '20 days'),

  ('ffffffff-0000-0000-0000-000000000002',
   '11111111-1111-1111-1111-111111111104', 'material_approved',
   jsonb_build_object('title', 'Slide Pemrograman Web — React Dasar'),
   false, now() - interval '13 days'),

  ('ffffffff-0000-0000-0000-000000000003',
   '11111111-1111-1111-1111-111111111106', 'material_rejected',
   jsonb_build_object('title', 'Kumpulan Soal Struktur Data (pindai buku)',
                      'reason', 'hak_cipta'),
   false, now() - interval '3 days'),

  ('ffffffff-0000-0000-0000-000000000004',
   '11111111-1111-1111-1111-111111111108', 'strike_issued',
   jsonb_build_object('points', 3,
                      'message', 'Akun ditangguhkan sementara karena pelanggaran hak cipta berulang.'),
   false, now() - interval '6 days'),

  ('ffffffff-0000-0000-0000-000000000005',
   '11111111-1111-1111-1111-111111111102', 'report_resolved',
   jsonb_build_object('message', 'Ada laporan baru pada materi Basis Data di prodi TI.'),
   false, now() - interval '1 day')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 8. RINGKASAN
-- ---------------------------------------------------------------------
do $$
declare
  jml_akun int;
  jml_materi int;
begin
  select count(*) into jml_akun from users;
  select count(*) into jml_materi from materials;
  raise notice 'Data demo dimuat: % akun, % materi.', jml_akun, jml_materi;
end $$;
