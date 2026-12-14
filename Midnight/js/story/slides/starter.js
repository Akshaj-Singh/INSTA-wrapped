import { titles } from '../../copy.js';
import { num, pct } from '../helpers.js';
export const id = 'starter',
  section = 'People',
  shareable = true,
  reason = 'No direct conversations';
export function isAvailable(s) {
  return Boolean(s.starts);
}
export function render(s, container) {
  const title = titles[id];
  return {
    title,
    hero: pct(s.mine / s.starts),
    note: 'Started by you · ' + num(s.mine) + ' of ' + num(s.starts),
    art: 'split',
    values: [s.mine / s.starts],
    rows: [
      ['You', num(s.mine)],
      ['Everyone else', num(s.starts - s.mine)],
    ],
    fine: 'First message or a gap of at least 6 hours.',
  };
}
