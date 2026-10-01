# Supabase Rumaisa School

Project: https://vtqcxrhpbpndflqkldjf.supabase.co

## Database setup

1. Open the Supabase project, then SQL Editor > New query.
2. Run `migrations/202609160001_students.sql` once.
3. Run `migrations/202609160002_registration.sql` once. This adds the signup
	trigger that creates the student row immediately, before email confirmation.
4. Confirm that Table Editor contains `students` and `teachers`.

The migration enables row-level security. Anonymous visitors cannot read student
records. Authenticated families can access their own students. Teacher membership
must be assigned by a project administrator, never through student signup metadata.

## Teacher access

After creating the teacher's verified Auth account, an administrator can run:

```sql
insert into public.teachers (user_id)
select id from auth.users where email = 'REPLACE_WITH_TEACHER_EMAIL'
on conflict do nothing;
```

Do not use the existing browser PIN as authorization for database access.
Passwords are managed by Supabase Auth and are not stored in these tables.

## Current integration status

`.env.local` contains the project URL and publishable key and is ignored by Git.
The application uses Supabase Auth for signup, login, password recovery, and
teacher access. The teacher directory reads from the central `students` table.
Legacy browser data is not uploaded and can be left in place until it is no
longer needed.

Before enabling cloud authentication, configure Auth redirect URLs for the local
and production app, implement email confirmation and password recovery, and test
student isolation and teacher-only access with separate accounts.
