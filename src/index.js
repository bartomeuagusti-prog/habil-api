import * as core from './core.js';
import { openapi } from './openapi.js';
import { PLANS, DEMO_KEY } from './plans.js';
import { landing, docsPage } from './pages.js';
import { legalPage } from './legal.js';
import * as glob from './global.js';
import { handleMcp } from './mcp.js';
import { holidaysIndex, countryYear, sitemapUrls } from './seo.js';
import * as billing from './stripe.js';
import { safeEq } from './safe-eq.js';

const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-api-key, authorization', 'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS' };
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...CORS, ...extra } });
const html = (body) => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
const err = (status, code, message, extra = {}) => json({ error: { code, message } }, status, extra);

// Applied to every Worker response. Existing headers (CORS, cache-control,
// checkout no-referrer) are left intact so JSON/MCP clients keep working.
const SECURITY_HEADERS = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};
// Inline scripts/styles are required by the landing, legal, SEO and checkout pages.
const HTML_CSP = "default-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'";
// /docs loads ReDoc from cdn.redoc.ly (script, logo, blob workers, optional Google Fonts).
const DOCS_CSP = "default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.redoc.ly; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://cdn.redoc.ly; connect-src 'self'; worker-src 'self' blob:";

function withSecurity(res, path) {
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) if (!headers.has(k)) headers.set(k, v);
  const ct = (headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html') && !headers.has('content-security-policy')) headers.set('content-security-policy', path === '/docs' ? DOCS_CSP : HTML_CSP);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

async function sha256(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
function newKey() { const b = crypto.getRandomValues(new Uint8Array(24)); return 'hbl_' + [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); }
const month = () => new Date().toISOString().slice(0, 7);

// Per-isolate state (best effort; Workers may run many isolates)
const keyCache = new Map(); // hash -> {rec, at}
const minute = new Map(); // id -> {m, n}
const usage = new Map(); // hash -> {month, base, delta, flushedAt}

function perMinute(id, limit) {
  const m = Math.floor(Date.now() / 60000); const e = minute.get(id);
  if (!e || e.m !== m) { minute.set(id, { m, n: 1 }); return true; }
  e.n++; return e.n <= limit;
}

async function loadKey(env, hash) {
  const c = keyCache.get(hash);
  if (c && Date.now() - c.at < 60000) return c.rec;
  const rec = env.KV ? await env.KV.get(`key:${hash}`, 'json') : null;
  keyCache.set(hash, { rec, at: Date.now() });
  return rec;
}

async function countUsage(env, ctx, hash, plan) {
  const mo = month(); let u = usage.get(hash);
  if (!u || u.month !== mo) { const base = Number((env.KV && (await env.KV.get(`usage:${hash}:${mo}`))) || 0); u = { month: mo, base, delta: 0, flushedAt: Date.now() }; usage.set(hash, u); }
  const used = u.base + u.delta;
  if (plan.monthly && used >= plan.monthly) return { ok: false, used };
  u.delta++;
  if (env.KV && (Date.now() - u.flushedAt > 60000 || u.delta >= 200)) {
    const d = u.delta; u.flushedAt = Date.now();
    ctx.waitUntil((async () => { const cur = Number((await env.KV.get(`usage:${hash}:${mo}`)) || 0); await env.KV.put(`usage:${hash}:${mo}`, String(cur + d), { expirationTtl: 60 * 60 * 24 * 70 }); u.base = cur + d; u.delta -= d; })());
  }
  return { ok: true, used: used + 1 };
}

async function authenticate(req, env, ctx, url) {
  const ip = req.headers.get('cf-connecting-ip') || 'local';
  if (env.RAPIDAPI_PROXY_SECRET && req.headers.get('x-rapidapi-proxy-secret') === env.RAPIDAPI_PROXY_SECRET) return { plan: PLANS.rapidapi, planId: 'rapidapi', id: 'rapidapi:' + (req.headers.get('x-rapidapi-user') || ip) };
  let key = req.headers.get('x-api-key') || (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '') || url.searchParams.get('api_key');
  if (!key && url.pathname === '/mcp') key = DEMO_KEY;
  if (!key) return { error: err(401, 'missing_api_key', 'Send your key in the X-API-Key header. Get a free key at /#get-key, or try with the key `demo` (20 requests/minute).') };
  if (key === DEMO_KEY) {
    if (!perMinute('demo:' + ip, PLANS.demo.perMinute)) return { error: err(429, 'rate_limited', 'Demo key limit: 20 requests per minute per IP. Get a free key for more.', { 'retry-after': '60' }) };
    return { plan: PLANS.demo, planId: 'demo', id: 'demo' };
  }
  const hash = await sha256(key);
  const rec = await loadKey(env, hash);
  if (!rec || rec.disabled) return { error: err(401, 'invalid_api_key', 'Unknown or disabled API key.') };
  const plan = PLANS[rec.plan] || PLANS.free;
  if (!perMinute(hash, plan.perMinute)) return { error: err(429, 'rate_limited', `Rate limit: ${plan.perMinute} requests per minute on the ${plan.name} plan.`, { 'retry-after': '60' }) };
  const u = await countUsage(env, ctx, hash, plan);
  if (!u.ok) return { error: err(429, 'quota_exceeded', `Monthly quota of ${plan.monthly} requests reached on the ${plan.name} plan. Upgrade at /#pricing.`) };
  return { plan, planId: rec.plan, id: hash, used: u.used, rec };
}

async function readJson(req) { try { return await req.json(); } catch { return null; } }
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

async function createKey(req, env) {
  const body = await readJson(req);
  if (!body || !EMAIL.test(String(body.email || ''))) return err(400, 'invalid_email', 'A valid `email` is required.');
  if (body.accept_terms !== true) return err(400, 'terms_not_accepted', 'Set `accept_terms` to true to accept the terms and privacy policy at /legal.');
  const ip = req.headers.get('cf-connecting-ip') || 'local';
  if (!perMinute('signup:' + ip, 3)) return err(429, 'rate_limited', 'Too many key requests, try again in a minute.');
  const day = new Date().toISOString().slice(0, 10);
  const ipKey = `signup:${await sha256(ip)}:${day}`;
  const n = Number((await env.KV.get(ipKey)) || 0);
  if (n >= 5) return err(429, 'rate_limited', 'Maximum 5 free keys per day from one network.');
  const key = newKey(); const hash = await sha256(key);
  await env.KV.put(`key:${hash}`, JSON.stringify({ plan: 'free', email: String(body.email).toLowerCase().slice(0, 320), created: new Date().toISOString() }));
  await env.KV.put(ipKey, String(n + 1), { expirationTtl: 172800 });
  return json({ api_key: key, plan: 'free', monthly_requests: PLANS.free.monthly, note: 'Store this key now: it is shown only once. Send it in the X-API-Key header.' }, 201);
}

async function waitlist(req, env) {
  const body = await readJson(req);
  if (!body || !EMAIL.test(String(body.email || ''))) return err(400, 'invalid_email', 'A valid `email` is required.');
  if (body.consent !== true) return err(400, 'consent_required', 'Set `consent` to true: we will only e-mail you about paid-plan availability for Hàbil API.');
  const plan = ['starter', 'pro', 'business', 'enterprise'].includes(body.plan) ? body.plan : 'pro';
  const ip = req.headers.get('cf-connecting-ip') || 'local';
  if (!perMinute('wl:' + ip, 3)) return err(429, 'rate_limited', 'Too many requests.');
  const h = await sha256(String(body.email).toLowerCase());
  await env.KV.put(`waitlist:${h}`, JSON.stringify({ email: String(body.email).toLowerCase().slice(0, 320), plan, use_case: String(body.use_case || '').slice(0, 500), at: new Date().toISOString() }));
  return json({ ok: true, message: 'Thanks! You will get one e-mail when paid plans open. Reply to it to unsubscribe and be deleted.' }, 201);
}

async function admin(req, env, url) {
  const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.ADMIN_TOKEN || !safeEq(tok, env.ADMIN_TOKEN)) return err(401, 'unauthorized', 'Admin token required.');
  if (url.pathname === '/admin/keys' && req.method === 'POST') {
    const b = (await readJson(req)) || {};
    if (!PLANS[b.plan] || ['demo', 'rapidapi'].includes(b.plan)) return err(400, 'invalid_plan', 'plan must be free, starter, pro or business');
    const key = newKey(); const hash = await sha256(key);
    await env.KV.put(`key:${hash}`, JSON.stringify({ plan: b.plan, email: b.email || null, note: b.note || null, created: new Date().toISOString() }));
    return json({ api_key: key, plan: b.plan }, 201);
  }
  if (url.pathname === '/admin/stats') {
    const count = async (prefix) => { let n = 0; let cursor; do { const r = await env.KV.list({ prefix, cursor }); n += r.keys.length; cursor = r.list_complete ? undefined : r.cursor; } while (cursor); return n; };
    return json({ keys: await count('key:'), waitlist: await count('waitlist:') });
  }
  return err(404, 'not_found', 'Unknown admin route.');
}

export function mcpServerJson(base) {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json',
    name: 'io.github.bartomeuagusti-prog/habil',
    title: 'Hàbil — holidays, business days & SLA deadlines',
    description: 'Holidays, business days & SLA deadlines for 250 countries, 70+ markets and Spanish legal deadlines.',
    version: '0.2.0',
    websiteUrl: base + '/',
    remotes: [{ type: 'streamable-http', url: base + '/mcp', headers: [{ name: 'X-API-Key', description: 'Hàbil API key (free at ' + base + '/#get-key). Without it the server uses the rate-limited demo tier.', isRequired: false, isSecret: true }] }],
  };
}

