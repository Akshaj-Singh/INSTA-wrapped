import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'reels',
  section = 'People',
  shareable = true,
  reason = 'No shared posts or reels in direct chats';
export function isAvailable(s) {
  return Boolean(s.dealer || s.customer);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    rows: [
      s.dealer && ['Your supplier', name(s.dealer.name) + ' · ' + num(s.dealer.incoming)],
      s.customer && [
        'Your best customer',
        name(s.customer.name) + ' · ' + num(s.customer.outgoing),
      ],
    ].filter(Boolean),
    art: 'cards',
  };
}
