import { titles } from '../../copy.js';
import { num, dur, date } from '../helpers.js';
export const id = 'profile',
  section = 'People',
  shareable = true,
  reason = 'No qualifying direct chat';
export function isAvailable(s) {
  return Boolean(s.top.length);
}
export function render(s, container) {
  const { name, reveal, profileIndex } = container;
  const title = titles[id];
  const c = s.top[profileIndex || 0];
  return {
    title: 'No. ' + ((profileIndex || 0) + 1) + '  /  ' + title,
    hero: name(c.name),
    note: num(c.n) + ' messages exchanged',
    rows: [
      ['You started', c.mine + ' of ' + c.starts],
      c.reply != null && ['Your median reply', dur(c.reply)],
      c.theirs != null && ['Their median reply', dur(c.theirs)],
      c.emoji && ['Most used together', c.emoji],
      ['First message', date(c.first)],
    ].filter(Boolean),
    fine: reveal ? c.quote : 'Reply times require 20 replies per person.',
    action: c.quote ? 'Reveal message' : null,
  };
}
