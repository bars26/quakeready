// Go-bag checklist generated from a household profile.
//
// Item list: AFAD, "Afet ve Acil Durum Çantası Nasıl Hazırlanmalı?"
//   https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali
//   (72-hour principle; food, water, document copies, clothing, hygiene, other supplies;
//   the bag must also cover babies, elderly, disabled people and pets you are responsible for).
// AFAD gives no amounts. Where we suggest one, the item says so and names the basis:
//   water: Ready.gov, about 1 gallon (≈4 L) per person per day for at least 3 days
//   https://www.ready.gov/water
// Items marked source "needs" are our concrete suggestions for the groups AFAD says the bag
// must cover; AFAD names the groups, not these exact items.

export type Category = 'water' | 'food' | 'medicine' | 'battery' | 'hygiene' | 'document' | 'tool' | 'other';

export interface Profile {
  adults: number;
  children: number;
  babies: number;
  elderly: number;
  pets: number;
  on_medication: number;
  disabled: number;
}

export interface ChecklistItem {
  key: string;
  category: Category;
  name: { tr: string; en: string };
  note?: { tr: string; en: string };
  qty: number;
  unit: { tr: string; en: string };
  source: 'afad' | 'needs';
  tracksExpiry: boolean;
  // Search term for the optional "find on Amazon.com.tr" convenience link; omitted for things you can't buy.
  search?: string;
}

export const DAYS = 3; // AFAD: the first 72 hours until help arrives
export const WATER_L_PER_PERSON_DAY = 4; // Ready.gov: about 1 gallon per person per day

const u = (tr: string, en: string) => ({ tr, en });
const PCS = u('adet', 'pcs');
const SET = u('set', 'set');
const PERSON_DAYS = u('kişi-gün', 'person-days');

export function people(p: Profile) {
  return p.adults + p.children + p.babies + p.elderly;
}

