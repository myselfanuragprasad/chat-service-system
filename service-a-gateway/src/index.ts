import express from 'express';
import cors from 'cors';
import { HttpResponderProvider } from './aiProvider';
import { chunkText } from './chunker';
import { pushMessage, getHistory, getState } from './store';
import { Message } from './types';
import { randomUUID } from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

const responderBase = process.env.RESPONDER_URL || 'http://localhost:4000';
const provider = new HttpResponderProvider(responderBase, Number(process.env.RETRIES || 2));

function resolveWorkspace(req: express.Request) {
  const header = req.header('x-tenant-id') || req.header('x-workspace-id');
  if (header) return header;
  // fallback to query param for EventSource (browser can't set headers)
  const q = String(req.query.tenant || req.query.workspace || '');
  return q || 'unknown';
}

// POST to accept a chat message and store it (client should call this before opening stream)
app.post('/api/v1/chat', async (req, res) => {
  const ws = resolveWorkspace(req);
  const { message, metadata } = req.body || {};
  if (!message) return res.status(400).json({ error: 'message required' });
  const msg: Message = { id: randomUUID(), workspace: ws, from: 'user', text: message, ts: Date.now(), metadata };
  pushMessage(ws, msg);
  res.status(202).json({ accepted: true });
});

// GET stream: ask responder, store reply, then stream chunks
app.get('/api/v1/chat/stream', async (req, res) => {
  const ws = resolveWorkspace(req);
  const msg = String(req.query.msg || '');
  const providerName = String(req.query.provider || '');
  const mode = String(req.query.mode || '');
  if (!msg) return res.status(400).json({ error: 'msg query required' });

  // call responder with retry/backoff built into provider
  let reply = '';
  try {
    reply = await provider.getReply(msg, ws, { provider: providerName || undefined, mode: mode || undefined });
  } catch (err: any) {
    console.error(`[${ws}] responder error`, err?.message || err);
    res.status(502).json({ error: 'responder error' });
    return;
  }

  // store the assistant message with optional metadata (demonstrate evolution)
  const botMsg: Message = { id: randomUUID(), workspace: ws, from: 'assistant', text: reply, ts: Date.now(), metadata: { provider: providerName || 'default' } };
  pushMessage(ws, botMsg);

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

  req.on('close', () => clearInterval(timer));
});

// history endpoint: return last N messages for workspace
app.get('/api/v1/chat/history', (req, res) => {
  const ws = resolveWorkspace(req);
  res.json(getHistory(ws));
});

// debug state
app.get('/api/v1/debug/state', (req, res) => {
  res.json(getState());
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Gateway listening on http://localhost:${port}`);
  console.log(`Responder URL: ${responderBase}`);
});
