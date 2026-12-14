import { titles } from '../../copy.js';
import { date } from '../helpers.js';
export const id = 'intro',
  section = 'Activity',
  shareable = true,
  reason = '';
export function isAvailable(s) {
  return Boolean(true);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    hero: String(s.year),
    note: date(s.lo) + ' – ' + date(s.hi),
    rows: s.me ? [[name(s.me, true), '']] : [],
    art: 'record',
  };
}
