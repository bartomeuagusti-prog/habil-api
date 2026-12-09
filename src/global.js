// Hàbil Global — holidays, business days and SLA deadlines for ~250 countries and ~70 financial markets.
// Data: python-holidays (MIT License, (c) Vacanza Team and individual contributors), baked in at build time.
import { GLOBAL } from './global-data.js';
import { ApiError, parseDate, fmt } from './core.js';

const DAY = 86400000;
const WDN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const WMAP = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
export const ATTRIBUTION = `Holiday data: python-holidays ${GLOBAL.version} (MIT License, (c) Vacanza Team and individual contributors), https://github.com/vacanza/holidays`;
export const GLOBAL_DISCLAIMER = 'Holiday data comes from the open-source python-holidays project. Dates marked estimated (e.g. lunar calendars) can change when authorities announce them. Verify before relying on them for legal or financial deadlines.';
export const YEARS = GLOBAL.years;

export function countries() {
  return {
    count: Object.keys(GLOBAL.countries).length,
    years: YEARS,
    countries: Object.entries(GLOBAL.countries).map(([code, c]) => ({ code, name: c.n, weekend: c.w.map((d) => WDN[(d + 1) % 7]), subdivisions: Object.keys(c.s || {}).map((s) => ({ code: s, name: (c.sn || {})[s] || null })) })),
    markets: Object.entries(GLOBAL.markets).map(([code, m]) => ({ code, name: m.n })),
    source: ATTRIBUTION,
  };
}

const calCache = new Map();
export function calendar({ country, subdivision, market, weekend, extra_holidays } = {}) {
  let base; let label;
  if (market) {
    const m = String(market).toUpperCase();
    base = GLOBAL.markets[m];
    if (!base) throw new ApiError(404, 'unknown_market', `Unknown market ${m}. See GET /v2/countries (markets).`);
    label = { market: m, name: base.n };
  } else {
    if (!country) throw new ApiError(400, 'country_required', '`country` (ISO 3166-1 alpha-2, e.g. DE) or `market` (e.g. XNYS) is required.');
    const c = String(country).toUpperCase();
    base = GLOBAL.countries[c];
    if (!base) throw new ApiError(404, 'unknown_country', `Country ${c} is not covered. See GET /v2/countries.`);
    label = { country: c, name: base.n };
    if (subdivision) {
      const s = String(subdivision).toUpperCase().replace(new RegExp(`^${c}-`), '');
      const key = Object.keys(base.s || {}).find((k) => k.toUpperCase() === s);
      if (!key) throw new ApiError(404, 'unknown_subdivision', `Unknown subdivision for ${c}. Valid: ${Object.keys(base.s || {}).join(', ') || 'none'}.`);
      label.subdivision = key; label.subdivision_name = (base.sn || {})[key] || null;
    }
  }
  let wk = base.w.map((d) => (d + 1) % 7);
  if (weekend !== undefined && weekend !== null && weekend !== '') {
    const parts = String(weekend).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
    if (parts.length === 1 && parts[0] === 'none') wk = [];
    else {
      wk = parts.map((p) => { if (!(p.slice(0, 3) in WMAP)) throw new ApiError(400, 'invalid_weekend', '`weekend` is a comma list like sat,sun or fri,sat, or none.'); return WMAP[p.slice(0, 3)]; });
    }
  }
  const extra = new Map();
  if (extra_holidays) for (const d of String(extra_holidays).split(',').map((x) => x.trim()).filter(Boolean).slice(0, 100)) extra.set(fmt(parseDate(d, 'extra_holidays')), 'Custom holiday');
  return { base, label, weekend: new Set(wk), extra, sub: label.subdivision ? base.s[label.subdivision] : null };
}

