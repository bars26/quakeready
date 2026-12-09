// Pure reminder logic, kept apart from AWS calls so it can be unit tested.

export const THRESHOLDS = [30, 7, 0];

export function todayIn(timeZone = 'Europe/Istanbul', now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
}

export function daysBetween(fromIso, toIso) {
  const a = Date.UTC(+fromIso.slice(0, 4), +fromIso.slice(5, 7) - 1, +fromIso.slice(8, 10));
  const b = Date.UTC(+toIso.slice(0, 4), +toIso.slice(5, 7) - 1, +toIso.slice(8, 10));
  return Math.round((b - a) / 86400000);
}

export function addDays(iso, n) {
  const d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + n * 86400000);
  return d.toISOString().slice(0, 10);
}

// The one threshold a supply is due for today: the tightest window it is inside.
// An item added 5 days before expiry gets the 7-day reminder only, never a late "30 days" one.
export function dueThreshold(daysLeft) {
  if (daysLeft < 0 || daysLeft > 30) return null;
  if (daysLeft === 0) return 0;
  if (daysLeft <= 7) return 7;
  return 30;
}

// supplies: rows with id, owner_id, name, quantity, unit, expires_on
// sent: Set of `${supply_id}|${expires_on}|${threshold}` already logged
// enabledOwners: Set of owner ids with reminders on
// Returns Map owner_id -> [{ supply, daysLeft, threshold }]
export function planReminders(supplies, sent, enabledOwners, today) {
  const byOwner = new Map();
  for (const s of supplies) {
    if (!s.expires_on || !enabledOwners.has(s.owner_id)) continue;
    const daysLeft = daysBetween(today, s.expires_on);
    const threshold = dueThreshold(daysLeft);
    if (threshold === null) continue;
    if (sent.has(`${s.id}|${s.expires_on}|${threshold}`)) continue;
    if (!byOwner.has(s.owner_id)) byOwner.set(s.owner_id, []);
    byOwner.get(s.owner_id).push({ supply: s, daysLeft, threshold });
  }
  for (const list of byOwner.values()) list.sort((a, b) => a.daysLeft - b.daysLeft);
  return byOwner;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function composeEmail(items, locale, appUrl) {
  const tr = locale !== 'en';
  const when = (d) => (d === 0 ? (tr ? 'bugün doluyor' : 'expires today') : tr ? `${d} gün kaldı` : `${d} days left`);
  const subject = tr
    ? `Deprem çantanızda ${items.length} ürünün süresi doluyor`
    : `${items.length} item${items.length === 1 ? '' : 's'} in your earthquake bag ${items.length === 1 ? 'is' : 'are'} expiring`;
  const lines = items.map(({ supply, daysLeft }) => `• ${supply.name} (${supply.quantity}${supply.unit ? ' ' + supply.unit : ''}) — ${supply.expires_on}, ${when(daysLeft)}`);
  const intro = tr
    ? 'QuakeReady hatırlatması: aşağıdaki ürünlerin son kullanma tarihi yaklaşıyor. Yenisini alıp çantanıza koyduktan sonra stok listesinde tarihini güncelleyin.'
    : 'QuakeReady reminder: these items are close to their expiry date. Replace them, then update the date in your supply list.';
  const footer = tr
    ? 'Hatırlatmaları uygulamadaki Hane sekmesinden kapatabilirsiniz.'
    : 'You can turn reminders off on the Household tab of the app.';
  const link = `${appUrl}/app#stock`;
  const text = `${intro}\n\n${lines.join('\n')}\n\n${link}\n\n${footer}\n`;
  const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;color:#1c2430;max-width:560px">
<p>${esc(intro)}</p>
<ul>${items.map(({ supply, daysLeft }) => `<li><b>${esc(supply.name)}</b> (${esc(supply.quantity)}${supply.unit ? ' ' + esc(supply.unit) : ''}) — ${esc(supply.expires_on)}, <span style="color:${daysLeft <= 7 ? '#c2410c' : '#5b6573'}">${esc(when(daysLeft))}</span></li>`).join('')}</ul>
<p><a href="${esc(link)}" style="background:#c2410c;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">${tr ? 'Stok listesini aç' : 'Open my supplies'}</a></p>
<p style="color:#5b6573;font-size:13px">${esc(footer)}</p></body></html>`;
  return { subject, text, html };
}
