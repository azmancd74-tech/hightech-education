-- =============================================================
-- HIGHTECH EDUCATION — Fasa 1: log masuk, peranan & storan awan
-- =============================================================
-- Jalankan keseluruhan fail ini SEKALI dalam Supabase:
--   Dashboard → SQL Editor → New query → tampal → Run
--
-- PERINGATAN:
-- * Gunakan projek Supabase yang DEDIKATED untuk aplikasi ini.
--   Fungsi trigger di bawah bertindak ke atas semua pengguna
--   auth.users dalam projek. Jika projek dikongsi dengan aplikasi
--   lain, buat projek baharu terlebih dahulu.
-- * Jangan letak service_role / secret key dalam kod tapak web.
-- * Fail ini tidak mengandungi kod jemputan sebenar. Kod jemputan
--   dicipta oleh admin menggunakan contoh di bahagian bawah.
-- =============================================================

-- -------------------------------------------------------------
-- 1. Jadual profil pengguna
-- -------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'pelajar' check (role in ('guru', 'pelajar')),
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------
-- 2. Kod jemputan sekali guna
--    Peranan (guru / pelajar) ditentukan oleh kod jemputan,
--    bukan dipilih sendiri oleh pengguna.
-- -------------------------------------------------------------
create table if not exists public.invite_codes (
  code text primary key,
  role text not null check (role in ('guru', 'pelajar')),
  active boolean not null default true,
  used_by uuid references auth.users (id) on delete set null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------
-- 3. Buku yang dimuat naik ke awan
-- -------------------------------------------------------------
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text,
  level text,
  category text not null default 'rasmi' check (category in ('rasmi', 'tambahan')),
  file_path text not null,
  file_name text,
  file_size bigint,
  uploaded_by uuid references auth.users (id) on delete set null,
  uploader_name text,
  created_at timestamptz not null default now()
);

create index if not exists books_created_at_idx on public.books (created_at desc);

-- -------------------------------------------------------------
-- 4. Trigger: cipta profil semasa pendaftaran
--    - Kod jemputan WAJIB ada, aktif dan belum digunakan.
--    - Kod ditanda sebagai digunakan dan peranan diambil dari kod.
--    - Jika kod tidak sah, pendaftaran digagalkan.
-- -------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
  v_role text;
begin
  v_code := upper(btrim(coalesce(new.raw_user_meta_data ->> 'invite_code', '')));

  if v_code = '' then
    raise exception using message = 'Kod jemputan diperlukan.';
  end if;

  update public.invite_codes
     set used_by = new.id,
         used_at = now()
   where upper(code) = v_code
     and active = true
     and used_by is null
     and used_at is null
   returning role into v_role;

  if v_role is null then
    raise exception using message = 'Kod jemputan tidak sah atau sudah digunakan.';
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    v_role
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- Fungsi trigger tidak perlu boleh dipanggil melalui API.
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- -------------------------------------------------------------
-- 5. Kebenaran & Row Level Security (RLS)
-- -------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.invite_codes enable row level security;
alter table public.books enable row level security;

-- Profiles: pengguna hanya boleh baca profil sendiri.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

drop policy if exists "hte_baca_profil_sendiri" on public.profiles;
create policy "hte_baca_profil_sendiri"
on public.profiles
for select
to authenticated
using (id = auth.uid());

-- Undangan: tiada akses terus dari pelayar/API.
-- Hanya admin melalui SQL Editor / service role boleh uruskan.
revoke all on public.invite_codes from anon, authenticated;

-- Buku: semua pengguna log masuk boleh baca; guru sahaja boleh muat naik/padam.
revoke all on public.books from anon, authenticated;
grant select, insert, delete on public.books to authenticated;

drop policy if exists "hte_baca_buku" on public.books;
create policy "hte_baca_buku"
on public.books
for select
to authenticated
using (true);

drop policy if exists "hte_guru_muat_naik_buku" on public.books;
create policy "hte_guru_muat_naik_buku"
on public.books
for insert
to authenticated
with check (
  uploaded_by = auth.uid()
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'guru'
  )
);

drop policy if exists "hte_guru_padam_buku" on public.books;
create policy "hte_guru_padam_buku"
on public.books
for delete
to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'guru'
  )
);

-- -------------------------------------------------------------
-- 6. Bucket storan PDF (peribadi)
--    Akses baca melalui signed URL sementara sahaja.
--    Had fail: 50 MB (mengikut had percuma Supabase; ubah jika perlu).
-- -------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('books', 'books', false, 52428800, array['application/pdf'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "hte_baca_pdf" on storage.objects;
create policy "hte_baca_pdf"
on storage.objects
for select
to authenticated
using (bucket_id = 'books');

drop policy if exists "hte_guru_muat_naik_pdf" on storage.objects;
create policy "hte_guru_muat_naik_pdf"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'books'
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'guru'
  )
);

drop policy if exists "hte_guru_padam_pdf" on storage.objects;
create policy "hte_guru_padam_pdf"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'books'
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'guru'
  )
);

-- =============================================================
-- ADMIN: cipta kod jemputan (jalankan di SQL Editor)
-- =============================================================
-- Gantikan bilangan dalam generate_series mengikut keperluan.
-- Setiap kod hanya boleh digunakan SEKALI. Jangan kongsikan kod
-- guru secara terbuka.
--
-- Kod guru:
--   insert into public.invite_codes (code, role)
--   select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), 'guru'
--   from generate_series(1, 1);
--
-- Kod pelajar (contoh 20 kod):
--   insert into public.invite_codes (code, role)
--   select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)), 'pelajar'
--   from generate_series(1, 20);
--
-- Lihat semua kod:
--   select code, role, active, used_by, used_at
--   from public.invite_codes
--   order by created_at desc;
--
-- Promosikan pengguna sedia ada kepada guru (jika perlu):
--   update public.profiles set role = 'guru' where email = 'guru@sekolah.edu.my';
--
-- Batalkan kod yang belum digunakan:
--   update public.invite_codes set active = false where code = 'KOD-ANDA';
-- =============================================================
