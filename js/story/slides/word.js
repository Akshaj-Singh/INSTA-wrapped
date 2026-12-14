import { titles } from '../../copy.js';
import { num } from '../helpers.js';
export const id = 'word',
  section = 'Taste',
  shareable = true,
  reason = 'No repeated words after filtering';
export function isAvailable(s) {
  return Boolean(s.words.length);
}
export function render(s, container) {
  const { word } = container;
  const title = titles[id];
  return {
    title,
    hero: s.words[word][0],
    note: num(s.words[word][1]) + ' times in your messages',
    action: s.words.length > 1 ? 'Swap word' : null,
    art: 'word',
  };
}
