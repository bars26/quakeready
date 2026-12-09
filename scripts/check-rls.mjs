// Checks that row level security keeps each household's data private.
// Signs in as two existing test users (preview environment only, never production) and
// confirms user B sees none of user A's rows, and the anonymous key sees nothing.
// Usage: AMPLIFY_BACKEND_URL=... AMPLIFY_BACKEND_PUBLISHABLE_KEY=... \
//        A_EMAIL=... B_EMAIL=... CHECK_PASSWORD=... node scripts/check-rls.mjs
import { createClient } from '@aws-amplifygen3/backend-client-js';

const url = process.env.AMPLIFY_BACKEND_URL;
const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
const password = process.env.CHECK_PASSWORD;

async function signIn(email) {
  const c = createClient(url, key);
  const { error } = await c.auth.signIn.email({ email, password });
  if (error) throw new Error(`${email}: ${error.code}`);
  return c;
}

const tables = ['profiles', 'family_plans', 'supplies', 'reminder_log'];
const a = await signIn(process.env.A_EMAIL);
const b = await signIn(process.env.B_EMAIL);
const anon = createClient(url, key);
let ok = true;
for (const t of tables) {
  const own = (await a.from(t).select('*')).data?.length ?? 0;
  const other = (await b.from(t).select('*')).data?.length ?? 0;
  const anonRes = await anon.from(t).select('*');
  const anonRows = anonRes.data?.length ?? 0;
  const pass = other === 0 && anonRows === 0;
  ok &&= pass;
  console.log(`${t.padEnd(13)} A sees ${own}, B sees ${other}, anon sees ${anonRows}${anonRes.error ? ` (${anonRes.error.code})` : ''} ${pass ? 'OK' : 'FAIL'}`);
}
// B must not be able to change A's rows either.
const upd = await b.from('supplies').update({ quantity: 0 }).neq('id', -1).select();
console.log(`B update of other rows: ${upd.data?.length ?? 0} changed ${upd.data?.length ? 'FAIL' : 'OK'}`);
ok &&= !upd.data?.length;
console.log(ok ? 'ALL OK' : 'FAILED');
process.exitCode = ok ? 0 : 1;