export function buildChecklist(p: Profile): ChecklistItem[] {
  const n = Math.max(people(p), 1);
  const items: ChecklistItem[] = [
    // Water
    {
      key: 'water', category: 'water', source: 'afad', tracksExpiry: true,
      name: u('İçme suyu', 'Drinking water'),
      note: u(
        `AFAD: her aile üyesi için yeterli su. Öneri (Ready.gov): kişi başı günde ~4 L × ${DAYS} gün.`,
        `AFAD: enough water for every family member. Suggested amount (Ready.gov): ~4 L per person per day × ${DAYS} days.`,
      ),
      qty: n * WATER_L_PER_PERSON_DAY * DAYS, unit: u('litre', 'litres'), search: 'içme suyu 5 lt',
    },
    // Food
    {
      key: 'food', category: 'food', source: 'afad', tracksExpiry: true,
      name: u('Dayanıklı, yüksek kalorili gıda', 'Long-lasting, high-calorie food'),
      note: u('Konserve, kuru meyve, tahin-pekmez, meyve suyu gibi çabuk bozulmayan gıdalar.', 'Canned food, dried fruit, tahini and molasses, fruit juice: food that keeps.'),
      qty: n * DAYS, unit: PERSON_DAYS, search: 'konserve gıda',
    },
    // Documents (copies)
    { key: 'doc_id', category: 'document', source: 'afad', tracksExpiry: false, name: u('Kimlik kartı ve ehliyet fotokopileri', 'Copies of ID cards and driving licences'), qty: n, unit: SET },
    { key: 'doc_property', category: 'document', source: 'afad', tracksExpiry: false, name: u('Tapu, sigorta ve ruhsat belgelerinin fotokopileri', 'Copies of title deed, insurance and licence papers'), qty: 1, unit: SET },
    { key: 'doc_dask', category: 'document', source: 'afad', tracksExpiry: true, name: u('Zorunlu Deprem Sigortası (DASK) poliçesi', 'Compulsory earthquake insurance (DASK) policy'), note: u('Poliçenin bitiş tarihini girerseniz yenileme zamanını hatırlatırız.', 'Enter the policy end date and we will remind you to renew it.'), qty: 1, unit: PCS },
    { key: 'doc_other', category: 'document', source: 'afad', tracksExpiry: false, name: u('Diploma, pasaport, banka cüzdanı fotokopileri', 'Copies of diplomas, passports, bank books'), qty: 1, unit: SET },
    // Clothing
    { key: 'clothes_under', category: 'other', source: 'afad', tracksExpiry: false, name: u('İç çamaşırı ve çorap', 'Underwear and socks'), qty: n * 2, unit: SET },
    { key: 'raincoat', category: 'other', source: 'afad', tracksExpiry: false, name: u('Yağmurluk', 'Raincoat'), qty: n, unit: PCS, search: 'yağmurluk panço' },
    { key: 'clothes_season', category: 'other', source: 'afad', tracksExpiry: false, name: u('İklime uygun giysiler', 'Clothes for the season'), qty: n, unit: SET },
    // Hygiene
    { key: 'soap', category: 'hygiene', source: 'afad', tracksExpiry: true, name: u('Sabun ve dezenfektan', 'Soap and disinfectant'), qty: 2, unit: PCS, search: 'el dezenfektanı' },
    { key: 'toothbrush', category: 'hygiene', source: 'afad', tracksExpiry: false, name: u('Diş fırçası ve macunu', 'Toothbrush and toothpaste'), qty: n, unit: SET, search: 'seyahat diş fırçası seti' },
    { key: 'wet_wipes', category: 'hygiene', source: 'afad', tracksExpiry: true, name: u('Islak mendil', 'Wet wipes'), qty: Math.max(2, Math.ceil(n / 2)), unit: u('paket', 'packs'), search: 'ıslak mendil' },
    { key: 'toilet_paper', category: 'hygiene', source: 'afad', tracksExpiry: false, name: u('Tuvalet kağıdı', 'Toilet paper'), qty: Math.max(2, Math.ceil(n / 2)), unit: u('rulo', 'rolls'), search: 'tuvalet kağıdı' },
    { key: 'pads', category: 'hygiene', source: 'afad', tracksExpiry: false, name: u('Hijyenik ped', 'Sanitary pads'), qty: 1, unit: u('paket', 'packs'), search: 'hijyenik ped' },
    // Other supplies
    { key: 'first_aid', category: 'medicine', source: 'afad', tracksExpiry: true, name: u('İlk yardım çantası', 'First-aid kit'), note: u('İçindeki ilaç ve sargıların son kullanma tarihlerini kontrol edin.', 'Check the expiry dates of the medicines and dressings inside.'), qty: 1, unit: PCS, search: 'ilk yardım çantası' },
    { key: 'blanket', category: 'other', source: 'afad', tracksExpiry: false, name: u('Uyku tulumu veya battaniye', 'Sleeping bag or blanket'), qty: n, unit: PCS, search: 'uyku tulumu' },
    { key: 'whistle', category: 'tool', source: 'afad', tracksExpiry: false, name: u('Düdük', 'Whistle'), note: u('Enkaz altında sesinizi duyurmak için kişi başı bir tane.', 'One per person, to be heard under debris.'), qty: n, unit: PCS, search: 'acil durum düdüğü' },
    { key: 'knife', category: 'tool', source: 'afad', tracksExpiry: false, name: u('Çakı ve küçük makas', 'Pocket knife and small scissors'), qty: 1, unit: SET, search: 'çakı' },
    { key: 'paper_pen', category: 'tool', source: 'afad', tracksExpiry: false, name: u('Kağıt ve kalem', 'Paper and pen'), qty: 1, unit: SET },
    { key: 'radio', category: 'tool', source: 'afad', tracksExpiry: false, name: u('Pilli radyo', 'Battery-powered radio'), qty: 1, unit: PCS, search: 'pilli radyo' },
    { key: 'flashlight', category: 'tool', source: 'afad', tracksExpiry: false, name: u('El feneri', 'Flashlight'), qty: Math.max(1, Math.ceil(n / 2)), unit: PCS, search: 'el feneri' },
    { key: 'batteries', category: 'battery', source: 'afad', tracksExpiry: true, name: u('Yedek piller (uzun ömürlü)', 'Spare batteries (long-life)'), note: u('AFAD dayanıklı, uzun ömürlü pil öneriyor.', 'AFAD recommends durable, long-life batteries.'), qty: 8, unit: PCS, search: 'alkalin pil AA' },
  ];

  if (p.on_medication > 0) {
    items.push(
      { key: 'meds', category: 'medicine', source: 'needs', tracksExpiry: true, name: u('Düzenli kullanılan ilaçlar (en az 3 günlük)', 'Regular medication (at least 3 days)'), note: u('Kişi başı; ilaçların son kullanma tarihlerini girin.', 'Per person; enter each medicine’s expiry date.'), qty: p.on_medication, unit: u('kişi', 'people') },
      { key: 'prescriptions', category: 'document', source: 'needs', tracksExpiry: false, name: u('Reçete ve ilaç listesi fotokopisi', 'Copy of prescriptions and medication list'), qty: p.on_medication, unit: PCS },
    );
  }
  if (p.babies > 0) {
    items.push(
      { key: 'baby_food', category: 'food', source: 'needs', tracksExpiry: true, name: u('Bebek maması / devam sütü', 'Baby formula / baby food'), qty: p.babies * DAYS, unit: u('bebek-gün', 'baby-days'), search: 'bebek maması' },
      { key: 'diapers', category: 'hygiene', source: 'needs', tracksExpiry: false, name: u('Bebek bezi', 'Nappies'), qty: p.babies * 8 * DAYS, unit: PCS, search: 'bebek bezi' },
      { key: 'baby_bottle', category: 'other', source: 'needs', tracksExpiry: false, name: u('Biberon ve bebek battaniyesi', 'Baby bottle and baby blanket'), qty: p.babies, unit: SET, search: 'biberon' },
    );
  }
  if (p.elderly > 0) {
    items.push(
      { key: 'glasses', category: 'other', source: 'needs', tracksExpiry: false, name: u('Yedek gözlük', 'Spare glasses'), qty: p.elderly, unit: PCS },
      { key: 'elderly_aids', category: 'other', source: 'needs', tracksExpiry: false, name: u('Baston, işitme cihazı pili gibi yardımcılar', 'Walking stick, hearing-aid batteries and similar aids'), qty: p.elderly, unit: SET },
    );
  }
  if (p.disabled > 0) {
    items.push(
      { key: 'disability_needs', category: 'other', source: 'needs', tracksExpiry: false, name: u('Engelli bireyin özel ihtiyaçları (cihaz, yedek parça, şarj)', 'Special needs of disabled members (devices, spares, chargers)'), note: u('AFAD bunların çantaya eklenmesini unutmamanızı söylüyor.', 'AFAD reminds you not to forget these.'), qty: p.disabled, unit: SET },
    );
  }
  if (p.pets > 0) {
    items.push(
      { key: 'pet_food', category: 'food', source: 'needs', tracksExpiry: true, name: u('Evcil hayvan maması', 'Pet food'), qty: p.pets * DAYS, unit: u('hayvan-gün', 'pet-days'), search: 'kedi köpek maması' },
      { key: 'pet_water', category: 'water', source: 'needs', tracksExpiry: true, name: u('Evcil hayvan için su', 'Water for pets'), note: u('Tahmin: hayvan başı günde ~1 L.', 'Estimate: ~1 L per pet per day.'), qty: p.pets * DAYS, unit: u('litre', 'litres') },
      { key: 'pet_carrier', category: 'other', source: 'needs', tracksExpiry: false, name: u('Tasma veya taşıma çantası', 'Leash or carrier'), qty: p.pets, unit: PCS, search: 'evcil hayvan taşıma çantası' },
      { key: 'pet_card', category: 'document', source: 'afad', tracksExpiry: false, name: u('Evcil hayvan sağlık karnesi fotokopisi', 'Copy of pet health record'), qty: p.pets, unit: PCS },
    );
  }
  return items;
}

