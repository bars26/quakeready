'use client';

import { useState } from 'react';
import Link from 'next/link';
import { backend } from '@/lib/backend';
import { authErrorKey } from '@/lib/authErrors';
import { useI18n, type Key } from '@/lib/i18n';
import { Footer, Header } from '@/components/Shell';

export default function ResetPassword() {
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'info'; key: Key } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const token = new URLSearchParams(location.search).get('token') ?? '';
    setBusy(true);
    const { error } = await backend().auth.resetPassword({ token, newPassword: password });
    setBusy(false);
    setMsg(error ? { kind: 'error', key: authErrorKey(error) } : { kind: 'info', key: 'passwordSaved' });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-md px-4 py-12">
        <form onSubmit={submit} className="card space-y-4">
          <h1 className="text-xl font-semibold">{t('newPassword')}</h1>
          <input type="password" required minLength={10} className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" aria-label={t('newPassword')} />
          {msg && <p role="status" className={msg.kind === 'error' ? 'text-sm text-red-800' : 'text-sm text-teal-900'}>{t(msg.key)}</p>}
          <button className="btn w-full" disabled={busy}>{t('setPassword')}</button>
          <Link href="/" className="block text-center text-sm text-calm underline">{t('signIn')}</Link>
        </form>
      </main>
      <Footer />
    </div>
  );
}