function yearMap(cal, year) {
  const key = `${cal.label.market || cal.label.country}|${cal.label.subdivision || ''}|${year}`;
  let m = calCache.get(key);
  if (!m) {
    if (!cal.base.h[year]) throw new ApiError(422, 'year_not_covered', `Year ${year} is not covered. Covered years: ${YEARS[0]}–${YEARS[YEARS.length - 1]}.`);
    m = new Map();
    for (const [md, i] of cal.base.h[year]) m.set(`${year}-${md.slice(0, 2)}-${md.slice(2)}`, cal.base.names[i]);
    if (cal.sub) {
      for (const md of (cal.sub.r && cal.sub.r[year]) || []) m.delete(`${year}-${md.slice(0, 2)}-${md.slice(2)}`);
      for (const [md, i] of (cal.sub.a && cal.sub.a[year]) || []) m.set(`${year}-${md.slice(0, 2)}-${md.slice(2)}`, cal.base.names[i]);
    }
    calCache.set(key, m);
  }
  return m;
}

export function reasonsFor(n, cal) {
  const date = fmt(n); const r = [];
  const wd = new Date(n * DAY).getUTCDay();
  if (cal.weekend.has(wd)) r.push({ type: 'weekend', name: WDN[wd] });
  const h = yearMap(cal, Number(date.slice(0, 4))).get(date);
  if (h) r.push({ type: 'holiday', name: h, estimated: /estimated/i.test(h) || undefined });
  if (cal.extra.has(date)) r.push({ type: 'custom', name: cal.extra.get(date) });
  return r;
}

const env = (cal, extra) => ({ ...cal.label, ...extra, weekend: [...cal.weekend].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => WDN[d]), source: ATTRIBUTION, disclaimer: GLOBAL_DISCLAIMER });

export function holidays(p) {
  const cal = calendar(p);
  const year = Number(p.year || new Date().getUTCFullYear());
  if (!Number.isInteger(year)) throw new ApiError(400, 'invalid_year', '`year` must be a 4-digit year.');
  const list = [...yearMap(cal, year).entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, name]) => ({ date, weekday: WDN[new Date(parseDate(date) * DAY).getUTCDay()], name, estimated: /estimated/i.test(name) || undefined }));
  for (const [date, name] of cal.extra) if (date.startsWith(String(year))) list.push({ date, weekday: WDN[new Date(parseDate(date) * DAY).getUTCDay()], name, custom: true });
  return env(cal, { year, count: list.length, holidays: list });
}

export function check(p) {
  const cal = calendar(p); const n = parseDate(p.date);
  const r = reasonsFor(n, cal);
  return env(cal, { date: fmt(n), weekday: WDN[new Date(n * DAY).getUTCDay()], business_day: r.length === 0, reasons: r });
}

export function count(p) {
  const cal = calendar(p); const a = parseDate(p.from, 'from'); const b = parseDate(p.to, 'to');
  if (b < a) throw new ApiError(400, 'invalid_range', '`to` must be on or after `from`.');
  if (b - a > 1830) throw new ApiError(400, 'range_too_long', 'Maximum range is 1830 days.');
  let c = 0; const ex = [];
  for (let n = a; n <= b; n++) { const r = reasonsFor(n, cal); if (r.length) ex.push({ date: fmt(n), reasons: r }); else c++; }
  return env(cal, { from: fmt(a), to: fmt(b), inclusive: true, calendar_days: b - a + 1, business_days: c, non_business_days: ex.length, excluded: p.verbose === 'false' ? undefined : ex });
}

export function add(p) {
  const cal = calendar(p); const start = parseDate(p.start || p.date, 'start');
  const days = Number(p.days);
  if (!Number.isInteger(days) || Math.abs(days) > 1000) throw new ApiError(400, 'invalid_days', '`days` must be an integer between -1000 and 1000.');
  let n = start; let left = Math.abs(days); const step = days < 0 ? -1 : 1; const skipped = [];
  if (days === 0) while (reasonsFor(n, cal).length) { skipped.push({ date: fmt(n), reasons: reasonsFor(n, cal) }); n++; }
  while (left > 0) { n += step; const r = reasonsFor(n, cal); if (r.length) skipped.push({ date: fmt(n), reasons: r }); else left--; }
  return env(cal, { start: fmt(start), days, result: fmt(n), result_weekday: WDN[new Date(n * DAY).getUTCDay()], skipped });
}