export interface Supply {
  id: number;
  item_key: string | null;
  name: string;
  category: Category;
  quantity: number;
  unit: string | null;
  expires_on: string | null;
}

export type Status = 'ok' | 'partial' | 'missing' | 'expired' | 'expiring';

// Days from today (Europe/Istanbul) to an ISO date; negative means past.
export function daysUntil(isoDate: string, today = todayIstanbul()): number {
  const a = Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10));
  const b = Date.UTC(+isoDate.slice(0, 4), +isoDate.slice(5, 7) - 1, +isoDate.slice(8, 10));
  return Math.round((b - a) / 86400000);
}

export function todayIstanbul(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
}

export function statusOf(item: ChecklistItem, supplies: Supply[]): { status: Status; have: number; soonest: string | null } {
  const mine = supplies.filter((s) => s.item_key === item.key);
  const valid = mine.filter((s) => !s.expires_on || daysUntil(s.expires_on) >= 0);
  const have = valid.reduce((sum, s) => sum + Number(s.quantity), 0);
  const dated = valid.map((s) => s.expires_on).filter(Boolean).sort() as string[];
  const soonest = dated[0] ?? null;
  if (mine.length > 0 && valid.length === 0) return { status: 'expired', have: 0, soonest: null };
  if (have <= 0) return { status: 'missing', have: 0, soonest };
  if (soonest && daysUntil(soonest) <= 30) return { status: 'expiring', have, soonest };
  return { status: have >= item.qty ? 'ok' : 'partial', have, soonest };
}

