-- Fixture dasar untuk suite uji yang butuh state awal yang diketahui.
-- Dijalankan runner SEBELUM suite 20 dan 30 agar keduanya mandiri
-- (tidak bergantung pada sisa data suite lain).
--
-- Dibuat sebagai superuser, jadi RLS dilewati — ini murni penyiapan data,
-- bukan bagian dari pengujian.

delete from storage.objects;
delete from notifications;
delete from reports;
delete from strikes;
delete from audit_logs;
delete from material_tags;
delete from tags;
delete from likes;
delete from bookmarks;
delete from materials;
delete from courses;
delete from users;
delete from auth.users;

insert into auth.users (id, email, email_confirmed_at) values
  ('11111111-1111-1111-1111-111111111111', 'member@students.untidar.ac.id', now()),
  ('22222222-2222-2222-2222-222222222222', 'mod@students.untidar.ac.id', now()),
  ('33333333-3333-3333-3333-333333333333', 'admin@students.untidar.ac.id', now()),
  ('44444444-4444-4444-4444-444444444444', 'mod2@students.untidar.ac.id', now()),
  ('99999999-9999-9999-9999-999999999999', 'belumverif@students.untidar.ac.id', null);

insert into users (id, email, npm, full_name, display_name, prodi_id, angkatan, role, is_verified)
values
  ('11111111-1111-1111-1111-111111111111', 'member@students.untidar.ac.id',
   '1234567', 'Member Satu', 'Member', (select id from prodis where code = 'TI'), 2023, 'member', true),
  ('22222222-2222-2222-2222-222222222222', 'mod@students.untidar.ac.id',
   '2234567', 'Moderator TI', 'Moderator', (select id from prodis where code = 'TI'), 2022, 'moderator', true),
  ('33333333-3333-3333-3333-333333333333', 'admin@students.untidar.ac.id',
   '3234567', 'Admin', 'Admin', null, 2021, 'admin', true),
  ('44444444-4444-4444-4444-444444444444', 'mod2@students.untidar.ac.id',
   '4234567', 'Moderator Manajemen', 'ModLain', (select id from prodis where code = 'MNJ'), 2022, 'moderator', true);

-- Matkul khusus prodi TI (bukan matkul umum) agar isolasi moderator teruji.
insert into courses (id, prodi_id, name, semester)
values ('cccccccc-0000-0000-0000-000000000001',
        (select id from prodis where code = 'TI'), 'Struktur Data', 3);

insert into materials (id, uploader_id, course_id, title, type, academic_year, semester,
                       file_path, file_name_original, file_size_bytes, mime_type, checksum)
values ('aaaaaaaa-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'cccccccc-0000-0000-0000-000000000001',
        'Catatan Pancasila', 'catatan', '2024/2025', 1,
        'u/aaa.pdf', 'catatan.pdf', 1024, 'application/pdf', 'checksum-1');
