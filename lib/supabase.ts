import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Do not throw during Next.js prerendering when Vercel variables are missing.
// The storefront displays a clear configuration message until they are added.
export const supabase = url && key ? createClient(url, key) : null;
