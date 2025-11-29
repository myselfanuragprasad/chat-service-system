# Muppet Mini Chat — Submission (Minimal)

Contents:
- /service-a-gateway
- /service-b-responder
- /ui

## One-line how to run locally
Open three terminals and run (or use three tabs):
1. `cd service-b-responder && npm install && npm run dev`
2. `cd service-a-gateway && npm install && npm run dev`
3. `cd ui && npm install && npm run dev`

## Acceptance checks (copy-paste)
1. Streamed reply:
```
curl -N -H "Accept: text/event-stream" -H "X-Tenant-Id: demo-tenant-A" "http://localhost:3000/api/v1/chat/stream?msg=Hello"
```
Expect multiple `event: chunk` then `event: done`.

2. Tenant separation (in memory):
```
curl -X POST http://localhost:3000/api/v1/chat -H "X-Tenant-Id: demo-tenant-A" -H "Content-Type: application/json" -d "{"message":"hello from A"}"
curl -X POST http://localhost:3000/api/v1/chat -H "X-Tenant-Id: demo-tenant-B" -H "Content-Type: application/json" -d "{"message":"hello from B"}"
curl http://localhost:3000/api/v1/debug/state
```
Verify separate arrays per tenant.

3. UI:
- Open http://localhost:5173
- Type a message, press Enter or click Send — observe streaming tokens
- Toggle EN/ES in header
- Use Tab to focus input, press Enter to send; focus visible; controls have labels.

## Time spent
Approximately 5 hours (development + testing + UI polish).

## Trade-offs
- In-memory store used (assignment non-goal: no DB).
- EventSource cannot include headers in browsers; tenant is sent as query param for the stream.
- Responder is a stub to keep the system simple and vendor-agnostic; AiProvider interface allows swapping.

## What I'd do next with 2 more hours
- Add a tiny unit test for the chunker.
- Add retry/backoff logic for the responder (simple 2 retries).
- Add a small Docker Compose for one-command start.

## Notes
- Environment variables supported:
  - GATEWAY_PORT (default 3000)
  - RESPONDER_URL (default http://localhost:4000)
  - CHUNK_MS (default 90)
  - CHUNK_MAX (default 24)
  - VITE_GATEWAY_URL (default http://localhost:3000)
  - VITE_TENANT_ID (default demo-tenant-A)
