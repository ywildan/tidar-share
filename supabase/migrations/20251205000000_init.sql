-- =====================================================================
-- TidarShare — Skema inti (Sprint 0)
-- Supabase / PostgreSQL 15+
-- Jalankan via: supabase db push   atau   psql -f file ini
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. ENUM
-- ---------------------------------------------------------------------
create type user_role       as enum ('member', 'moderator', 'admin');
create type user_status     as enum ('active', 'suspended', 'banned');
create type jenjang         as enum ('S1', 'S2', 'S3', 'D3', 'D4', 'PROFESI');
create type course_status   as enum ('approved', 'pending');
create type material_type   as enum (
  'slide_kuliah', 'rangkuman', 'soal_ujian', 'jawaban_ujian',
  'laporan_praktikum', 'modul_praktikum', 'catatan',
  'presentasi_mahasiswa', 'e_book_legal', 'lainnya'
);
create type material_status as enum ('pending', 'published', 'rejected', 'removed');
create type rejection_reason as enum (
  'hak_cipta', 'bukan_materi_kuliah', 'kualitas_buruk', 'spam', 'duplikat', 'lainnya'
);
create type report_reason   as enum (
  'hak_cipta', 'bukan_materi_kuliah', 'kualitas_buruk', 'spam', 'duplikat', 'lainnya'
);
create type report_status   as enum ('open', 'resolved', 'dismissed');
create type notification_type as enum (
  'material_approved', 'material_rejected', 'material_removed',
  'report_resolved', 'course_approved', 'course_rejected',
  'strike_issued', 'account_suspended'
);

-- ---------------------------------------------------------------------
-- 2. STRUKTUR AKADEMIK
-- ---------------------------------------------------------------------
create table faculties (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique check (code ~ '^[A-Z]{2,10}$'),
  name        text not null,
  short_name  text not null,
  description text,
  created_at  timestamptz not null default now()
);

create table prodis (
  id          uuid primary key default gen_random_uuid(),
  faculty_id  uuid not null references faculties (id) on delete restrict,
  code        text not null,
  name        text not null,
  jenjang     jenjang not null,
  created_at  timestamptz not null default now(),
  unique (faculty_id, code)
);
create index prodis_faculty_idx on prodis (faculty_id);

