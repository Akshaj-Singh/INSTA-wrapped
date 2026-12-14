import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'group',
  section = 'People',
  shareable = true,
  reason = 'No group chats';
export function isAvailable(s) {
  return Boolean(s.groups.length);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  const c = s.groups[0],
    who = (n) => (n === s.me ? 'You' : name(n)),
    react = c.reactors.find(([n]) => !c.roles.some(([v]) => v === n));
  return {
    title,
    hero: name(c.name),
    note: num(c.n) + ' messages',
    rows: [
      ['Most messages', who(c.roles[0][0]) + ' · ' + c.roles[0][1]],
      react && ['Reactions only', who(react[0]) + ' · ' + react[1]],
      c.quiet && ['No sends recorded', who(c.quiet)],
      ...s.groups.slice(1, 3).map((g) => [name(g.name), num(g.n)]),
    ].filter(Boolean),
  };
}
