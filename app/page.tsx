'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { backend } from '@/lib/backend';
import { authErrorKey } from '@/lib/authErrors';
import { useI18n, type Key } from '@/lib/i18n';
import { Footer, Header } from '@/components/Shell';
import { GuestPreview } from '@/components/GuestPreview';

type Mode = 'signIn' | 'signUp' | 'forgot';

export default function Home() {
  const { t } = useI18n();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<Mode>('signUp');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'info'; key: Key } | null>(null);

  // The root page must create the client on load: an emailed verification link returns here
  // with a one-time code that the client exchanges for a session.
  useEffect(() => {
    let live = true;
    backend().auth.getSession().then(({ data }) => {
      if (!live) return;
      if (data?.session?.user) router.replace('/app');
      else setChecking(false);
    }).catch(() => live && setChecking(false));
    return () => { live = false; };
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const b = backend();
    const callbackURL = `${location.origin}/app`;
    try {
      if (mode === 'signUp') {
        const { data, error } = await b.auth.signUp.email({ email, password, name: name || email.split('@')[0], callbackURL });
        if (error) setMsg({ kind: 'error', key: authErrorKey(error) });
        else if (data?.session) router.replace('/app');
        else setMsg({ kind: 'info', key: 'checkEmail' });
      } else if (mode === 'signIn') {
        const { error } = await b.auth.signIn.email({ email, password });
        if (error) {
          if (error.code === 'EMAIL_NOT_VERIFIED') await b.auth.resendVerificationEmail({ email, callbackURL });
          setMsg({ kind: 'error', key: authErrorKey(error) });
        } else router.replace('/app');
      } else {
        await b.auth.requestPasswordReset({ email, redirectTo: `${location.origin}/reset` });
        setMsg({ kind: 'info', key: 'resetSent' });
      }
    } catch {
      setMsg({ kind: 'error', key: 'errGeneric' });
    } finally {
      setBusy(false);
    }
  }

  const switchTo = (m: Mode) => { setMode(m); setMsg(null); };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-10 md:grid-cols-[1.2fr_1fr] md:py-16">
        <section>
          <p className="mb-3 inline-block rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">İstanbul · AFAD · 72 saat / hours</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-ink md:text-5xl">{t('heroTitle')}</h1>
          <p className="mt-4 text-lg text-muted">{t('heroBody')}</p>
          <ul className="mt-8 space-y-4">
            {([['feat1', 'feat1b', '🎒'], ['feat2', 'feat2b', '⏰'], ['feat3', 'feat3b', '🗺️']] as const).map(([a, b, icon]) => (
              <li key={a} className="flex gap-3">
                <span className="mt-0.5 text-2xl" aria-hidden>{icon}</span>
                <div>
                  <p className="font-semibold text-ink">{t(a)}</p>
                  <p className="text-muted">{t(b)}</p>
                </div>
              </li>
            ))}
          </ul>
          <a href="#try" className="mt-8 inline-block font-medium text-calm underline">{t('tryNow')}</a>
        </section>

        <section id="auth" className="card h-fit scroll-mt-6">
          {checking ? (
            <p className="text-muted">{t('checking')}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h2 className="text-xl font-semibold">{mode === 'signUp' ? t('signUp') : mode === 'signIn' ? t('signIn') : t('forgot')}</h2>
              {mode === 'signUp' && (
                <div>
                  <label className="label" htmlFor="name">{t('name')}</label>
                  <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
                </div>
              )}
              <div>
                <label className="label" htmlFor="email">{t('email')}</label>
                <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
              </div>
              {mode !== 'forgot' && (
                <div>
                  <label className="label" htmlFor="password">{t('password')}</label>
                  <input id="password" type="password" required minLength={10} className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'} />
                </div>
              )}
              {msg && (
                <p role="status" className={msg.kind === 'error' ? 'rounded-lg bg-red-50 p-3 text-sm text-red-800' : 'rounded-lg bg-teal-50 p-3 text-sm text-teal-900'}>
                  {t(msg.key)}
                </p>
              )}
              <button className="btn w-full" disabled={busy}>
                {mode === 'signUp' ? t('signUp') : mode === 'signIn' ? t('signIn') : t('sendReset')}
              </button>
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                {mode === 'signUp' ? (
                  <button type="button" className="text-calm underline" onClick={() => switchTo('signIn')}>{t('haveAccount')} {t('signIn')}</button>
                ) : (
                  <button type="button" className="text-calm underline" onClick={() => switchTo('signUp')}>{t('noAccount')} {t('signUp')}</button>
                )}
                {mode === 'signIn' && (
                  <button type="button" className="text-muted underline" onClick={() => switchTo('forgot')}>{t('forgot')}</button>
                )}
              </div>
            </form>
          )}
        </section>
      </main>
      <div className="mx-auto w-full max-w-5xl px-4 pb-12">
        <GuestPreview onSignUp={() => { switchTo('signUp'); document.getElementById('auth')?.scrollIntoView({ behavior: 'smooth' }); }} />
      </div>
      <Footer />
    </div>
  );
}
