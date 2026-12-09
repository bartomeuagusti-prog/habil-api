// Hàbil API — pure calendar / deadline logic (no I/O). Dates are civil dates (YYYY-MM-DD), no time zones.
import { DATA } from './data.js';

export const REGIONS = {
  AN: 'Andalucía', AR: 'Aragón', AS: 'Asturias', IB: 'Illes Balears', CN: 'Canarias', CB: 'Cantabria',
  CM: 'Castilla-La Mancha', CL: 'Castilla y León', CT: 'Catalunya', EX: 'Extremadura', GA: 'Galicia',
  MD: 'Comunidad de Madrid', MC: 'Región de Murcia', NC: 'C. Foral de Navarra', PV: 'País Vasco',
  RI: 'La Rioja', VC: 'Comunitat Valenciana', CE: 'Ceuta', ML: 'Melilla',
};
export const SUBREGIONS = {
  'CN-EH': 'El Hierro', 'CN-FV': 'Fuerteventura', 'CN-GC': 'Gran Canaria', 'CN-GO': 'La Gomera',
  'CN-LP': 'La Palma', 'CN-LZ': 'Lanzarote y La Graciosa', 'CN-TF': 'Tenerife', 'CT-ARAN': "Val d'Aran",
};
export const REGIMES = ['business', 'administrative', 'judicial'];
export const DISCLAIMER = 'Calculation aid based on official published calendars. Not legal advice: always verify deadlines that carry legal consequences (e.g. urgent proceedings, criminal investigation, special regimes, CGPJ habilitations).';
const DAY = 86400000;
const MAX_SPAN = 1100;

export class ApiError extends Error {
  constructor(status, code, message, extra) { super(message); this.status = status; this.code = code; this.extra = extra; }
}

export function parseDate(s, field = 'date') {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new ApiError(400, 'invalid_date', `\`${field}\` must be a date in YYYY-MM-DD format.`);
  const [y, m, d] = s.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d); const dt = new Date(t);
  if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) throw new ApiError(400, 'invalid_date', `\`${field}\` is not a real calendar date.`);
  return t / DAY;
}
export const fmt = (n) => new Date(n * DAY).toISOString().slice(0, 10);
const weekday = (n) => new Date(n * DAY).getUTCDay(); // 0 Sunday
const WD = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
export const coveredYears = () => Object.keys(DATA.years).map(Number).sort();

export function resolveCalendar({ region, subregion, municipality } = {}) {
  const muni = (municipality ? String(municipality).split(',') : []).map((s) => s.trim()).filter(Boolean);
  if (muni.length > 2) throw new ApiError(400, 'too_many_municipalities', 'Pass at most 2 municipalities (art. 30.6 Ley 39/2015: interested party + seat of the body).');
  for (const m of muni) {
    if (!/^\d{5}$/.test(m)) throw new ApiError(400, 'invalid_municipality', '`municipality` must be a 5-digit INE municipality code, e.g. 17079 (Girona).');
    if (!DATA.municipalities[m]) throw new ApiError(404, 'municipality_not_covered', `Municipality ${m} is not covered yet. Local holidays are currently available for Catalonia (870 municipalities). Use GET /v1/municipalities.`);
  }
  let reg = region ? String(region).toUpperCase().replace(/^ES-/, '') : null;
  if (!reg && muni.length) reg = DATA.municipalities[muni[0]].region;
  if (!reg) throw new ApiError(400, 'region_required', '`region` is required (ISO 3166-2:ES code without prefix, e.g. CT, MD, AN). See GET /v1/regions.');
  if (!REGIONS[reg]) throw new ApiError(400, 'invalid_region', `Unknown region ${reg}. Valid: ${Object.keys(REGIONS).join(', ')}.`);
  for (const m of muni) if (DATA.municipalities[m].region !== reg) throw new ApiError(400, 'region_mismatch', `Municipality ${m} is not in region ${reg}.`);
  let sub = subregion ? String(subregion).toUpperCase() : null;
  if (sub && (!SUBREGIONS[sub] || !sub.startsWith(reg + '-'))) throw new ApiError(400, 'invalid_subregion', `Unknown subregion for ${reg}. Valid: ${Object.keys(SUBREGIONS).filter((k) => k.startsWith(reg + '-')).join(', ') || 'none'}.`);
  return { region: reg, subregion: sub, municipalities: muni, warnings: new Set(), sources: new Map() };
}

