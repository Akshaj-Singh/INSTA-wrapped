import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'follow',
  section = 'Taste',
  shareable = true,
  reason = 'Needs both lists and unmatched accounts';
export function isAvailable(s) {
  return Boolean(s.notBack.length);
}
export function render(s, container) {
  const { account, reveal } = container;
  const title = titles[id];
  return {
    title,
    hero: num(s.notBack.length),
    note: 'Following but absent from followers',
    rows: reveal ? s.notBack.slice(0, 5).map((n) => [account(n), '']) : [],
    fine: 'Export snapshot · not tied to this year. Up to five shown.',
    action: 'Reveal accounts',
  };
}
