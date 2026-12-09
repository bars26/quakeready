'use client';

import { useState } from 'react';
import { backend } from '@/lib/backend';
import { useI18n, type Key } from '@/lib/i18n';
import { DEFAULT_PROFILE, type AppData } from '@/lib/data';
import { buildChecklist, daysUntil, nextReminder, todayIstanbul, type Category, type Supply } from '@/lib/checklist';

const CATS: Category[] = ['water', 'food', 'medicine', 'battery', 'hygiene', 'document', 'tool', 'other'];

function ExpiryBadge({ date }: { date: string | null }) {
  const { t, locale } = useI18n();
  if (!date) return <span className="text-muted">{t('noExpiry')}</span>;
  const d = daysUntil(date);
  const cls = d < 0 ? 'text-red-700' : d <= 7 ? 'text-orange-700 font-medium' : d <= 30 ? 'text-amber-700' : 'text-muted';
  const label = d < 0 ? `${-d} ${t('daysAgo')}` : d === 0 ? t('today') : `${d} ${t('daysLeft')}`;
  return <span className={cls}>{new Date(date + 'T00:00:00').toLocaleDateString(locale)} · {label}</span>;
}

export function StockTab({ data, offline, onChange }: { data: AppData; offline: boolean; onChange: () => void }) {
  const { t, locale } = useI18n();
  const checklist = buildChecklist(data.profile ?? { ...DEFAULT_PROFILE, owner_id: '' });
  const empty = { name: '', category: 'water' as Category, quantity: '1', unit: '', expires_on: '', item_key: '' };
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await backend().from('supplies').insert({
      name: form.name.trim(), category: form.category, quantity: Number(form.quantity) || 0,
      unit: form.unit.trim() || null, expires_on: form.expires_on || null, item_key: form.item_key || null,
    });
    setBusy(false);
    if (!error) { setForm(empty); onChange(); }
  }

  async function remove(id: number) {
    await backend().from('supplies').delete().eq('id', id);
    onChange();
  }

  const pickChecklist = (key: string) => {
    const it = checklist.find((c) => c.key === key);
    setForm((f) => it ? { ...f, item_key: key, name: f.name || it.name[locale], category: it.category, unit: f.unit || it.unit[locale] } : { ...f, item_key: '' });
  };

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-2xl font-semibold">{t('stockTitle')}</h1>
        <p className="text-muted">{t('stockHelp')}</p>
        <form onSubmit={add} className="no-print mt-4 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s_link">{t('linkedTo')}</label>
            <select id="s_link" className="input" value={form.item_key} onChange={(e) => pickChecklist(e.target.value)}>
              <option value="">{t('none')}</option>
              {checklist.map((c) => <option key={c.key} value={c.key}>{c.name[locale]}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s_name">{t('itemName')}</label>
            <input id="s_name" className="input" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s_cat">{t('category')}</label>
            <select id="s_cat" className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}>
              {CATS.map((c) => <option key={c} value={c}>{t(`cat_${c}` as Key)}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="s_qty">{t('quantity')}</label>
            <input id="s_qty" className="input" type="number" min={0} step="any" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="s_unit">{t('unit')}</label>
            <input id="s_unit" className="input" maxLength={20} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="s_exp">{t('expires')}</label>
            <input id="s_exp" className="input" type="date" value={form.expires_on} onChange={(e) => setForm({ ...form, expires_on: e.target.value })} />
          </div>
          <div className="flex items-end sm:col-span-2">
            <button className="btn w-full" disabled={busy || offline}>{t('add')}</button>
          </div>
        </form>
      </section>

      <UpcomingCard data={data} />

      {data.supplies.length === 0 ? (
        <p className="text-muted">{t('emptyStock')}</p>
      ) : (
        <ul className="space-y-2">
          {data.supplies.map((s) => editing === s.id
            ? <EditRow key={s.id} s={s} onDone={() => { setEditing(null); onChange(); }} />
            : (
              <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-3">
                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs">{t(`cat_${s.category}` as Key)}</span>
                <span className="min-w-0 flex-1 font-medium">{s.name}</span>
                <span className="tabular-nums">{s.quantity} {s.unit}</span>
                <span className="text-sm"><ExpiryBadge date={s.expires_on} /></span>
                <span className="no-print flex gap-2">
                  <button className="btn-ghost" onClick={() => setEditing(s.id)} disabled={offline}>{t('edit')}</button>
                  <button className="btn-ghost text-red-700" onClick={() => remove(s.id)} disabled={offline}>{t('delete')}</button>
                </span>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

function EditRow({ s, onDone }: { s: Supply; onDone: () => void }) {
  const { t } = useI18n();
  const [qty, setQty] = useState(String(s.quantity));
  const [exp, setExp] = useState(s.expires_on ?? '');
  async function save(e: React.FormEvent) {
    e.preventDefault();
    await backend().from('supplies').update({ quantity: Number(qty) || 0, expires_on: exp || null, updated_at: new Date().toISOString() }).eq('id', s.id);
    onDone();
  }
  return (
    <li className="rounded-xl border border-calm bg-white p-3">
      <form onSubmit={save} className="flex flex-wrap items-end gap-3">
        <span className="min-w-0 flex-1 font-medium">{s.name}</span>
        <div><label className="label" htmlFor={`e_qty_${s.id}`}>{t('quantity')}</label><input id={`e_qty_${s.id}`} className="input w-28" type="number" min={0} step="any" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
        <div><label className="label" htmlFor={`e_exp_${s.id}`}>{t('expires')}</label><input id={`e_exp_${s.id}`} className="input" type="date" value={exp} onChange={(e) => setExp(e.target.value)} /></div>
        <button className="btn">{t('save')}</button>
        <button type="button" className="btn-ghost" onClick={onDone}>{t('cancel')}</button>
      </form>
    </li>
  );
}

// What the daily reminder job will email next, so the feature is visible before any email arrives.
function UpcomingCard({ data }: { data: AppData }) {
  const { t, locale } = useI18n();
  const on = data.profile?.notify_enabled ?? true;
  const rows = data.supplies
    .filter((s) => s.expires_on)
    .map((s) => {
      const sent = data.reminders.filter((r) => r.supply_id === s.id && r.expires_on === s.expires_on).map((r) => r.threshold);
      return { s, next: nextReminder(s.expires_on!, sent) };
    })
    .filter((r): r is { s: Supply; next: NonNullable<ReturnType<typeof nextReminder>> } => r.next !== null)
    .sort((a, b) => a.next.date.localeCompare(b.next.date))
    .slice(0, 6);
  const thr = { 30: t('thr30'), 7: t('thr7'), 0: t('thr0') } as const;
  return (
    <section className="card">
      <h2 className="text-lg font-semibold">✉️ {t('upcomingTitle')}</h2>
      {!on ? <p className="mt-1 text-sm text-amber-800">{t('upcomingOff')}</p> : rows.length === 0 ? (
        <p className="mt-1 text-sm text-muted">{t('upcomingNone')}</p>
      ) : (
        <ul className="mt-2 divide-y divide-line text-sm">
          {rows.map(({ s, next }) => (
            <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2">
              <span className="font-medium text-ink">{s.name}</span>
              <span className="tabular-nums text-muted">
                {next.atNextCheck ? t('nextCheck') : new Date(next.date + 'T00:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'long', ...(next.date.slice(0, 4) !== todayIstanbul().slice(0, 4) && { year: 'numeric' }) })} · {thr[next.threshold]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
