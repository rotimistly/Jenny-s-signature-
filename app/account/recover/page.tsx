'use client';
import { useState } from 'react';
export default function RecoverPage() {
  const [email, setEmail] = useState(''), [code, setCode] = useState('');
  const [passcode, setPasscode] = useState(''), [confirm, setConfirm] = useState('');
  const [sent, setSent] = useState(false), [note, setNote] = useState(''), [busy, setBusy] = useState(false);
  async function requestCode(event: any) {
    event.preventDefault(); setBusy(true); setNote('');
    try {
      const response = await fetch('/api/customer/recovery', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'request', email }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Unable to send a code.');
      setSent(true); setNote(result.message || 'Check your email for your six-digit code.');
    } catch (error: any) { setNote(error.message || 'Unable to send a code.'); } finally { setBusy(false); }
  }
  async function reset(event: any) {
    event.preventDefault(); setBusy(true); setNote('');
    if (passcode !== confirm) { setBusy(false); setNote('The new passcodes do not match.'); return; }
    try {
      const response = await fetch('/api/customer/recovery', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'reset', email, code, passcode }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Unable to reset passcode.');
      setNote(result.message); setCode(''); setPasscode(''); setConfirm(''); setSent(false);
    } catch (error: any) { setNote(error.message || 'Unable to reset passcode.'); } finally { setBusy(false); }
  }
  return <main className="customerPage">
    <header className="customerHeader"><a href="/" className="brand">JENNY’S <span>SIGNATURE</span></a><a href="/account">Back to sign in</a></header>
    <div className="customerAuth">
      <p className="eyebrow">SECURE ACCOUNT RECOVERY</p><h1>Reset your passcode</h1>
      <p>Enter the email address registered to your account. We’ll email you a six-digit verification code. The code expires after 10 minutes.</p>
      <form className="accountForm" onSubmit={requestCode}>
        <label>Registered email address<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></label>
        <button className="accountSubmit" disabled={busy}>{busy ? 'Sending…' : sent ? 'Resend verification code' : 'Email me a verification code'}</button>
      </form>
      {sent && <form className="accountForm" onSubmit={reset}>
        <label>Six-digit verification code<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" /></label>
        <label>New six-digit passcode<input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6}" maxLength={6} minLength={6} required value={passcode} onChange={event => setPasscode(event.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
        <label>Confirm new passcode<input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{6}" maxLength={6} minLength={6} required value={confirm} onChange={event => setConfirm(event.target.value.replace(/\D/g, '').slice(0, 6))} /></label>
        <button className="accountSubmit" disabled={busy}>{busy ? 'Updating…' : 'Verify code & reset passcode'}</button>
      </form>}
      {note && <p className="accountNotice" role="status">{note}</p>}
      <p><a href="/account">Return to customer login</a></p>
    </div>
  </main>;
}