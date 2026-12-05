-- Materi disiapkan sebagai superuser: member tidak punya hak publish.
update materials set status='published' where id='aaaaaaaa-0000-0000-0000-000000000001';

-- ---------------------------------------------------------------------
-- V1: anon boleh menaikkan view_count lewat RPC (hanya +1, hanya published)
-- ---------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select public.increment_view('aaaaaaaa-0000-0000-0000-000000000001');
reset role;
select public.assert_true('V1: anon bisa naikkan view',
  (select view_count = 1 from materials where id='aaaaaaaa-0000-0000-0000-000000000001'));

-- ---------------------------------------------------------------------
-- V2: anon tidak bisa mengubah counter langsung.
--
-- Catatan penting: RLS TIDAK melempar error untuk UPDATE yang tidak diizinkan —
-- ia hanya menyaring baris sehingga 0 baris berubah. Jadi yang harus diuji
-- adalah nilainya tidak berubah, bukan ada/tidaknya exception.
-- ---------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claim.sub', '', false);
update materials set download_count = 999 where id='aaaaaaaa-0000-0000-0000-000000000001';
reset role;
select public.assert_true('V2: anon tidak bisa ubah counter',
  (select download_count = 0 from materials where id='aaaaaaaa-0000-0000-0000-000000000001'));

-- ---------------------------------------------------------------------
-- V2b: anon tidak punya hak EXECUTE increment_download (PUBLIC dicabut)
-- ---------------------------------------------------------------------
select public.assert_true('V2b: anon tanpa EXECUTE increment_download',
  (select not has_function_privilege('anon', 'public.increment_download(uuid)', 'execute')));

-- ---------------------------------------------------------------------
-- V3: increment_view tidak menyentuh materi non-published
-- ---------------------------------------------------------------------
update materials set status='pending' where id='aaaaaaaa-0000-0000-0000-000000000001';
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select public.increment_view('aaaaaaaa-0000-0000-0000-000000000001');
reset role;
select public.assert_true('V3: materi pending tidak dihitung',
  (select view_count = 1 from materials where id='aaaaaaaa-0000-0000-0000-000000000001'));
