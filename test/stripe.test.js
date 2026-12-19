import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { verifySignature, signPayload } from '../src/stripe.js';

class FakeKV { constructor() { this.m = new Map(); } async get(k, t) { const v = this.m.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; } async put(k, v) { this.m.set(k, v); } async delete(k) { this.m.delete(k); } async list({ prefix }) { return { keys: [...this.m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } }
const WHSEC = 'whsec_test_secret';
const LINKS = { STRIPE_LINK_STARTER: 'https://buy.stripe.com/test_a', STRIPE_LINK_PRO: 'https://buy.stripe.com/test_b', STRIPE_LINK_BUSINESS: 'https://buy.stripe.com/test_c' };
const mk = (extra = {}) => ({ KV: new FakeKV(), ADMIN_TOKEN: 'adm', ...extra });
const ctx = { waitUntil: (p) => p };
const call = (env, path, init = {}) => worker.fetch(new Request('https://x.test' + path, init), env, ctx);
async function hook(env, evt, { secret = WHSEC, t = Math.floor(Date.now() / 1000) } = {}) {
  const body = JSON.stringify(evt);
  const sig = await signPayload(secret, t, body);
  return call(env, '/stripe/webhook', { method: 'POST', body, headers: { 'stripe-signature': `t=${t},v1=${sig}` } });
}
const session = (id, plan = 'pro', sub = 'sub_123') => ({ id, object: 'checkout.session', mode: 'subscription', status: 'complete', payment_status: 'paid', metadata: { plan }, customer: 'cus_1', subscription: sub, customer_details: { email: 'Buyer@Example.com' }, livemode: false });
const evt = (id, type, object) => ({ id, type, data: { object } });

test('signature verification', async () => {
  const t = Math.floor(Date.now() / 1000); const sig = await signPayload(WHSEC, t, 'x');
  assert.equal(await verifySignature('x', `t=${t},v1=${sig}`, WHSEC), true);
  assert.equal(await verifySignature('y', `t=${t},v1=${sig}`, WHSEC), false);
  assert.equal(await verifySignature('x', `t=${t - 1000},v1=${await signPayload(WHSEC, t - 1000, 'x')}`, WHSEC), false);
  assert.equal(await verifySignature('x', `t=${t},v1=${sig}`, 'whsec_other'), false);
  assert.equal(await verifySignature('x', null, WHSEC), false);
});

test('billing disabled: site works, checkout falls back to waitlist, webhook 503', async () => {
  const env = mk();
  const h = await (await call(env, '/')).text();
  assert.ok(!h.includes('/checkout/pro')); assert.ok(h.includes('Paid plans open soon'));
  const r = await call(env, '/checkout/pro'); assert.equal(r.status, 302); assert.ok(r.headers.get('location').endsWith('/#waitlist'));
  assert.equal((await call(env, '/stripe/webhook', { method: 'POST', body: '{}' })).status, 503);
});

test('test-mode links are hidden from the public, shown with ?preview=billing', async () => {
  const env = mk(LINKS);
  const pub = await (await call(env, '/')).text();
  assert.ok(!pub.includes('/checkout/pro') && pub.includes('Paid plans open soon'));
  assert.ok((await call(env, '/checkout/pro')).headers.get('location').endsWith('/#waitlist'));
  for (const p of ['/', '/es', '/ca']) { const h = await (await call(env, p + '?preview=billing')).text(); assert.ok(h.includes('href="/checkout/starter?preview=billing"') && h.includes('href="/checkout/business?preview=billing"'), p); }
  const r = await call(env, '/checkout/business?preview=billing&email=a@b.co'); assert.equal(r.status, 303);
  assert.equal(r.headers.get('location'), 'https://buy.stripe.com/test_c?prefilled_email=a%40b.co');
  assert.equal((await call(env, '/checkout/enterprise')).status, 404);
});

test('live links are public', async () => {
  const env = mk({ STRIPE_LINK_STARTER: 'https://buy.stripe.com/aaa', STRIPE_LINK_PRO: 'https://buy.stripe.com/bbb', STRIPE_LINK_BUSINESS: 'https://buy.stripe.com/ccc' });
  const h = await (await call(env, '/ca')).text();
  assert.ok(h.includes('href="/checkout/pro"') && h.includes('Subscriure') && !h.includes('obren aviat'));
  assert.equal((await call(env, '/checkout/pro')).headers.get('location'), 'https://buy.stripe.com/bbb');
});

test('webhook rejects bad signatures', async () => {
  const env = mk({ ...LINKS, STRIPE_WEBHOOK_SECRET: WHSEC });
  assert.equal((await hook(env, evt('evt_1', 'checkout.session.completed', session('cs_test_aaaaaaaaaaaa')), { secret: 'whsec_wrong' })).status, 400);
  assert.equal((await call(env, '/stripe/webhook', { method: 'POST', body: '{}' })).status, 400);
  assert.equal(env.KV.m.size, 0);
});

test('paid checkout -> key shown once, works with plan quota; idempotent; downgrade on cancel', async () => {
  const env = mk({ ...LINKS, STRIPE_WEBHOOK_SECRET: WHSEC });
  const sid = 'cs_test_bbbbbbbbbbbbbbbb';
  // success page before webhook: pending
  let page = await call(env, `/checkout/success?session_id=${sid}`);
  assert.equal(page.status, 200); assert.ok((await page.text()).includes('Confirming'));
  let r = await hook(env, evt('evt_2', 'checkout.session.completed', session(sid)));
  assert.equal((await r.json()).result, 'key_created');
  // replay same event and a second event for same session: no new key
  assert.equal((await (await hook(env, evt('evt_2', 'checkout.session.completed', session(sid)))).json()).duplicate, true);
  assert.equal((await (await hook(env, evt('evt_3', 'checkout.session.completed', session(sid)))).json()).result, 'key_exists');
  assert.equal([...env.KV.m.keys()].filter((k) => k.startsWith('key:')).length, 1);
  page = await call(env, `/checkout/success?session_id=${sid}`);
  assert.equal(page.headers.get('cache-control'), 'no-store');
  assert.equal(page.headers.get('referrer-policy'), 'no-referrer');
  assert.ok(page.headers.get('content-security-policy'));
  const key = /<pre id="k">(hbl_[0-9a-f]+)<\/pre>/.exec(await page.text())[1];
  assert.ok((await (await call(env, `/checkout/success?session_id=${sid}`)).text()).includes('already shown'));
  assert.ok(JSON.parse(env.KV.m.get([...env.KV.m.keys()].find((k) => k.startsWith('key:')))).livemode === false);
  let u = await (await call(env, '/v1/usage', { headers: { 'x-api-key': key } })).json();
  assert.equal(u.plan, 'pro'); assert.equal(u.monthly_quota, 250000);
  // upgrade via subscription.updated
  r = await hook(env, evt('evt_4', 'customer.subscription.updated', { id: 'sub_123', object: 'subscription', status: 'active', metadata: {}, items: { data: [{ price: { metadata: { plan: 'business' }, lookup_key: 'habil_business_monthly_eur' } }] } }));
  assert.equal((await r.json()).result, 'plan_business');
  assert.equal((await (await call(env, '/v1/usage', { headers: { 'x-api-key': key } })).json()).plan, 'business');
  // cancel -> free
  r = await hook(env, evt('evt_5', 'customer.subscription.deleted', { id: 'sub_123', object: 'subscription', status: 'canceled' }));
  assert.equal((await r.json()).result, 'plan_free');
  u = await (await call(env, '/v1/usage', { headers: { 'x-api-key': key } })).json();
  assert.equal(u.plan, 'free'); assert.equal(u.monthly_quota, 1000);
});

test('unpaid or malformed sessions do not create keys', async () => {
  const env = mk({ ...LINKS, STRIPE_WEBHOOK_SECRET: WHSEC });
  const s = { ...session('cs_test_cccccccccccc'), payment_status: 'unpaid' };
  assert.equal((await (await hook(env, evt('evt_6', 'checkout.session.completed', s))).json()).result, 'not_paid');
  assert.equal((await (await hook(env, evt('evt_7', 'checkout.session.completed', { ...session('cs_test_dddddddddddd'), metadata: { plan: 'enterprise' } }))).json()).result, 'unknown_plan');
  assert.equal([...env.KV.m.keys()].filter((k) => k.startsWith('key:')).length, 0);
  assert.equal((await call(env, '/checkout/success?session_id=nope')).status, 400);
});

test('with STRIPE_SECRET_KEY the success page verifies the session via the Stripe API', async () => {
  const env = mk({ ...LINKS, STRIPE_WEBHOOK_SECRET: WHSEC, STRIPE_SECRET_KEY: 'sk_test_x' });
  const sid = 'cs_test_eeeeeeeeeeeeeeee';
  const orig = globalThis.fetch; const seen = [];
  globalThis.fetch = async (u, init) => { seen.push([String(u), init?.headers?.authorization]); return new Response(JSON.stringify({ ...session(sid, 'starter', 'sub_9'), metadata: {}, line_items: { data: [{ price: { metadata: { plan: 'starter' } } }] } }), { status: 200 }); };
  try {
    const h = await (await call(env, `/checkout/success?session_id=${sid}`)).text();
    assert.ok(/<pre id="k">hbl_/.test(h));
    assert.ok(seen[0][0].startsWith(`https://api.stripe.com/v1/checkout/sessions/${sid}`)); assert.equal(seen[0][1], 'Bearer sk_test_x');
    assert.equal((await (await hook(env, evt('evt_8', 'checkout.session.completed', session(sid, 'starter', 'sub_9')))).json()).result, 'key_exists');
  } finally { globalThis.fetch = orig; }
});
