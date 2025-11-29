import express from 'express';
import { responderHandler } from './responder';

const app = express();
app.use(express.json());

app.post('/respond', (req, res) => {
  const { message, tenantId } = req.body || {};
  const mode = req.query.mode as string | undefined;
  const reply = responderHandler({ message: String(message || ''), tenantId: String(tenantId || 'unknown'), mode });
  return res.json({ reply });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`Responder listening on http://localhost:${port}`);
});
