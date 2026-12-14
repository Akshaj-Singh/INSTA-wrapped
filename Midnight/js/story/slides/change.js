import { titles } from '../../copy.js';
import { date } from '../helpers.js';
export const id = 'change',
  section = 'People',
  shareable = true,
  reason = 'Needs a changing chat with 50 messages';
export function isAvailable(s) {
  return Boolean(s.up || s.down);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    rows: [
      s.up && ['Picking up · ' + name(s.up.name), s.up.early + ' ↗ ' + (s.up.n - s.up.early)],
      s.down && [
        'A quieter spell · ' + name(s.down.name),
        s.down.early + ' ↘ ' + (s.down.n - s.down.early),
      ],
    ].filter(Boolean),
    fine: 'First half vs second half of your date range.',
  };
}
