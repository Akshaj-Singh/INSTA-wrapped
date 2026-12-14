import { titles } from '../../copy.js';
import { metrics } from '../helpers.js';
export const id = 'numbers',
  section = 'Activity',
  shareable = true,
  reason = 'No supported totals';
export function isAvailable(s) {
  return Boolean(metrics(s).some(([key]) => !['Videos watched', 'Posts viewed'].includes(key)));
}
export function render(s, container) {
  const title = titles[id];
  return {
    title,
    rows: metrics(s)
      .filter(([key]) => !['Videos watched', 'Posts viewed'].includes(key))
      .slice(0, 4),
    art: 'numbers',
  };
}
