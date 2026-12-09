import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, composeEmail, daysBetween, dueThreshold, planReminders } from '../logic.mjs';

test('dueThreshold picks the tightest window', () => {
  assert.equal(dueThreshold(31), null);
  assert.equal(dueThreshold(30), 30);
  assert.equal(dueThreshold(8), 30);
  assert.equal(dueThreshold(7), 7);
  assert.equal(dueThreshold(1), 7);
  assert.equal(dueThreshold(0), 0);
  assert.equal(dueThreshold(-1), null);
});

test('date helpers cross month and year ends', () => {
  assert.equal(daysBetween('2026-12-31', '2027-01-30'), 30);
  assert.equal(addDays('2026-12-25', 7), '2027-01-01');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});

test('planReminders skips sent, disabled and out-of-window items and groups by owner', () => {
  const today = '2026-12-10';
  const supplies = [
    { id: 1, owner_id: 'a', name: 'Water', quantity: 12, unit: 'L', expires_on: '2027-01-09' }, // 30 days
    { id: 2, owner_id: 'a', name: 'Batteries', quantity: 8, unit: 'pcs', expires_on: '2026-12-15' }, // 5 days -> 7
    { id: 3, owner_id: 'a', name: 'Tuna', quantity: 6, unit: null, expires_on: '2027-03-01' }, // too far
    { id: 4, owner_id: 'b', name: 'Meds', quantity: 1, unit: null, expires_on: '2026-12-10' }, // today
    { id: 5, owner_id: 'c', name: 'Juice', quantity: 2, unit: null, expires_on: '2026-12-12' }, // c disabled
    { id: 6, owner_id: 'a', name: 'Crackers', quantity: 1, unit: null, expires_on: '2026-12-16' }, // already sent at 7
  ];
  const sent = new Set(['6|2026-12-16|7']);
  const plan = planReminders(supplies, sent, new Set(['a', 'b']), today);
  assert.deepEqual([...plan.keys()].sort(), ['a', 'b']);
  assert.deepEqual(plan.get('a').map((x) => [x.supply.id, x.threshold]), [[2, 7], [1, 30]]);
  assert.deepEqual(plan.get('b').map((x) => [x.supply.id, x.threshold]), [[4, 0]]);
});

test('a new expiry date after replacing an item reminds again', () => {
  const sent = new Set(['1|2026-12-15|7']);
  const plan = planReminders([{ id: 1, owner_id: 'a', name: 'W', quantity: 1, unit: null, expires_on: '2027-01-09' }], sent, new Set(['a']), '2026-12-10');
  assert.equal(plan.get('a')[0].threshold, 30);
});

test('composeEmail is localized and escapes HTML', () => {
  const items = [{ supply: { name: '<b>Su</b>', quantity: 12, unit: 'litre', expires_on: '2026-12-15' }, daysLeft: 5, threshold: 7 }];
  const tr = composeEmail(items, 'tr', 'https://example.org');
  assert.match(tr.subject, /1 ürünün/);
  assert.match(tr.text, /5 gün kaldı/);
  assert.ok(!tr.html.includes('<b>Su</b>'));
  assert.ok(tr.html.includes('&lt;b&gt;Su&lt;/b&gt;'));
  const en = composeEmail(items, 'en', 'https://example.org');
  assert.match(en.subject, /1 item in your earthquake bag is expiring/);
  assert.match(en.text, /https:\/\/example.org\/app#stock/);
});
