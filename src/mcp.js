// Remote MCP server (Streamable HTTP, stateless, dual-era: 2026-07-28 per-request _meta + legacy initialize).
import * as g from './global.js';
import * as core from './core.js';

export const MODERN = ['2026-07-28'];
export const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26'];
export const SUPPORTED = [...MODERN, ...LEGACY];
const SERVER_INFO = { name: 'habil-api', title: 'Hàbil — holidays, business days & SLA deadlines', version: '0.2.0' };
const INSTRUCTIONS = 'Use these tools for public holidays, business-day checks/counts/additions and business-hours SLA deadlines in ~250 countries (python-holidays data, years 2025-2030) and ~70 financial market calendars (e.g. XNYS, XECB). For Spain, spain_legal_deadline adds official BOE regional + local holidays and legal deadline rules (Ley 39/2015, LOPJ). Dates are YYYY-MM-DD. Never guess a holiday: call a tool.';

const cal = {
  country: { type: 'string', description: 'ISO 3166-1 alpha-2 country code, e.g. DE, US, GB' },
  subdivision: { type: 'string', description: 'Optional subdivision code, e.g. BY (Bavaria), CA (California)' },
  market: { type: 'string', description: 'Optional financial market calendar instead of a country, e.g. XNYS, XECB, XLON' },
  weekend: { type: 'string', description: 'Optional weekend override: comma list like sat,sun or fri,sat, or none' },
  extra_holidays: { type: 'string', description: 'Optional comma list of extra non-working dates (YYYY-MM-DD), e.g. company closures' },
};
const date = (d) => ({ type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$', description: d });
export const TOOLS = [
  { name: 'list_countries', title: 'List covered countries and markets', description: 'List supported countries (with subdivisions and weekend days) and financial market calendars. Optional text filter.', inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'Filter by code or name, e.g. "ger" or "US"' } } }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => { const c = g.countries(); const q = (a.query || '').toLowerCase(); const f = (x) => !q || x.code.toLowerCase().includes(q) || (x.name || '').toLowerCase().includes(q); return { years: c.years, countries: c.countries.filter(f).map((x) => ({ code: x.code, name: x.name, weekend: x.weekend, subdivisions: x.subdivisions.map((s) => s.code) })), markets: c.markets.filter(f), source: c.source }; } },
  { name: 'get_holidays', title: 'Public holidays for a year', description: 'Public holidays of a country (optionally a subdivision) or a financial market for one year.', inputSchema: { type: 'object', properties: { ...cal, year: { type: 'integer', description: 'Year, 2025-2030' } }, required: ['year'] }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => g.holidays(a) },
  { name: 'is_business_day', title: 'Is a date a business day?', description: 'Returns business_day true/false and the reasons (weekend, holiday name) for a date.', inputSchema: { type: 'object', properties: { ...cal, date: date('Date to check') }, required: ['date'] }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => g.check(a) },
  { name: 'count_business_days', title: 'Count business days between two dates', description: 'Counts business days between two dates, both included, and lists the excluded days.', inputSchema: { type: 'object', properties: { ...cal, from: date('Start date'), to: date('End date') }, required: ['from', 'to'] }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => g.count({ ...a, verbose: 'false' }) },
  { name: 'add_business_days', title: 'Add or subtract business days', description: 'Adds (or subtracts, with a negative number) N business days to a date.', inputSchema: { type: 'object', properties: { ...cal, start: date('Start date'), days: { type: 'integer', description: 'Business days to add, -1000..1000' } }, required: ['start', 'days'] }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => g.add(a) },
  { name: 'sla_deadline', title: 'SLA deadline in business hours', description: 'Computes when an SLA of N business hours expires, given working hours, a time zone and the holiday calendar.', inputSchema: { type: 'object', properties: { ...cal, start: { type: 'string', description: 'Start, ISO date-time. Local to timezone (2026-12-23T16:30) or with offset/Z' }, hours: { type: 'number', description: 'Business hours, e.g. 8 or 1.5' }, timezone: { type: 'string', description: 'IANA time zone, e.g. Europe/Berlin (default UTC)' }, work_start: { type: 'string', description: 'HH:MM, default 09:00' }, work_end: { type: 'string', description: 'HH:MM, default 17:00' } }, required: ['start', 'hours'] }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => g.sla(a) },
  { name: 'spain_legal_deadline', title: 'Spain legal deadline (plazo)', description: 'Spanish legal deadline with official BOE regional holidays and local holidays (Catalonia): administrative (Ley 39/2015 art. 30) or judicial (LOPJ arts. 182-183, August and 24 Dec-6 Jan non-working). Not legal advice.', inputSchema: { type: 'object', properties: { start: date('Notification date; counting starts the next day'), amount: { type: 'integer' }, unit: { type: 'string', enum: ['days', 'calendar_days', 'months', 'years'] }, regime: { type: 'string', enum: ['administrative', 'judicial', 'business'] }, region: { type: 'string', description: 'Spanish region code, e.g. CT, MD, AN' }, municipality: { type: 'string', description: '5-digit INE code, e.g. 17079 (Girona)' } }, required: ['start', 'amount'] }, annotations: { readOnlyHint: true, openWorldHint: false }, run: (a) => core.deadline(a) },
];
const publicTools = (modern) => TOOLS.map(({ run, ...t }) => (modern ? t : { name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema, annotations: t.annotations }));

