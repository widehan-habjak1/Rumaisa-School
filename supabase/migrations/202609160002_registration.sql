begin;
alter table public.students add column if not exists registration jsonb not null default '{}'::jsonb;
create unique index if not exists students_one_registration_per_account on public.students(account_id);

create or replace function public.register_rumaisa_student()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  r jsonb := new.raw_user_meta_data -> 'registration';
begin
  if nullif(trim(r ->> 'childName'), '') is not null
    and r ->> 'className' in ('Kelas Kecil', 'Kelas Tengah', 'Kelas Besar')
    and (r ->> 'birthDate') ~ '^\\d{4}-\\d{2}-\\d{2}$' then
    insert into public.students(account_id, name, nickname, gender, birth_date, class_name, parent_email, student_email, registration)
    values (new.id, r ->> 'childName', coalesce(r ->> 'nickname', ''), r ->> 'gender',
      (r ->> 'birthDate')::date, r ->> 'className', new.email, nullif(r ->> 'studentEmail', ''),
      jsonb_build_object('parentName', r ->> 'parentName', 'relationship', r ->> 'relationship',
        'phone', r ->> 'phone', 'experience', r ->> 'experience', 'note', r ->> 'note'))
    on conflict (account_id) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.register_rumaisa_student() from public, anon, authenticated;
drop trigger if exists rumaisa_student_signup on auth.users;
create trigger rumaisa_student_signup after insert on auth.users
  for each row execute procedure public.register_rumaisa_student();
commit;
