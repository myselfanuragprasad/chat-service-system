# Muppet Mini Chat — Revised Submission

This repo implements the revised assignment with:
- Gateway (service-a-gateway)
- Responder with pluggable providers (service-b-responder)
- React UI (ui)

## Quick run (3 terminals)
1. Responder:
```
cd service-b-responder
npm install
npm run dev
```
2. Gateway:
```
cd service-a-gateway
npm install
npm run dev
```
3. UI:
```
cd ui
npm install
npm run dev
```
Open http://localhost:5173

## Features addressing the brief
- Two services with clear boundaries.
- Streaming via SSE from Gateway to browser.
- Multi-tenant support (X-Tenant-Id or ?tenant=...) and per-workspace in-memory history (last N).
- ChatEngine abstraction with two providers: Echo and RuleBased. Select via ?provider= or UI dropdown.
- Message model extended: optional `metadata` field (backward-compatible).
- Small retry/backoff in Gateway provider.
- History endpoint `/api/v1/chat/history` returns last messages for workspace.

## Acceptance checks
1. Streamed reply (curl):
```
curl -N -H "Accept: text/event-stream" -H "X-Tenant-Id: demo-tenant-A" "http://localhost:3000/api/v1/chat/stream?msg=Hello"
```
2. Tenant separation:
```
curl -X POST "http://localhost:3000/api/v1/chat" -H "X-Tenant-Id: demo-tenant-A" -H "Content-Type: application/json" -d '{"message":"hello from A"}'
curl -X POST "http://localhost:3000/api/v1/chat" -H "X-Tenant-Id: demo-tenant-B" -H "Content-Type: application/json" -d '{"message":"hello from B"}'
curl "http://localhost:3000/api/v1/debug/state"
```
3. UI: Open http://localhost:5173, type message, press Enter/send, see streaming, toggle language, select provider, history loads on page load.

## Notes on backward-compatible message model
Messages now include an optional `metadata` field. Older clients that only read `text` continue to work — `metadata` is optional and ignored if absent.

## Time spent
~6 hours

## Trade-offs
- In-memory storage (no DB) as required.
- Responder is simple; engines show how provider swapping works.
- Provider selection via query param for simplicity.

