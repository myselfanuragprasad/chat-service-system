export function chunkText(text: string, maxChars = 24): string[] {
  if (!text) return [];
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) {
      cur = (cur + ' ' + w).trim();
    } else {
      if (cur) chunks.push(cur);
      cur = w;
    }
  }
  if (cur) chunks.push(cur);
  // ensure we have at least 2 chunks for short replies (but do not split mid-word)
  if (chunks.length === 1 && chunks[0].length > 6) {
    const half = Math.ceil(chunks[0].length/2);
    const single = chunks[0];
    return [single.slice(0, half), single.slice(half)];
  }
  return chunks;
}
