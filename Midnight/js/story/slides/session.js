import { titles } from '../../copy.js';
import { num, dur, date } from '../helpers.js';
export const id = 'session',
  section = 'People',
  shareable = true,
  reason = 'No two-way session within 15 minutes';
export function isAvailable(s) {
  return Boolean(s.session);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  const c = s.session;
  return {
    title,
    hero: dur(c.duration / 1000),
    note: date(c.time) + ' · ' + num(c.count) + ' messages',
    rows: [[name(c.name), '']],
    fine: 'First to last message, with gaps of at most 15 minutes.',
    art: 'timer',
  };
}
