import { Actor } from 'apify';
import { runQuery } from './ops.js';

await Actor.init();
const input = (await Actor.getInput()) || {};
const queries = Array.isArray(input.queries) ? input.queries.slice(0, 10000) : [];
if (!queries.length) await Actor.fail('Input "queries" must be a non-empty array.');

// Key priority: user's own key in input > built-in key in the HABIL_API_KEY env var (set as a
// Secret environment variable in Apify Console) > public demo key (20 req/min per IP).
const userKey = typeof input.apiKey === 'string' ? input.apiKey.trim() : '';
const envKey = (process.env.HABIL_API_KEY || '').trim();
const key = userKey || envKey || 'demo';
const keySource = userKey ? 'input' : envKey ? 'env' : 'demo';
if (keySource === 'demo') {
  console.warn('No HABIL_API_KEY configured: falling back to the public demo key (20 requests/minute). Large batches may be rate-limited.');
} else {
  console.log(`Using Hàbil API key from ${keySource === 'input' ? 'Actor input' : 'the HABIL_API_KEY environment variable'}.`);
}

let ok = 0;
let stoppedByLimit = false;
for (const q of queries) {
  const row = await runQuery(q, key, { flatten: input.flatten !== false });
  if (row.ok) {
    // Charge for the successful result first; stop before delivering results the user did not pay for.
    const charge = await Actor.charge({ eventName: 'query-result' }).catch((e) => {
      console.warn(`Charging skipped: ${e?.message || e}`);
      return null;
    });
    // The SDK charges one event past the user's max-cost-per-run so the platform stops the run
    // (chargedCount 1, limit reached): deliver that last charged result. If nothing could be
    // charged (chargedCount 0), don't deliver an unpaid result.
    const unpaid = charge?.eventChargeLimitReached && charge.chargedCount === 0;
    if (!unpaid) {
      ok++;
      await Actor.pushData(row);
    }
    if (charge?.eventChargeLimitReached) {
      stoppedByLimit = true;
      break;
    }
    continue;
  }
  await Actor.pushData(row); // failed queries are free
}
console.log(`Done: ${ok} succeeded, ${queries.length} queries in input.${stoppedByLimit ? ' Stopped: maximum cost per run reached.' : ''}`);
await Actor.exit();