export function amazonSearchUrl(term: string) {
  // Plain search link, no affiliate or tracking parameters.
  return `https://www.amazon.com.tr/s?k=${encodeURIComponent(term)}`;
}

// How many of the first 72 hours the bag's water and food cover for this household.
// Water: litres / (people × 4 L a day); food: person-days / people. Expired items don't count.
export function coverage(p: Profile, supplies: Supply[]) {
  const n = Math.max(people(p), 1);
  const target = DAYS * 24;
  const have = (key: string) => supplies
    .filter((s) => s.item_key === key && (!s.expires_on || daysUntil(s.expires_on) >= 0))
    .reduce((sum, s) => sum + Number(s.quantity), 0);
  const hours = (amount: number, perDay: number) => Math.min(target, Math.floor((amount / perDay) * 24));
  const water = hours(have('water'), n * WATER_L_PER_PERSON_DAY);
  const food = hours(have('food'), n);
  return { water, food, hours: Math.min(water, food), target };
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(Date.UTC(+isoDate.slice(0, 4), +isoDate.slice(5, 7) - 1, +isoDate.slice(8, 10) + days));
  return d.toISOString().slice(0, 10);
}

// The next reminder email for one dated item, following the daily job's rules
// (reminders/logic.mjs): at 30 days or less it sends the 30-day email, at 7 or less the 7-day one,
// on the day the last one; each once per expiry date. `sent` holds the thresholds already emailed.
// `atNextCheck` means it is due now and goes out at the next 09:00 run.
export function nextReminder(expiresOn: string, sent: number[], today = todayIstanbul()):
  { date: string; threshold: 30 | 7 | 0; atNextCheck: boolean } | null {
  const left = daysUntil(expiresOn, today);
  if (left < 0) return null;
  if (left > 30) return { date: addDays(expiresOn, -30), threshold: 30, atNextCheck: false };
  const due: 30 | 7 | 0 = left === 0 ? 0 : left <= 7 ? 7 : 30;
  if (!sent.includes(due)) return { date: today, threshold: due, atNextCheck: true };
  if (due === 30) return { date: addDays(expiresOn, -7), threshold: 7, atNextCheck: false };
  if (due === 7) return { date: expiresOn, threshold: 0, atNextCheck: false };
  return null;
}
