-- One-time setup: register the existing Supabase Auth user as the site administrator.
-- Run in the Supabase SQL Editor AFTER the admin_profiles migration.
--
-- The INSERT copies the id and email from auth.users, and only when BOTH the
-- UUID and the email match. If they don't match, nothing is inserted.
--
-- Replace admin@example.com below with the ADMIN_EMAIL value (lowercase).

insert into public.admin_profiles (id, email, role)
select u.id, lower(u.email), 'admin'
from auth.users as u
where u.id = '76c0cf66-3969-4666-8853-45a7a9b1d986'
  and lower(u.email) = 'admin@example.com'
on conflict (id) do nothing;

-- Check: this should return exactly one row for the administrator.
select id, email, role, created_at
from public.admin_profiles;
