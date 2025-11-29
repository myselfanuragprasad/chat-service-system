export function responderHandler(opts: { message: string; tenantId: string; mode?: string }) {
  const { message, tenantId, mode } = opts;
  // simple synthetic 'AI' reply: reversed input with tenant prefix
  const base = `Responder(${tenantId}): ` + message.split('').reverse().join('');
  if (mode === 'slow') {
    // longer reply for streaming demo
    return base + '\n' + Array.from({ length: 8 }, (_, i) => ` extra part ${i + 1}`).join(' | ');
  }
  return base;
}
