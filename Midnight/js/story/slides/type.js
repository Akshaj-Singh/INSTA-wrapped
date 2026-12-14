import { titles } from '../../copy.js';
import { pct, metrics, types } from '../helpers.js';
export const id = 'type',
  section = 'Finale',
  shareable = true,
  reason = 'Needs 20 sends or likes, a signal and three metrics';
export function isAvailable(s) {
  return Boolean(
    s.type >= 0 &&
      metrics(s).filter(([key]) => !['Videos watched', 'Posts viewed'].includes(key)).length >= 3,
  );
}
export function render(s, container) {
  const title = titles[id];
  return {
    title,
    hero: types[s.type][0],
    note: 'Why this? ' + types[s.type][1],
    rows: metrics(s)
      .filter(([key]) => !['Videos watched', 'Posts viewed'].includes(key))
      .slice(0, 3),
    art: 'trading',
    fine: 'Highest matching score · ' + pct(s.scores[s.type]),
  };
}
