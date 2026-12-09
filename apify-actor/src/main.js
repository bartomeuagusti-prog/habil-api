import { Actor } from 'apify';
import { runQuery } from './ops.js';

await Actor.init();
const input = (await Actor.getInput()) || {};
const queries = Array.isArray(input.queries) ? input.queries.slice(0, 10000) : [];
if (!queries.length) await Actor.fail('Input "queries" must be a non-empty array.');
const key = input.apiKey || process.env.HABIL_API_KEY || 'demo';
let ok = 0;
for (const q of queries) {
  const row = await runQuery(q, key, { flatten: input.flatten !== false });
  await Actor.pushData(row);
  if (row.ok) { ok++; await Actor.charge({ eventName: 'query-result' }).catch(() => {}); }
}
console.log(`Done: ${ok}/${queries.length} queries succeeded.`);
await Actor.exit();
