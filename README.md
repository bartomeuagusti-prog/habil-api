# Hàbil API — holidays, business days & SLA deadlines for 250 countries

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![MCP](https://img.shields.io/badge/MCP-remote%20server-black)](https://habil-api.mute-bush-e248.workers.dev/mcp)

**"Is this a working day?", "How many business days between these dates?", "What date is 10 business days from now?", "When does an 8-business-hour SLA expire in Berlin?"** — answered by one REST API and one remote MCP server, for **~250 countries, their regions and 70+ stock-exchange calendars (NYSE, ECB/TARGET2, LSE…)**, 2025–2030.

And the part nobody else has: **Spanish legal deadlines (plazos)** computed from official BOE regional holidays and Catalan municipal holidays — administrative (Ley 39/2015 art. 30) and judicial (LOPJ 182–183, LEC 133/135.5) — with the legal basis and every skipped day explained.

- **Live:** https://habil-api.mute-bush-e248.workers.dev (landing in EN / [ES](https://habil-api.mute-bush-e248.workers.dev/es) / [CA](https://habil-api.mute-bush-e248.workers.dev/ca))
- **Docs:** https://habil-api.mute-bush-e248.workers.dev/docs · **OpenAPI 3:** https://habil-api.mute-bush-e248.workers.dev/openapi.json
- **MCP (Streamable HTTP):** `https://habil-api.mute-bush-e248.workers.dev/mcp`
- **Browse holidays by country:** https://habil-api.mute-bush-e248.workers.dev/holidays

## Why

- **Explains itself.** Each answer lists the skipped days with reason and source (weekend, national, regional or local holiday, judicial August…) and warns when data is missing instead of guessing.
- **Time-zone-aware SLA maths** in business hours (`/v2/sla`), with custom weekends (`fri,sat`) and your own company closures (`extra_holidays`).
- **Built for agents.** Seven MCP tools with typed schemas; the same functions as the REST API.
- **Fast and cheap to run.** Cloudflare Workers + KV, no runtime dependencies.

## Try it in 10 seconds

The shared demo key is `demo` (20 requests/minute per IP). Free personal keys (1,000 requests/month, no card) are one `POST /v1/keys` away.

```bash
# Global: 3 business days after Nov 25 2026 in the US (Thanksgiving is skipped)
curl -H "X-API-Key: demo" \
  "https://habil-api.mute-bush-e248.workers.dev/v2/business-days/add?country=US&start=2026-11-25&days=3"

# Global: SLA of 8 business hours opened Dec 23 16:00 in Bavaria
curl -H "X-API-Key: demo" \
  "https://habil-api.mute-bush-e248.workers.dev/v2/sla?country=DE&subdivision=BY&start=2026-12-23T16:00&hours=8&timezone=Europe/Berlin"

# Global: NYSE market holidays in 2027
curl -H "X-API-Key: demo" \
  "https://habil-api.mute-bush-e248.workers.dev/v2/holidays?market=XNYS&year=2027"

# Spain: judicial deadline of 10 days from 24 Jul 2026 in Girona (August is non-working in courts)
curl -H "X-API-Key: demo" \
  "https://habil-api.mute-bush-e248.workers.dev/v1/deadlines?start=2026-07-24&amount=10&unit=days&regime=judicial&municipality=17079"

# Get a free key
curl -X POST https://habil-api.mute-bush-e248.workers.dev/v1/keys \
  -H "content-type: application/json" \
  -d '{"email":"you@company.com","accept_terms":true}'
```

## Endpoints

### Global — `/v2`

| Method | Path | What |
|---|---|---|
| GET | `/v2/countries` | Covered countries, subdivisions and market calendars (no key) |
| GET | `/v2/holidays` | Holidays of a `country`, `subdivision` or `market` for a `year` |
| GET | `/v2/business-days/check` | Is `date` a business day, and why not |
| GET | `/v2/business-days/count` | Business days between `from` and `to` (inclusive) |
| GET | `/v2/business-days/add` | Add or subtract N business days |
| GET | `/v2/sla` | SLA due date in business hours, time-zone aware |

Common options: `weekend` (e.g. `fri,sat`, `none`), `extra_holidays` (comma list of your closures), `verbose`.

### Spain — `/v1`

| Method | Path | What |
|---|---|---|
| GET | `/v1/holidays` | National, regional (19 territories, islands, Val d'Aran) and local holidays |
| GET | `/v1/business-days/check` · `/count` · `/add` | Business-day maths with region / municipality |
| GET | `/v1/deadlines` | Legal deadline: `regime=administrative` or `judicial`; units `days`, `calendar_days`, `months`, `years` |
| GET | `/v1/regions`, `/v1/municipalities` | Coverage (no key) |
| POST / DELETE | `/v1/keys` | Self-serve free key / erase your key and e-mail |
| GET | `/v1/usage` | Your plan and approximate monthly usage |

Spanish data: BOE-A-2025-21667 (2026) and BOE-A-2026-21254 (2027), plus the 2 local holidays of 870 Catalan municipalities (Generalitat open data, 2026). Local holidays for 2027 and for other regions are not published in that dataset yet; the API warns instead of guessing.

## MCP server

Remote, stateless, Streamable HTTP at `/mcp`. Tools: `list_countries`, `get_holidays`, `is_business_day`, `count_business_days`, `add_business_days`, `sla_deadline`, `spain_legal_deadline`. Without a key the demo tier applies.

```json
{
  "mcpServers": {
    "habil": {
      "url": "https://habil-api.mute-bush-e248.workers.dev/mcp",
      "headers": { "X-API-Key": "YOUR_KEY" }
    }
  }
}
```

Registry name: `io.github.bartomeuagusti-prog/habil` (see [`mcp/server.json`](mcp/server.json)). An [Apify Actor wrapper](apify-actor/) is included too.

## Plans and pricing

| Plan | Price | Requests / month | Per minute |
|---|---|---|---|
| Demo (shared key `demo`) | free | — | 20 / IP |
| **Free** | €0 | 1,000 | 60 |
| **Starter** | €9 / month | 25,000 | 300 |
| **Pro** | €29 / month | 250,000 | 1,200 |
| **Business** | €99 / month | 2,000,000 | 3,000 |

Paid plans are billed monthly through Stripe Checkout and the API key is shown right after payment (see *Paid plans with Stripe* below); until they open publicly you can join the waiting list on the [landing page](https://habil-api.mute-bush-e248.workers.dev/#waitlist). Authentication: `X-API-Key` header (or `Authorization: Bearer`, or `?api_key=`). Monthly counters are approximate (flushed to KV every 60 s).

## Self-hosting

```bash
npm install
npm test                              # node --test
npx wrangler kv namespace create KV   # put the id in wrangler.toml
npx wrangler secret put ADMIN_TOKEN   # enables POST /admin/keys and GET /admin/stats
npx wrangler deploy
```

### Paid plans with Stripe (optional)

Billing is off unless configured; the free and demo tiers never depend on it.

1. In Stripe create one product + monthly recurring price per plan, with `metadata.plan` = `starter` | `pro` | `business` (also set on the price), and a Payment Link per price with `metadata.plan` and after-completion redirect to `https://<your-worker>/checkout/success?session_id={CHECKOUT_SESSION_ID}`.
2. Put the links in `wrangler.toml` `[vars]` as `STRIPE_LINK_STARTER`, `STRIPE_LINK_PRO`, `STRIPE_LINK_BUSINESS`. Test-mode links (`buy.stripe.com/test_…`) are only shown with `?preview=billing`; live links are shown to everyone.
3. Add a webhook endpoint `https://<your-worker>/stripe/webhook` for `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created|updated|deleted`, then `npx wrangler secret put STRIPE_WEBHOOK_SECRET` (the `whsec_…` signing secret).
4. Optional: `npx wrangler secret put STRIPE_SECRET_KEY` (a restricted key with read access to Checkout Sessions) lets the success page verify the session directly instead of waiting for the webhook.

Flow: plan button → `/checkout/<plan>` → Stripe Checkout (subscription) → `/checkout/success` shows the API key once. The webhook (signature-verified, idempotent per event and per session) creates the key; subscription updates change the plan and cancellations downgrade the key to Free. Test-mode keys expire after 72 h.

Rebuild the data: put the sources in `data-src/` and run `npm run build:data` (Spain) / `python3 scripts/build-global.py` (global, needs `pip install holidays`).

## Disclaimer

A calculation aid based on official calendars. **Not legal advice**: verify any deadline that has legal consequences against the official sources. Some global dates are estimates (flagged `estimated`).

## Legal, privacy, licence

Operated by CHEFANDVIP SL (CIF B-55304117), Girona, Spain — contact@emasepp.com. See the [legal notice](https://habil-api.mute-bush-e248.workers.dev/legal) and [privacy policy](https://habil-api.mute-bush-e248.workers.dev/privacy).

Code: [MIT](LICENSE). Global holiday and market calendars are derived from [python-holidays](https://github.com/vacanza/holidays) (MIT, © Vacanza Team and individual contributors, © dr-prodigy 2017–2023, © ryanss 2014–2017) — see [THIRD_PARTY_LICENSE_python-holidays.txt](THIRD_PARTY_LICENSE_python-holidays.txt). Spanish data: Agencia Estatal Boletín Oficial del Estado (boe.es) and Generalitat de Catalunya open data.
