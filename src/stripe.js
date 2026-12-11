// Stripe billing for paid plans (Starter, Pro, Business).
// Flow: plan button -> /checkout/<plan> -> Stripe Payment Link (subscription) ->
// /checkout/success?session_id=cs_... shows the API key once.
// Keys are created by the signed webhook (checkout.session.completed) and, when
// STRIPE_SECRET_KEY is set, also by the success page after verifying the session
// with the Stripe API. Everything is disabled gracefully when config is missing.
import { PLANS } from './plans.js';

export const PAID = ['starter', 'pro', 'business'];
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join('');

// Test-mode links (buy.stripe.com/test_...) are only offered with ?preview=billing,
// so public visitors never land on a sandbox checkout.
export const isTestLink = (u) => /^https:\/\/[^/]+\/test_/.test(u);
export function paymentLinks(env, { preview = false } = {}) {
  const out = {};
  for (const p of PAID) {
    const v = env[`STRIPE_LINK_${p.toUpperCase()}`];
    if (typeof v === 'string' && /^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//.test(v) && (preview || !isTestLink(v))) out[p] = v;
  }
  return out;
}
const TEST_KEY_TTL = 60 * 60 * 72; // sandbox keys self-destruct after 72 h
export const billingEnabled = (env) => Object.keys(paymentLinks(env)).length > 0;

function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function signPayload(secret, t, payload) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(`${t}.${payload}`)));
}

// Stripe-Signature: t=...,v1=...[,v1=...]
export async function verifySignature(payload, header, secret, toleranceSec = 300, now = Date.now()) {
  if (!header || !secret) return false;
  const parts = header.split(',').map((x) => x.trim().split('='));
  const t = parts.find(([k]) => k === 't')?.[1];
  const sigs = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || !/^\d+$/.test(t) || !sigs.length) return false;
  if (Math.abs(now / 1000 - Number(t)) > toleranceSec) return false;
  const expected = await signPayload(secret, t, payload);
  return sigs.some((s) => safeEq(s, expected));
}

async function stripeGet(env, path) {
  const r = await fetch('https://api.stripe.com/v1/' + path, { headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } });
  if (!r.ok) return null;
  return r.json();
}

function planFrom(obj) {
  const cands = [obj?.metadata?.plan];
  for (const it of obj?.items?.data || []) cands.push(it?.price?.metadata?.plan, (it?.price?.lookup_key || '').replace(/^habil_([a-z]+)_.*$/, '$1'));
  for (const it of obj?.line_items?.data || []) cands.push(it?.price?.metadata?.plan);
  return cands.find((p) => PAID.includes(p)) || null;
}

// Idempotent: one key per Checkout Session. Returns { hash, created }.
export async function provisionFromSession(env, deps, session) {
  if (!session || session.object !== 'checkout.session' || !/^cs_/.test(session.id || '')) return { error: 'bad_session' };
  if (session.mode !== 'subscription' || session.status !== 'complete' || !['paid', 'no_payment_required'].includes(session.payment_status)) return { error: 'not_paid' };
  const plan = planFrom(session);
  if (!plan) return { error: 'unknown_plan' };
  const existing = await env.KV.get(`stripe:session:${session.id}`, 'json');
  if (existing) return { hash: existing.hash, created: false };
  const key = deps.newKey(); const hash = await deps.sha256(key);
  const email = String(session.customer_details?.email || session.customer_email || '').toLowerCase().slice(0, 320) || null;
  const sub = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id || null;
  const cust = typeof session.customer === 'string' ? session.customer : session.customer?.id || null;
  const ttl = session.livemode ? {} : { expirationTtl: TEST_KEY_TTL };
  await env.KV.put(`key:${hash}`, JSON.stringify({ plan, email, source: 'stripe', stripe_customer: cust, stripe_subscription: sub, stripe_session: session.id, livemode: !!session.livemode, created: new Date().toISOString() }), ttl);
  await env.KV.put(`stripe:session:${session.id}`, JSON.stringify({ hash, plan, livemode: !!session.livemode, at: new Date().toISOString() }), ttl);
  // Plain key kept only until the buyer views it once (max 7 days).
  await env.KV.put(`stripe:reveal:${session.id}`, key, { expirationTtl: 60 * 60 * 24 * 7 });
  if (sub) await env.KV.put(`stripe:sub:${sub}`, hash, ttl);
  return { hash, created: true };
}

async function setPlanForSubscription(env, deps, sub, plan, status) {
  const hash = await env.KV.get(`stripe:sub:${sub}`);
  if (!hash) return false;
  const rec = await env.KV.get(`key:${hash}`, 'json');
  if (!rec) return false;
  rec.plan = plan; rec.stripe_status = status; rec.updated = new Date().toISOString();
  await env.KV.put(`key:${hash}`, JSON.stringify(rec), rec.livemode === false ? { expirationTtl: TEST_KEY_TTL } : {});
  deps.forget(hash);
  return true;
}

