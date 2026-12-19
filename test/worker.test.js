import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

class FakeKV { constructor() { this.m = new Map(); } async get(k, t) { const v = this.m.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; } async put(k, v) { this.m.set(k, v); } async delete(k) { this.m.delete(k); } async list({ prefix }) { return { keys: [...this.m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } }
const env = { KV: new FakeKV(), ADMIN_TOKEN: 'adm', RAPIDAPI_PROXY_SECRET: 'rps' };
const ctx = { waitUntil: (p) => p };
const call = (path, init = {}) => worker.fetch(new Request('https://x.test' + path, init), env, ctx);

test('landing pages and spec', async () => {
  for (const p of ['/', '/es', '/ca', '/docs', '/legal', '/es/legal', '/ca/legal', '/privacy', '/es/privacy', '/ca/privacy']) assert.equal((await call(p)).status, 200);
  const spec = await (await call('/openapi.json')).json();
  assert.equal(spec.openapi, '3.0.3');
});
test('legal pages carry the operator identity', async () => {
  for (const p of ['/legal', '/es/legal', '/ca/legal', '/privacy', '/es/privacy', '/ca/privacy']) {
    const h = await (await call(p)).text();
    assert.ok(h.includes('CHEFANDVIP SL') && h.includes('B-55304117') && h.includes('Gran Via de Jaume I, 22'), p);
  }
  for (const p of ['/', '/es', '/ca', '/docs']) assert.ok((await (await call(p)).text()).includes('B-55304117'), p);
});
test('auth required, demo works', async () => {
  assert.equal((await call('/v1/holidays?region=CT&year=2026')).status, 401);
  const r = await call('/v1/holidays?region=CT&year=2026', { headers: { 'x-api-key': 'demo' } });
  assert.equal(r.status, 200); assert.equal((await r.json()).count, 12);
});
test('free key lifecycle and quota header', async () => {
  const r = await call('/v1/keys', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', accept_terms: true }) });
  assert.equal(r.status, 201); const { api_key } = await r.json();
  const q = await call('/v1/business-days/check?date=2026-10-29&municipality=17079', { headers: { 'x-api-key': api_key } });
  assert.equal(q.status, 200); assert.equal(q.headers.get('x-quota-remaining'), '999');
  assert.equal((await q.json()).business_day, false);
  assert.equal((await call('/v1/keys', { method: 'DELETE', headers: { 'x-api-key': api_key } })).status, 200);
  assert.equal((await call('/v1/regions')).status, 200);
});
test('terms required, rapidapi secret, admin key', async () => {
  assert.equal((await call('/v1/keys', { method: 'POST', body: JSON.stringify({ email: 'a@b.co' }) })).status, 400);
  assert.equal((await call('/v1/deadlines?start=2026-01-31&amount=1&unit=months&region=MD', { headers: { 'x-rapidapi-proxy-secret': 'rps' } })).status, 200);
  const k = await call('/admin/keys', { method: 'POST', headers: { authorization: 'Bearer adm' }, body: JSON.stringify({ plan: 'pro', email: 'c@d.co' }) });
  assert.equal(k.status, 201);
  assert.equal((await call('/admin/stats')).status, 401);
});
test('errors are JSON with codes', async () => {
  const r = await call('/v1/business-days/check?date=2031-01-01&region=CT', { headers: { 'x-api-key': 'demo' } });
  assert.equal(r.status, 422); assert.equal((await r.json()).error.code, 'year_not_covered');
});
test('admin rejects wrong tokens', async () => {
  assert.equal((await call('/admin/stats', { headers: { authorization: 'Bearer nope' } })).status, 401);
  assert.equal((await call('/admin/stats', { headers: { authorization: 'Bearer ad' } })).status, 401);
  assert.equal((await call('/admin/stats', { headers: { authorization: 'Bearer adm' } })).status, 200);
});
test('security headers on HTML, JSON, MCP and CORS preflight', async () => {
  const check = (r, { html = false, cors = false } = {}) => {
    assert.equal(r.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(r.headers.get('x-frame-options'), 'DENY');
    assert.equal(r.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(r.headers.get('permissions-policy'));
    if (html) assert.ok((r.headers.get('content-security-policy') || '').includes("frame-ancestors 'none'"));
    else assert.equal(r.headers.get('content-security-policy'), null);
    if (cors) assert.equal(r.headers.get('access-control-allow-origin'), '*');
  };
  check(await call('/'), { html: true });
  const docs = await call('/docs'); check(docs, { html: true });
  assert.ok(docs.headers.get('content-security-policy').includes('https://cdn.redoc.ly'));
  check(await call('/health'), { cors: true });
  check(await call('/v1/holidays?region=CT&year=2026', { headers: { 'x-api-key': 'demo' } }), { cors: true });
  const pre = await call('/v1/holidays', { method: 'OPTIONS' });
  assert.equal(pre.status, 204); check(pre, { cors: true });
  const mcp = await call('/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }) });
  assert.equal(mcp.status, 200); check(mcp, { cors: true });
});
