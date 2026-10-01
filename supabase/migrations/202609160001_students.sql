begin;

create table if not exists public.teachers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.teachers enable row level security;
revoke all on public.teachers from anon, authenticated;
grant select on public.teachers to authenticated;
create policy "Teacher can check own membership" on public.teachers
  for select to authenticated using (user_id = (select auth.uid()));

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  nickname text not null default '',
  gender text check (gender in ('Laki-laki', 'Perempuan')),
  birth_date date,
  class_name text not null check (class_name in ('Kelas Kecil', 'Kelas Tengah', 'Kelas Besar')),
  parent_email text not null,
  student_email text,
  created_at timestamptz not null default now()
);
create index if not exists students_account_idx on public.students(account_id);
alter table public.students enable row level security;
revoke all on public.students from anon, authenticated;
grant select, insert, update on public.students to authenticated;
create policy "Read own students or teacher directory" on public.students
  for select to authenticated using (
    account_id = (select auth.uid()) or
    exists (select 1 from public.teachers where user_id = (select auth.uid()))
  );
create policy "Register own students" on public.students
  for insert to authenticated with check (account_id = (select auth.uid()));
create policy "Update own students" on public.students
  for update to authenticated
  using (account_id = (select auth.uid()))
  with check (account_id = (select auth.uid()));

commit;
