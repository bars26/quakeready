'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import type { Contact, Member } from '@/lib/data';

export interface PlanViewData {
  household_name: string | null;
  meeting_near: string | null;
  meeting_area: string | null;
  meeting_far: string | null;
  contacts: Contact[];
  members: Member[];
  notes: string | null;
  updated_at: string;
}

// Read-only rendering of a family plan: used on the share page and for printing.
export function PlanView({ plan }: { plan: PlanViewData }) {
  const { t, locale } = useI18n();
  const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`;
  return (
    <article className="space-y-6">
      <header>
        <p className="text-sm font-medium text-brand">{t('sharedPlan')}</p>
        <h1 className="text-3xl font-bold">{plan.household_name || 'QuakeReady'}</h1>
        <p className="text-sm text-muted">{t('lastUpdated')}: <LocalTime iso={plan.updated_at} locale={locale} /></p>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        {([['meetingNear', plan.meeting_near], ['meetingArea', plan.meeting_area], ['meetingFar', plan.meeting_far]] as const).map(([k, v]) => (
          <div key={k} className="card">
            <p className="text-sm font-medium text-muted">{t(k)}</p>
            <p className="mt-1 whitespace-pre-wrap text-lg font-semibold">{v || '—'}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold">{t('contacts')}</h2>
        {plan.contacts.length === 0 ? <p className="text-muted">—</p> : (
          <ul className="divide-y divide-line">
            {plan.contacts.map((c, i) => (
              <li key={i} className="flex flex-wrap items-center gap-3 py-2">
                <span className="font-medium">{c.name}</span>
                {c.relation && <span className="text-muted">{c.relation}</span>}
                {c.outOfTown && <span className="rounded-full bg-teal-100 px-2 text-xs text-teal-900">{t('outOfTown')}</span>}
                {c.phone && <a className="ml-auto font-mono text-lg text-calm underline" href={telHref(c.phone)}>{c.phone}</a>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2 className="mb-3 text-lg font-semibold">{t('members')}</h2>
        {plan.members.length === 0 ? <p className="text-muted">—</p> : (
          <div className="grid gap-3 sm:grid-cols-2">
            {plan.members.map((m, i) => (
              <div key={i} className="rounded-xl border border-line p-3">
                <p className="font-semibold">{m.name} {m.blood && <span className="ml-1 rounded bg-red-50 px-1.5 text-sm text-red-800">{m.blood}</span>}</p>
                {m.meds && <p className="text-sm"><span className="text-muted">{t('meds')}:</span> {m.meds}</p>}
                {m.allergies && <p className="text-sm"><span className="text-muted">{t('allergies')}:</span> {m.allergies}</p>}
                {m.notes && <p className="text-sm"><span className="text-muted">{t('memberNotes')}:</span> {m.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      {plan.notes && (
        <section className="card">
          <h2 className="mb-2 text-lg font-semibold">{t('notes')}</h2>
          <p className="whitespace-pre-wrap">{plan.notes}</p>
        </section>
      )}
    </article>
  );
}

// Rendered after hydration: the server's time zone and locale data differ from the browser's.
function LocalTime({ iso, locale }: { iso: string; locale: string }) {
  const [text, setText] = useState('');
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setText(new Date(iso).toLocaleString(locale)), [iso, locale]);
  return <time dateTime={iso}>{text}</time>;
}
