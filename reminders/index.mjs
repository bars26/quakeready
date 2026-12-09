// QuakeReady reminder job. EventBridge Scheduler invokes it once a day with
// { "backendUrl": "...", "appUrl": "...", "dryRun": false }.
// It reads every user's dated supplies as service_role (SigV4, no secret key), finds items
// 30 / 7 / 0 days from expiry that were not reminded yet, emails each verified owner one
// digest through Amazon SES, and records what it sent in reminder_log.
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { createServerAdmin } from '@aws-amplifygen3/auth-js/server';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { addDays, composeEmail, planReminders, todayIn } from './logic.mjs';

const ses = new SESv2Client({});

export async function handler(event = {}) {
  const backendUrl = event.backendUrl || process.env.BACKEND_URL;
  const appUrl = event.appUrl || process.env.APP_URL;
  const from = process.env.FROM_EMAIL;
  const dryRun = event.dryRun === true;
  if (!backendUrl || !appUrl || !from) throw new Error('backendUrl, appUrl and FROM_EMAIL are required');

  const db = createClient(backendUrl, { awsCredentialsProvider: fromNodeProviderChain() });
  const admin = createServerAdmin({ baseUrl: `${backendUrl}/auth` });
  const today = todayIn('Europe/Istanbul');

  const [sup, prof, log] = await Promise.all([
    db.from('supplies').select('id, owner_id, name, quantity, unit, expires_on')
      .gte('expires_on', today).lte('expires_on', addDays(today, 30)).limit(5000),
    db.from('profiles').select('owner_id, locale, notify_enabled').limit(5000),
    db.from('reminder_log').select('supply_id, expires_on, threshold').gte('expires_on', today).limit(20000),
  ]);
  for (const r of [sup, prof, log]) if (r.error) throw new Error(`query failed: ${r.error.code} ${r.error.message}`);

  // A user who never saved a household profile still gets reminders (on by default).
  const profiles = new Map(prof.data.map((p) => [p.owner_id, p]));
  const allOwners = new Set(sup.data.map((s) => s.owner_id));
  const disabled = new Set(prof.data.filter((p) => !p.notify_enabled).map((p) => p.owner_id));
  const enabled = new Set([...allOwners].filter((o) => !disabled.has(o)));

  const sent = new Set(log.data.map((l) => `${l.supply_id}|${l.expires_on}|${l.threshold}`));
  const plan = planReminders(sup.data, sent, enabled, today);

  const result = { today, candidates: sup.data.length, users: plan.size, emailed: 0, skippedUnverified: 0, failed: 0, dryRun };
  for (const [ownerId, items] of plan) {
    const { data, error } = await admin.getUser({ id: ownerId });
    const user = data?.user;
    if (error || !user?.email) { result.failed++; console.error('getUser failed', ownerId, error?.code); continue; }
    if (!user.emailVerified) { result.skippedUnverified++; continue; }
    const locale = profiles.get(ownerId)?.locale ?? 'tr';
    const mail = composeEmail(items, locale, appUrl);
    if (dryRun) { console.log('dry run', ownerId, mail.subject, items.length); continue; }
    try {
      await ses.send(new SendEmailCommand({
        FromEmailAddress: from,
        Destination: { ToAddresses: [user.email] },
        Content: { Simple: { Subject: { Data: mail.subject, Charset: 'UTF-8' }, Body: { Text: { Data: mail.text, Charset: 'UTF-8' }, Html: { Data: mail.html, Charset: 'UTF-8' } } } },
      }));
    } catch (e) {
      result.failed++;
      console.error('SES send failed', ownerId, e.name);
      continue;
    }
    const rows = items.map(({ supply, threshold }) => ({ owner_id: ownerId, supply_id: supply.id, expires_on: supply.expires_on, threshold }));
    const ins = await db.from('reminder_log').upsert(rows, { onConflict: 'supply_id,expires_on,threshold', ignoreDuplicates: true });
    if (ins.error) console.error('reminder_log insert failed', ins.error.code);
    result.emailed++;
  }
  console.log(JSON.stringify(result));
  return result;
}
