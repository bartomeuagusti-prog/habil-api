# Hàbil MCP server — registry entry

Remote MCP endpoint (Streamable HTTP, stateless): `https://habil-api.mute-bush-e248.workers.dev/mcp`
Supports protocol 2026-07-28 (per-request `_meta`, `server/discover`) and legacy 2025-03-26 / 2025-06-18 / 2025-11-25 (`initialize`).
Tools: list_countries, get_holidays, is_business_day, count_business_days, add_business_days, sla_deadline, spain_legal_deadline.


## Client config (Claude Desktop / Cursor / any Streamable HTTP client)
```json
{ "mcpServers": { "habil": { "url": "https://habil-api.mute-bush-e248.workers.dev/mcp", "headers": { "X-API-Key": "YOUR_KEY" } } } }
```
Without a key the demo tier applies (20 calls/min).
