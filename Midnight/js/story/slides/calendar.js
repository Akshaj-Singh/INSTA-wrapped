import { titles } from '../../copy.js';
import { month } from '../helpers.js';
export const id = 'calendar',
  section = 'People',
  shareable = true,
  reason = 'No month with two direct messages';
export function isAvailable(s) {
  return Boolean(s.calendar.some(Boolean));
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    rows: s.calendar.map((n, i) => [month(i), n ? name(n) : '— quiet month']),
    art: 'timeline',
  };
}