// ---- SLA in business hours with time zones ----
function tzParts(ms, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const o = {}; for (const { type, value } of f.formatToParts(new Date(ms))) o[type] = value;
  return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second };
}
function offsetMs(ms, tz) { const p = tzParts(ms, tz); return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000; }
function wallToUtc(dayNum, minutes, tz) {
  const wall = dayNum * DAY + minutes * 60000;
  let utc = wall - offsetMs(wall, tz);
  utc = wall - offsetMs(utc, tz);
  return utc;
}
function isoLocal(ms, tz) {
  const p = tzParts(ms, tz); const off = Math.round(offsetMs(ms, tz) / 60000);
  const sign = off < 0 ? '-' : '+'; const a = Math.abs(off);
  const pad = (x) => String(x).padStart(2, '0');
  return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
function hm(s, field) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s));
  if (!m || +m[1] > 24 || +m[2] > 59 || (+m[1] === 24 && +m[2] !== 0)) throw new ApiError(400, 'invalid_time', `\`${field}\` must be HH:MM.`);
  return +m[1] * 60 + +m[2];
}

export function sla(p) {
  const cal = calendar(p);
  const tz = p.timezone || 'UTC';
  try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); } catch { throw new ApiError(400, 'invalid_timezone', '`timezone` must be an IANA time zone such as Europe/Berlin.'); }
  const ws = hm(p.work_start || '09:00', 'work_start'); const we = hm(p.work_end || '17:00', 'work_end');
  if (we <= ws) throw new ApiError(400, 'invalid_hours', '`work_end` must be after `work_start`.');
  let minutes = p.minutes !== undefined ? Number(p.minutes) : Number(p.hours) * 60;
  if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 200000) throw new ApiError(400, 'invalid_duration', 'Give `hours` (e.g. 8 or 1.5) or `minutes`, positive, up to 200000 minutes.');
  minutes = Math.round(minutes);
  if (!p.start) throw new ApiError(400, 'start_required', '`start` is required: ISO date-time, e.g. 2026-12-23T16:30 (local to `timezone`) or 2026-12-23T15:30:00Z.');
  let startMs;
  const s = String(p.start);
  const loc = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
  if (loc) startMs = wallToUtc(parseDate(loc[1], 'start'), (+(loc[2] || 0)) * 60 + +(loc[3] || 0) + (+(loc[4] || 0)) / 60, tz);
  else { startMs = Date.parse(s); if (Number.isNaN(startMs)) throw new ApiError(400, 'invalid_start', '`start` must be an ISO date-time.'); }
  const sp = tzParts(startMs, tz);
  let day = Date.UTC(sp.y, sp.m - 1, sp.d) / DAY; let cur = sp.h * 60 + sp.mi + sp.s / 60;
  let left = minutes; const skipped = []; let guard = 0;
  while (true) {
    if (++guard > 5000) throw new ApiError(400, 'range_too_long', 'Deadline too far in the future.');
    const r = reasonsFor(day, cal);
    if (r.length) { skipped.push({ date: fmt(day), reasons: r }); day++; cur = ws; continue; }
    if (cur < ws) cur = ws;
    if (cur >= we) { day++; cur = ws; continue; }
    const avail = we - cur;
    if (left <= avail) { cur += left; break; }
    left -= avail; day++; cur = ws;
  }
  const dueMs = wallToUtc(day, cur, tz);
  return env(cal, { start: isoLocal(startMs, tz), timezone: tz, business_hours: `${p.work_start || '09:00'}-${p.work_end || '17:00'}`, duration_minutes: minutes, due: isoLocal(dueMs, tz), due_utc: new Date(dueMs).toISOString(), skipped_days: skipped });
}