const indexCache = new Map();
function yearIndex(year, cal) {
  const key = `${year}|${cal.region}|${cal.subregion || ''}|${cal.municipalities.join(',')}`;
  if (indexCache.has(key)) return indexCache.get(key);
  const Y = DATA.years[String(year)];
  if (!Y) throw new ApiError(422, 'year_not_covered', `Year ${year} is not covered. Covered years: ${coveredYears().join(', ')}. New years are added when the BOE publishes them (usually October).`);
  const map = new Map();
  const add = (date, entry) => { if (!map.has(date)) map.set(date, []); map.get(date).push(entry); };
  const removed = new Set(cal.subregion && Y.subregions[cal.subregion] ? Y.subregions[cal.subregion].remove : []);
  for (const h of Y.holidays) {
    const t = h.regions[cal.region];
    if (!t || removed.has(h.date)) continue;
    add(h.date, { type: t === 'R' ? 'regional' : 'national', name: h.name, source: Y.source.id });
  }
  if (cal.subregion && Y.subregions[cal.subregion]) for (const a of Y.subregions[cal.subregion].add) add(a.date, { type: 'subregional', name: a.name, scope: SUBREGIONS[cal.subregion], source: Y.source.id });
  const localMissing = [];
  for (const m of cal.municipalities) {
    const dates = Y.local && Y.local[m];
    if (!dates) { localMissing.push(m); continue; }
    for (const d of dates) add(d, { type: 'local', name: `Festa local de ${DATA.municipalities[m].name}`, municipality: m, source: Y.localSource.id });
  }
  const res = { map, Y, localMissing };
  indexCache.set(key, res);
  return res;
}

function noteYear(year, cal) {
  const ix = yearIndex(year, cal);
  cal.sources.set(ix.Y.source.id, ix.Y.source);
  if (cal.municipalities.length) {
    if (ix.localMissing.length) cal.warnings.add(`Local holidays for ${year} are not published yet for municipality ${ix.localMissing.join(', ')}; only national and regional holidays were applied for ${year}.`);
    else if (ix.Y.localSource) cal.sources.set(ix.Y.localSource.id, ix.Y.localSource);
  }
  if (!cal.municipalities.length) cal.warnings.add('No municipality given: local holidays (2 per municipality) were not applied.');
  return ix;
}

export function reasons(n, cal, regime) {
  const date = fmt(n); const year = Number(date.slice(0, 4)); const md = date.slice(5);
  const ix = noteYear(year, cal);
  const out = [];
  const wd = weekday(n);
  if (wd === 0 || wd === 6) out.push({ type: 'weekend', name: wd === 0 ? 'Sunday' : 'Saturday' });
  for (const h of ix.map.get(date) || []) out.push(h);
  if (regime === 'judicial') {
    if (md.startsWith('08-')) out.push({ type: 'judicial_august', name: 'August is non-working for judicial actions (art. 183 LOPJ)' });
    if (md >= '12-24' || md <= '01-06') out.push({ type: 'judicial_christmas', name: '24 December – 6 January non-working for judicial actions (art. 183 LOPJ)' });
  }
  return out;
}

function checkRegime(regime) {
  const r = regime || 'business';
  if (!REGIMES.includes(r)) throw new ApiError(400, 'invalid_regime', `\`regime\` must be one of ${REGIMES.join(', ')}.`);
  return r;
}

export function legalBasis(regime, unit) {
  if (regime === 'administrative') {
    const b = ['art. 30.2 Ley 39/2015 (Saturdays, Sundays and holidays are non-working)', 'art. 30.6 Ley 39/2015 (holiday in the municipality of the interested party or of the body)'];
    if (unit === 'days') b.push('art. 30.3 Ley 39/2015 (counting starts the day after notification)');
    if (unit === 'months' || unit === 'years') b.push('art. 30.4 Ley 39/2015 (date to date; last day of month if no equivalent day)');
    b.push('art. 30.5 Ley 39/2015 (a deadline ending on a non-working day moves to the next working day)');
    return b;
  }
  if (regime === 'judicial') {
    const b = ['art. 182 LOPJ (Saturdays, Sundays, national, regional and local holidays)', 'art. 183 LOPJ (August and 24 Dec – 6 Jan non-working, except urgent actions)', 'art. 133 LEC (counting starts the day after notification; date to date for months/years; end on non-working day moves to next working day)', 'art. 135.5 LEC (filing allowed until 15:00 of the next working day)'];
    return b;
  }
  return ['Monday to Friday, excluding the official holidays of the given region and municipality.'];
}

const envelope = (cal, extra) => ({ ...extra, region: cal.region, subregion: cal.subregion, municipalities: cal.municipalities.map((m) => ({ ine: m, name: DATA.municipalities[m].name })), warnings: [...cal.warnings], sources: [...cal.sources.values()], disclaimer: DISCLAIMER });

export function holidays(params) {
  const cal = resolveCalendar(params);
  const year = Number(params.year || new Date().getUTCFullYear());
  if (!Number.isInteger(year)) throw new ApiError(400, 'invalid_year', '`year` must be a 4-digit year.');
  const ix = noteYear(year, cal);
  const list = [...ix.map.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).flatMap(([date, hs]) => hs.map((h) => ({ date, weekday: WD[weekday(parseDate(date))], ...h })));
  return envelope(cal, { year, count: list.length, holidays: list });
}

export function isBusinessDay(params) {
  const cal = resolveCalendar(params); const regime = checkRegime(params.regime);
  const n = parseDate(params.date);
  const r = reasons(n, cal, regime);
  return envelope(cal, { date: fmt(n), weekday: WD[weekday(n)], regime, business_day: r.length === 0, reasons: r });
}

