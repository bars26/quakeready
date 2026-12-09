'use client';

import { useState } from 'react';
import { backend } from '@/lib/backend';
import { useI18n } from '@/lib/i18n';
import type { AppData, Contact, Member, PlanRow } from '@/lib/data';

type Form = Omit<PlanRow, 'owner_id' | 'share_token' | 'updated_at'> & { share_token?: string };

const blankContact = (): Contact => ({ name: '', phone: '', relation: '', outOfTown: false });
const blankMember = (): Member => ({ name: '', meds: '', allergies: '', blood: '', notes: '' });

export function PlanTab({ uid, data, offline, onChange }: { uid: string; data: AppData; offline: boolean; onChange: () => void }) {
  const { t } = useI18n();
  const p = data.plan;
  const [form, setForm] = useState<Form>({
    household_name: p?.household_name ?? '', meeting_near: p?.meeting_near ?? '', meeting_area: p?.meeting_area ?? '', meeting_far: p?.meeting_far ?? '',
    contacts: p?.contacts?.length ? p.contacts : [{ ...blankContact(), outOfTown: true }],
    members: p?.members?.length ? p.members : [blankMember()],
    notes: p?.notes ?? '', share_enabled: p?.share_enabled ?? false, share_token: p?.share_token,
  });
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [copied, setCopied] = useState(false);

  const upd = (patch: Partial<Form>) => { setForm((f) => ({ ...f, ...patch })); setState('idle'); };
  const updContact = (i: number, patch: Partial<Contact>) => upd({ contacts: form.contacts.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const updMember = (i: number, patch: Partial<Member>) => upd({ members: form.members.map((m, j) => (j === i ? { ...m, ...patch } : m)) });

  async function save(extra: Partial<PlanRow> = {}) {
    setState('saving');
    const row = {
      owner_id: uid,
      household_name: form.household_name?.trim() || null,
      meeting_near: form.meeting_near?.trim() || null,
      meeting_area: form.meeting_area?.trim() || null,
      meeting_far: form.meeting_far?.trim() || null,
      contacts: form.contacts.filter((c) => c.name.trim() || c.phone.trim()),
      members: form.members.filter((m) => m.name.trim()),
      notes: form.notes?.trim() || null,
      share_enabled: form.share_enabled,
      updated_at: new Date().toISOString(),
      ...extra,
    };
    const { data: saved, error } = await backend().from('family_plans').upsert(row, { onConflict: 'owner_id' }).select('share_token, share_enabled').single();
    setState(error ? 'error' : 'saved');
    if (!error && saved) { setForm((f) => ({ ...f, ...(saved as Partial<Form>) })); onChange(); }
  }

  const shareUrl = form.share_token && typeof location !== 'undefined' ? `${location.origin}/share/${form.share_token}` : '';

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <form className="card space-y-5" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div>
          <h1 className="text-2xl font-semibold">{t('planTitle')}</h1>
          <p className="text-muted">{t('planHelp')}</p>
        </div>
        <div>
          <label className="label" htmlFor="household_name">{t('householdName')}</label>
          <input id="household_name" className="input" maxLength={80} value={form.household_name ?? ''} onChange={(e) => upd({ household_name: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="meeting_near">{t('meetingNear')}</label>
          <input id="meeting_near" className="input" maxLength={300} value={form.meeting_near ?? ''} onChange={(e) => upd({ meeting_near: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="meeting_area">{t('meetingArea')}</label>
          <input id="meeting_area" className="input" maxLength={300} value={form.meeting_area ?? ''} onChange={(e) => upd({ meeting_area: e.target.value })} />
          <a className="mt-1 inline-block text-sm text-calm underline" href="https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama" target="_blank" rel="noreferrer">{t('findArea')} ↗</a>
        </div>
        <div>
          <label className="label" htmlFor="meeting_far">{t('meetingFar')}</label>
          <input id="meeting_far" className="input" maxLength={300} value={form.meeting_far ?? ''} onChange={(e) => upd({ meeting_far: e.target.value })} />
        </div>

        <fieldset>
          <legend className="text-lg font-semibold">{t('contacts')}</legend>
          <p className="mb-2 text-sm text-muted">{t('outOfTownHelp')}</p>
          <div className="space-y-2">
            {form.contacts.map((c, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-line p-2 sm:grid-cols-3">
                <input className="input" placeholder={t('contactName')} aria-label={t('contactName')} maxLength={80} value={c.name} onChange={(e) => updContact(i, { name: e.target.value })} />
                <input className="input" placeholder={t('contactPhone')} aria-label={t('contactPhone')} maxLength={30} inputMode="tel" value={c.phone} onChange={(e) => updContact(i, { phone: e.target.value })} />
                <input className="input" placeholder={t('contactRelation')} aria-label={t('contactRelation')} maxLength={40} value={c.relation} onChange={(e) => updContact(i, { relation: e.target.value })} />
                <div className="flex items-center gap-3 sm:col-span-3">
                  <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={c.outOfTown} onChange={(e) => updContact(i, { outOfTown: e.target.checked })} />{t('outOfTown')}</label>
                  <button type="button" className="text-sm text-red-700 underline" onClick={() => upd({ contacts: form.contacts.filter((_, j) => j !== i) })}>{t('remove')}</button>
                </div>
              </div>
            ))}
          </div>
          {form.contacts.length < 20 && <button type="button" className="btn-ghost mt-2" onClick={() => upd({ contacts: [...form.contacts, blankContact()] })}>+ {t('addContact')}</button>}
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-lg font-semibold">{t('members')}</legend>
          <div className="space-y-2">
            {form.members.map((m, i) => (
              <div key={i} className="grid gap-2 rounded-xl border border-line p-2 sm:grid-cols-2">
                <input className="input" placeholder={t('memberName')} aria-label={t('memberName')} maxLength={80} value={m.name} onChange={(e) => updMember(i, { name: e.target.value })} />
                <input className="input" placeholder={t('blood')} aria-label={t('blood')} maxLength={10} value={m.blood} onChange={(e) => updMember(i, { blood: e.target.value })} />
                <input className="input" placeholder={t('meds')} aria-label={t('meds')} maxLength={300} value={m.meds} onChange={(e) => updMember(i, { meds: e.target.value })} />
                <input className="input" placeholder={t('allergies')} aria-label={t('allergies')} maxLength={300} value={m.allergies} onChange={(e) => updMember(i, { allergies: e.target.value })} />
                <input className="input sm:col-span-2" placeholder={t('memberNotes')} aria-label={t('memberNotes')} maxLength={300} value={m.notes} onChange={(e) => updMember(i, { notes: e.target.value })} />
                <button type="button" className="justify-self-start text-sm text-red-700 underline" onClick={() => upd({ members: form.members.filter((_, j) => j !== i) })}>{t('remove')}</button>
              </div>
            ))}
          </div>
          {form.members.length < 30 && <button type="button" className="btn-ghost mt-2" onClick={() => upd({ members: [...form.members, blankMember()] })}>+ {t('addMember')}</button>}
        </fieldset>

        <div>
          <label className="label" htmlFor="notes">{t('notes')}</label>
          <textarea id="notes" className="input min-h-24" maxLength={2000} value={form.notes ?? ''} onChange={(e) => upd({ notes: e.target.value })} />
        </div>
        <div className="flex items-center gap-3">
          <button className="btn" disabled={offline || state === 'saving'}>{state === 'saving' ? t('saving') : t('save')}</button>
          {state === 'saved' && <span className="text-sm text-calm">{t('saved')}</span>}
          {state === 'error' && <span className="text-sm text-red-700">{t('errGeneric')}</span>}
        </div>
      </form>

      <aside className="space-y-6">
        <section className="card">
          <h2 className="text-lg font-semibold">{t('shareTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('shareHelp')}</p>
          <label className="mt-3 flex items-center gap-2">
            <input type="checkbox" checked={form.share_enabled} disabled={offline}
              onChange={(e) => { upd({ share_enabled: e.target.checked }); }} />
            <span>{t('shareOn')}</span>
          </label>
          {form.share_enabled && shareUrl && p?.share_enabled && (
            <div className="mt-3 space-y-2">
              <input readOnly className="input font-mono text-xs" value={shareUrl} onFocus={(e) => e.target.select()} aria-label="share link" />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-ghost" onClick={() => { navigator.clipboard.writeText(shareUrl); setCopied(true); }}>{copied ? t('copied') : t('copy')}</button>
                <a className="btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <button type="button" className="btn-ghost" disabled={offline} onClick={() => save({ share_token: crypto.randomUUID() } as Partial<PlanRow>)}>{t('newLink')}</button>
              </div>
              <p className="text-xs text-muted">{t('offlineReady')}</p>
            </div>
          )}
          {form.share_enabled !== (p?.share_enabled ?? false) && <p className="mt-2 text-sm text-amber-800">→ {t('save')}</p>}
        </section>
      </aside>
    </div>
  );
}
