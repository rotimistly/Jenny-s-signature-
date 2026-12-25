import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createHash, randomInt, randomBytes, scryptSync } from 'node:crypto';
import nodemailer from 'nodemailer';
export const runtime = 'nodejs';

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error('Account recovery is temporarily unavailable.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
const digest = (v: string) => createHash('sha256').update(v).digest('hex');
const passHash = (v: string, salt: string) => scryptSync(v, salt, 64).toString('hex');
const generic = { ok: true, message: 'If an account with that email exists, a verification code will be sent.' };

export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    const action = String(b.action || 'request').toLowerCase();
    const client = db();
    if (action === 'request') {
      const email = String(b.email || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Enter a valid registered email address.' }, { status: 400 });
      const { data: account, error } = await client.from('customer_login_accounts').select('id,email,full_name').ilike('email', email).maybeSingle();
      if (error) throw error;
      if (!account) return NextResponse.json(generic);
      if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return NextResponse.json({ error: 'Email delivery is not configured yet.' }, { status: 503 });
      const { data: previous } = await client.from('customer_email_otp_resets').select('last_sent_at').eq('customer_account_id', account.id).maybeSingle();
      if (previous && Date.now() - new Date(previous.last_sent_at).getTime() < 60_000) return NextResponse.json({ error: 'Please wait one minute before requesting another code.' }, { status: 429 });
      const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
      const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY!;
      const now = new Date();
      const { error: saveError } = await client.from('customer_email_otp_resets').upsert({
        customer_account_id: account.id, email, code_hash: digest(account.id + ':' + code + ':' + secret),
        expires_at: new Date(now.getTime() + 10 * 60_000).toISOString(), attempts: 0,
        verified_at: null, last_sent_at: now.toISOString()
      }, { onConflict: 'customer_account_id' });
      if (saveError) throw saveError;
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        requireTLS: true,
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_APP_PASSWORD?.replace(/\\s/g, '')
        }
      });
      try {
        await transporter.sendMail({
          from: { name: process.env.CUSTOMER_RECOVERY_FROM_NAME || "Jenny's Signature", address: process.env.GMAIL_USER! },
          to: email,
          subject: "Your Jenny's Signature verification code",
          text: 'Your password reset verification code is ' + code + '. It expires in 10 minutes. If you did not request this, ignore this email.',
          html: '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#222"><h2>Jenny’s Signature</h2><p>Use this six-digit code to reset your customer account passcode:</p><div style="font-size:32px;letter-spacing:8px;font-weight:bold;padding:18px;background:#f5f1eb;text-align:center">' + code + '</div><p>This code expires in 10 minutes. If you did not request it, ignore this email.</p></div>'
        });
      } catch (mailError) {
        await client.from('customer_email_otp_resets').delete().eq('customer_account_id', account.id);
        throw new Error('Gmail could not send the verification code. Check the Gmail settings and App Password.');
      }
      return NextResponse.json(generic);
    }
    if (action === 'reset') {
      const email = String(b.email || '').trim().toLowerCase();
      const code = String(b.code || '');
      const passcode = String(b.passcode || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(code) || !/^\d{6}$/.test(passcode)) return NextResponse.json({ error: 'Enter your email, six-digit verification code and a new six-digit passcode.' }, { status: 400 });
      const { data: account, error: accountError } = await client.from('customer_login_accounts').select('id,email').ilike('email', email).maybeSingle();
      if (accountError) throw accountError;
      if (!account) return NextResponse.json({ error: 'The code is invalid or expired. Request a new one.' }, { status: 400 });
      const { data: reset, error } = await client.from('customer_email_otp_resets').select('*').eq('customer_account_id', account.id).maybeSingle();
      if (error) throw error;
      if (!reset || reset.email !== email || reset.verified_at || new Date(reset.expires_at).getTime() < Date.now() || reset.attempts >= 5) return NextResponse.json({ error: 'The code is invalid or expired. Request a new one.' }, { status: 400 });
      const secret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY!;
      if (digest(account.id + ':' + code + ':' + secret) !== reset.code_hash) {
        await client.from('customer_email_otp_resets').update({ attempts: reset.attempts + 1 }).eq('id', reset.id);
        return NextResponse.json({ error: 'The code is incorrect.' }, { status: 400 });
      }
      const salt = randomBytes(16).toString('hex');
      const { error: updateError } = await client.from('customer_login_accounts').update({
        passcode_salt: salt, passcode_hash: passHash(passcode, salt),
        session_token_hash: null, session_expires_at: null
      }).eq('id', account.id);
      if (updateError) throw updateError;
      await client.from('customer_email_otp_resets').delete().eq('id', reset.id);
      const response = NextResponse.json({ ok: true, message: 'Your six-digit passcode has been reset. You can now sign in.' });
      response.cookies.set('jenny_customer', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
      return response;
    }
    return NextResponse.json({ error: 'Unsupported recovery action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Unable to complete account recovery.' }, { status: 500 });
  }
}