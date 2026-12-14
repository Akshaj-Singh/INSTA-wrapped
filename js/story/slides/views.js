import { titles } from '../../copy.js';
import { num, date } from '../helpers.js';
export const id = 'views',
  section = 'Taste',
  shareable = true,
  reason = 'No dated viewing records';
export function isAvailable(s) {
  return Boolean(s.counts.watch || s.counts.view);
}
export function render(s, container) {
  const title = titles[id];
  return {
    title,
    rows: ['watch', 'view']
      .filter((k) => s.counts[k])
      .map((k) => [
        (k === 'watch' ? 'Videos watched' : 'Posts viewed') + ' · ' + num(s.counts[k]),
        date(s.sources[k].lo) + ' – ' + date(s.sources[k].hi),
      ]),
    fine: 'Only the dates available in this export.',
  };
}