export function countBusinessDays(params) {
  const cal = resolveCalendar(params); const regime = checkRegime(params.regime);
  const a = parseDate(params.from, 'from'); const b = parseDate(params.to, 'to');
  if (b < a) throw new ApiError(400, 'invalid_range', '`to` must be on or after `from`.');
  if (b - a > MAX_SPAN) throw new ApiError(400, 'range_too_long', `Maximum range is ${MAX_SPAN} days.`);
  let count = 0; const excluded = [];
  for (let n = a; n <= b; n++) { const r = reasons(n, cal, regime); if (r.length) excluded.push({ date: fmt(n), reasons: r }); else count++; }
  return envelope(cal, { from: fmt(a), to: fmt(b), regime, inclusive: true, calendar_days: b - a + 1, business_days: count, non_business_days: excluded.length, excluded: params.verbose === 'false' ? undefined : excluded });
}

function rollForward(n, cal, regime, trace) {
  let guard = 0;
  while (reasons(n, cal, regime).length) { trace.push({ date: fmt(n), reasons: reasons(n, cal, regime) }); n++; if (++guard > 400) throw new ApiError(500, 'internal', 'Could not find a working day.'); }
  return n;
}

export function addBusinessDays(params) {
  const cal = resolveCalendar(params); const regime = checkRegime(params.regime);
  const start = parseDate(params.start || params.date, 'start');
  const days = Number(params.days);
  if (!Number.isInteger(days) || Math.abs(days) > 1000) throw new ApiError(400, 'invalid_days', '`days` must be an integer between -1000 and 1000.');
  const trace = []; let n = start; let left = Math.abs(days); const step = days < 0 ? -1 : 1;
  if (days === 0) n = rollForward(n, cal, regime, trace);
  while (left > 0) { n += step; const r = reasons(n, cal, regime); if (r.length) trace.push({ date: fmt(n), reasons: r }); else left--; if (Math.abs(n - start) > MAX_SPAN * 2) throw new ApiError(400, 'range_too_long', 'Result too far from start.'); }
  return envelope(cal, { start: fmt(start), days, regime, result: fmt(n), result_weekday: WD[weekday(n)], calendar_days_elapsed: Math.abs(n - start), skipped: trace });
}

export function deadline(params) {
  const cal = resolveCalendar(params); const regime = checkRegime(params.regime || 'administrative');
  const start = parseDate(params.start || params.notified, 'start');
  const amount = Number(params.amount);
  const unit = params.unit || 'days';
  if (!['days', 'calendar_days', 'months', 'years'].includes(unit)) throw new ApiError(400, 'invalid_unit', '`unit` must be days (working days), calendar_days, months or years.');
  if (!Number.isInteger(amount) || amount < 1 || amount > (unit === 'days' || unit === 'calendar_days' ? 1000 : 60)) throw new ApiError(400, 'invalid_amount', '`amount` must be a positive integer (max 1000 days or 60 months/years).');
  const trace = []; let end;
  if (unit === 'days') {
    let n = start; let left = amount;
    while (left > 0) { n++; const r = reasons(n, cal, regime); if (r.length) trace.push({ date: fmt(n), reasons: r }); else left--; }
    end = n;
  } else {
    let n;
    if (unit === 'calendar_days') n = start + amount;
    else {
      const d = new Date(start * DAY); const months = unit === 'months' ? amount : amount * 12;
      const y = d.getUTCFullYear(); const m = d.getUTCMonth() + months; const day = d.getUTCDate();
      const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      n = Date.UTC(y, m, Math.min(day, last)) / DAY;
    }
    if (regime === 'judicial' && unit !== 'calendar_days') { /* months/years run date to date; only final day rolls */ }
    end = rollForward(n, cal, regime, trace);
  }
  const res = { start: fmt(start), amount, unit, regime, deadline: fmt(end), deadline_weekday: WD[weekday(end)], counting_starts: fmt(start + 1), skipped: trace, legal_basis: legalBasis(regime, unit) };
  if (regime === 'judicial') { const g = rollForward(end + 1, cal, regime, []); res.grace_period_until = `${fmt(g)}T15:00 (local time, art. 135.5 LEC)`; }
  return envelope(cal, res);
}

export function regions() {
  return { regions: Object.entries(REGIONS).map(([code, name]) => ({ code, iso: `ES-${code}`, name, local_holidays: code === 'CT', subregions: Object.entries(SUBREGIONS).filter(([k]) => k.startsWith(code + '-')).map(([k, v]) => ({ code: k, name: v })) })), covered_years: coveredYears() };
}

export function municipalities(params) {
  const q = (params.q || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const all = Object.entries(DATA.municipalities).map(([ine, v]) => ({ ine, name: v.name, region: v.region, local_holidays_years: Object.keys(DATA.years).filter((y) => DATA.years[y].local && DATA.years[y].local[ine]) }));
  const list = q ? all.filter((m) => m.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) || m.ine.startsWith(q)) : all;
  return { count: list.length, municipalities: list.slice(0, 200), truncated: list.length > 200 };
}
