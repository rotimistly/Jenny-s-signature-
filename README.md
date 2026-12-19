# Jenny's Signature — Vercel + Supabase project

This workspace contains two independent Next.js applications:

- `./` — public storefront, reading the live catalogue and active categories from Supabase.
- `./admin` — separate private administration application. Deploy it as a separate Vercel project, with its **Root Directory** set to `admin`.

## Supabase project

Project: `xwbciciyzhvlrpasciyj` (London, eu-west-2)
URL: `https://xwbciciyzhvlrpasciyj.supabase.co`

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in each Vercel project. Use the Supabase publishable key, not a service-role/secret key. No service-role key is needed in the browser.

## First administrator

1. In Supabase Dashboard → Authentication, invite the owner's email address.
2. Copy the created Auth user's UUID.
3. In the SQL Editor, run `insert into public.admin_users(user_id, role) values ('AUTH-USER-UUID', 'owner');` using the exact UUID.
4. The admin app only permits Supabase-authenticated accounts that also satisfy the existing database admin RLS policies. Never enable public admin registration or expose a service-role key.

## Vercel deployment

Create two separate Vercel projects from this repository:

1. Public shop: root directory `.`.
2. Private admin: root directory `admin`.

Use Vercel's generated preview domains while testing. Add a custom domain later. Keep the admin address private and do not add it to the storefront navigation or footer. Set `robots` noindex metadata on the admin (already included); this is not a substitute for authentication.

## Current implementation boundary

The public storefront fetches active products/categories from Supabase. The separate admin app supports Supabase sign-in, product creation/deletion, category visibility, order status updates, and announcements. Payment gateway integration is intentionally deferred. The database has no products or first admin yet, so the public catalogue will remain empty until real stock is entered.

Before accepting live customer orders, finish and test a server-validated atomic checkout/order endpoint, customer account/order-history screens, media upload workflow, full settings/terms editor, delivery fee rules/tracking, discount management, and admin edit/delete controls for all record types. Do not treat this build as launch-ready until those flows pass end-to-end tests.
