import { titles } from '../../copy.js';
import { num, hour } from '../helpers.js';
export const id = 'peak',
  section = 'Activity',
  shareable = true,
  reason = 'No sent messages, likes or comments';
export function isAvailable(s) {
  return Boolean(s.streak);
}
export function render(s, container) {
  const title = titles[id];
  const i = s.peak;
  return {
    title:
      i < 5
        ? 'After-hours regular'
        : i < 9
          ? 'Sunrise scroller'
          : i < 12
            ? 'Morning messenger'
            : i < 17
              ? 'Lunch break legend'
              : 'Prime time poster',
    hero: hour(i),
    note: num(s.hours[i]) + ' sends, likes & comments',
    art: 'clock',
    values: s.hours,
  };
}
