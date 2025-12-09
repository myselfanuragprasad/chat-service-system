export type TenantId = string;

export type Message = {
  id: string;
  workspace: TenantId;
  from: 'user'|'assistant';
  text: string;
  ts: number;
  metadata?: Record<string, any>; // optional metadata for future evolution
};
