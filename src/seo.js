import { legalFooter } from './legal.js';
import * as g from './global.js';
import { GLOBAL } from './global-data.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const CSS = `body{margin:0;background:#f6f1e7;color:#14110f;font:17px/1.55 Charter,Georgia,serif}@media(prefers-color-scheme:dark){body{background:#16130f;color:#efe8dc}a{color:#e2774f}}a{color:#b4441f}.w{max-width:900px;margin:0 auto;padding:24px 20px 60px}table{border-collapse:collapse;width:100%;font:15px ui-sans-serif,system-ui,sans-serif}td,th{border-bottom:1px solid #d9cfbf;padding:8px 6px;text-align:left}td.n{text-align:right}pre{background:rgba(127,127,127,.1);padding:14px;border-radius:8px;overflow:auto;font:13px ui-monospace,Menlo,monospace}nav{font:14px ui-sans-serif,system-ui,sans-serif;margin-bottom:24px}.grid{columns:4 160px;font:15px ui-sans-serif,system-ui,sans-serif}`;
const shell = (title, desc, canonical, body, ld) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonical}">${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}<style>${CSS}</style></head><body><div class="w"><nav><a href="/">Hàbil API</a> · <a href="/holidays">Holidays by country</a> · <a href="/docs">API docs</a></nav>${body}<p style="font-size:13px;opacity:.75;margin-top:40px">${esc(g.ATTRIBUTION)}. ${esc(g.GLOBAL_DISCLAIMER)}</p><p style="font-size:13px;opacity:.75">${legalFooter('en')}</p></div></body></html>`;

export function holidaysIndex(base) {
  const items = Object.entries(GLOBAL.countries).sort((a, b) => String(a[1].n).localeCompare(String(b[1].n))).map(([c, x]) => `<div><a href="/holidays/${c.toLowerCase()}/${new Date().getUTCFullYear()}">${esc(x.n)}</a></div>`).join('');
  return shell('Public holidays and business days by country (2025–2030) | Hàbil API', `Public holidays and business days for ${Object.keys(GLOBAL.countries).length} countries, 2025–2030, with a free API.`, `${base}/holidays`, `<h1>Public holidays by country</h1><p>Holidays and business-day counts for ${Object.keys(GLOBAL.countries).length} countries and their subdivisions, ${GLOBAL.years[0]}–${GLOBAL.years[GLOBAL.years.length - 1]}. Also available as a JSON API and an MCP server for AI agents.</p><div class="grid">${items}</div>`);
}

export function countryYear(base, cc, year, sub) {
  const c = GLOBAL.countries[cc.toUpperCase()];
  if (!c || !GLOBAL.years.includes(year)) return null;
  const params = { country: cc, year, subdivision: sub || undefined };
  let h;
  try { h = g.holidays(params); } catch { return null; }
  const place = h.subdivision ? `${h.subdivision_name || h.subdivision}, ${c.n}` : c.n;
  const months = MONTHS.map((m, i) => {
    const mm = String(i + 1).padStart(2, '0'); const last = new Date(Date.UTC(year, i + 1, 0)).getUTCDate();
    const r = g.count({ ...params, from: `${year}-${mm}-01`, to: `${year}-${mm}-${last}`, verbose: 'false' });
    return [m, r.business_days, r.calendar_days];
  });
  const total = months.reduce((s, m) => s + m[1], 0);
  const path = `/holidays/${cc.toLowerCase()}/${year}${h.subdivision ? '/' + h.subdivision.toLowerCase() : ''}`;
  const subs = !sub && c.s ? `<h2>Subdivisions</h2><div class="grid">${Object.keys(c.s).map((s) => `<div><a href="/holidays/${cc.toLowerCase()}/${year}/${s.toLowerCase()}">${esc((c.sn || {})[s] || s)}</a></div>`).join('')}</div>` : '';
  const years = GLOBAL.years.map((y) => (y === year ? `<b>${y}</b>` : `<a href="/holidays/${cc.toLowerCase()}/${y}${h.subdivision ? '/' + h.subdivision.toLowerCase() : ''}">${y}</a>`)).join(' · ');
  const q = `country=${cc.toUpperCase()}${h.subdivision ? '&subdivision=' + h.subdivision : ''}`;
  const body = `<h1>Public holidays in ${esc(place)} ${year}</h1><p>${h.count} public holidays and ${total} business days in ${year} (weekend: ${h.weekend.join(', ')}). ${years}</p>
<table><thead><tr><th>Date</th><th>Day</th><th>Holiday</th></tr></thead><tbody>${h.holidays.map((x) => `<tr><td>${x.date}</td><td>${x.weekday}</td><td>${esc(x.name)}</td></tr>`).join('')}</tbody></table>
<h2>Business days per month in ${year}</h2><table><thead><tr><th>Month</th><th>Business days</th><th>Calendar days</th></tr></thead><tbody>${months.map((m) => `<tr><td>${m[0]}</td><td class="n">${m[1]}</td><td class="n">${m[2]}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="n"><b>${total}</b></td><td class="n">${months.reduce((s, m) => s + m[2], 0)}</td></tr></tbody></table>
${subs}<h2>Get this as an API</h2><pre>curl -H "X-API-Key: demo" "${base}/v2/holidays?${q}&amp;year=${year}"
curl -H "X-API-Key: demo" "${base}/v2/business-days/count?${q}&amp;from=${year}-01-01&amp;to=${year}-12-31&amp;verbose=false"</pre><p><a href="/#get-key">Free API key</a> · <a href="/docs">Docs</a> · MCP server for AI agents: <code>${base}/mcp</code></p>`;
  const ld = { '@context': 'https://schema.org', '@type': 'Dataset', name: `Public holidays in ${place} ${year}`, description: `${h.count} public holidays and ${total} business days in ${place} in ${year}.`, license: 'https://opensource.org/licenses/MIT', creator: { '@type': 'Organization', name: 'python-holidays (Vacanza Team)' }, url: base + path };
  return shell(`Public holidays in ${place} ${year}: dates and business days | Hàbil API`, `All ${h.count} public holidays in ${place} in ${year} and business days per month (${total} in total). Free JSON API and MCP server.`, base + path, body, ld);
}

export function sitemapUrls() {
  const out = ['/', '/es', '/ca', '/docs', '/legal', '/es/legal', '/ca/legal', '/privacy', '/es/privacy', '/ca/privacy', '/holidays'];
  for (const [cc, c] of Object.entries(GLOBAL.countries)) for (const y of GLOBAL.years) {
    out.push(`/holidays/${cc.toLowerCase()}/${y}`);
    for (const s of Object.keys(c.s || {})) out.push(`/holidays/${cc.toLowerCase()}/${y}/${s.toLowerCase()}`);
  }
  return out;
}
