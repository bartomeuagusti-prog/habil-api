import { legalFooter } from './legal.js';

const T = {
  en: {
    subscribe: 'Subscribe', freeBtn: 'Get free key', live: 'Secure card payment by Stripe. Your API key appears right after payment. Monthly, cancel anytime. Prices exclude VAT where applicable.',
    lang: 'en', gTitle: 'Global: 250 countries, 70+ markets, MCP', gText: 'The /v2 endpoints cover 250 countries, their subdivisions and 70+ exchange calendars (XNYS, XECB, XLON…) for 2025–2030. AI agents can use the same functions through our remote MCP server (Streamable HTTP):', browse: 'Browse holidays by country', title: 'Hàbil API — Holidays, business days & SLA deadlines API for 250 countries',
    desc: 'REST API and MCP server for public holidays, business-day counts and business-hours SLA deadlines in 250 countries and 70+ stock-market calendars, plus official Spanish legal deadlines (BOE, Ley 39/2015, LOPJ).',
    h1: 'Holidays, business days and SLA deadlines, for 250 countries.',
    lead: 'Public holidays per country and subdivision, financial-market calendars, business-day maths and SLA due dates in business hours and any time zone. Plus the deepest Spanish calendar: BOE, local holidays and legal deadlines. REST, OpenAPI and MCP for AI agents.',
    cta: 'Get a free key', docs: 'Read the docs',
    featTitle: 'What it does',
    feats: [
      ['19 regions + islands', 'All 17 autonomous communities, Ceuta and Melilla, plus Canary island holidays and the Val d\'Aran exception, straight from the BOE resolutions for 2026 and 2027.'],
      ['Local holidays', 'The 2 local holidays of 870 Catalan municipalities (Generalitat open data). More regions next. Up to two municipalities per request (art. 30.6 Ley 39/2015).'],
      ['Legal deadlines', 'Administrative (Ley 39/2015 art. 30) and judicial (LOPJ arts. 182–183: August and 24 Dec–6 Jan off) regimes, days, months or years, plus the LEC 135.5 grace day.'],
      ['Explains itself', 'Every answer lists skipped days with their reason and source, and warns when data is missing instead of guessing.'],
    ],
    useTitle: 'Built for', uses: ['Payroll, HR and time-off software', 'Law-firm and gestoría tools that track plazos', 'Delivery-date promises in e-commerce and logistics', 'SLA timers in helpdesks and B2B SaaS', 'Invoice due dates and dunning in ERPs', 'AI agents that need the real calendar, not a guess'],
    priceTitle: 'Pricing', perMonth: '/month', reqs: 'requests / month',
    planNotes: { free: 'No card. Instant key.', starter: 'For a single product', pro: 'For production SaaS', business: 'High volume + priority support' },
    soon: 'Paid plans open soon — join the list and get one e-mail when they do.',
    keyTitle: 'Get your free key', keyText: '1,000 requests per month, no card. Or try right now with the key', email: 'you@company.com', accept: 'I accept the terms and privacy policy', getKey: 'Create key',
    wlTitle: 'Want a paid plan?', wlText: 'Tell us which plan and what you are building. One e-mail when paid plans open, nothing else.', consent: 'E-mail me only about Hàbil API paid-plan availability', join: 'Join the list',
    tryTitle: 'Try it', disclaimer: 'Calculation aid based on official calendars. Not legal advice: verify deadlines that carry legal consequences.',
  },
  es: {
    subscribe: 'Suscribirme', freeBtn: 'Clave gratuita', live: 'Pago seguro con tarjeta mediante Stripe. Tu clave de API aparece justo después del pago. Mensual, cancela cuando quieras. Precios sin IVA cuando proceda.',
    lang: 'es', gTitle: 'Global: 250 países, más de 70 mercados, MCP', gText: 'Los endpoints /v2 cubren 250 países, sus regiones y más de 70 calendarios bursátiles (XNYS, XECB, XLON…) de 2025 a 2030. Los agentes de IA pueden usar las mismas funciones con nuestro servidor MCP remoto (Streamable HTTP):', browse: 'Festivos por país', title: 'Hàbil API — API de festivos, días hábiles y plazos SLA para 250 países',
    desc: 'API REST y servidor MCP de festivos, cómputo de días hábiles y vencimientos SLA en horas laborables para 250 países y más de 70 calendarios bursátiles, además de plazos legales oficiales en España (BOE, Ley 39/2015, LOPJ).',
    h1: 'Festivos, días hábiles y plazos SLA, para 250 países.',
    lead: 'Festivos por país y región, calendarios de mercados financieros, cálculo de días hábiles y vencimientos SLA en horas laborables y en cualquier zona horaria. Y el calendario español más completo: BOE, festivos locales y plazos legales. REST, OpenAPI y MCP para agentes de IA.',
    cta: 'Clave gratuita', docs: 'Documentación',
    featTitle: 'Qué hace',
    feats: [
      ['19 territorios + islas', 'Las 17 comunidades, Ceuta y Melilla, festivos insulares de Canarias y la excepción de la Val d\'Aran, según las resoluciones del BOE de 2026 y 2027.'],
      ['Festivos locales', 'Las 2 fiestas locales de 870 municipios catalanes (datos abiertos de la Generalitat). Más comunidades próximamente. Hasta dos municipios por petición (art. 30.6 Ley 39/2015).'],
      ['Plazos legales', 'Régimen administrativo (art. 30 Ley 39/2015) y judicial (arts. 182–183 LOPJ: agosto y del 24 de diciembre al 6 de enero inhábiles), en días, meses o años, con el día de gracia del art. 135.5 LEC.'],
      ['Se explica', 'Cada respuesta lista los días saltados con su motivo y fuente, y avisa cuando falta un dato en lugar de inventarlo.'],
    ],
    useTitle: 'Pensada para', uses: ['Software de nóminas, RR. HH. y vacaciones', 'Herramientas de despachos y gestorías que controlan plazos', 'Fechas de entrega en e-commerce y logística', 'SLA en helpdesks y SaaS B2B', 'Vencimientos de facturas en ERPs', 'Agentes de IA que necesitan el calendario real'],
    priceTitle: 'Precios', perMonth: '/mes', reqs: 'peticiones / mes',
    planNotes: { free: 'Sin tarjeta. Clave al instante.', starter: 'Para un producto', pro: 'Para SaaS en producción', business: 'Alto volumen + soporte prioritario' },
    soon: 'Los planes de pago abren pronto: apúntate y recibirás un único correo cuando abran.',
    keyTitle: 'Tu clave gratuita', keyText: '1.000 peticiones al mes, sin tarjeta. O pruébala ya con la clave', email: 'tu@empresa.com', accept: 'Acepto los términos y la política de privacidad', getKey: 'Crear clave',
    wlTitle: '¿Quieres un plan de pago?', wlText: 'Dinos qué plan y qué estás construyendo. Un único correo cuando abran los planes de pago.', consent: 'Escribidme solo sobre la disponibilidad de planes de pago de Hàbil API', join: 'Apuntarme',
    tryTitle: 'Pruébala', disclaimer: 'Ayuda de cálculo basada en calendarios oficiales. No es asesoramiento jurídico: verifica los plazos con consecuencias legales.',
  },
  ca: {
    subscribe: 'Subscriure\'m', freeBtn: 'Clau gratuïta', live: 'Pagament segur amb targeta mitjançant Stripe. La teva clau d\'API apareix just després del pagament. Mensual, cancel·la quan vulguis. Preus sense IVA quan escaigui.',
    lang: 'ca', gTitle: 'Global: 250 països, més de 70 mercats, MCP', gText: 'Els endpoints /v2 cobreixen 250 països, les seves regions i més de 70 calendaris borsaris (XNYS, XECB, XLON…) del 2025 al 2030. Els agents d\'IA poden fer servir les mateixes funcions amb el nostre servidor MCP remot (Streamable HTTP):', browse: 'Festius per país', title: 'Hàbil API — API de festius, dies hàbils i terminis SLA per a 250 països',
    desc: 'API REST i servidor MCP de festius, còmput de dies hàbils i venciments SLA en hores laborables per a 250 països i més de 70 calendaris borsaris, a més de terminis legals oficials a Espanya (BOE, Llei 39/2015, LOPJ).',
    h1: 'Festius, dies hàbils i terminis SLA, per a 250 països.',
    lead: 'Festius per país i regió, calendaris de mercats financers, càlcul de dies hàbils i venciments SLA en hores laborables i a qualsevol zona horària. I el calendari espanyol més complet: BOE, festes locals i terminis legals. REST, OpenAPI i MCP per a agents d\'IA.',
    cta: 'Clau gratuïta', docs: 'Documentació',
    featTitle: 'Què fa',
    feats: [
      ['19 territoris + illes', 'Les 17 comunitats, Ceuta i Melilla, festius insulars de Canàries i l\'excepció de la Val d\'Aran, segons les resolucions del BOE de 2026 i 2027.'],
      ['Festes locals', 'Les 2 festes locals de 870 municipis catalans (dades obertes de la Generalitat). Més comunitats aviat. Fins a dos municipis per petició (art. 30.6 Llei 39/2015).'],
      ['Terminis legals', 'Règim administratiu (art. 30 Llei 39/2015) i judicial (arts. 182–183 LOPJ: agost i del 24 de desembre al 6 de gener inhàbils), en dies, mesos o anys, amb el dia de gràcia de l\'art. 135.5 LEC.'],
      ['S\'explica', 'Cada resposta llista els dies saltats amb el motiu i la font, i avisa quan falta una dada en lloc d\'inventar-la.'],
    ],
    useTitle: 'Pensada per a', uses: ['Programari de nòmines, RRHH i vacances', 'Eines de despatxos i gestories que controlen terminis', 'Dates d\'entrega en e-commerce i logística', 'SLA en helpdesks i SaaS B2B', 'Venciments de factures en ERPs', 'Agents d\'IA que necessiten el calendari real'],
    priceTitle: 'Preus', perMonth: '/mes', reqs: 'peticions / mes',
    planNotes: { free: 'Sense targeta. Clau a l\'instant.', starter: 'Per a un producte', pro: 'Per a SaaS en producció', business: 'Alt volum + suport prioritari' },
    soon: 'Els plans de pagament obren aviat: apunta-t\'hi i rebràs un únic correu quan obrin.',
    keyTitle: 'La teva clau gratuïta', keyText: '1.000 peticions al mes, sense targeta. O prova-la ara amb la clau', email: 'tu@empresa.cat', accept: 'Accepto els termes i la política de privadesa', getKey: 'Crear clau',
    wlTitle: 'Vols un pla de pagament?', wlText: 'Explica\'ns quin pla i què construeixes. Un únic correu quan obrin els plans de pagament.', consent: 'Escriviu-me només sobre la disponibilitat de plans de pagament d\'Hàbil API', join: 'Apuntar-me',
    tryTitle: 'Prova-la', disclaimer: 'Ajuda de càlcul basada en calendaris oficials. No és assessorament jurídic: verifica els terminis amb conseqüències legals.',
  },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CSS = `:root{--ink:#14110f;--paper:#f6f1e7;--accent:#b4441f;--muted:#6b6259;--line:#d9cfbf;--card:#fffaf1}
@media (prefers-color-scheme:dark){:root{--ink:#efe8dc;--paper:#16130f;--accent:#e2774f;--muted:#a59a8c;--line:#3a332b;--card:#1f1b16}}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.55 Charter,'Iowan Old Style',Georgia,serif}
a{color:var(--accent)}.wrap{max-width:1040px;margin:0 auto;padding:0 22px}
nav{display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between;padding:20px 0;border-bottom:1px solid var(--line)}
nav .brand{font-weight:700;font-size:20px;letter-spacing:-.01em;text-decoration:none;color:var(--ink)}nav .links{display:flex;flex-wrap:wrap;gap:14px;font:14px/1 ui-sans-serif,system-ui,sans-serif}
header{padding:64px 0 40px;display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center}@media(max-width:820px){header{grid-template-columns:1fr}}
h1{font-size:clamp(36px,5vw,58px);line-height:1.04;letter-spacing:-.02em;margin:0 0 18px}h2{font-size:28px;letter-spacing:-.01em;margin:0 0 18px}
.lead{font-size:19px;color:var(--muted);max-width:36em}.btns{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.btn{display:inline-block;padding:12px 18px;border-radius:6px;font:600 15px/1 ui-sans-serif,system-ui,sans-serif;text-decoration:none;border:1px solid var(--ink);color:var(--ink);background:transparent;cursor:pointer}
.btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}
pre,code{font:13.5px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}pre{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:16px;overflow:auto;margin:0}
section{padding:48px 0;border-top:1px solid var(--line)}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:22px}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:20px}.card h3{margin:0 0 8px;font-size:18px}.card p{margin:0;color:var(--muted);font-size:15.5px}
ul.uses{columns:2;padding-left:18px}@media(max-width:640px){ul.uses{columns:1}}
.price{font-size:34px;font-weight:700}.price small{font-size:15px;color:var(--muted);font-weight:400}
form,.form{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}input,select,textarea{font:15px ui-sans-serif,system-ui,sans-serif;padding:11px 12px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--ink);min-width:240px}
label.chk{font:14px ui-sans-serif,system-ui,sans-serif;display:flex;gap:8px;align-items:center;width:100%}
.out{width:100%;margin-top:10px}footer{padding:36px 0 60px;color:var(--muted);font-size:14px;border-top:1px solid var(--line)}
.tag{font:600 12px/1 ui-sans-serif,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:var(--accent)}`;

export function landing(lang, base, links = {}, preview = false) {
  const paid = Object.keys(links).length > 0;
  const t = T[lang] || T.en;
  const plans = [['Free', 0, '1,000', 'free'], ['Starter', 9, '25,000', 'starter'], ['Pro', 29, '250,000', 'pro'], ['Business', 99, '2,000,000', 'business']];
  const ex1 = `curl -H "X-API-Key: demo" \\\n  "${base}/v1/deadlines?start=2026-07-24&amount=10&unit=days&regime=judicial&municipality=17079"`;
  const ex2 = `curl -H "X-API-Key: demo" \\\n  "${base}/v1/business-days/count?from=2026-12-01&to=2026-12-31&region=MD"`;
  return `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.title)}</title><meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${base}${lang === 'en' ? '/' : '/' + lang}"><link rel="alternate" hreflang="en" href="${base}/"><link rel="alternate" hreflang="es" href="${base}/es"><link rel="alternate" hreflang="ca" href="${base}/ca">
<meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebAPI', name: 'Hàbil API', description: t.desc, documentation: base + '/docs', url: base + '/', offers: plans.map(([n, p]) => ({ '@type': 'Offer', name: n, price: p, priceCurrency: 'EUR' })) })}</script>
<style>${CSS}</style></head><body><div class="wrap">
<nav><a class="brand" href="/${lang === 'en' ? '' : lang}">Hàbil<span style="color:var(--accent)">.</span>api</a><div class="links"><a href="#pricing">${t.priceTitle}</a><a href="/docs">${t.docs}</a><a href="/openapi.json">OpenAPI</a><a href="/">EN</a><a href="/es">ES</a><a href="/ca">CA</a></div></nav>
<header><div><div class="tag">250 countries · 70+ markets · MCP · BOE · Ley 39/2015 · LOPJ</div><h1>${t.h1}</h1><p class="lead">${t.lead}</p><div class="btns"><a class="btn primary" href="#get-key">${t.cta}</a><a class="btn" href="/docs">${t.docs}</a></div></div>
<pre>${esc(ex1)}

{
  "deadline": "2026-09-07",
  "skipped": [ ... "2026-08-01" … "judicial_august" ... ],
  "grace_period_until": "2026-09-08T15:00 …",
  "legal_basis": ["art. 182 LOPJ …", "art. 183 LOPJ …"]
}</pre></header>
<section id="global"><h2>${t.gTitle}</h2><p>${t.gText}</p><pre>${esc(`curl -H "X-API-Key: demo" "${base}/v2/sla?country=DE&subdivision=BY&start=2026-12-23T16:00&hours=8&timezone=Europe/Berlin"
curl -H "X-API-Key: demo" "${base}/v2/business-days/add?country=US&start=2026-11-25&days=3"
curl -H "X-API-Key: demo" "${base}/v2/holidays?market=XNYS&year=2027"

MCP: ${base}/mcp   (header X-API-Key: your key; demo tier without key)`)}</pre><p><a href="/holidays">${t.browse} →</a></p></section>
<section><h2>${t.featTitle}</h2><div class="grid">${t.feats.map(([h, p]) => `<div class="card"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div></section>
<section><h2>${t.useTitle}</h2><ul class="uses">${t.uses.map((u) => `<li>${esc(u)}</li>`).join('')}</ul></section>
<section><h2>${t.tryTitle}</h2><pre>${esc(ex2)}</pre></section>
<section id="pricing"><h2>${t.priceTitle}</h2><div class="grid">${plans.map(([n, p, r, id]) => `<div class="card"><h3>${n}</h3><div class="price">€${p}<small>${t.perMonth}</small></div><p>${r} ${t.reqs}<br>${esc(t.planNotes[id])}</p>${paid ? (id === 'free' ? `<p style="margin-top:14px"><a class="btn" href="#get-key">${esc(t.freeBtn)}</a></p>` : links[id] ? `<p style="margin-top:14px"><a class="btn primary" href="/checkout/${id}${preview ? '?preview=billing' : ''}" rel="nofollow">${esc(t.subscribe)}</a></p>` : '') : ''}</div>`).join('')}</div><p style="color:var(--muted);margin-top:16px">${paid ? esc(t.live) : t.soon}</p></section>
<section id="get-key"><h2>${t.keyTitle}</h2><p>${t.keyText} <code>demo</code>.</p>
<div class="form"><input id="kemail" type="email" placeholder="${t.email}"><label class="chk"><input id="kterms" type="checkbox" style="min-width:auto"> <span>${t.accept} (<a href="${lang === 'en' ? '' : '/' + lang}/legal">legal</a> · <a href="${lang === 'en' ? '' : '/' + lang}/privacy">privacy</a>)</span></label><button class="btn primary" id="kbtn">${t.getKey}</button><pre class="out" id="kout" hidden></pre></div></section>
<section id="waitlist"><h2>${t.wlTitle}</h2><p>${t.wlText}</p>
<div class="form"><input id="wemail" type="email" placeholder="${t.email}"><select id="wplan"><option value="starter">Starter</option><option value="pro" selected>Pro</option><option value="business">Business</option><option value="enterprise">Enterprise</option></select><input id="wuse" placeholder="Use case" style="flex:1"><label class="chk"><input id="wconsent" type="checkbox" style="min-width:auto"> <span>${t.consent}</span></label><button class="btn" id="wbtn">${t.join}</button><pre class="out" id="wout" hidden></pre></div></section>
<footer>${t.disclaimer}<br>${legalFooter(lang)}<br>Sources: BOE-A-2025-21667, BOE-A-2026-21254 (Agencia Estatal Boletín Oficial del Estado, boe.es); Calendari de festes locals a Catalunya (Generalitat de Catalunya, dades obertes). Global holiday data: python-holidays (MIT License, © Vacanza Team and individual contributors). Not an official service. · <a href="/holidays">Holidays by country</a> · <a href="/openapi.json">OpenAPI 3</a></footer>
</div><script>
async function post(u,b,o){o.hidden=false;o.textContent='…';try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)});o.textContent=JSON.stringify(await r.json(),null,2)}catch(e){o.textContent=String(e)}}
document.getElementById('kbtn').onclick=()=>post('/v1/keys',{email:kemail.value,accept_terms:kterms.checked},kout);
document.getElementById('wbtn').onclick=()=>post('/v1/waitlist',{email:wemail.value,plan:wplan.value,use_case:wuse.value,consent:wconsent.checked},wout);
</script></body></html>`;
}

export function docsPage(base) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hàbil API — Documentation</title>
<meta name="description" content="Hàbil API reference: Spanish holidays, business days and legal deadlines. OpenAPI 3."><style>body{margin:0}</style></head>
<body><redoc spec-url="${base}/openapi.json" hide-download-button="false"></redoc><script src="https://cdn.redoc.ly/redoc/latest/bundles/redoc.standalone.js"></script>
<noscript>OpenAPI spec: <a href="/openapi.json">/openapi.json</a></noscript>
<div style="font:13px ui-sans-serif,system-ui,sans-serif;padding:18px 22px;border-top:1px solid #ccc;color:#666">${legalFooter('en')}</div></body></html>`;
}
