import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'top',
  section = 'People',
  shareable = true,
  reason = 'Needs 20 messages each way';
export function isAvailable(s) {
  return Boolean(s.top.length);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    rows: s.top.map((c) => [name(c.name), num(c.n)]),
    art: 'podium',
    fine: 'Direct chats · at least 20 messages each way',
  };
}