-- Profil pengguna. id = auth.users.id (Supabase Auth).
create table users (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null unique check (email ~* '^[^@]+@students\.untidar\.ac\.id$'),
  npm           text not null unique check (npm ~ '^[0-9]{6,15}$'),
  full_name     text not null,
  display_name  text not null,
  prodi_id      uuid references prodis (id) on delete set null,
  angkatan      int  not null check (angkatan between 2000 and 2100),
  role          user_role   not null default 'member',
  is_verified   boolean     not null default false,
  status        user_status not null default 'active',
  points        int         not null default 0 check (points >= 0),
  strike_count  int         not null default 0 check (strike_count >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index users_prodi_idx on users (prodi_id);

create table courses (
  id          uuid primary key default gen_random_uuid(),
  prodi_id    uuid references prodis (id) on delete cascade,
  name        text not null,
  semester    int  not null check (semester between 1 and 8),
  sks         int  check (sks between 1 and 12),
  is_general  boolean not null default false,
  status      course_status not null default 'approved',
  proposed_by uuid references users (id) on delete set null,
  created_at  timestamptz not null default now(),
  -- matkul lintas prodi wajib tanpa prodi; matkul biasa wajib punya prodi
  constraint courses_general_check check (
    (is_general and prodi_id is null) or (not is_general and prodi_id is not null)
  )
);
create index courses_prodi_semester_idx on courses (prodi_id, semester);
create unique index courses_unique_name on courses (coalesce(prodi_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));

-- ---------------------------------------------------------------------
-- 3. MATERI
-- ---------------------------------------------------------------------
create table materials (
  id                  uuid primary key default gen_random_uuid(),
  uploader_id         uuid not null references users (id) on delete cascade,
  course_id           uuid not null references courses (id) on delete restrict,
  title               text not null check (char_length(title) between 3 and 200),
  description         text check (char_length(description) <= 2000),
  type                material_type not null,
  academic_year       text not null check (academic_year ~ '^[0-9]{4}/[0-9]{4}$'),
  semester            int  not null check (semester between 1 and 8),
  lecturer_name       text,
  license             text not null default 'CC BY-NC 4.0',
  file_path           text not null,
  file_name_original  text not null,
  file_size_bytes     bigint not null check (file_size_bytes > 0 and file_size_bytes <= 26214400),
  mime_type           text not null,
  checksum            text not null unique,
  status              material_status not null default 'pending',
  rejection_reason    rejection_reason,
  rejection_note      text,
  resubmit_count      int not null default 0 check (resubmit_count between 0 and 2),
  view_count          int not null default 0 check (view_count >= 0),
  download_count      int not null default 0 check (download_count >= 0),
  like_count          int not null default 0 check (like_count >= 0),
  search_vector       tsvector,
  reviewed_by         uuid references users (id) on delete set null,
  reviewed_at         timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint materials_rejected_needs_reason check (
    status <> 'rejected' or rejection_reason is not null
  )
);
create index materials_course_status_idx on materials (course_id, status, created_at desc);
create index materials_uploader_idx      on materials (uploader_id, created_at desc);
create index materials_status_created_idx on materials (status, created_at desc);
create index materials_search_idx        on materials using gin (search_vector);

create table tags (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique check (name = lower(name) and char_length(name) between 2 and 30)
);

create table material_tags (
  material_id uuid not null references materials (id) on delete cascade,
  tag_id      uuid not null references tags (id) on delete cascade,
  primary key (material_id, tag_id)
);
create index material_tags_tag_idx on material_tags (tag_id);

-- ---------------------------------------------------------------------
-- 4. INTERAKSI
-- ---------------------------------------------------------------------
create table likes (
  user_id     uuid not null references users (id) on delete cascade,
  material_id uuid not null references materials (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, material_id)
);
create index likes_material_idx on likes (material_id);

create table bookmarks (
  user_id     uuid not null references users (id) on delete cascade,
  material_id uuid not null references materials (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, material_id)
);
create index bookmarks_user_idx on bookmarks (user_id, created_at desc);

create table reports (
  id          uuid primary key default gen_random_uuid(),
  material_id uuid not null references materials (id) on delete cascade,
  reporter_id uuid not null references users (id) on delete cascade,
  reason      report_reason not null,
  note        text check (char_length(note) <= 1000),
  status      report_status not null default 'open',
  handled_by  uuid references users (id) on delete set null,
  handled_at  timestamptz,
  created_at  timestamptz not null default now(),
  unique (material_id, reporter_id)  -- maks 1 laporan per user per materi
);
create index reports_status_idx on reports (status, created_at);

create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references users (id) on delete cascade,
  type       notification_type not null,
  payload    jsonb not null default '{}'::jsonb,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on notifications (user_id, is_read, created_at desc);

create table audit_logs (
  id          bigint generated always as identity primary key,
  actor_id    uuid references users (id) on delete set null,
  action      text not null,
  entity_type text not null,
  entity_id   uuid,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_logs_entity_idx on audit_logs (entity_type, entity_id);
create index audit_logs_actor_idx  on audit_logs (actor_id, created_at desc);

create table strikes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references users (id) on delete cascade,
  points      int  not null check (points between 1 and 5),
  reason      text not null,
  material_id uuid references materials (id) on delete set null,
  issued_by   uuid references users (id) on delete set null,
  expires_at  timestamptz not null default (now() + interval '6 months'),
  created_at  timestamptz not null default now()
);
create index strikes_user_idx on strikes (user_id, expires_at);

-- ---------------------------------------------------------------------
-- 5. FUNGSI BANTU (SECURITY DEFINER agar tidak rekursif di RLS)
-- ---------------------------------------------------------------------

-- Konteks istimewa: service role / flag internal RPC.
--
-- Sinyal tepercaya: klaim JWT yang dipasang PostgREST (tidak bisa dipalsukan
-- klien), flag internal yang hanya diset RPC milik kita, dan koneksi admin
-- langsung ke database (SQL Editor / migrasi).
--
-- PENTING: fungsi ini hanya boleh dipanggil dari trigger yang TIDAK
-- SECURITY DEFINER. Di dalam fungsi SECURITY DEFINER, current_user selalu
-- bernilai pemilik fungsi (postgres) sehingga penjaga akan selalu lolos.
create or replace function public.is_service_context()
returns boolean
language sql
stable
as $$
  select coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role'
      or coalesce(
           nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
           ''
         ) = 'service_role'
      or coalesce(current_setting('tidarshare.system_write', true), '') = 'on'
      or current_user in ('postgres', 'supabase_admin');
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin' and status = 'active'
  );
$$;

create or replace function public.is_moderator_of(target_prodi uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users u
    where u.id = auth.uid()
      and u.role in ('moderator', 'admin')
      and u.status = 'active'
      and (u.role = 'admin' or (target_prodi is not null and u.prodi_id = target_prodi))
  );
$$;

-- Matkul umum (prodi_id null) boleh dimoderasi moderator mana pun.
create or replace function public.can_moderate_prodi(target_prodi uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
      or (target_prodi is null and exists (
            select 1 from public.users u
            where u.id = auth.uid() and u.role = 'moderator' and u.status = 'active'))
      or public.is_moderator_of(target_prodi);
$$;

-- Email milik pemanggil menurut Supabase Auth (tidak bisa dipalsukan klien).
create or replace function public.auth_email()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email from auth.users u where u.id = auth.uid();
$$;

-- Apakah email Supabase Auth milik pemanggil sudah dikonfirmasi?
create or replace function public.auth_email_verified()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from auth.users u
    where u.id = auth.uid() and u.email_confirmed_at is not null
  );
$$;

-- Anggota aktif yang boleh mengunggah / like / lapor.
create or replace function public.is_verified_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid()
      and is_verified and status = 'active'
  );
