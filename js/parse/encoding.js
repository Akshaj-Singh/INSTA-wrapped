const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
export function fixText(str) {
  if (typeof str !== 'string' || /[^\x00-\xff]/.test(str) || !/[^\x00-\x7f]/.test(str)) return str;
  try {
    return decoder.decode(Uint8Array.from(str, (c) => c.charCodeAt(0)));
  } catch {
    return str;
  }
}
export const text = (v) => (typeof v === 'string' ? fixText(v).trim() : '');
