import { titles } from '../../copy.js';
import { num, date, month } from '../helpers.js';
export const id = 'month',
  section = 'Activity',
  shareable = true,
  reason = 'No dated personal activity';
export function isAvailable(s) {
  return Boolean(s.streak);
}
export function render(s, container) {
  const title = titles[id];
  return {
    title,
    hero: month(s.busy),
    note: 'Busiest month · ' + num(s.months[s.busy]) + ' actions',
    art: 'bars',
    values: s.months,
    rows: [[s.streak.len + ' days in a row', date(s.streak.begin) + ' – ' + date(s.streak.end)]],
  };
}
