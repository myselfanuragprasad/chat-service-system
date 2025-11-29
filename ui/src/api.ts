const GATEWAY = import.meta.env.VITE_GATEWAY_URL || 'http://localhost:3000';
const TENANT = import.meta.env.VITE_TENANT_ID || 'demo-tenant-A';

// POST user message (includes tenant header for APIs that accept headers)
export async function postChat(message: string, tenant = TENANT) {
  const url = `${GATEWAY}/api/v1/chat`;
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Tenant-Id': tenant },
    body: JSON.stringify({ message })
  });
}

// Build stream URL and include tenant as query param so EventSource can receive it
export function getStreamUrl(msg: string, tenant = TENANT, mode?: string) {
  const q = new URLSearchParams({ msg, tenant: tenant });
  if (mode) q.set('mode', mode);
  return `${GATEWAY}/api/v1/chat/stream?${q.toString()}`;
}

export const TENANT_ID = TENANT;