$$;

create or replace function public.course_prodi(target_course uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select prodi_id from public.courses where id = target_course;
$$;

create or replace function public.material_prodi(target_material uuid)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select c.prodi_id
    from public.materials m
    join public.courses c on c.id = m.course_id
   where m.id = target_material;
$$;

-- ---------------------------------------------------------------------
-- 6. TRIGGER: updated_at, counter, search, audit
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_touch     before update on users     for each row execute function public.touch_updated_at();
create trigger materials_touch before update on materials for each row execute function public.touch_updated_at();

-- Cegah privilege escalation: user biasa tidak boleh mengubah kolom istimewa
-- miliknya sendiri (role, status, strike_count, points, is_verified).
create or replace function public.guard_user_privileged_columns()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_service_context() or public.is_admin() then
    return new;
  end if;
  if new.role        is distinct from old.role
     or new.status      is distinct from old.status
     or new.strike_count is distinct from old.strike_count
     or new.points      is distinct from old.points
     or new.email       is distinct from old.email then
    raise exception 'Kolom ini hanya dapat diubah oleh admin';
  end if;

  -- is_verified hanya boleh naik sekali, dan hanya bila email Auth
  -- benar-benar sudah dikonfirmasi. Tidak boleh turun sendiri.
  if new.is_verified is distinct from old.is_verified then
    if not (new.is_verified and not old.is_verified and public.auth_email_verified()) then
      raise exception 'Verifikasi email tidak sah';
    end if;
  end if;
  return new;
end;
$$;

create trigger users_guard_privileged before update on users
  for each row execute function public.guard_user_privileged_columns();

-- like_count
create or replace function public.sync_like_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform set_config('tidarshare.counter_write', 'on', true);
  if tg_op = 'INSERT' then
    update materials set like_count = like_count + 1 where id = new.material_id;
    return new;
  else
    update materials set like_count = greatest(like_count - 1, 0) where id = old.material_id;
    return old;
  end if;
end;
$$;
create trigger likes_sync_count after insert or delete on likes
  for each row execute function public.sync_like_count();

-- search_vector (judul, deskripsi, dosen, tag, nama matkul)
create or replace function public.refresh_material_search(target uuid)
returns void language sql security definer set search_path = public as $$
  update materials m set search_vector =
    setweight(to_tsvector('indonesian', coalesce(m.title, '')), 'A') ||
    setweight(to_tsvector('indonesian', coalesce(c.name, '')), 'A') ||
    setweight(to_tsvector('indonesian', coalesce(m.lecturer_name, '')), 'B') ||
    setweight(to_tsvector('indonesian', coalesce(m.description, '')), 'C') ||
    setweight(to_tsvector('indonesian', coalesce(
      (select string_agg(t.name, ' ') from material_tags mt
        join tags t on t.id = mt.tag_id where mt.material_id = m.id), '')), 'B')
  from courses c
  where m.id = target and c.id = m.course_id;
$$;

create or replace function public.materials_search_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.refresh_material_search(new.id);
  return new;
end;
$$;
create trigger materials_search_refresh after insert or update of title, description, lecturer_name, course_id
  on materials for each row execute function public.materials_search_trigger();

create or replace function public.material_tags_search_trigger()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.refresh_material_search(coalesce(new.material_id, old.material_id));
  return null;
end;
$$;
create trigger material_tags_search_refresh after insert or delete on material_tags
  for each row execute function public.material_tags_search_trigger();

-- audit log moderasi otomatis
create or replace function public.log_material_review()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into audit_logs (actor_id, action, entity_type, entity_id, metadata)
    values (
      auth.uid(), 'material.' || new.status::text, 'material', new.id,
      jsonb_build_object('from', old.status, 'to', new.status,
                         'reason', new.rejection_reason)
    );
  end if;
  return new;
end;
$$;
create trigger materials_review_audit after update of status on materials
  for each row execute function public.log_material_review();

-- ---------------------------------------------------------------------
-- 6b. RPC counter (dipanggil server via service role)
-- ---------------------------------------------------------------------
create or replace function public.increment_download(material_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('tidarshare.counter_write', 'on', true);
  update materials
     set download_count = download_count + 1
   where id = material_id and status = 'published';
end;
$$;

-- PENTING: Postgres memberi EXECUTE ke PUBLIC secara default pada fungsi baru.
-- Karena itu `revoke ... from anon, authenticated` saja TIDAK cukup — PUBLIC
-- harus dicabut lebih dulu, kalau tidak anon tetap bisa memanggilnya lewat
-- warisan PUBLIC (terbukti lewat uji: acl = `=X/postgres`).
revoke all on function public.increment_download(uuid) from public, anon, authenticated;
grant execute on function public.increment_download(uuid) to service_role;

-- Penghitung tampilan. Aman dipanggil siapa pun (termasuk anon) karena hanya
-- menaikkan view_count sebesar 1 pada materi yang sudah tayang; tidak bisa
-- dipakai untuk mengubah kolom lain.
create or replace function public.increment_view(target_material uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('tidarshare.counter_write', 'on', true);
  update materials
     set view_count = view_count + 1
   where id = target_material and status = 'published';
end;
$$;

revoke all on function public.increment_view(uuid) from public;
grant execute on function public.increment_view(uuid) to anon, authenticated;

-- Moderator tidak boleh INSERT notifikasi milik orang lain lewat RLS biasa.
-- Fungsi ini memvalidasi bahwa pemanggil memang moderator prodi materi tsb.
create or replace function public.notify_material_uploader(
  target_material uuid,
  kind notification_type,
  payload jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user uuid;
  target_prodi uuid;
begin
  select m.uploader_id, c.prodi_id
    into target_user, target_prodi
    from materials m
    join courses c on c.id = m.course_id
   where m.id = target_material;

  if target_user is null then
    raise exception 'material not found';
  end if;

  if not public.can_moderate_prodi(target_prodi) then
    raise exception 'not authorized';
  end if;

  insert into notifications (user_id, type, payload)
  values (target_user, kind, payload);
end;
$$;

revoke all on function public.notify_material_uploader(uuid, notification_type, jsonb) from public, anon;
grant execute on function public.notify_material_uploader(uuid, notification_type, jsonb) to authenticated, service_role;


-- Uploader TIDAK boleh menaikkan status materinya sendiri menjadi published.
-- Hanya moderator prodi / admin yang boleh approve, reject, atau takedown.
create or replace function public.guard_material_status()
returns trigger language plpgsql set search_path = public as $$
declare
  allowed boolean;
begin
  if new.status is not distinct from old.status then
    return new;
  end if;

  if public.is_service_context() then
    return new;
  end if;

  if public.can_moderate_prodi(public.course_prodi(new.course_id)) then
    return new;
  end if;

  -- Pemilik materi hanya boleh mengajukan ulang materi yang ditolak,
  -- maksimal 2 kali.
  allowed := old.uploader_id = auth.uid()
             and old.status = 'rejected'
             and new.status = 'pending'
             and old.resubmit_count < 2;

  if not allowed then
    raise exception 'Perubahan status materi hanya dapat dilakukan moderator';
  end if;

  new.resubmit_count := old.resubmit_count + 1;
  new.rejection_reason := null;
  new.rejection_note := null;
  return new;
end;
$$;

create trigger materials_guard_status before update on materials
  for each row execute function public.guard_material_status();

-- Uploader tidak boleh memalsukan statistik atau memindahkan berkas.
create or replace function public.guard_material_counters()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(current_setting('tidarshare.counter_write', true), '') = 'on' then
    return new;
  end if;
  if public.is_service_context() then
    return new;
  end if;
  if public.can_moderate_prodi(public.course_prodi(new.course_id)) then
    return new;
  end if;
  if new.download_count is distinct from old.download_count
     or new.view_count   is distinct from old.view_count
     or new.like_count   is distinct from old.like_count
     or new.checksum     is distinct from old.checksum
     or new.file_path    is distinct from old.file_path
     or new.uploader_id  is distinct from old.uploader_id then
    raise exception 'Kolom statistik/berkas tidak dapat diubah langsung';
  end if;
  return new;
end;
$$;

create trigger materials_guard_counters before update on materials
  for each row execute function public.guard_material_counters();

-- Strike hanya boleh diberikan moderator prodi / admin, dan menaikkan
-- strike_count user secara atomik.
create or replace function public.issue_strike(
  target_user uuid,
  target_material uuid,
  strike_points int,
  strike_reason text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  total int;
begin
  if not public.is_admin() then
    if not exists (
      select 1
        from materials m
        join courses c on c.id = m.course_id
       where m.id = target_material
         and public.can_moderate_prodi(c.prodi_id)
    ) then
      raise exception 'not authorized';
    end if;
  end if;

  perform set_config('tidarshare.system_write', 'on', true);

  insert into strikes (user_id, points, reason, material_id, issued_by)
  values (target_user, strike_points, strike_reason, target_material, auth.uid());

  update users
     set strike_count = strike_count + strike_points
   where id = target_user
  returning strike_count into total;

  if total >= 5 then
    update users set status = 'banned' where id = target_user;
  elsif total >= 3 then
    update users set status = 'suspended' where id = target_user;
  end if;

  perform set_config('tidarshare.system_write', 'off', true);
end;
$$;

revoke all on function public.issue_strike(uuid, uuid, int, text) from public, anon;
grant execute on function public.issue_strike(uuid, uuid, int, text) to authenticated, service_role;

-- ---------------------------------------------------------------------
-- 7. VIEW PROFIL PUBLIK (tanpa email / npm)
-- ---------------------------------------------------------------------
create view public_profiles as
  select u.id,
         u.display_name,
         u.prodi_id,
         p.name as prodi_name,
         f.code as faculty_code,
         f.name as faculty_name,
         u.angkatan,
         u.points,
         u.created_at,
         (select count(*) from materials m
           where m.uploader_id = u.id and m.status = 'published')::int as published_count
  from users u
  left join prodis p on p.id = u.prodi_id
  left join faculties f on f.id = p.faculty_id
  where u.status = 'active';

grant select on public_profiles to anon, authenticated;

-- ---------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table faculties     enable row level security;
alter table prodis        enable row level security;
alter table users         enable row level security;
alter table courses       enable row level security;
alter table materials     enable row level security;
alter table tags          enable row level security;
alter table material_tags enable row level security;
alter table likes         enable row level security;
alter table bookmarks     enable row level security;
alter table reports       enable row level security;
alter table notifications enable row level security;
alter table audit_logs    enable row level security;
alter table strikes       enable row level security;

-- Katalog akademik: publik baca, admin tulis
create policy faculties_read on faculties for select using (true);
create policy faculties_admin_write on faculties for all
  using (public.is_admin()) with check (public.is_admin());

create policy prodis_read on prodis for select using (true);
create policy prodis_admin_write on prodis for all
  using (public.is_admin()) with check (public.is_admin());

create policy courses_read on courses for select
  using (status = 'approved' or proposed_by = auth.uid() or public.can_moderate_prodi(prodi_id));
create policy courses_propose on courses for insert to authenticated
  with check (public.is_verified_member() and status = 'pending' and proposed_by = auth.uid());
create policy courses_moderator_write on courses for update
  using (public.can_moderate_prodi(prodi_id))
  with check (public.can_moderate_prodi(prodi_id));
create policy courses_admin_delete on courses for delete
  using (public.is_admin());

-- Users: hanya diri sendiri, moderator prodi, dan admin
create policy users_self_read on users for select
  using (id = auth.uid() or public.is_admin() or public.is_moderator_of(prodi_id));

-- Registrasi: user hanya boleh membuat baris untuk dirinya sendiri,
-- dengan peran default 'member' dan email kampus.
create policy users_self_insert on users for insert to authenticated
  with check (
    id = auth.uid()
    and role = 'member'
    and status = 'active'
    and strike_count = 0
    and points = 0
    and is_verified = public.auth_email_verified()
    and email = public.auth_email()
    and email ~* '^[^@]+@students\.untidar\.ac\.id$'
  );

create policy users_self_update on users for update
  using (id = auth.uid()) with check (id = auth.uid());
create policy users_admin_update on users for update
  using (public.is_admin()) with check (public.is_admin());

-- Materials
create policy materials_public_read on materials for select
  using (
    status = 'published'
    or uploader_id = auth.uid()
    or public.is_admin()
    or public.can_moderate_prodi(public.course_prodi(course_id))
  );
create policy materials_insert on materials for insert to authenticated
  with check (
    public.is_verified_member()
    and uploader_id = auth.uid()
    and status = 'pending'
    and exists (select 1 from courses c where c.id = course_id and c.status = 'approved')
  );
create policy materials_owner_update on materials for update
  using (uploader_id = auth.uid() and status in ('pending', 'rejected'))
  with check (
    uploader_id = auth.uid()
    and exists (select 1 from courses c where c.id = course_id and c.status = 'approved')
  );
create policy materials_moderator_update on materials for update
  using (public.can_moderate_prodi(public.course_prodi(course_id)))
  with check (public.can_moderate_prodi(public.course_prodi(course_id)));
create policy materials_owner_delete on materials for delete
  using (
    (uploader_id = auth.uid() and status in ('pending', 'published'))
    or public.is_admin()
  );

-- Tags & pivot
create policy tags_read on tags for select using (true);
create policy tags_write on tags for insert to authenticated
  with check (public.is_verified_member());
create policy material_tags_read on material_tags for select using (true);
create policy material_tags_owner_write on material_tags for all
  using (exists (select 1 from materials m where m.id = material_id and m.uploader_id = auth.uid()))
  with check (exists (select 1 from materials m where m.id = material_id and m.uploader_id = auth.uid()));

-- Likes: jumlahnya sudah didenormalisasi ke materials.like_count, jadi tabel
-- mentahnya tidak perlu dibaca publik. Membatasi ke baris sendiri mencegah
-- orang menyusun profil aktivitas ("siapa menyukai apa") dari data anon.
create policy likes_own_read on likes for select to authenticated
  using (user_id = auth.uid());
create policy likes_own_write on likes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_verified_member());

-- Bookmarks (privat)
create policy bookmarks_own on bookmarks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Reports
create policy reports_reporter_insert on reports for insert to authenticated
  with check (reporter_id = auth.uid() and public.is_verified_member());
create policy reports_read on reports for select
  using (
    reporter_id = auth.uid()
    or public.is_admin()
    or public.can_moderate_prodi(public.material_prodi(material_id))
  );
create policy reports_moderator_update on reports for update
  using (public.can_moderate_prodi(public.material_prodi(material_id)))
  with check (public.can_moderate_prodi(public.material_prodi(material_id)));

-- Notifications
create policy notifications_own on notifications for select using (user_id = auth.uid());
create policy notifications_own_update on notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Audit logs: admin read only, tulis via service role / trigger
create policy audit_admin_read on audit_logs for select using (public.is_admin());

-- Strikes
create policy strikes_self_read on strikes for select
  using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- 9. STORAGE
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'materials', 'materials', false, 26214400,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg', 'image/png', 'application/zip', 'application/x-zip-compressed'
  ]
)
on conflict (id) do nothing;

create policy "materials_upload_verified" on storage.objects for insert to authenticated
  with check (bucket_id = 'materials' and public.is_verified_member());

create policy "materials_delete_owner" on storage.objects for delete to authenticated
  using (
    bucket_id = 'materials'
    and (owner = auth.uid() or public.is_admin())
  );
-- Bucket privat: tidak ada policy SELECT untuk anon/authenticated.
-- Download & preview lewat signed URL yang dibuat server (service role).
