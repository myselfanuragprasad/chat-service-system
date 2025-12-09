const GATEWAY = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:3000';
const TENANT = import.meta.env.VITE_TENANT_ID || 'demo-tenant-A';
export async function postChat(message: string, tenant = TENANT, metadata?: any) {
  const url = `${GATEWAY}/api/v1/chat`;
  return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': tenant }, body: JSON.stringify({ message, metadata }) });
}
export function getStreamUrl(msg: string, tenant = TENANT, provider?: string, mode?: string) {
  const q = new URLSearchParams({ msg, tenant });
  if (provider) q.set('provider', provider);
  if (mode) q.set('mode', mode);
  return `${GATEWAY}/api/v1/chat/stream?${q.toString()}`;
}
export function historyUrl(tenant = TENANT) { return `${GATEWAY}/api/v1/chat/history?tenant=${tenant}`; }
export const TENANT_ID = TENANT;
