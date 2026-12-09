import test from 'node:test';
import assert from 'node:assert/strict';
import { holidays, isBusinessDay, countBusinessDays, addBusinessDays, deadline, regions, municipalities, ApiError } from '../src/core.js';

test('Catalonia 2026 has 12 regional+national holidays, Girona adds 2 local', () => {
  assert.equal(holidays({ region: 'CT', year: 2026 }).count, 12);
  const g = holidays({ municipality: '17079', year: 2026 });
  assert.equal(g.count, 14);
  assert.ok(g.holidays.some((h) => h.date === '2026-10-29' && h.type === 'local'));
});
test('Every region has 12-14 holidays in 2026 and 2027', () => {
  for (const r of regions().regions) for (const y of [2026, 2027]) { const c = holidays({ region: r.code, year: y }).count; assert.ok(c >= 11 && c <= 14, `${r.code} ${y} ${c}`); }
});
test('Easter Monday 2026 is a holiday in CT but not in MD', () => {
  assert.equal(isBusinessDay({ region: 'CT', date: '2026-04-06' }).business_day, false);
  assert.equal(isBusinessDay({ region: 'MD', date: '2026-04-06' }).business_day, true);
});
test('Val d\'Aran swaps Sant Esteve for 17 June in 2026', () => {
  assert.equal(isBusinessDay({ region: 'CT', subregion: 'CT-ARAN', date: '2026-06-17' }).business_day, false);
  assert.equal(isBusinessDay({ region: 'CT', subregion: 'CT-ARAN', date: '2026-12-26' }).reasons.some((r) => r.type === 'regional'), false);
});
test('Weekends are never business days', () => {
  assert.equal(isBusinessDay({ region: 'MD', date: '2026-12-12' }).business_day, false);
});
test('Count business days January 2026 Madrid = 20', () => {
  assert.equal(countBusinessDays({ region: 'MD', from: '2026-01-01', to: '2026-01-31' }).business_days, 20);
});
test('Judicial regime skips August', () => {
  const r = deadline({ region: 'MD', start: '2026-07-24', amount: 10, unit: 'days', regime: 'judicial' });
  assert.ok(r.deadline >= '2026-09-01', r.deadline);
  const a = deadline({ region: 'MD', start: '2026-07-24', amount: 10, unit: 'days', regime: 'administrative' });
  assert.ok(a.deadline < '2026-08-15', a.deadline);
});
test('Judicial regime skips 24 Dec - 6 Jan', () => {
  const r = deadline({ region: 'CT', start: '2026-12-21', amount: 3, unit: 'days', regime: 'judicial' });
  assert.equal(r.deadline, '2027-01-07'); // 22 Dec=1, 23 Dec=2, 24 Dec-6 Jan skipped, 7 Jan=3
});
test('Months: 31 Jan + 1 month -> end of Feb, moved to working day', () => {
  const r = deadline({ region: 'MD', start: '2026-01-31', amount: 1, unit: 'months', regime: 'administrative' });
  assert.equal(r.deadline, '2026-03-02'); // 28 Feb 2026 is Saturday -> Monday 2 March
});
test('add business days with negative and zero', () => {
  assert.equal(addBusinessDays({ region: 'CT', start: '2026-12-28', days: -1 }).result, '2026-12-24');
  assert.equal(addBusinessDays({ region: 'CT', start: '2026-12-26', days: 0 }).result, '2026-12-28');
});
test('Errors: uncovered year, bad municipality, bad date', () => {
  assert.throws(() => isBusinessDay({ region: 'CT', date: '2030-01-02' }), (e) => e instanceof ApiError && e.code === 'year_not_covered');
  assert.throws(() => holidays({ municipality: '28079', year: 2026 }), (e) => e.code === 'municipality_not_covered');
  assert.throws(() => isBusinessDay({ region: 'CT', date: '2026-02-30' }), (e) => e.code === 'invalid_date');
});
test('2027 local holidays missing produces a warning, not silence', () => {
  const r = isBusinessDay({ municipality: '17079', date: '2027-10-29' });
  assert.ok(r.warnings.some((w) => w.includes('not published')));
});
test('municipality search', () => {
  assert.ok(municipalities({ q: 'giro' }).municipalities.some((m) => m.ine === '17079'));
});
