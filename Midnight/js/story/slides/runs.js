import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'runs',
  section = 'People',
  shareable = true,
  reason = 'No qualifying runs before a reply';
export function isAvailable(s) {
  return Boolean(s.runner);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    hero: num(s.runs),
    note: 'Runs of three or more',
    rows: [
      ['Your busiest chat', ''],
      [name(s.runner.name), num(s.runner.runs) + ' runs'],
    ],
    art: 'bubbles',
    fine: 'Three sends within 10 minutes before a reply.',
  };
}
