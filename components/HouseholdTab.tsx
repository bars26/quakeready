'use client';

import { useState } from 'react';
import { backend } from '@/lib/backend';
import { useI18n, type Key } from '@/lib/i18n';
import { DEFAULT_PROFILE, clearCache, type AppData, type ProfileRow } from '@/lib/data';
import { buildChecklist, people } from '@/lib/checklist';

const FIELDS: (keyof typeof DEFAULT_PROFILE & Key)[] = ['adults', 'children', 'babies', 'elderly', 'on_medication', 'disabled', 'pets'];

export function HouseholdTab({ uid, email, data, offline, onChange, onGoBag }: {
  uid: string; email: string; data: AppData; offline: boolean; onChange: () => void; onGoBag: () => void;
}) {
  const { t, locale } = useI18n();
  const [form, setForm] = useState<Omit<ProfileRow, 'owner_id'>>(() => ({ ...DEFAULT_PROFILE, ...(data.profile ?? {}) }));
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const set = (k: keyof typeof form, v: number | boolean) => { setForm((f) => ({ ...f, [k]: v })); setState('idle'); };

  async function save() {
    setState('saving');
    const row = { owner_id: uid, ...form, locale, updated_at: new Date().toISOString() };
    const { error } = await backend().from('profiles').upsert(row, { onConflict: 'owner_id' });
    setState(error ? 'error' : 'saved');
    if (!error) onChange();
  }

  async function deleteAll() {
    if (!confirm(t('deleteConfirm'))) return;
    const b = backend();
    const results = [
      await b.from('supplies').delete().eq('owner_id', uid),
      await b.from('family_plans').delete().eq('owner_id', uid),
      await b.from('profiles').delete().eq('owner_id', uid),
    ];
    clearCache(uid);
    alert(results.some((r) => r.error) ? t('deleteFailed') : t('deleted'));
    onChange();
  }

  const count = people(form);
  const items = buildChecklist(form).length;

  return (
    <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
      <section className="card">
        <h1 className="text-2xl font-semibold">{t('householdTitle')}</h1>
        <p className="mb-5 text-muted">{t('householdHelp')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {FIELDS.map((k) => (
            <div key={k} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2">
              <span className="text-sm font-medium text-ink">{t(k)}</span>
              <div className="flex items-center gap-1">
                <button type="button" aria-label={`${t(k)} −`} className="btn-ghost h-8 w-8 !px-0" onClick={() => set(k, Math.max(0, (form[k] as number) - 1))}>−</button>
                <input
                  aria-label={t(k)} type="number" min={0} max={30} inputMode="numeric"
                  className="w-12 rounded-md border border-line py-1 text-center"
                  value={form[k] as number}
                  onChange={(e) => set(k, Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                />
                <button type="button" aria-label={`${t(k)} +`} className="btn-ghost h-8 w-8 !px-0" onClick={() => set(k, Math.min(30, (form[k] as number) + 1))}>+</button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button className="btn" onClick={save} disabled={offline || state === 'saving'}>{state === 'saving' ? t('saving') : t('save')}</button>
          {state === 'saved' && <button className="text-calm underline" onClick={onGoBag}>{t('saved')} → {t('tabBag')}</button>}
          {state === 'error' && <span className="text-sm text-red-700">{t('errGeneric')}</span>}
          <span className="ml-auto text-sm text-muted">{count} {locale === 'tr' ? 'kişi' : count === 1 ? 'person' : 'people'} · {items} {locale === 'tr' ? 'çanta kalemi' : 'checklist items'}</span>
        </div>
      </section>

      <div className="space-y-6">
        <section className="card">
          <h2 className="text-lg font-semibold">{t('remindersTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('remindersHelp')}</p>
          <label className="mt-3 flex items-center gap-2">
            <input type="checkbox" checked={form.notify_enabled} onChange={(e) => set('notify_enabled', e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
            <span>{t('remindersOn')}</span>
          </label>
          <p className="mt-1 text-sm text-muted">→ {email}</p>
          {data.reminders.length > 0 && (
            <div className="mt-4">
              <h3 className="text-sm font-medium">{t('recentReminders')}</h3>
              <ul className="mt-1 space-y-1 text-sm text-muted">
                {data.reminders.map((r) => {
                  const s = data.supplies.find((x) => x.id === r.supply_id);
                  return <li key={r.id}>{new Date(r.sent_at).toLocaleDateString(locale)} · {s?.name ?? '#' + r.supply_id} · {r.threshold === 0 ? t('today') : `${r.threshold} ${t('days')}`}</li>;
                })}
              </ul>
            </div>
          )}
        </section>
        <section className="card text-sm text-muted">
          <p>{t('privacy')}</p>
          <button className="mt-3 text-red-700 underline" onClick={deleteAll} disabled={offline}>{t('deleteData')}</button>
          <p className="mt-1 text-xs text-muted">{t('deleteNote')}</p>
        </section>
      </div>
    </div>
  );
}
