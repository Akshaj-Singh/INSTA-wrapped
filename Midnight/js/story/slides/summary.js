import { titles } from '../../copy.js';
import { metrics, hour } from '../helpers.js';
export const id = 'summary',
  section = 'Finale',
  shareable = true,
  reason = '';
export function isAvailable(s) {
  return Boolean(true);
}
export function render(s, container) {
  const { name, account, word } = container;
  const title = titles[id];
  return {
    title,
    hero: String(s.year),
    rows: [
      s.top.length && ['Top chat', name(s.top[0].name)],
      s.liked.length && ['Top creator', account(s.liked[0][0])],
      s.streak && ['Peak hour', hour(s.peak)],
      s.streak && ['Longest streak', s.streak.len + ' days'],
      s.words.length && ['Your word', s.words[word][0]],
      ...metrics(s).filter(([key]) => !['Videos watched', 'Posts viewed'].includes(key)),
    ]
      .filter(Boolean)
      .slice(0, 5),
    art: 'summary',
  };
}
