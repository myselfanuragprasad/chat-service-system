import { chunkText } from '../src/chunker';
function assert(cond: boolean, msg: string) { if (!cond) throw new Error(msg); }
const s = 'This is a test of the chunker function';
const chunks = chunkText(s, 10);
console.log('chunks:', chunks);
assert(chunks.length >= 2, 'Expected at least 2 chunks');
console.log('chunker test passed');
