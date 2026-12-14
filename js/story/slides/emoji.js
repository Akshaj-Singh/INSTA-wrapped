import { titles } from '../../copy.js';
export const id = 'emoji',
  section = 'People',
  shareable = true,
  reason = 'Needs emojis in both two-month windows';
export function isAvailable(s) {
  return Boolean(s.evolution && s.early && s.late);
}
export function render(s, container) {
  const title = titles[id];
  return { title, hero: s.early + ' → ' + s.late, note: 'First two months to last two months' };
}
