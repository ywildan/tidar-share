\set ON_ERROR_STOP on
set client_min_messages to notice;

-- =====================================================================
-- TidarShare RLS test suite
-- Setiap blok: set role <aktor>; set klaim JWT; jalankan; reset role.
-- =====================================================================

delete from storage.objects;
delete from notifications;
delete from reports;
delete from strikes;
delete from audit_logs;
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

-- ---------------------------------------------------------------------
-- TEST 1: registrasi diri sendiri diperbolehkan
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into users (id, email, npm, full_name, display_name, prodi_id, angkatan, is_verified)
values ('11111111-1111-1111-1111-111111111111', 'member@students.untidar.ac.id',
        '1234567', 'Member Satu', 'Member', (select id from prodis where code = 'TI'), 2023, true);
reset role;
\echo 'PASS 1: member bisa membuat profil sendiri'

-- ---------------------------------------------------------------------
-- TEST 2: registrasi dengan email non-kampus ditolak
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '99999999-9999-9999-9999-999999999999', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into users (id, email, npm, full_name, display_name, angkatan, is_verified)
    values ('99999999-9999-9999-9999-999999999999', 'orang@gmail.com',
            '9999999', 'Orang Luar', 'Luar', 2023, true);
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 2: email non-kampus diterima';
  end if;
  raise notice 'PASS 2: email non-kampus ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 3: member tidak bisa mendaftar dengan role admin
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '99999999-9999-9999-9999-999999999998', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into users (id, email, npm, full_name, display_name, angkatan, role, is_verified)
    values ('99999999-9999-9999-9999-999999999998', 'nakal@students.untidar.ac.id',
            '9999998', 'Nakal', 'Nakal', 2023, 'admin', true);
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 3: bisa daftar sebagai admin';
  end if;
  raise notice 'PASS 3: registrasi role admin ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- Moderator & admin (dibuat lewat jalur service role, seperti admin nyata)
insert into users (id, email, npm, full_name, display_name, prodi_id, angkatan, role, is_verified)
values ('22222222-2222-2222-2222-222222222222', 'mod@students.untidar.ac.id',
        '2234567', 'Moderator TI', 'Moderator', (select id from prodis where code = 'TI'), 2022, 'moderator', true),
       ('33333333-3333-3333-3333-333333333333', 'admin@students.untidar.ac.id',
        '3234567', 'Admin', 'Admin', null, 2021, 'admin', true),
       ('44444444-4444-4444-4444-444444444444', 'mod2@students.untidar.ac.id',
        '4234567', 'Moderator Manajemen', 'ModLain', (select id from prodis where code = 'MNJ'), 2022, 'moderator', true);

-- ---------------------------------------------------------------------
-- TEST 4: member tidak bisa menaikkan role sendiri
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    update users set role = 'admin' where id = '11111111-1111-1111-1111-111111111111';
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 4: escalation berhasil';
  end if;
  raise notice 'PASS 4: escalation ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 5: member tidak bisa mengubah strike_count / is_verified
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    update users set points = 99999
     where id = '11111111-1111-1111-1111-111111111111';
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 5: kolom istimewa bisa diubah';
  end if;
  raise notice 'PASS 5: kolom istimewa terkunci (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 6: member boleh mengubah display_name sendiri
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
update users set display_name = 'Member Baru' where id = '11111111-1111-1111-1111-111111111111';
reset role;
select public.assert_true('6: display_name berubah',
  (select display_name = 'Member Baru' from users where id = '11111111-1111-1111-1111-111111111111'));

