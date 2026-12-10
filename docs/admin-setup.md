# Admin setup (Supabase Auth)

The admin area lives at `/admin`. Access requires all three of:

1. A Supabase Auth account, signed in with email and password.
2. A row in `public.admin_profiles` whose `id` is that account's user id.
3. An account email equal to the server-only `ADMIN_EMAIL`.

There is no sign-up page, no hardcoded password, and no service-role key in the app.

## 1. Environment variables

In `.env.local` (git-ignored):

| Variable | Where it's used | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server | Publishable key, protected by RLS |
| `ADMIN_EMAIL` | Server only | The one administrator email |

Restart `npm run dev` after changing them. If any are missing, `/admin` says sign-in isn't configured and every other admin page redirects there.

## 2. Create the table (once)

Supabase Dashboard → **SQL Editor** → **New query** → paste and run the file:

```
supabase/migrations/20261209120000_create_admin_profiles.sql
```

This creates `admin_profiles`, enables Row Level Security, lets a signed-in user read only their own row, and gives no API role permission to insert, update or delete.

## 3. The administrator account

The Auth user already exists (**Authentication → Users**):

- Email: the address in `ADMIN_EMAIL` (`.env.local`; kept out of the repository)
- User UUID: `76c0cf66-3969-4666-8853-45a7a9b1d986`

To change its password later: **Authentication → Users →** the user **→ Send password recovery**, or update it from the same menu.

## 4. Register the administrator (once)

In the **SQL Editor**, run:

```
supabase/setup/register-initial-admin.sql
```

It inserts the profile only if that UUID and email both match a real Auth user, then lists `admin_profiles`. You should see exactly one row.

## 5. Recommended Auth settings

- **Authentication → Sign In / Providers → Email:** turn **off** "Allow new users to sign up". The app has no sign-up page, but the public key could otherwise create accounts through the API. Such accounts still couldn't reach the admin area (no profile), but there's no reason to allow them.
- Keep "Confirm email" on.

## 6. Sign in and verify

```bash
npm run dev
```

1. Open http://localhost:3000/admin and sign in. You land on `/admin/dashboard`, which shows your email.
2. Click **Sign out**. You return to `/admin` with "You've signed out."
3. Press the browser's back button, or open http://localhost:3000/admin/dashboard directly: you're sent back to `/admin`.
4. In a private window (signed out), opening `/admin/dashboard` also redirects to `/admin`.

## How it's enforced

- **Proxy** (`src/proxy.ts`, `/admin` routes only): refreshes the session cookie, redirects signed-out visitors from protected pages to `/admin`, and marks admin responses `no-store`.
- **Server checks** (`src/lib/auth/admin.ts`): every protected layout, page and the sign-in action confirm the user with Supabase Auth (`getUser`, so revoked sessions fail), read their own `admin_profiles` row under RLS, and compare emails with `ADMIN_EMAIL`.
- **Sign-in** (`src/app/admin/actions.ts`): a valid account without admin rights is signed straight back out and gets the same message as a wrong password, so the form never reveals who is an admin.
- **Sign-out** (`POST /admin/logout`): revokes the session in Supabase, clears the auth cookies, and does a full page load so no admin screens stay cached.
