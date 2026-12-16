'use client';
import { useState, type FormEvent } from 'react';
import { LogoMark } from '../ui';
import { call } from './api';

export function Login({ ready }: { ready: boolean }) {
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function go(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try { await call('login', { password: pass }); location.reload(); } catch (x) { setErr((x as Error).message); setBusy(false); }
  }
  return (
    <main className="adm-login">
      <form onSubmit={go}>
        <LogoMark />
        <h1>پنل مدیریت آزادی</h1>
        {ready ? (
          <>
            <label>رمز ورود<input type="password" autoComplete="current-password" required autoFocus value={pass} onChange={(e) => { setPass(e.target.value); setErr(''); }} /></label>
            <p className="err" role="alert">{err}</p>
            <button className="btn btn-black" disabled={busy}>{busy ? 'یه لحظه…' : 'ورود'}</button>
          </>
        ) : <p>برای باز شدن پنل، باید متغیر <code dir="ltr">ADMIN_PASSWORD</code> (دست‌کم ۸ نویسه) توی تنظیمات سایت تعیین بشه.</p>}
      </form>
    </main>
  );
}