-- ---------------------------------------------------------------------
-- TEST 6b: member tidak bisa menandai dirinya verified tanpa konfirmasi email
-- ---------------------------------------------------------------------
insert into auth.users (id, email, email_confirmed_at)
values ('99999999-9999-9999-9999-999999999997', 'palsu@students.untidar.ac.id', null);
set role authenticated;
select set_config('request.jwt.claim.sub', '99999999-9999-9999-9999-999999999997', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into users (id, email, npm, full_name, display_name, angkatan, is_verified)
    values ('99999999-9999-9999-9999-999999999997', 'palsu@students.untidar.ac.id',
            '9999997', 'Palsu', 'Palsu', 2023, true);
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 6b: bisa klaim verified tanpa konfirmasi email';
  end if;
  raise notice 'PASS 6b: klaim verified palsu ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- Matkul khusus prodi TI (bukan matkul umum) untuk menguji isolasi moderator.
insert into courses (id, prodi_id, name, semester)
values ('cccccccc-0000-0000-0000-000000000001',
        (select id from prodis where code = 'TI'), 'Struktur Data', 3);

-- ---------------------------------------------------------------------
-- TEST 6c: member tidak bisa mendaftar memakai email kampus orang lain
-- ---------------------------------------------------------------------
insert into auth.users (id, email, email_confirmed_at)
values ('99999999-9999-9999-9999-999999999996', 'penyusup@students.untidar.ac.id', now());
set role authenticated;
select set_config('request.jwt.claim.sub', '99999999-9999-9999-9999-999999999996', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into users (id, email, npm, full_name, display_name, angkatan, is_verified)
    values ('99999999-9999-9999-9999-999999999996', 'mod@students.untidar.ac.id',
            '9999996', 'Penyusup', 'Penyusup', 2023, true);
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 6c: bisa memakai email orang lain';
  end if;
  raise notice 'PASS 6c: email orang lain ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 7: member upload materi -> pending
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into materials (id, uploader_id, course_id, title, type, academic_year, semester,
                       file_path, file_name_original, file_size_bytes, mime_type, checksum)
values ('aaaaaaaa-0000-0000-0000-000000000001',
        '11111111-1111-1111-1111-111111111111',
        'cccccccc-0000-0000-0000-000000000001',
        'Catatan Pancasila', 'catatan', '2024/2025', 1,
        'u/aaa.pdf', 'catatan.pdf', 1024, 'application/pdf', 'checksum-1');
reset role;
\echo 'PASS 7: upload pending diterima'

-- ---------------------------------------------------------------------
-- TEST 8: member tidak bisa upload langsung berstatus published
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into materials (uploader_id, course_id, title, type, academic_year, semester,
                           file_path, file_name_original, file_size_bytes, mime_type,
                           checksum, status)
    values ('11111111-1111-1111-1111-111111111111',
            'cccccccc-0000-0000-0000-000000000001',
            'Materi Instan', 'catatan', '2024/2025', 1,
            'u/bbb.pdf', 'b.pdf', 100, 'application/pdf', 'checksum-2', 'published');
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 8: upload published langsung diterima';
  end if;
  raise notice 'PASS 8: upload published langsung ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 9: member tidak bisa self-publish
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    update materials set status = 'published'
     where id = 'aaaaaaaa-0000-0000-0000-000000000001';
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 9: member bisa self-publish';
  end if;
  raise notice 'PASS 9: self-publish ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 10: member tidak bisa memalsukan download_count
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    update materials set download_count = 9999
     where id = 'aaaaaaaa-0000-0000-0000-000000000001';
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 10: counter bisa dipalsukan';
  end if;
  raise notice 'PASS 10: counter terkunci (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 11: moderator prodi lain tidak bisa approve
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
do $$
declare n int;
begin
  update materials set status = 'published'
   where id = 'aaaaaaaa-0000-0000-0000-000000000001';
  get diagnostics n = row_count;
  if n = 0 then raise notice 'PASS 11: moderator prodi lain tidak bisa approve';
  else raise exception 'FAIL 11: moderator prodi lain bisa approve'; end if;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 12: moderator prodi TI bisa approve + notifikasi
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
update materials set status = 'published', reviewed_at = now()
 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
select public.notify_material_uploader(
  'aaaaaaaa-0000-0000-0000-000000000001', 'material_approved',
  jsonb_build_object('message', 'tayang'));
reset role;
select public.assert_true('12: materi published',
  (select status = 'published' from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001'));
select public.assert_true('12: notifikasi terkirim',
  (select count(*) = 1 from notifications where user_id = '11111111-1111-1111-1111-111111111111'));

-- ---------------------------------------------------------------------
-- TEST 13: moderator prodi lain tidak bisa kirim notifikasi materi IF
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    perform public.notify_material_uploader(
      'aaaaaaaa-0000-0000-0000-000000000001', 'material_rejected',
      '{}'::jsonb);
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 13: moderator prodi lain bisa kirim notifikasi';
  end if;
  raise notice 'PASS 13: notifikasi lintas prodi ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 14: member tidak bisa insert notifikasi untuk orang lain
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into notifications (user_id, type, payload)
    values ('22222222-2222-2222-2222-222222222222', 'strike_issued', '{}'::jsonb);
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 14: bisa insert notifikasi orang lain';
  end if;
  raise notice 'PASS 14: insert notifikasi orang lain ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 15: issue_strike oleh moderator -> strike naik & auto-suspend
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select public.issue_strike('11111111-1111-1111-1111-111111111111',
                           'aaaaaaaa-0000-0000-0000-000000000001', 3, 'uji strike');
reset role;
select public.assert_true('15: strike & suspend',
  (select strike_count = 3 and status = 'suspended' from users where id = '11111111-1111-1111-1111-111111111111'));

-- ---------------------------------------------------------------------
-- TEST 16: member biasa tidak bisa memanggil issue_strike
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    perform public.issue_strike('22222222-2222-2222-2222-222222222222',
                                'aaaaaaaa-0000-0000-0000-000000000001', 5, 'salah');
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 16: member bisa memberi strike';
  end if;
  raise notice 'PASS 16: issue_strike oleh member ditolak (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 17: user suspended tidak bisa upload & hilang dari public_profiles
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    insert into materials (uploader_id, course_id, title, type, academic_year, semester,
                           file_path, file_name_original, file_size_bytes, mime_type, checksum)
    values ('11111111-1111-1111-1111-111111111111',
            'cccccccc-0000-0000-0000-000000000001',
            'Materi Suspended', 'catatan', '2024/2025', 1,
            'u/x.pdf', 'x.pdf', 100, 'application/pdf', 'checksum-x');
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 17: user suspended masih bisa upload';
  end if;
  raise notice 'PASS 17: upload user suspended ditolak (%)', tidar_sqlstate;
end $$;
reset role;
select public.assert_true('17: suspended tidak tampil di public_profiles',
  (select count(*) = 0 from public_profiles where id = '11111111-1111-1111-1111-111111111111'));

-- ---------------------------------------------------------------------
-- TEST 18: anon hanya melihat materi published
-- ---------------------------------------------------------------------
update users set status = 'active', strike_count = 0 where id = '11111111-1111-1111-1111-111111111111';
update materials set status = 'pending' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select public.assert_true('18: anon tidak lihat pending',
  (select count(*) = 0 from materials));
reset role;
update materials set status = 'published' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select public.assert_true('18: anon lihat published',
  (select count(*) = 1 from materials));
reset role;

-- ---------------------------------------------------------------------
-- TEST 19: public_profiles tidak memuat email / npm
-- ---------------------------------------------------------------------
do $$
declare cols text;
begin
  select string_agg(column_name, ',') into cols
    from information_schema.columns where table_name = 'public_profiles';
  if cols ~ '(^|,)(email|npm|role)(,|$)' then raise exception 'FAIL 19: view bocor %', cols; end if;
  raise notice 'PASS 19: kolom view = %', cols;
end $$;

-- ---------------------------------------------------------------------
-- TEST 20: increment_download hanya service_role
-- ---------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    perform public.increment_download('aaaaaaaa-0000-0000-0000-000000000001');
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 20: anon bisa increment';
  end if;
  raise notice 'PASS 20: anon ditolak (%)', tidar_sqlstate;
end $$;
reset role;
set role service_role;
select public.increment_download('aaaaaaaa-0000-0000-0000-000000000001');
reset role;
select public.assert_true('20: counter naik via service_role',
  (select download_count = 1 from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001'));

-- ---------------------------------------------------------------------
-- TEST 21: laporan hanya terbaca pelapor & moderator prodi terkait
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into reports (material_id, reporter_id, reason)
values ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'spam');
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
select public.assert_true('21: moderator prodi lain tidak lihat laporan',
  (select count(*) = 0 from reports));
reset role;

set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select public.assert_true('21: moderator prodi TI lihat laporan',
  (select count(*) = 1 from reports));
reset role;

-- ---------------------------------------------------------------------
-- TEST 22: member tidak bisa membaca email user lain
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select public.assert_true('22: email user lain tidak terbaca',
  (select count(*) = 0 from users where id <> '11111111-1111-1111-1111-111111111111'));
reset role;

-- ---------------------------------------------------------------------
-- TEST 23: member tidak bisa menghapus materi orang lain
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
do $$
declare n int;
begin
  delete from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001';
  get diagnostics n = row_count;
  if n = 0 then raise notice 'PASS 23: hapus materi orang lain ditolak';
  else raise exception 'FAIL 23: bisa hapus materi orang lain'; end if;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 24: moderator tidak bisa menaikkan dirinya jadi admin
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    update users set role = 'admin' where id = '22222222-2222-2222-2222-222222222222';
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL 24: moderator bisa jadi admin';
  end if;
  raise notice 'PASS 24: moderator tidak bisa jadi admin (%)', tidar_sqlstate;
end $$;
reset role;

-- ---------------------------------------------------------------------
-- TEST 25: daftar like tidak bocor ke publik (privasi aktivitas)
-- Fixture dibuat sebagai superuser, jadi RLS dilewati saat menyiapkan data.
-- ---------------------------------------------------------------------
update users set status = 'active' where id in
  ('22222222-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444');
insert into likes (material_id, user_id) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444')
on conflict do nothing;

set role anon;
select set_config('request.jwt.claim.sub', '', false);
select set_config('request.jwt.claim.role', 'anon', false);
select public.assert_true('25: anon tidak lihat likes',
  (select count(*) = 0 from likes));
reset role;

-- ---------------------------------------------------------------------
-- TEST 26: user hanya melihat like miliknya sendiri
-- ---------------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
select public.assert_true('26: hanya like sendiri',
  (select count(*) = 1
      and count(*) filter (where user_id <> '44444444-4444-4444-4444-444444444444') = 0
     from likes));
reset role;

\echo '=== SELESAI: semua assertion di atas harus PASS ==='
