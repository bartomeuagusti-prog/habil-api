import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

class FakeKV { constructor() { this.m = new Map(); } async get(k, t) { const v = this.m.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; } async put(k, v) { this.m.set(k, v); } async delete(k) { this.m.delete(k); } async list() { return { keys: [] }; } }
const env = { KV: new FakeKV(), ADMIN_TOKEN: 'adm', RAPIDAPI_PROXY_SECRET: 'rps' };
const ctx = { waitUntil: (p) => p };
const H = { 'x-rapidapi-proxy-secret': 'rps' };
const call = (path, init = {}) => worker.fetch(new Request('https://x.test' + path, init), env, ctx);
const rpc = (body, headers = {}) => call('/mcp', { method: 'POST', headers: { 'content-type': 'application/json', ...H, ...headers }, body: JSON.stringify(body) });
const M = (v = '2026-07-28') => ({ 'io.modelcontextprotocol/protocolVersion': v, 'io.modelcontextprotocol/clientCapabilities': {} });

test('v2 REST routes', async () => {
  const c = await (await call('/v2/countries')).json();
  assert.ok(c.count >= 240);
  assert.equal((await call('/v2/holidays?country=DE&year=2027')).status, 401);
  const h = await (await call('/v2/holidays?country=US&year=2026', { headers: H })).json();
  assert.ok(h.holidays.some((x) => x.date === '2026-11-26'));
  const a = await (await call('/v2/business-days/add?country=FR&start=2026-12-24&days=1', { headers: H })).json();
  assert.equal(a.result, '2026-12-28');
  const s = await (await call('/v2/sla?country=DE&start=2026-12-23T16:00&hours=4&timezone=Europe/Berlin', { headers: H })).json();
  assert.equal(s.due, '2026-12-24T12:00:00+01:00');
  const e = await call('/v2/holidays?country=ZZ&year=2026', { headers: H });
  assert.equal(e.status, 404); assert.equal((await e.json()).error.code, 'unknown_country');
  // Spain v1 still works
  assert.equal((await call('/v1/deadlines?start=2026-07-24&amount=10&regime=judicial&municipality=17079', { headers: H })).status, 200);
});

test('SEO pages and sitemap', async () => {
  const r = await call('/holidays/de/2027');
  assert.equal(r.status, 200); const t = await r.text();
  assert.match(t, /Public holidays in Germany 2027/); assert.match(t, /python-holidays/); assert.match(t, /application\/ld\+json/);
  assert.equal((await call('/holidays/de/2027/by')).status, 200);
  assert.equal((await call('/holidays/zz/2027')).status, 404);
  assert.equal((await call('/holidays/de')).status, 302);
  assert.equal((await call('/holidays')).status, 200);
  const sm = await (await call('/sitemap.xml')).text();
  assert.ok((sm.match(/<loc>/g) || []).length > 1500);
  const sj = await (await call('/server.json')).json();
  assert.equal(sj.remotes[0].type, 'streamable-http');
  const spec = await (await call('/openapi.json')).json();
  assert.ok(spec.paths['/v2/sla']);
});

test('MCP legacy handshake', async () => {
  const i = await (await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } })).json();
  assert.equal(i.result.protocolVersion, '2025-06-18'); assert.ok(i.result.capabilities.tools);
  assert.equal((await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202);
  const l = await (await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).json();
  assert.equal(l.result.tools.length, 7);
  const c = await (await rpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'is_business_day', arguments: { country: 'US', date: '2026-11-26' } } })).json();
  assert.equal(c.result.structuredContent.business_day, false);
  const bad = await (await rpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'get_holidays', arguments: { country: 'ZZ', year: 2026 } } })).json();
  assert.equal(bad.result.isError, true);
  const sp = await (await rpc({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'spain_legal_deadline', arguments: { start: '2026-07-24', amount: 10, regime: 'judicial', municipality: '17079' } } })).json();
  assert.equal(sp.result.structuredContent.deadline, '2026-09-07');
  assert.equal((await call('/mcp')).status, 405);
});

test('MCP 2026-07-28 modern requests', async () => {
  const d = await (await rpc({ jsonrpc: '2.0', id: 1, method: 'server/discover', params: { _meta: M() } }, { 'mcp-protocol-version': '2026-07-28' })).json();
  assert.ok(d.result.supportedVersions.includes('2026-07-28')); assert.equal(d.result.resultType, 'complete'); assert.equal(typeof d.result.ttlMs, 'number');
  const c = await (await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { _meta: M(), name: 'sla_deadline', arguments: { country: 'DE', start: '2026-12-23T16:00', hours: 4, timezone: 'Europe/Berlin' } } }, { 'mcp-protocol-version': '2026-07-28' })).json();
  assert.equal(c.result.structuredContent.due, '2026-12-24T12:00:00+01:00');
  const mm = await rpc({ jsonrpc: '2.0', id: 3, method: 'tools/list', params: { _meta: M() } }, { 'mcp-protocol-version': '2025-06-18' });
  assert.equal(mm.status, 400); assert.equal((await mm.json()).error.code, -32020);
  const uv = await rpc({ jsonrpc: '2.0', id: 4, method: 'tools/list', params: { _meta: M('2099-01-01') } }, { 'mcp-protocol-version': '2099-01-01' });
  assert.equal(uv.status, 400); assert.equal((await uv.json()).error.code, -32022);
});

test('MCP without key uses demo tier', async () => {
  const r = await call('/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'add_business_days', arguments: { country: 'GB', subdivision: 'ENG', start: '2026-12-24', days: 2 } } }) });
  const j = await r.json(); assert.equal(j.result.isError, undefined); assert.equal(j.result.structuredContent.result, '2026-12-30');
});