const deps = { newKey, sha256, json, err, forget: (h) => keyCache.delete(h) };

const ROUTES = {
  '/v1/holidays': core.holidays,
  '/v1/business-days/check': core.isBusinessDay,
  '/v1/business-days/count': core.countBusinessDays,
  '/v1/business-days/add': core.addBusinessDays,
  '/v1/deadlines': core.deadline,
  '/v2/holidays': glob.holidays,
  '/v2/business-days/check': glob.check,
  '/v2/business-days/count': glob.count,
  '/v2/business-days/add': glob.add,
  '/v2/sla': glob.sla,
};

async function route(req, env, ctx) {
    const url = new URL(req.url);
    const base = `${url.protocol}//${url.host}`;
    const p = url.pathname.replace(/\/+$/, '') || '/';
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      if (p === '/' || p === '/es' || p === '/ca') return html(landing(p === '/' ? 'en' : p.slice(1), base, billing.paymentLinks(env, { preview: url.searchParams.get('preview') === 'billing' }), url.searchParams.get('preview') === 'billing'));
      const co = /^\/checkout\/(starter|pro|business)$/.exec(p);
      if (co) {
        const link = billing.paymentLinks(env, { preview: url.searchParams.get('preview') === 'billing' })[co[1]];
        if (!link) return Response.redirect(`${base}/#waitlist`, 302);
        const lu = new URL(link); const em = url.searchParams.get('email');
        if (em && EMAIL.test(em)) lu.searchParams.set('prefilled_email', em);
        return Response.redirect(lu.toString(), 303);
      }
      if (p === '/checkout/success') {
        if (!env.KV) return err(503, 'billing_disabled', 'Billing is not configured.');
        const r = await billing.successPage(url, env, deps);
        return new Response(billing.successHtml(r), { status: r.status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex' } });
      }
      if (p === '/stripe/webhook' && req.method === 'POST') return await billing.handleWebhook(req, env, deps);
      if (p === '/docs') return html(docsPage(base));
      const lg = /^(?:\/(es|ca))?\/(legal|privacy)$/.exec(p);
      if (lg) return html(legalPage(lg[1] || 'en', lg[2], base));
      if (p === '/openapi.json') return json(openapi(base));
      if (p === '/robots.txt') return new Response(`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`, { headers: { 'content-type': 'text/plain' } });
      if (p === '/sitemap.xml') return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapUrls().map((x) => `<url><loc>${base}${x}</loc></url>`).join('')}</urlset>`, { headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=86400' } });
      if (p === '/holidays') return html(holidaysIndex(base));
      const seo = /^\/holidays\/([a-z]{2})(?:\/(\d{4}))?(?:\/([a-z0-9-]{1,12}))?$/i.exec(p);
      if (seo) {
        if (!seo[2]) return Response.redirect(`${base}/holidays/${seo[1].toLowerCase()}/${new Date().getUTCFullYear()}`, 302);
        const page = countryYear(base, seo[1], Number(seo[2]), seo[3]);
        return page ? html(page) : new Response('Not found', { status: 404 });
      }
      if (p === '/mcp') return await handleMcp(req, async (r) => { const a = await authenticate(r, env, ctx, new URL(r.url)); if (a.error) { const b = await a.error.json(); return { error: b.error.message }; } return { ok: true }; });
      if (p === '/.well-known/mcp/server.json' || p === '/server.json') return json(mcpServerJson(base));
      if (p === '/v2/countries') return json(glob.countries());
      if (p === '/health') return json({ status: 'ok', covered_years: core.coveredYears(), time: new Date().toISOString() });
      if (p === '/v1/regions') return json(core.regions());
      if (p === '/v1/municipalities') return json(core.municipalities(Object.fromEntries(url.searchParams)));
      if (p === '/v1/keys' && req.method === 'POST') return await createKey(req, env);
      if (p === '/v1/waitlist' && req.method === 'POST') return await waitlist(req, env);
      if (p.startsWith('/admin/')) return await admin(req, env, url);
      const fn = ROUTES[p];
      if (!fn && p !== '/v1/usage' && !(p === '/v1/keys' && req.method === 'DELETE')) return err(404, 'not_found', `No route ${p}. See ${base}/docs`);
      if (req.method !== 'GET' && fn) return err(405, 'method_not_allowed', 'Use GET.');
      const auth = await authenticate(req, env, ctx, url);
      if (auth.error) return auth.error;
      if (p === '/v1/usage') return json({ plan: auth.planId, monthly_quota: auth.plan.monthly, used_this_month_approx: auth.used ?? null, per_minute: auth.plan.perMinute });
      if (p === '/v1/keys') {
        if (!auth.rec) return err(400, 'not_deletable', 'Only personal keys can be deleted.');
        await env.KV.delete(`key:${auth.id}`); keyCache.delete(auth.id);
        return json({ ok: true, message: 'Your key and the e-mail stored with it were deleted.' });
      }
      const result = fn(Object.fromEntries(url.searchParams));
      const headers = { 'x-plan': auth.planId };
      if (auth.plan.monthly) headers['x-quota-remaining'] = String(Math.max(0, auth.plan.monthly - (auth.used || 0)));
      return json(result, 200, headers);
    } catch (e) {
      if (e instanceof core.ApiError) return err(e.status, e.code, e.message);
      console.error(e);
      return err(500, 'internal_error', 'Unexpected error.');
    }
}

export default {
  async fetch(req, env, ctx) {
    const p = new URL(req.url).pathname.replace(/\/+$/, '') || '/';
    return withSecurity(await route(req, env, ctx), p);
  },
};
