import axios from 'axios';

export interface AiProvider {
  getReply(message: string, tenantId: string, mode?: string): Promise<string>;
}

export class HttpResponderProvider implements AiProvider {
  constructor(public baseUrl: string) {}

  async getReply(message: string, tenantId: string, mode?: string) {
    const url = `${this.baseUrl.replace(/\/+$/, '')}/respond${mode ? `?mode=${mode}` : ''}`;
    const res = await axios.post(url, { message, tenantId });
    return res.data?.reply ?? '';
  }
}