const rpcErr = (id, code, message, data) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message, ...(data ? { data } : {}) } });

// auth(req) -> { ok: true } | { error: string }  (async, counts usage)
export async function handleMcp(req, authFn) {
  const H = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type, x-api-key, authorization, mcp-protocol-version, mcp-session-id', 'access-control-expose-headers': 'mcp-session-id' };
  const out = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: H });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
  if (req.method === 'GET' || req.method === 'DELETE') return new Response(JSON.stringify({ error: 'This MCP endpoint is stateless Streamable HTTP: POST JSON-RPC messages.' }), { status: 405, headers: { ...H, allow: 'POST' } });
  if (req.method !== 'POST') return out(rpcErr(null, -32600, 'Use POST'), 405);
  let msg; try { msg = await req.json(); } catch { return out(rpcErr(null, -32700, 'Parse error'), 400); }
  if (Array.isArray(msg)) return out(rpcErr(null, -32600, 'Batching is not supported'), 400);
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return out(rpcErr(msg && msg.id, -32600, 'Invalid Request'), 400);
  const isNotification = msg.id === undefined || msg.id === null;
  const params = msg.params || {};
  const meta = params._meta || {};
  const bodyVer = meta['io.modelcontextprotocol/protocolVersion'];
  const headVer = req.headers.get('mcp-protocol-version');
  const modern = typeof bodyVer === 'string' && msg.method !== 'initialize';
  if (modern) {
    if (headVer && headVer !== bodyVer) return out(rpcErr(msg.id, -32020, 'MCP-Protocol-Version header does not match _meta protocolVersion', { header: headVer, body: bodyVer }), 400);
    if (!MODERN.includes(bodyVer)) return out(rpcErr(msg.id, -32022, 'Unsupported protocol version', { supported: SUPPORTED, requested: bodyVer }), 400);
  }
  if (isNotification) return new Response(null, { status: 202, headers: H });
  const done = (result) => out({ jsonrpc: '2.0', id: msg.id, result: modern ? { resultType: 'complete', _meta: { 'io.modelcontextprotocol/serverInfo': SERVER_INFO }, ...result } : result });
  switch (msg.method) {
    case 'initialize': {
      const want = params.protocolVersion;
      const v = LEGACY.includes(want) ? want : LEGACY[0];
      return out({ jsonrpc: '2.0', id: msg.id, result: { protocolVersion: v, capabilities: { tools: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS } });
    }
    case 'server/discover':
      return done({ supportedVersions: SUPPORTED, capabilities: { tools: {} }, instructions: INSTRUCTIONS, ttlMs: 3600000 });
    case 'ping':
      return done({});
    case 'tools/list':
      return done(modern ? { tools: publicTools(true), ttlMs: 3600000 } : { tools: publicTools(false) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) return out(rpcErr(msg.id, -32602, `Unknown tool: ${params.name}`));
      const a = await authFn(req);
      if (a.error) return done({ content: [{ type: 'text', text: a.error }], isError: true });
      try {
        const args = Object.fromEntries(Object.entries(params.arguments || {}).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]));
        const result = tool.run(args);
        return done({ content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result });
      } catch (e) {
        if (e instanceof core.ApiError) return done({ content: [{ type: 'text', text: `${e.code}: ${e.message}` }], isError: true });
        return done({ content: [{ type: 'text', text: 'internal_error' }], isError: true });
      }
    }
    default:
      return out(rpcErr(msg.id, -32601, `Method not found: ${msg.method}`), modern ? 400 : 200);
  }
}
