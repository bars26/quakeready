// Fills a preview test account with a fictional demo household (for screenshots and the demo video).
// Never run against production. Usage:
//   AMPLIFY_BACKEND_URL=... AMPLIFY_BACKEND_PUBLISHABLE_KEY=... DEMO_EMAIL=... DEMO_PASSWORD=... node scripts/seed-demo.mjs
import { createClient } from '@aws-amplifygen3/backend-client-js';

const b = createClient(process.env.AMPLIFY_BACKEND_URL, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY);
const { data: signIn, error } = await b.auth.signIn.email({ email: process.env.DEMO_EMAIL, password: process.env.DEMO_PASSWORD });
if (error) throw new Error(error.code);
const uid = signIn.user.id;
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const check = (r, what) => { if (r.error) throw new Error(`${what}: ${r.error.code} ${r.error.message}`); };

check(await b.from('profiles').upsert({ owner_id: uid, adults: 2, children: 1, babies: 1, elderly: 1, pets: 1, on_medication: 1, disabled: 0, locale: 'tr', notify_enabled: true }, { onConflict: 'owner_id' }), 'profile');
check(await b.from('supplies').delete().eq('owner_id', uid), 'clear supplies');
check(await b.from('supplies').insert([
  { item_key: 'water', name: 'İçme suyu (5 L damacana)', category: 'water', quantity: 40, unit: 'litre', expires_on: day(5) },
  { item_key: 'water', name: 'İçme suyu (0,5 L)', category: 'water', quantity: 12, unit: 'litre', expires_on: day(240) },
  { item_key: 'food', name: 'Ton balığı, kuru kayısı, tahin-pekmez', category: 'food', quantity: 12, unit: 'kişi-gün', expires_on: day(25) },
  { item_key: 'baby_food', name: 'Devam sütü', category: 'food', quantity: 3, unit: 'bebek-gün', expires_on: day(90) },
  { item_key: 'meds', name: 'Tansiyon ilacı (Anneanne)', category: 'medicine', quantity: 1, unit: 'kişi', expires_on: day(-3) },
  { item_key: 'first_aid', name: 'İlk yardım çantası', category: 'medicine', quantity: 1, unit: 'adet', expires_on: day(400) },
  { item_key: 'batteries', name: 'AA alkalin pil', category: 'battery', quantity: 8, unit: 'adet', expires_on: day(1460) },
  { item_key: 'flashlight', name: 'El feneri', category: 'tool', quantity: 2, unit: 'adet', expires_on: null },
  { item_key: 'whistle', name: 'Düdük', category: 'tool', quantity: 3, unit: 'adet', expires_on: null },
  { item_key: 'radio', name: 'Pilli radyo', category: 'tool', quantity: 1, unit: 'adet', expires_on: null },
  { item_key: 'doc_dask', name: 'DASK poliçesi', category: 'document', quantity: 1, unit: 'adet', expires_on: day(60) },
]), 'supplies');
check(await b.from('family_plans').upsert({
  owner_id: uid, household_name: 'Yılmaz ailesi (örnek)',
  meeting_near: 'Apartmanın karşısındaki çocuk parkı',
  meeting_area: 'Mahalle acil toplanma alanı: okul bahçesi (e-Devlet’ten sorgulandı)',
  meeting_far: 'Teyzemin evi, Kadıköy',
  contacts: [
    { name: 'Ayşe Teyze', phone: '+90 500 000 00 01', relation: 'Teyze', outOfTown: false },
    { name: 'Mehmet (Ankara)', phone: '+90 500 000 00 02', relation: 'Kuzen', outOfTown: true },
  ],
  members: [
    { name: 'Deniz', meds: '', allergies: 'Penisilin', blood: 'A Rh+', notes: '' },
    { name: 'Ece', meds: '', allergies: '', blood: '0 Rh+', notes: '' },
    { name: 'Can (8)', meds: '', allergies: 'Fıstık', blood: 'A Rh+', notes: 'Okul: 4-B' },
    { name: 'Bebek Ada', meds: '', allergies: '', blood: '', notes: 'Mama: devam sütü 2' },
    { name: 'Anneanne', meds: 'Tansiyon ilacı, sabah 1', allergies: '', blood: 'B Rh-', notes: 'Bastonla yürüyor' },
  ],
  notes: 'Gaz vanası mutfak dolabının altında. Çanta: giriş dolabı, üst raf.',
  share_enabled: true, updated_at: new Date().toISOString(),
}, { onConflict: 'owner_id' }), 'plan');
const { data: plan } = await b.from('family_plans').select('share_token').single();
console.log('seeded; share token', plan.share_token);
