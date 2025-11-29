import express from 'express';
import cors from 'cors';
import { HttpResponderProvider } from './aiProvider';
import { chunkText } from './chunker';
import { ensureTenant, pushMessage, getState } from './store';
import { ChatMessage } from './types';

const app = express();
app.use(cors());
app.use(express.json());

const responderBase = process.env.RESPONDER_URL || 'http://localhost:4000';
const provider = new HttpResponderProvider(responderBase);

// Helper: read tenant from header OR query param (safer for EventSource usage)
function resolveTenant(req: express.Request): string {
  const header = req.header('x-tenant-id');
  if (header) return header;
  // support tenant via query param (e.g., ?tenant=demo-tenant-A) because EventSource cannot send headers
  const q = String(req.query.tenant || '');
  return q || 'unknown';
}

// POST: accept user message and store it
app.post('/api/v1/chat', async (req, res) => {
  const tenantId = resolveTenant(req);
  console.log(`[${tenantId}] POST /api/v1/chat`);
  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message required' });
  pushMessage(tenantId, { from: 'user', text: message, ts: Date.now() });
  res.status(202).json({ accepted: true });
});

// SSE stream: streams chunk events and a final done event
app.get('/api/v1/chat/stream', async (req, res) => {
  const tenantId = resolveTenant(req);
  const msg = String(req.query.msg || '');
  const mode = String(req.query.mode || '');
  console.log(`[${tenantId}] GET /api/v1/chat/stream?msg=${msg} mode=${mode}`);

  if (!msg) return res.status(400).json({ error: 'msg query required' });

  // Call responder via provider
  let reply = '';
  try {
    reply = await provider.getReply(msg, tenantId, mode || undefined);
  } catch (err: any) {
    console.error('error calling responder', err?.message || err);
    res.status(502).json({ error: 'responder error' });
    return;
  }

  // store final reply
  pushMessage(tenantId, { from: 'bot', text: reply, ts: Date.now() });

  // SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders && res.flushHeaders();

  const chunks = chunkText(reply, Number(process.env.CHUNK_MAX || 24));
  const interval = Number(process.env.CHUNK_MS || 90);

  let i = 0;
  const timer = setInterval(() => {
    if (i < chunks.length) {
      const data = chunks[i++];
      res.write(`event: chunk\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    } else {
      res.write(`event: done\n`);
      res.write(`data: {}\n\n`);
      clearInterval(timer);
      try { res.end(); } catch {}
    }
  }, interval);

  req.on('close', () => {
    clearInterval(timer);
  });
});

// debug endpoint
app.get('/api/v1/debug/state', (req, res) => {
  res.json(getState());
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Gateway listening on http://localhost:${port}`);
  console.log(`Configured responder: ${responderBase}`);
});
