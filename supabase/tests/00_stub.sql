-- Stub Supabase-managed objects supaya migrasi bisa diuji di Postgres polos.
create schema if not exists auth;
create schema if not exists storage;

create table auth.users (
  id uuid primary key,
  email text unique,
  email_confirmed_at timestamptz,
  raw_user_meta_data jsonb default '{}'::jsonb
);

create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create or replace function auth.role() returns text
language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), 'anon');
$$;

create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean not null default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);

create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name text,
  owner uuid,
  created_at timestamptz default now()
);
alter table storage.objects enable row level security;

-- Role Supabase
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    create role service_role nologin bypassrls;
  end if;
end $$;

grant usage on schema public, auth, storage to anon, authenticated, service_role;
grant all on schema public to anon, authenticated, service_role;

-- Supabase memberi hak tabel ke role API secara default.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
grant select on auth.users to authenticated, service_role;
grant all on storage.buckets, storage.objects to authenticated, service_role;

-- ---------------------------------------------------------------------
-- Helper assertion KHUSUS UJI (tidak ada di migrasi produksi).
--
-- Penting: assertion bergaya `select <kondisi> as "PASS ..."` hanya
-- mencetak `t`/`f` dan TIDAK pernah menggagalkan skrip, sehingga bug bisa
-- lolos. Pakai helper ini agar kondisi false benar-benar menjadi ERROR
-- 'FAIL ...' yang ditangkap runner.
-- ---------------------------------------------------------------------
create or replace function public.assert_true(label text, cond boolean)
returns void
language plpgsql
as $$
begin
  if cond is not true then
    raise exception 'FAIL %', label;
  end if;
  raise notice 'PASS %', label;
end $$;

grant execute on function public.assert_true(text, boolean) to anon, authenticated, service_role;
