'use client';

import { useState } from 'react';
import { useI18n, type Key } from '@/lib/i18n';
import { DEFAULT_PROFILE } from '@/lib/data';
import { DEMO_PLAN_URL } from '@/lib/demo';
import { buildChecklist, type Category, type Profile } from '@/lib/checklist';

const FIELDS: (keyof Profile & Key)[] = ['adults', 'children', 'babies', 'elderly', 'on_medication', 'disabled', 'pets'];
const ORDER: Category[] = ['water', 'food', 'medicine', 'battery', 'document', 'hygiene', 'tool', 'other'];
const PREVIEW = 8;

// The checklist is a pure function of the household, so it works here with no account and no backend.
export function GuestPreview({ onSignUp }: { onSignUp: () => void }) {
  const { t, locale } = useI18n();
  const [p, setP] = useState<Profile>({ ...DEFAULT_PROFILE });
  const [all, setAll] = useState(false);
  const items = buildChecklist(p).sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category));
  const water = items.filter((i) => i.category === 'water').reduce((s, i) => s + i.qty, 0);
  const food = items.find((i) => i.key === 'food')?.qty ?? 0;
  const set = (k: keyof Profile, v: number) => setP((x) => ({ ...x, [k]: Math.max(0, Math.min(30, v)) }));

  return (
    <section id="try" className="card scroll-mt-6">
      <h2 className="text-2xl font-semibold">{t('guestTitle')}</h2>
      <p className="mt-1 text-muted">{t('guestHelp')}</p>
      <div className="mt-5 grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <div className="grid h-fit gap-2">
          {FIELDS.map((k) => (
            <div key={k} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-1.5">
              <span className="text-sm font-medium text-ink">{t(k)}</span>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`${t(k)} −`} className="btn-ghost h-8 w-8 !px-0" onClick={() => set(k, p[k] - 1)}>−</button>
                <span aria-live="polite" className="w-8 text-center tabular-nums">{p[k]}</span>
                <button type="button" aria-label={`${t(k)} +`} className="btn-ghost h-8 w-8 !px-0" onClick={() => set(k, p[k] + 1)}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {([[items.length, 'guestItems'], [water, 'guestWater'], [food, 'guestFood']] as const).map(([n, k]) => (
              <div key={k} className="rounded-xl bg-brand/5 p-3">
                <p className="text-2xl font-bold text-brand tabular-nums">{n}</p>
                <p className="text-xs text-muted">{t(k)}</p>
              </div>
            ))}
          </div>
          <ul className="mt-4 divide-y divide-line text-sm">
            {(all ? items : items.slice(0, PREVIEW)).map((i) => (
              <li key={i.key} className="flex justify-between gap-3 py-1.5">
                <span className="text-ink">
                  {i.name[locale]}{' '}
                  {i.source === 'afad'
                    ? <span className="ml-1 rounded bg-brand/10 px-1.5 text-xs text-brand">AFAD</span>
                    : <span className="ml-1 rounded bg-stone-200 px-1.5 text-xs">+</span>}
                </span>
                <span className="shrink-0 tabular-nums text-muted">{i.qty} {i.unit[locale]}</span>
              </li>
            ))}
          </ul>
          {items.length > PREVIEW && (
            <button type="button" className="mt-2 text-sm text-calm underline" onClick={() => setAll((a) => !a)}>
              {all ? t('showLess') : `${t('showAll')} (${items.length})`}
            </button>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className="btn" onClick={onSignUp}>{t('guestCta')}</button>
            <a className="text-calm underline" href={DEMO_PLAN_URL}>{t('demoPlan')}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
