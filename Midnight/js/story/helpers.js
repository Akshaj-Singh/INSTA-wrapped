export { date, month, hour } from '../stats/index.js';
export { types } from '../copy.js';
export const num = (n) => n.toLocaleString('en-US');
export const dur = (s) =>
  s < 60
    ? Math.round(s) + 's'
    : s < 3600
      ? Math.floor(s / 60) + 'm ' + Math.floor(s % 60) + 's'
      : Math.floor(s / 3600) + 'h ' + Math.floor((s % 3600) / 60) + 'm';
export const pct = (n) => Math.round(100 * n) + '%';
export const metrics = (s) =>
  [
    ['Messages sent', s.sent],
    ['Posts liked', s.counts.like],
    ['Posts & reels sent', s.shares],
    ['Comments written', s.counts.comment],
    ['Messages received', s.received],
    ['New follows', s.counts.following],
    ['Posts saved', s.counts.save],
    ['Stories published', s.counts.story],
    ['Posts published', s.counts.post],
    ['Story likes', s.counts.storyLike],
    ['Videos watched', s.counts.watch],
    ['Posts viewed', s.counts.view],
    ['Polls', s.counts.poll],
    ['Emoji sliders', s.counts.slider],
    ['Comment likes', s.counts.commentLike],
  ].filter((x) => x[1]);
