import { createBrowserClient } from '@supabase/ssr';
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xwbciciyzhvlrpasciyj.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable__iRf0IYorDEPbthOtRKd4Q_9FBlsgk3'
);
