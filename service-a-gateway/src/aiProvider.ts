import axios from 'axios';

/**
 * AiProvider with retry/backoff (small)
 * getReply will attempt up to retries times with exponential backoff.
 */
export interface AiProvider {
  getReply(message: string, tenantId: string, opts?: { provider?: string; mode?: string }): Promise<string>;
}

export class HttpResponderProvider implements AiProvider {
  constructor(public baseUrl: string, public retries = 2) {}

  async sleep(ms: number) { return new Promise(r=>setTimeout(r, ms)); }

  async getReply(message: string, tenantId: string, opts?: { provider?: string; mode?: string }) {
    const provider = opts?.provider ? `?provider=${opts.provider}` : '';
    const mode = opts?.mode ? `${provider ? '&' : '?'}mode=${opts.mode}` : '';
    const url = `${this.baseUrl.replace(/\/+$/, '')}/respond${provider}${mode}`;
    let attempt = 0;
    let lastErr: any = null;
    while (attempt <= this.retries) {
      try {
        const res = await axios.post(url, { message, tenantId });
        return res.data?.reply ?? '';
      } catch (err) {
        lastErr = err;
        const backoff = 100 * Math.pow(2, attempt);
        await this.sleep(backoff);
        attempt++;
      }
    }
    throw lastErr;
  }
}
