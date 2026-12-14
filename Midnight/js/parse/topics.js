import { rows, fields, list } from './common.js';
import { text } from './encoding.js';
export function topics(data) {
  return rows(data).flatMap((row) => {
    const get = fields(row);
    const values = [
      get('name', 'topic', 'interest') || row?.name || row?.title || row,
      ...list(row?.string_list_data).map((v) => v?.value),
    ];
    return [...new Set(values.map(text).filter(Boolean))].map((name) => ({ name }));
  });
}
