# Holidays, Business Days & SLA Deadlines — 250 countries

Answer **"is this a working day?"**, **"how many business days between these dates?"**, **"what date is 10 business days from now?"** and **"when does an 8-business-hour SLA expire in Berlin?"** for **~250 countries, their states/regions and 70+ stock-exchange calendars (NYSE, ECB/TARGET2, LSE…)**, 2025–2030. Spanish legal deadlines (*plazos administrativos y judiciales*, with BOE regional and local holidays) are included.

**No API key needed.** The Actor uses its own built-in Hàbil API key, so you just fill in the queries and run it.

## What you can do
| operation | what it returns | key params |
|---|---|---|
| `holidays` | public holidays for a year | `country` or `market`, `subdivision`, `year` |
| `check` | business day yes/no + reasons | `date` |
| `count` | business days between two dates (inclusive) | `from`, `to` |
| `add` | date N business days later/earlier | `start`, `days` |
| `sla` | SLA due date in business hours, time-zone aware | `start`, `hours`, `timezone`, `work_start`, `work_end` |
| `spain_deadline` | Spanish legal deadline with legal basis | `start`, `amount`, `regime`, `region`/`municipality` |

Common options: `weekend` (e.g. `fri,sat` or `none`), `extra_holidays` (company closures, comma list). Full parameter reference: [Hàbil API docs](https://habil-api.mute-bush-e248.workers.dev/docs).

## Input example
```json
{ "queries": [
  { "operation": "sla", "country": "DE", "subdivision": "BY", "start": "2026-12-23T16:00", "hours": 8, "timezone": "Europe/Berlin" },
  { "operation": "count", "country": "US", "from": "2026-11-01", "to": "2026-11-30" },
  { "operation": "spain_deadline", "start": "2026-07-24", "amount": 10, "regime": "judicial", "municipality": "17079" }
] }
```
Each query becomes one dataset row (`ok`, the input params and the result). A failed query returns `ok: false` and an `error` message instead of stopping the run. Mix different operations and countries in a single run (up to 10,000 queries). Export as JSON, CSV or Excel, or call the Actor from the Apify API, Make, Zapier or n8n.

## Use cases
- **SLA and support desks**: due dates in business hours across time zones.
- **Finance and invoicing**: payment due dates counted in business days, settlement calendars (TARGET2, NYSE, LSE…).
- **HR and payroll**: working-day counts per month, regional holidays.
- **Logistics**: delivery-date promises in business days.
- **Legal and admin in Spain**: administrative deadlines (Ley 39/2015) and judicial deadlines, with local holidays by municipality.

## Pricing (pay per event)
- Charged per successful query result (`query-result` event), with volume discounts by Apify plan:
  - Free and Starter: **$2.00 per 1,000 queries** ($0.002 each)
  - Scale: **$1.50 per 1,000** ($0.0015 each)
  - Business and above: **$1.00 per 1,000** ($0.001 each)
- A full-year holiday list for one country counts as one query.
- Failed queries are free. No start fee.
- The Actor respects the *maximum cost per run* you set: it stops before delivering results beyond that limit.

## Data and attribution
Holiday data: [python-holidays](https://github.com/vacanza/holidays) 0.110, MIT License, © Vacanza Team and individual contributors. Spanish data: BOE and Generalitat de Catalunya open data. Some dates (lunar calendars) are estimates and flagged `estimated`. Calculation aid, not legal advice.

Also available as a REST API (https://habil-api.mute-bush-e248.workers.dev/docs) and a remote MCP server for AI agents (`/mcp`).
