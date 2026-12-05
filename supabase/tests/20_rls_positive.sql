\set ON_ERROR_STOP on
set client_min_messages to notice;

-- =====================================================================
-- TidarShare — uji jalur SAH (positive cases)
-- Memastikan penjaga tidak memblokir admin, service role, SQL Editor,
-- dan RPC internal.
-- =====================================================================

\echo '=== P1: SQL Editor / koneksi admin langsung bisa mengubah role ==='
update users set role = 'moderator' where id = '11111111-1111-1111-1111-111111111111';
select public.assert_true('P1: SQL Editor bisa ubah role',
  (select role = 'moderator' from users where id = '11111111-1111-1111-1111-111111111111'));
update users set role = 'member' where id = '11111111-1111-1111-1111-111111111111';

\echo '=== P2: admin (via JWT) bisa mengubah role user lain ==='
set role authenticated;
select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', false);
select set_config('request.jwt.claim.role', 'authenticated', false);
update users set role = 'moderator' where id = '11111111-1111-1111-1111-111111111111';
reset role;
select public.assert_true('P2: admin bisa ubah role',
  (select role = 'moderator' from users where id = '11111111-1111-1111-1111-111111111111'));

\echo '=== P3: admin bisa memberi strike manual (strike_count) ==='
set role authenticated;
select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', false);
update users set strike_count = 1 where id = '11111111-1111-1111-1111-111111111111';
reset role;
select public.assert_true('P3: admin bisa set strike',
  (select strike_count = 1 from users where id = '11111111-1111-1111-1111-111111111111'));

\echo '=== P4: service_role bisa menulis notifikasi untuk siapa pun ==='
set role service_role;
select set_config('request.jwt.claim.role', 'service_role', false);
insert into notifications (user_id, type, payload)
values ('11111111-1111-1111-1111-111111111111', 'account_suspended',
        jsonb_build_object('message', 'uji service role'));
reset role;
select public.assert_true('P4: service_role insert notifikasi',
  -- Cek baris yang baru saja dibuat, bukan total (suite negatif sudah
  -- meninggalkan notifikasi lain untuk user yang sama).
  (select count(*) = 1 from notifications
    where user_id = '11111111-1111-1111-1111-111111111111'
      and payload ->> 'message' = 'uji service role'));

\echo '=== P5: service_role bisa publish materi (job sistem) ==='
set role service_role;
select set_config('request.jwt.claim.role', 'service_role', false);
update materials set status = 'published'
 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
reset role;
select public.assert_true('P5: service_role publish',
  (select status = 'published' from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001'));

\echo '=== P6: RPC issue_strike tetap berfungsi (flag internal) ==='
update users set status = 'active', strike_count = 0 where id = '11111111-1111-1111-1111-111111111111';
set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select set_config('request.jwt.claim.role', 'authenticated', false);
select public.issue_strike('11111111-1111-1111-1111-111111111111',
                           'aaaaaaaa-0000-0000-0000-000000000001', 2, 'uji P6');
reset role;
select public.assert_true('P6: strike via RPC',
  (select strike_count = 2 from users where id = '11111111-1111-1111-1111-111111111111'));

\echo '=== P7: increment_download tetap jalan & trigger like tidak diblokir ==='
set role service_role;
select set_config('request.jwt.claim.role', 'service_role', false);
select public.increment_download('aaaaaaaa-0000-0000-0000-000000000001');
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', false);
select set_config('request.jwt.claim.role', 'authenticated', false);
insert into likes (material_id, user_id)
values ('aaaaaaaa-0000-0000-0000-000000000001', '44444444-4444-4444-4444-444444444444');
reset role;
select public.assert_true('P7: like_count naik otomatis',
  (select like_count = 1 from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001'));

\echo '=== P8: uploader boleh mengajukan ulang materi yang ditolak (maks 2x) ==='
-- P1/P2 menaikkan user 1111 menjadi moderator; kembalikan ke member dulu
-- agar yang teruji benar-benar jalur "pemilik materi", bukan jalur moderator
-- (moderator boleh mengubah status ke apa pun, sehingga resubmit_count tidak
-- ikut naik dan uji ini tidak lagi bermakna).
update users set role = 'member', status = 'active', strike_count = 0
 where id = '11111111-1111-1111-1111-111111111111';
update materials set status = 'rejected', rejection_reason = 'spam',
       rejection_note = 'coba lagi', resubmit_count = 0
 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select set_config('request.jwt.claim.role', 'authenticated', false);
update materials set status = 'pending'
 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
reset role;
select public.assert_true('P8: resubmit 1x',
  (select status = 'pending' and resubmit_count = 1 and rejection_reason is null from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001'));

\echo '=== P9: resubmit ke-3 ditolak ==='
update materials set status = 'rejected', rejection_reason = 'spam', resubmit_count = 2
 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select set_config('request.jwt.claim.role', 'authenticated', false);
do $$
declare tidar_sqlstate text;
begin
  begin
    update materials set status = 'pending'
     where id = 'aaaaaaaa-0000-0000-0000-000000000001';
    tidar_sqlstate := null;            -- tidak error = uji gagal
  exception when others then
    tidar_sqlstate := sqlstate;        -- error = sesuai harapan
  end;
  if tidar_sqlstate is null then
    raise exception 'FAIL P9: resubmit ke-3 diterima';
  end if;
  raise notice 'PASS P9: resubmit ke-3 ditolak (%)', tidar_sqlstate;
end $$;
reset role;

\echo '=== P10: moderator boleh menghapus materi di prodinya ==='
update materials set status = 'published', rejection_reason = null
 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select set_config('request.jwt.claim.role', 'authenticated', false);
update materials set status = 'removed' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
reset role;
select public.assert_true('P10: moderator takedown',
  (select status = 'removed' from materials where id = 'aaaaaaaa-0000-0000-0000-000000000001'));

\echo '=== SELESAI: semua P harus PASS ==='
