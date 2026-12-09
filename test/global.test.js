import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../src/global.js';

test('covers ~250 countries and financial markets', () => {
  const c = g.countries();
  assert.ok(c.count >= 240, String(c.count));
  assert.ok(c.markets.some((m) => m.code === 'XNYS'));
  assert.ok(c.source.includes('MIT'));
});
test('Germany 2027 national holidays and Bavaria extras', () => {
  const de = g.holidays({ country: 'DE', year: 2027 });
  assert.ok(de.holidays.some((h) => h.date === '2027-10-03'));
  const by = g.holidays({ country: 'DE', subdivision: 'BY', year: 2027 });
  assert.ok(by.count > de.count);
  assert.equal(g.check({ country: 'DE', subdivision: 'DE-BY', date: '2027-01-06' }).business_day, false);
  assert.equal(g.check({ country: 'DE', subdivision: 'BE', date: '2027-01-06' }).business_day, true);
});
test('US Thanksgiving 2026 and observed Juneteenth 2027', () => {
  assert.equal(g.check({ country: 'US', date: '2026-11-26' }).business_day, false);
  assert.equal(g.check({ country: 'US', date: '2027-06-18' }).business_day, false);
});
test('Weekend differs by country (Saudi Arabia Fri-Sat)', () => {
  const sa = g.check({ country: 'SA', date: '2026-12-11' }); // Friday
  assert.equal(sa.business_day, false);
  assert.equal(g.check({ country: 'SA', date: '2026-12-13' }).business_day, true); // Sunday
});
test('count, add, custom weekend and extra holidays', () => {
  assert.equal(g.count({ country: 'GB', subdivision: 'ENG', from: '2026-12-01', to: '2026-12-31', verbose: 'false' }).business_days, 21);
  assert.equal(g.add({ country: 'FR', start: '2026-12-24', days: 1 }).result, '2026-12-28');
  assert.equal(g.check({ country: 'FR', date: '2026-12-26', weekend: 'none' }).business_day, true);
  assert.equal(g.check({ country: 'FR', date: '2026-12-29', extra_holidays: '2026-12-29' }).business_day, false);
});
test('market calendar: NYSE closed on Good Friday 2027', () => {
  assert.equal(g.check({ market: 'XNYS', date: '2027-03-26' }).business_day, false);
});
test('SLA across a holiday weekend with time zone', () => {
  const r = g.sla({ country: 'DE', start: '2026-12-23T16:00', hours: 4, timezone: 'Europe/Berlin' });
  // 1h on 23 Dec, 24 Dec is a working day in DE national data? python-holidays: not a public holiday -> 3h on 24 Dec
  assert.equal(r.due, '2026-12-24T12:00:00+01:00');
  const u = g.sla({ country: 'US', start: '2026-11-25T15:30:00Z', hours: 8, timezone: 'America/New_York', work_start: '09:00', work_end: '17:00' });
  assert.equal(u.due, '2026-11-27T10:30:00-05:00'); // starts 10:30 local: 6.5h Wed, Thanksgiving skipped, 1.5h Fri
  assert.equal(u.due_utc, '2026-11-27T15:30:00.000Z');
});
test('errors', () => {
  assert.throws(() => g.check({ country: 'ZZ', date: '2026-01-01' }), (e) => e.code === 'unknown_country');
  assert.throws(() => g.check({ country: 'DE', date: '2040-01-01' }), (e) => e.code === 'year_not_covered');
  assert.throws(() => g.sla({ country: 'DE', start: '2026-12-23T16:00', hours: 1, timezone: 'Mars/Base' }), (e) => e.code === 'invalid_timezone');
});
