'use client';

import { backend } from '@/lib/backend';
import type { Profile, Supply } from '@/lib/checklist';

export interface Contact { name: string; phone: string; relation: string; outOfTown: boolean }
export interface Member { name: string; meds: string; allergies: string; blood: string; notes: string }

export interface ProfileRow extends Profile {
  owner_id: string;
  locale: 'tr' | 'en';
  notify_enabled: boolean;
}

export interface PlanRow {
  owner_id: string;
  household_name: string | null;
  meeting_near: string | null;
  meeting_area: string | null;
  meeting_far: string | null;
  contacts: Contact[];
  members: Member[];
  notes: string | null;
  share_enabled: boolean;
  share_token: string;
  updated_at: string;
}

export interface ReminderRow { id: number; supply_id: number; expires_on: string; threshold: number; sent_at: string }

export interface AppData {
  profile: ProfileRow | null;
  plan: PlanRow | null;
  supplies: Supply[];
  reminders: ReminderRow[];
}

export const DEFAULT_PROFILE: Omit<ProfileRow, 'owner_id'> = {
  adults: 2, children: 0, babies: 0, elderly: 0, pets: 0, on_medication: 0, disabled: 0, locale: 'tr', notify_enabled: true,
};

const cacheKey = (uid: string) => `qr.cache.${uid}`;

export function readCache(uid: string): AppData | null {
  try {
    const raw = localStorage.getItem(cacheKey(uid));
    return raw ? (JSON.parse(raw) as AppData) : null;
  } catch {
    return null;
  }
}

export function writeCache(uid: string, data: AppData) {
  try {
    localStorage.setItem(cacheKey(uid), JSON.stringify(data));
  } catch {
    /* storage full or blocked: offline copy is best effort */
  }
}

export function clearCache(uid: string) {
  localStorage.removeItem(cacheKey(uid));
}

export async function loadAll(): Promise<AppData> {
  const b = backend();
  const [p, pl, s, r] = await Promise.all([
    b.from('profiles').select('*').maybeSingle(),
    b.from('family_plans').select('*').maybeSingle(),
    b.from('supplies').select('id, item_key, name, category, quantity, unit, expires_on').order('expires_on', { ascending: true, nullsFirst: false }),
    b.from('reminder_log').select('id, supply_id, expires_on, threshold, sent_at').order('sent_at', { ascending: false }).limit(10),
  ]);
  const err = p.error || pl.error || s.error || r.error;
  if (err) throw err;
  return {
    profile: (p.data as ProfileRow | null) ?? null,
    plan: (pl.data as PlanRow | null) ?? null,
    supplies: ((s.data as Supply[] | null) ?? []).map((x) => ({ ...x, quantity: Number(x.quantity) })),
    reminders: (r.data as ReminderRow[] | null) ?? [],
  };
}
