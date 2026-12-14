import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'saved',
  section = 'Taste',
  shareable = true,
  reason = 'No saved creator names';
export function isAvailable(s) {
  return Boolean(s.saved.length);
}
export function render(s, container) {
  const { account } = container;
  const title = titles[id];
  return { title, rows: s.saved.slice(0, 5).map(([n, v]) => [account(n), num(v) + ' saves']) };
}
