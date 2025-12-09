/**
 * Two simple providers:
 * - EchoEngine: returns message reversed with prefix
 * - RuleBasedEngine: checks for keywords and returns canned replies
 */

export interface ChatEngine {
  reply(message: string, tenantId?: string, mode?: string): string;
}

export class EchoEngine implements ChatEngine {
  reply(message: string, tenantId?: string) {
    const base = `Echo(${tenantId || 'unknown'}): ` + message.split('').reverse().join('');
    return base;
  }
}

export class RuleBasedEngine implements ChatEngine {
  reply(message: string, tenantId?: string, mode?: string) {
    const text = message.toLowerCase();
    if (text.includes('hello') || text.includes('hi')) return `Rule(${tenantId}): Hello! How can I help?`;
    if (text.includes('bye') || text.includes('goodbye')) return `Rule(${tenantId}): Goodbye!`;
    if (text.includes('price')) return `Rule(${tenantId}): Our pricing is flexible — contact sales.`;
    // fallback
    const fallback = `Rule(${tenantId}): I don't have a rule for that. You said: ${message}`;
    if (mode === 'slow') {
      return fallback + ' | More details: ' + Array.from({length:5},(_,i)=>`part${i+1}`).join(' ');
    }
    return fallback;
  }
}
