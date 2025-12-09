import { Message } from './types';

const store = new Map<string, Message[]>();
const LAST_N = Number(process.env.LAST_N || 20);

export function ensureWorkspace(ws: string) {
  if (!store.has(ws)) store.set(ws, []);
}

export function pushMessage(ws: string, msg: Message) {
  ensureWorkspace(ws);
  store.get(ws)!.push(msg);
  // keep only last N in memory per workspace
  const arr = store.get(ws)!;
  if (arr.length > LAST_N) {
    store.set(ws, arr.slice(-LAST_N));
  }
}

export function getHistory(ws: string) {
  ensureWorkspace(ws);
  return store.get(ws)!;
}

export function getState() {
  const out: Record<string, Message[]> = {};
  for (const [k,v] of store.entries()) out[k] = v;
  return out;
}
