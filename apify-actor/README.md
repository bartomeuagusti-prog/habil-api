# Holidays, Business Days & SLA Deadlines — 250 countries

Answer "is this a working day?", "how many business days between these dates?", "what date is 10 business days from now?" and "when does an 8-business-hour SLA expire in Berlin?" for **~250 countries, their states/regions and 70+ stock-exchange calendars (NYSE, ECB/TARGET2, LSE…)**, 2025–2030. Spanish legal deadlines (plazos administrativos y judiciales with BOE regional and local holidays) are included.

## What you can do
| operation | what it returns | key params |
|---|---|---|
| `holidays` | public holidays for a year | `country` or `market`, `subdivision`, `year` |
| `check` | business day yes/no + reasons | `date` |
| `count` | business days between two dates (inclusive) | `from`, `to` |
| `add` | date N business days later/earlier | `start`, `days` |
| `sla` | SLA due date in business hours, time-zone aware | `start`, `hours`, `timezone`, `work_start`, `work_end` |
| `spain_deadline` | Spanish legal deadline with legal basis | `start`, `amount`, `regime`, `region`/`municipality` |

Common options: `weekend` (e.g. `fri,sat` or `none`), `extra_holidays` (company closures, comma list).

## Input example
```json
{ "queries": [
  { "operation": "sla", "country": "DE", "subdivision": "BY", "start": "2026-12-23T16:00", "hours": 8, "timezone": "Europe/Berlin" },
  { "operation": "count", "country": "US", "from": "2026-11-01", "to": "2026-11-30" }
] }
```
Each query becomes one dataset row (`ok`, the input params and the result). Export as JSON, CSV or Excel, or call the Actor from Make, Zapier or n8n.

## Pricing (pay per event)
- **$0.002 per successful query result** (`query-result` event), i.e. $2 per 1,000. Failed queries are free.

## Data and attribution
Holiday data: [python-holidays](https://github.com/vacanza/holidays) 0.110, MIT License, © Vacanza Team and individual contributors. Spanish data: BOE and Generalitat de Catalunya open data. Some dates (lunar calendars) are estimates and flagged `estimated`. Calculation aid, not legal advice.

Also available as a REST API (https://habil-api.mute-bush-e248.workers.dev/docs) and a remote MCP server for AI agents (`/mcp`).

## Publishing checklist (owner)
1. Create Apify account (needs Bartomeu) → `npm i -g apify-cli && apify login`.
2. In this folder: `apify push`.
3. In Console → Publication: set pay-per-event price for `query-result`, category "Developer tools / Business", publish. Payouts require KYC (min. $20, PayPal/Wise).
4. Set an env var `HABIL_API_KEY` (secret) with a dedicated paid-plan key (create via `/admin/keys`).
