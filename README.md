# Jenny's Signature — private admin app

This is a separate Next.js application intended for its own Vercel project. It must not be deployed as a route or link inside the public storefront. Set the two public Supabase environment variables in Vercel. The admin authenticates through Supabase Auth and database access is additionally restricted by the existing `admin_users` RLS policies. Create/invite the first administrator in Supabase Auth, then add that exact auth user UUID to `public.admin_users` using the trusted Supabase SQL editor. Never expose a service-role key in this app.

Build from this `admin/` directory. Payment processing is not included; orders remain awaiting payment until a provider is added. Public sign-up is not offered.
