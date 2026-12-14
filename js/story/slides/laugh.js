import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'laugh',
  section = 'People',
  shareable = true,
  reason = 'No matching laughs';
export function isAvailable(s) {
  return Boolean(s.laugh);
}
export function render(s, container) {
  const { name } = container;
  const title = titles[id];
  return {
    title,
    hero: name(s.laugh.name),
    note: num(s.laugh.laugh) + ' messages · estimate',
    art: 'meter',
    values: [s.laugh.laugh / s.laugh.received],
    fine: 'Your laugh reaction or a laugh within two minutes.',
  };
}
