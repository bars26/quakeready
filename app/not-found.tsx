'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { Footer, Header } from '@/components/Shell';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16 text-center">
        <p className="text-5xl" aria-hidden>🎒</p>
        <h1 className="mt-4 text-2xl font-semibold">{t('notFoundTitle')}</h1>
        <p className="mt-2 text-muted">{t('notFoundBody')}</p>
        <Link className="btn mt-6 inline-block" href="/">{t('backHome')}</Link>
      </main>
      <Footer />
    </div>
  );
}
