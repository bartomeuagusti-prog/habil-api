export const BASE = process.env.HABIL_BASE || 'https://habil-api.mute-bush-e248.workers.dev';
export const OPS = { holidays: '/v2/holidays', check: '/v2/business-days/check', count: '/v2/business-days/count', add: '/v2/business-days/add', sla: '/v2/sla', spain_deadline: '/v1/deadlines' };
export async function runQuery(q, key, { flatten = true, fetchFn = fetch } = {}) {
  const { operation, ...params } = q || {};
  const path = OPS[operation];
  if (!path) return { operation, ok: false, error: `unknown operation; use one of ${Object.keys(OPS).join(', ')}` };
  if (flatten && operation === 'count') params.verbose = 'false';
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)]));
  const r = await fetchFn(`${BASE}${path}?${qs}`, { headers: { 'x-api-key': key, 'user-agent': 'habil-apify-actor/0.2' } });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) return { operation, ok: false, ...params, error: body.error ? `${body.error.code}: ${body.error.message}` : `HTTP ${r.status}` };
  return { operation, ok: true, ...params, ...body };
}
