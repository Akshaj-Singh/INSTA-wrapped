import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'taste',
  section = 'Taste',
  shareable = true,
  reason = 'No creator names or topics';
export function isAvailable(s) {
  return Boolean(s.liked.length || s.topics.length);
}
export function render(s, container) {
  const { account } = container;
  const title = titles[id];
  return {
    title,
    rows: s.liked.slice(0, 3).map(([n, v], i) => [i + 1 + '   ' + account(n), num(v) + ' likes']),
    tags: s.topics,
    note: s.topics.length ? 'Instagram thinks you’re into' : 'Most liked creators',
    fine: s.topics.length ? 'Topics are not tied to a year.' : '',
  };
}
