export function openapi(base) {
  const region = { name: 'region', in: 'query', schema: { type: 'string', example: 'CT' }, description: 'ISO 3166-2:ES autonomous community code without the ES- prefix (AN, AR, AS, IB, CN, CB, CM, CL, CT, EX, GA, MD, MC, NC, PV, RI, VC, CE, ML). Optional when `municipality` is given.' };
  const subregion = { name: 'subregion', in: 'query', schema: { type: 'string', example: 'CN-TF' }, description: 'Optional island / territory: CN-EH, CN-FV, CN-GC, CN-GO, CN-LP, CN-LZ, CN-TF, CT-ARAN.' };
  const municipality = { name: 'municipality', in: 'query', schema: { type: 'string', example: '17079' }, description: '5-digit INE municipality code (up to 2, comma separated) to apply local holidays. Currently Catalonia (870 municipalities, 2026).' };
  const regime = { name: 'regime', in: 'query', schema: { type: 'string', enum: ['business', 'administrative', 'judicial'], default: 'business' }, description: '`business`: Mon–Fri minus holidays. `administrative`: Ley 39/2015 art. 30 rules. `judicial`: LOPJ arts. 182–183 (adds August and 24 Dec–6 Jan).' };
  const ok = (desc) => ({ 200: { description: desc, content: { 'application/json': { schema: { type: 'object' } } } }, 400: { $ref: '#/components/responses/Error' }, 401: { $ref: '#/components/responses/Error' }, 422: { $ref: '#/components/responses/Error' }, 429: { $ref: '#/components/responses/Error' } });
  const q = (name, ex, desc, required = true, type = 'string') => ({ name, in: 'query', required, schema: { type, example: ex }, description: desc });
  const gcal = [q('country', 'DE', 'ISO 3166-1 alpha-2 country (required unless market)', false), q('subdivision', 'BY', 'Subdivision code, e.g. BY or DE-BY', false), q('market', 'XNYS', 'Financial market calendar instead of a country', false), q('weekend', 'sat,sun', 'Weekend override: comma list of mon..sun, or none', false), q('extra_holidays', '2026-12-31', 'Comma list of extra non-working dates (max 100)', false)];
  return {
    openapi: '3.0.3',
    info: {
      title: 'Hàbil API — Holidays, business days & SLA deadlines (250 countries) + Spain legal deadlines',
      version: '0.2.0',
      description: '/v2: public holidays, business days and business-hours SLA deadlines for ~250 countries, their subdivisions and 70+ financial-market calendars (years 2025-2030; data: python-holidays, MIT License, (c) Vacanza Team and individual contributors). A remote MCP server (Streamable HTTP) exposes the same functions at /mcp.\n\n/v1: official Spanish working-day calendar as an API: national and regional holidays from the BOE, local holidays per municipality (Catalonia first), business-day counting and legal deadline computation (administrative Ley 39/2015 and judicial LOPJ/LEC regimes) with a day-by-day trace and legal basis.\n\nNot legal advice: always verify deadlines with legal consequences.',
    },
    servers: [{ url: base }],
    security: [{ ApiKey: [] }],
    components: {
      securitySchemes: { ApiKey: { type: 'apiKey', in: 'header', name: 'X-API-Key' } },
      responses: { Error: { description: 'Error', content: { 'application/json': { schema: { type: 'object', properties: { error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' } } } } } } } } },
    },
    'x-mcp-server': { url: base + '/mcp', transport: 'streamable-http' },
    paths: {
      '/v2/countries': { get: { summary: 'Covered countries, subdivisions and market calendars', operationId: 'v2Countries', security: [], responses: ok('Countries with weekend days and subdivisions, plus market calendars') } },
      '/v2/holidays': { get: { summary: 'Public holidays of a country, subdivision or market for a year', operationId: 'v2Holidays', parameters: [q('year', 2027, 'Year 2025-2030', true, 'integer'), ...gcal], responses: ok('Holiday list (date, name, estimated flag)') } },
      '/v2/business-days/check': { get: { summary: 'Is a date a business day? (global)', operationId: 'v2Check', parameters: [q('date', '2026-11-26', 'Date YYYY-MM-DD'), ...gcal], responses: ok('business_day boolean and reasons') } },
      '/v2/business-days/count': { get: { summary: 'Count business days between two dates, inclusive (global)', operationId: 'v2Count', parameters: [q('from', '2026-12-01', 'Start date'), q('to', '2026-12-31', 'End date (max 1830 days)'), ...gcal, q('verbose', 'true', 'false omits the excluded-days list', false)], responses: ok('Counts and excluded days') } },
      '/v2/business-days/add': { get: { summary: 'Add or subtract N business days (global)', operationId: 'v2Add', parameters: [q('start', '2026-12-24', 'Start date'), q('days', 1, 'Business days, -1000..1000', true, 'integer'), ...gcal], responses: ok('Resulting date and skipped days') } },
      '/v2/sla': { get: { summary: 'SLA due date in business hours, time-zone aware', operationId: 'v2Sla', parameters: [q('start', '2026-12-23T16:00', 'ISO date-time, local to timezone or with Z/offset'), q('hours', 8, 'Business hours (or use minutes)', false, 'number'), q('minutes', 90, 'Business minutes', false, 'integer'), q('timezone', 'Europe/Berlin', 'IANA time zone (default UTC)', false), q('work_start', '09:00', 'Workday start HH:MM', false), q('work_end', '17:00', 'Workday end HH:MM', false), ...gcal], responses: ok('due (local with offset), due_utc and skipped days') } },
      '/v1/holidays': { get: { summary: 'Official holidays for a year', operationId: 'holidays', parameters: [q('year', 2026, 'Year (2026, 2027)', false, 'integer'), region, subregion, municipality], responses: ok('Holiday list with type (national, regional, subregional, local) and source') } },
      '/v1/business-days/check': { get: { summary: 'Is a date a business day?', operationId: 'isBusinessDay', parameters: [q('date', '2026-04-06', 'Date YYYY-MM-DD'), region, subregion, municipality, regime], responses: ok('business_day boolean and the reasons when not') } },
      '/v1/business-days/count': { get: { summary: 'Count business days between two dates (inclusive)', operationId: 'countBusinessDays', parameters: [q('from', '2026-01-01', 'Start date'), q('to', '2026-01-31', 'End date (max 1100 days)'), region, subregion, municipality, regime, q('verbose', 'true', 'Set false to omit the excluded-days list', false)], responses: ok('Counts and excluded days') } },
      '/v1/business-days/add': { get: { summary: 'Add (or subtract) N business days to a date', operationId: 'addBusinessDays', parameters: [q('start', '2026-12-18', 'Start date'), q('days', 5, 'Integer between -1000 and 1000', true, 'integer'), region, subregion, municipality, regime], responses: ok('Resulting date and skipped days') } },
      '/v1/deadlines': { get: { summary: 'Compute a legal deadline (plazo) with trace and legal basis', operationId: 'deadline', parameters: [q('start', '2026-07-24', 'Notification / publication date (counting starts the next day)'), q('amount', 10, 'Amount', true, 'integer'), { name: 'unit', in: 'query', schema: { type: 'string', enum: ['days', 'calendar_days', 'months', 'years'], default: 'days' }, description: '`days` = working days (días hábiles)' }, { ...regime, schema: { type: 'string', enum: ['administrative', 'judicial', 'business'], default: 'administrative' } }, region, subregion, municipality], responses: ok('Deadline date, skipped days, legal basis; judicial adds the 15:00 grace day') } },
      '/v1/regions': { get: { summary: 'Supported regions, subregions and years', operationId: 'regions', security: [], responses: ok('Regions') } },
      '/v1/municipalities': { get: { summary: 'Search municipalities with local holiday data', operationId: 'municipalities', security: [], parameters: [q('q', 'girona', 'Name or INE prefix', false)], responses: ok('Municipalities') } },
      '/v1/keys': {
        post: { summary: 'Create a free API key (1,000 requests / month)', operationId: 'createKey', security: [], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'accept_terms'], properties: { email: { type: 'string', format: 'email' }, accept_terms: { type: 'boolean' } } } } } }, responses: { 201: { description: 'Key created (shown once)' }, 400: { $ref: '#/components/responses/Error' }, 429: { $ref: '#/components/responses/Error' } } },
        delete: { summary: 'Delete your key and the e-mail stored with it (GDPR erasure)', operationId: 'deleteKey', responses: { 200: { description: 'Deleted' } } },
      },
      '/v1/usage': { get: { summary: 'Your plan and approximate usage this month', operationId: 'usage', responses: ok('Usage') } },
    },
  };
}
