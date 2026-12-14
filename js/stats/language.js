import { config as k } from '../config.js';
export const bump = (map, key, n = 1) => {
  if (key) map.set(key, (map.get(key) || 0) + n);
};
export const rank = (map) => [...map].sort((a, b) => b[1] - a[1]);
const split = (s) => s.toLowerCase().match(/\p{L}[\p{L}\p{M}]*/gu) || [];
const segment = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const stop =
  'you your yours this they that their them the are she his her him from for has have had will would when where why how what who with was were and but can could did does doing just about out now not all there here then than also like only get got some any too very really one our its into don nahi nhi hai hain mein mai main tum hum aap kya kar aur bhi yeh woh toh hoon tha thi kuch nahi kaise toh bas par phir mera meri tere teri bhai yaar lol lmao haha fuck fucking shit bitch cunt dick sex porn nudes sexy asshole chutiya madarchod bhenchod behenchod'.split(
    ' ',
  );
export function language(names) {
  const blocked = new Set([...stop, ...names.flatMap(split)]),
    words = new Map(),
    early = new Map(),
    late = new Map();
  function read(s, mine, pair, first, last) {
    if (!s) return;
    if (mine)
      for (const w of split(s.replace(/(?:https?:\/\/|www\.|@)\S+|\S+\.\w+\/\S*/gi, '')))
        if (w.length >= k.minWord && !blocked.has(w)) bump(words, w);
    if (!/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(s)) return;
    for (const { segment: e } of segment.segment(s))
      if (/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(e)) {
        bump(pair, e);
        if (mine && first) bump(early, e);
        if (mine && last) bump(late, e);
      }
  }
  return { read, words, early, late };
}
