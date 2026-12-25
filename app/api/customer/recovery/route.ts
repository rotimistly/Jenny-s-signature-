import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Customer support is temporarily unavailable.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || '').trim().slice(0, 100);
    const phone = String(body.phone || '').replace(/[^0-9+]/g, '').slice(0, 20);
    const message = String(body.message || '').trim().slice(0, 500);

    if (name.length < 2 || phone.replace(/\D/g, '').length < 7) {
      return NextResponse.json({ error: 'Enter your name and the phone number registered on your account.' }, { status: 400 });
    }

    const client = db();
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { data: recent, error: rateError } = await client
      .from('customer_recovery_requests')
      .select('id')
      .eq('phone', phone)
      .gte('created_at', since)
      .limit(1);
    if (rateError) throw rateError;
    if (recent?.length) {
      return NextResponse.json({ ok: true, message: 'Your request has been received. Please contact the store support team if you need urgent help.' });
    }

    const { data: account, error: accountError } = await client
      .from('customer_login_accounts')
      .select('id')
      .eq('phone', phone)
      .maybeSingle();
    if (accountError) throw accountError;

    const { error } = await client.from('customer_recovery_requests').insert({
      customer_account_id: account?.id || null,
      customer_name: name,
      phone,
      message: message || null,
    });
    if (error) throw error;

    return NextResponse.json({
      ok: true,
      message: 'Your recovery request has been recorded. The store administrator must verify your identity before helping you reset your password. Please contact the store through its official support channel.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unable to submit your recovery request.' }, { status: 400 });
  }
}
