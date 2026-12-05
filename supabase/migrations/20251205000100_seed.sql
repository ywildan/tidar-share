-- =====================================================================
-- TidarShare — Seed katalog akademik (Sprint 0)
-- 5 fakultas & seluruh prodi sesuai PRD Bagian 6.
-- Idempoten: aman dijalankan ulang.
-- =====================================================================

insert into faculties (code, name, short_name, description) values
  ('FE', 'Fakultas Ekonomi', 'FE',
   'Manajemen, akuntansi, ekonomi pembangunan, pariwisata, dan perpajakan.'),
  ('FKIP', 'Fakultas Keguruan dan Ilmu Pendidikan', 'FKIP',
   'Pendidikan matematika, IPA, biologi, bahasa, dan kewarganegaraan.'),
  ('FISIP', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'FISIP',
   'Ilmu komunikasi, administrasi negara, hukum, dan administrasi publik.'),
  ('FAPERTA', 'Fakultas Pertanian', 'Faperta',
   'Agroteknologi, agribisnis, peternakan, akuakultur, teknologi pangan, gizi, dan farmasi.'),
  ('FT', 'Fakultas Teknik', 'FT',
   'Teknologi informasi, sipil, mesin, elektro, mekatronika, industri, dan manufaktur.')
on conflict (code) do update
  set name = excluded.name,
      short_name = excluded.short_name,
      description = excluded.description;

with seed (faculty_code, code, name, jenjang) as (
  values
    -- Fakultas Ekonomi
    ('FE', 'MNJ',   'Manajemen',                                  'S1'),
    ('FE', 'EKP',   'Ekonomi Pembangunan',                        'S1'),
    ('FE', 'AKT',   'Akuntansi',                                  'S1'),
    ('FE', 'PRW',   'Pariwisata',                                 'S1'),
    ('FE', 'APJ',   'Akuntansi Perpajakan',                       'D4'),
    ('FE', 'D3AKT', 'Akuntansi',                                  'D3'),
    -- FKIP
    ('FKIP', 'PMT',   'Pendidikan Matematika',                    'S1'),
    ('FKIP', 'PIPA',  'Pendidikan IPA',                           'S1'),
    ('FKIP', 'PBIO',  'Pendidikan Biologi',                       'S1'),
    ('FKIP', 'PBI',   'Pendidikan Bahasa Inggris',                'S1'),
    ('FKIP', 'PBSI',  'Pendidikan Bahasa dan Sastra Indonesia',   'S1'),
    ('FKIP', 'PPKN',  'Pendidikan Pancasila dan Kewarganegaraan','S1'),
    ('FKIP', 'S2PBI', 'Pendidikan Bahasa Inggris',                'S2'),
    ('FKIP', 'S2PBSI','Pendidikan Bahasa Indonesia',              'S2'),
    ('FKIP', 'PPG',   'Pendidikan Profesi Guru',                  'PROFESI'),
    -- FISIP
    ('FISIP', 'ILKOM', 'Ilmu Komunikasi',                         'S1'),
    ('FISIP', 'IAN',   'Ilmu Administrasi Negara',                'S1'),
    ('FISIP', 'HKM',   'Hukum',                                   'S1'),
    ('FISIP', 'S2AP',  'Administrasi Publik',                     'S2'),
    -- Faperta
    ('FAPERTA', 'AGT',  'Agroteknologi',                          'S1'),
    ('FAPERTA', 'AGB',  'Agribisnis',                             'S1'),
    ('FAPERTA', 'PTK',  'Peternakan',                             'S1'),
    ('FAPERTA', 'AKU',  'Akuakultur',                             'S1'),
    ('FAPERTA', 'TPG',  'Teknologi Pangan',                       'S1'),
    ('FAPERTA', 'GZI',  'Gizi',                                   'S1'),
    ('FAPERTA', 'D3FAR','Farmasi',                                'D3'),
    -- Fakultas Teknik
    ('FT', 'TI',   'Teknologi Informasi',                         'S1'),
    ('FT', 'TS',   'Teknik Sipil',                                'S1'),
    ('FT', 'TM',   'Teknik Mesin',                                'S1'),
    ('FT', 'TE',   'Teknik Elektro',                              'S1'),
    ('FT', 'TME',  'Teknik Mekatronika',                          'S1'),
    ('FT', 'TIN',  'Teknik Industri',                             'S1'),
    ('FT', 'TRPM', 'Teknologi Rekayasa Perancangan Manufaktur',   'D4')
)
insert into prodis (faculty_id, code, name, jenjang)
select f.id, s.code, s.name, s.jenjang::jenjang
from seed s
join faculties f on f.code = s.faculty_code
on conflict (faculty_id, code) do update
  set name = excluded.name,
      jenjang = excluded.jenjang;

-- Matkul umum lintas prodi (is_general) — hanya placeholder struktur.
-- Mata kuliah spesifik prodi sengaja TIDAK di-seed (lihat PRD Bagian 6).
insert into courses (prodi_id, name, semester, is_general, status) values
  (null, 'Pendidikan Pancasila',        1, true, 'approved'),
  (null, 'Bahasa Indonesia',            1, true, 'approved'),
  (null, 'Bahasa Inggris',              1, true, 'approved'),
  (null, 'Kewarganegaraan',             2, true, 'approved')
on conflict do nothing;
