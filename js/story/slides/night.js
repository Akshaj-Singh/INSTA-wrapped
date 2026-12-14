import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'night',
  section = 'People',
  shareable = true,
  reason = 'No direct messages from midnight to 5 AM';
export function isAvailable(s) {
  return Boolean(s.owl);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    hero: name(s.owl.name),
    note: num(s.owl.night) + ' messages exchanged',
    fine: 'Midnight to 5 AM · local time',
    art: 'stars',
  };
}