export async function handleWebhook(req, env, deps) {
  if (!env.STRIPE_WEBHOOK_SECRET) return deps.err(503, 'billing_disabled', 'Stripe billing is not configured.');
  const payload = await req.text();
  if (!(await verifySignature(payload, req.headers.get('stripe-signature'), env.STRIPE_WEBHOOK_SECRET))) return deps.err(400, 'bad_signature', 'Invalid Stripe signature.');
  let evt; try { evt = JSON.parse(payload); } catch { return deps.err(400, 'bad_payload', 'Invalid JSON.'); }
  if (!evt?.id || !evt?.type) return deps.err(400, 'bad_payload', 'Not a Stripe event.');
  if (await env.KV.get(`stripe:event:${evt.id}`)) return deps.json({ received: true, duplicate: true });
  const obj = evt.data?.object || {};
  let result = 'ignored';
  if (evt.type === 'checkout.session.completed' || evt.type === 'checkout.session.async_payment_succeeded') {
    let session = obj;
    if (!planFrom(session) && env.STRIPE_SECRET_KEY) session = (await stripeGet(env, `checkout/sessions/${obj.id}?expand[]=line_items.data.price`)) || obj;
    const r = await provisionFromSession(env, deps, session);
    result = r.error || (r.created ? 'key_created' : 'key_exists');
  } else if (evt.type === 'customer.subscription.updated' || evt.type === 'customer.subscription.created') {
    const active = ['active', 'trialing', 'past_due'].includes(obj.status);
    const ended = ['canceled', 'unpaid', 'incomplete_expired', 'paused'].includes(obj.status);
    const plan = active ? planFrom(obj) : ended ? 'free' : null;
    if (plan) result = (await setPlanForSubscription(env, deps, obj.id, plan, obj.status)) ? `plan_${plan}` : 'unknown_subscription';
  } else if (evt.type === 'customer.subscription.deleted') {
    result = (await setPlanForSubscription(env, deps, obj.id, 'free', 'canceled')) ? 'plan_free' : 'unknown_subscription';
  }
  await env.KV.put(`stripe:event:${evt.id}`, result, { expirationTtl: 60 * 60 * 24 * 30 });
  return deps.json({ received: true, result });
}

// GET /checkout/success?session_id=cs_...
export async function successPage(url, env, deps) {
  const sid = url.searchParams.get('session_id') || '';
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) return { status: 400, state: 'invalid' };
  if (env.STRIPE_SECRET_KEY && !(await env.KV.get(`stripe:session:${sid}`))) {
    const s = await stripeGet(env, `checkout/sessions/${sid}?expand[]=line_items.data.price`);
    if (!s) return { status: 404, state: 'invalid' };
    const r = await provisionFromSession(env, deps, s);
    if (r.error === 'not_paid') return { status: 200, state: 'pending' };
    if (r.error) return { status: 400, state: 'invalid' };
  }
  const rec = await env.KV.get(`stripe:session:${sid}`, 'json');
  if (!rec) return { status: 200, state: 'pending' };
  const key = await env.KV.get(`stripe:reveal:${sid}`);
  if (!key) return { status: 200, state: 'shown', plan: rec.plan };
  await env.KV.delete(`stripe:reveal:${sid}`);
  return { status: 200, state: 'ok', plan: rec.plan, key, test: rec.livemode === false };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function successHtml(r) {
  const p = r.plan && PLANS[r.plan];
  const body = {
    ok: `<h1>Payment received — welcome to Hàbil ${esc(p?.name || '')}</h1><p>This is your API key. <b>Copy it now: it is shown only once.</b></p><pre id="k">${esc(r.key)}</pre><button onclick="navigator.clipboard.writeText(document.getElementById('k').textContent)">Copy</button><p>Send it in the <code>X-API-Key</code> header. Quota: ${p?.monthly?.toLocaleString('en') || ''} requests/month, ${p?.perMinute || ''}/minute. Check usage at <code>/v1/usage</code>. <a href="/docs">Documentation</a></p>${r.test ? '<p><b>Stripe test mode:</b> this sandbox key expires in 72 hours.</p>' : ''}`,
    pending: `<h1>Confirming your payment…</h1><p>This usually takes a few seconds. This page refreshes automatically.</p><script>setTimeout(()=>location.reload(),3000)</script>`,
    shown: `<h1>Your key was already shown</h1><p>For security the key for this payment is displayed only once. If you lost it, contact us from the e-mail you paid with (see <a href="/legal">legal notice</a>) and we will issue a new one.</p>`,
    invalid: `<h1>Unknown checkout session</h1><p>We could not find this payment. <a href="/#pricing">Back to pricing</a></p>`,
  }[r.state];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Hàbil API — Checkout</title>
<style>body{font:16px/1.5 ui-sans-serif,system-ui,sans-serif;max-width:680px;margin:60px auto;padding:0 20px;color:#1d2433}pre{background:#f3f4f6;padding:14px;border-radius:8px;overflow-x:auto;font-size:15px}button{padding:8px 16px;border-radius:8px;border:1px solid #888;background:#fff;cursor:pointer}</style></head><body>${body}<p><a href="/">Hàbil API</a></p></body></html>`;
}
