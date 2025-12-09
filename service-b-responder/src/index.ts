import express from 'express';
import { EchoEngine, RuleBasedEngine } from './providers';
import { ReqBody } from './types';

const app = express();
app.use(express.json());

// Provider selection by query param ?provider=echo|rule or env default PROVIDER=echo
const DEFAULT_PROVIDER = process.env.PROVIDER || 'echo';

function getProvider(name?: string) {
  const n = (name || DEFAULT_PROVIDER).toLowerCase();
  if (n === 'rule') return new RuleBasedEngine();
  return new EchoEngine();
}

app.post('/respond', (req, res) => {
  const body: ReqBody = req.body || {};
  const provider = getProvider(String(req.query.provider || body['provider'] || DEFAULT_PROVIDER));
  const mode = String(req.query.mode || '');
  const reply = provider.reply(body.message || '', body.tenantId, mode);
  return res.json({ reply });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Responder listening on http://localhost:${port} (default provider=${DEFAULT_PROVIDER})`);
});
