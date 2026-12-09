'use client';

import { useState } from 'react';
import { backend } from '@/lib/backend';
import { useI18n, type Key } from '@/lib/i18n';
import { DEFAULT_PROFILE, type AppData } from '@/lib/data';
import { amazonSearchUrl, buildChecklist, coverage, daysUntil, statusOf, type Category, type ChecklistItem, type Status } from '@/lib/checklist';

const ORDER: Category[] = ['water', 'food', 'medicine', 'battery', 'document', 'hygiene', 'tool', 'other'];
const PILL: Record<Status, string> = {
  ok: 'bg-teal-100 text-teal-900',
  partial: 'bg-amber-100 text-amber-900',
  missing: 'bg-stone-200 text-stone-800',
  expired: 'bg-red-100 text-red-900',
  expiring: 'bg-orange-100 text-orange-900',
};

export function BagTab({ data, offline, onChange }: { data: AppData; offline: boolean; onChange: () => void }) {
  const { t, locale } = useI18n();
  const profile = data.profile ?? { ...DEFAULT_PROFILE, owner_id: '' };
  const items = buildChecklist(profile);
  const rows = items.map((item) => ({ item, ...statusOf(item, data.supplies) }));
  const done = rows.filter((r) => r.status === 'ok').length;
  const pct = Math.round((done / Math.max(rows.length, 1)) * 100);

  return (
    <div className="space-y-6">
      <section className="card">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{t('bagTitle')}</h1>
            <p className="text-muted">{t('bagHelp')}</p>
          </div>
          <p className="text-3xl font-bold text-brand">{done}<span className="text-lg text-muted"> {t('of')} {rows.length} {t('progress')}</span></p>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-calm transition-all" style={{ width: `${pct}%` }} />
        </div>
        {!data.profile && <p className="mt-3 text-sm text-amber-800">{t('householdHelp')} ({t('tabHousehold')})</p>}
        <p className="mt-3 text-xs text-muted">
          <span className="mr-1 inline-block rounded bg-brand/10 px-1.5 text-brand">AFAD</span>{t('sourceAfad')} ·{' '}
          <span className="mx-1 inline-block rounded bg-stone-200 px-1.5">+</span>{t('sourceNeeds')} · 🛒 {t('amazonNote')}
        </p>
      </section>

      <CoverageCard data={data} />

      {ORDER.map((cat) => {
        const group = rows.filter((r) => r.item.category === cat);
        if (!group.length) return null;
        return (
          <section key={cat}>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{t(`cat_${cat}` as Key)}</h2>
            <ul className="space-y-2">
              {group.map(({ item, status, have, soonest }) => (
                <BagRow key={item.key} item={item} status={status} have={have} soonest={soonest} locale={locale} offline={offline} onChange={onChange} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function BagRow({ item, status, have, soonest, locale, offline, onChange }: {
  item: ChecklistItem; status: Status; have: number; soonest: string | null; locale: 'tr' | 'en'; offline: boolean; onChange: () => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [qty, setQty] = useState(String(Math.max(item.qty - have, 1)));
  const [expires, setExpires] = useState('');
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await backend().from('supplies').insert({
      item_key: item.key, name: item.name[locale], category: item.category,
      quantity: Number(qty) || 1, unit: item.unit[locale], expires_on: expires || null,
    });
    setBusy(false);
    if (!error) { setOpen(false); setExpires(''); onChange(); }
  }

  const d = soonest ? daysUntil(soonest) : null;

  return (
    <li className="rounded-xl border border-line bg-white p-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PILL[status]}`}>{t(status)}</span>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-ink">
            {item.name[locale]}{' '}
            {item.source === 'afad'
              ? <span className="ml-1 rounded bg-brand/10 px-1.5 text-xs text-brand">AFAD</span>
              : <span className="ml-1 rounded bg-stone-200 px-1.5 text-xs">+</span>}
          </p>
          {item.note && <p className="text-sm text-muted">{item.note[locale]}</p>}
        </div>
        <p className="text-sm tabular-nums text-muted">
          {t('have')} <b className="text-ink">{have}</b> / {t('need')} <b className="text-ink">{item.qty}</b> {item.unit[locale]}
          {d !== null && <span className={d <= 30 ? ' text-orange-700' : ''}> · {d === 0 ? t('today') : `${d} ${t('daysLeft')}`}</span>}
        </p>
        <div className="no-print flex gap-2">
          {status !== 'ok' && item.search && (
            <a className="btn-ghost" href={amazonSearchUrl(item.search)} target="_blank" rel="noreferrer nofollow" title={t('amazonNote')}>🛒 {t('amazon')}</a>
          )}
          <button className="btn-ghost" onClick={() => setOpen((o) => !o)} disabled={offline}>{t('markHave')}</button>
        </div>
      </div>
      {open && (
        <form onSubmit={add} className="mt-3 flex flex-wrap items-end gap-3 border-t border-line pt-3">
          <div>
            <label className="label" htmlFor={`q_${item.key}`}>{t('quantity')} ({item.unit[locale]})</label>
            <input id={`q_${item.key}`} className="input w-28" type="number" min={0} step="any" value={qty} onChange={(e) => setQty(e.target.value)} required />
          </div>
          {item.tracksExpiry && (
            <div>
              <label className="label" htmlFor={`x_${item.key}`}>{t('expires')}</label>
              <input id={`x_${item.key}`} className="input" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
            </div>
          )}
          <button className="btn" disabled={busy}>{t('add')}</button>
          <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t('cancel')}</button>
        </form>
      )}
    </li>
  );
}

function CoverageCard({ data }: { data: AppData }) {
  const { t } = useI18n();
  const c = coverage(data.profile ?? { ...DEFAULT_PROFILE, owner_id: '' }, data.supplies);
  const bar = (label: string, hours: number) => (
    <div>
      <div className="flex justify-between text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="tabular-nums text-muted"><b className="text-ink">{hours}</b> / {c.target} {t('hoursShort')}</span>
      </div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-label={label} aria-valuenow={hours} aria-valuemin={0} aria-valuemax={c.target}>
        <div className={`h-full rounded-full ${hours >= c.target ? 'bg-calm' : 'bg-amber-500'}`} style={{ width: `${(hours / c.target) * 100}%` }} />
      </div>
    </div>
  );
  return (
    <section className="card">
      <h2 className="text-lg font-semibold">{t('coverageTitle')}</h2>
      <p className={`mt-1 text-2xl font-bold ${c.hours >= c.target ? 'text-calm' : 'text-brand'}`}>
        {c.hours >= c.target ? t('coverageDone') : t('coverageSummary').replace('{h}', String(c.hours))}
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {bar(t('coverageWater'), c.water)}
        {bar(t('coverageFood'), c.food)}
      </div>
      <p className="mt-3 text-xs text-muted">{t('coverageHelp')}</p>
    </section>
  );
}
