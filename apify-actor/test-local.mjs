// Offline smoke-test of the wrapper logic against the live API (no Apify account needed).
import { runQuery } from './src/ops.js';
const qs = [
  { operation: 'check', country: 'US', date: '2026-11-26' },
  { operation: 'sla', country: 'DE', start: '2026-12-23T16:00', hours: 4, timezone: 'Europe/Berlin' },
  { operation: 'count', country: 'GB', subdivision: 'ENG', from: '2026-12-01', to: '2026-12-31' },
  { operation: 'spain_deadline', start: '2026-07-24', amount: 10, regime: 'judicial', municipality: '17079' },
  { operation: 'nope' },
];
for (const q of qs) { const r = await runQuery(q, 'demo'); console.log(q.operation, r.ok, r.business_day ?? r.due ?? r.business_days ?? r.deadline ?? r.error); }
