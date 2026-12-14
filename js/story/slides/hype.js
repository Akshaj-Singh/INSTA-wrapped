import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'hype',
  section = 'Taste',
  shareable = true,
  reason = 'No dated story likes with names';
export function isAvailable(s) {
  return Boolean(s.hype);
}
export function render(s, container) {
  const { account } = container;
  const title = titles[id];
  return { title, hero: account(s.hype[0]), note: num(s.hype[1]) + ' stories liked by you' };
}
