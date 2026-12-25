'use client';

import { useState } from 'react';

export default function RecoverPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: any) {
    event.preventDefault();
    setBusy(true);
    setNote('');
    try {
      const response = await fetch('/api/customer/recovery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, message }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to submit your request.');
      setNote(result.message);
      setName('');
      setPhone('');
      setMessage('');
    } catch (error: any) {
      setNote(error.message || 'Unable to submit your request.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="customerPage">
      <header className="customerHeader">
        <a href="/" className="brand">JENNY’S <span>SIGNATURE</span></a>
        <a href="/account">Back to sign in</a>
      </header>
      <div className="customerAuth">
        <p className="eyebrow">ACCOUNT SUPPORT</p>
        <h1>Can’t access your account?</h1>
        <p>Send a password-recovery request. A store administrator will verify your identity before helping you regain access. No recovery email or paid email service is used.</p>
        <form className="accountForm" onSubmit={submit}>
          <label>Full name<input type="text" autoComplete="name" required minLength={2} maxLength={100} value={name} onChange={event => setName(event.target.value)} /></label>
          <label>Phone number registered on your account<input type="tel" autoComplete="tel" required value={phone} onChange={event => setPhone(event.target.value)} placeholder="e.g. 08012345678" /></label>
          <label>Additional information (optional)<textarea value={message} onChange={event => setMessage(event.target.value)} maxLength={500} rows={3} placeholder="Add an order number or details that can help us verify you." /></label>
          <button className="accountSubmit" disabled={busy}>{busy ? 'Submitting…' : 'Submit recovery request'}</button>
        </form>
        {note && <p className="accountNotice" role="status">{note}</p>}
        <p><a href="/account">Return to customer login</a></p>
      </div>
    </main>
  );
}
