import { ChatMessage, TenantId } from './types';

/**
 * Simple in-memory per-tenant storage.
 * Encapsulated here so later we can swap storage implementation.
 */
const store = new Map<TenantId, ChatMessage[]>();

export function ensureTenant(tenantId: TenantId) {
  if (!store.has(tenantId)) store.set(tenantId, []);
}

export function pushMessage(tenantId: TenantId, msg: ChatMessage) {
  ensureTenant(tenantId);
  store.get(tenantId)!.push(msg);
}

export function getState() {
  const out: Record<string, ChatMessage[]> = {};
  for (const [k, v] of store.entries()) out[k] = v;
  return out;
}
