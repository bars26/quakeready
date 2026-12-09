'use client';

import { useI18n } from '@/lib/i18n';

export function SharedMissing() {
  const { t } = useI18n();
  return <p className="card text-muted">{t('sharedMissing')}</p>;
}

export function PrintButton() {
  return <button className="btn-ghost no-print" onClick={() => window.print()}>🖨️</button>;
}
