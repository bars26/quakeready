'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useI18n } from '@/lib/i18n';

export function LangToggle() {
  const { locale, setLocale, t } = useI18n();
  return (
    <button className="btn-ghost no-print" onClick={() => setLocale(locale === 'tr' ? 'en' : 'tr')} aria-label="Change language">
      {t('language')}
    </button>
  );
}

export function Header({ right }: { right?: ReactNode }) {
  return (
    <header className="no-print border-b border-line bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.svg" alt="" width={28} height={28} />
          QuakeReady
        </Link>
        <div className="flex items-center gap-2">
          {right}
          <LangToggle />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="no-print mt-auto border-t border-line py-6 text-sm text-muted">
      <div className="mx-auto max-w-5xl space-y-1 px-4">
        <p>
          {t('sources')}:{' '}
          <a className="underline" href="https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali" target="_blank" rel="noreferrer">
            AFAD — Afet ve Acil Durum Çantası Nasıl Hazırlanmalı?
          </a>
          {' · '}
          <a className="underline" href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama" target="_blank" rel="noreferrer">
            e-Devlet — Acil Toplanma Alanı Sorgulama
          </a>
          {' · '}
          <a className="underline" href="https://www.ready.gov/water" target="_blank" rel="noreferrer">
            Ready.gov — Water
          </a>
        </p>
        <p>{t('privacy')} · <a className="underline" href="https://github.com/bars26/quakeready" target="_blank" rel="noreferrer">GitHub</a></p>
      </div>
    </footer>
  );
}
