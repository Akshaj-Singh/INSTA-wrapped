import { text } from './encoding.js';
import { timeOf } from './dates.js';
export const list = (v) => (Array.isArray(v) ? v : []);
export function rows(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  if (data.label_values || data.string_list_data || data.string_map_data) return [data];
  return Object.values(data).flatMap(list);
}
export function fields(row) {
  const map = new Map();
  for (const [k, v] of Object.entries(row?.string_map_data || {})) map.set(k.toLowerCase(), v);
  for (const v of list(row?.label_values)) if (v?.label) map.set(text(v.label).toLowerCase(), v);
  return (...keys) => {
    for (const k of keys) {
      const v = map.get(k);
      if (v != null) return v?.timestamp ?? v?.value ?? v?.href ?? v;
    }
  };
}
export function interactions(data, kind) {
  const out = [];
  for (const row of rows(data)) {
    if (!row || typeof row !== 'object') continue;
    const get = fields(row);
    const entries = list(row.string_list_data);
    for (const v of entries.length ? entries : [row]) {
      const time = timeOf(
        v?.timestamp_ms ??
          v?.timestamp ??
          row.timestamp ??
          row.creation_timestamp ??
          get(
            'time',
            'date',
            'timestamp',
            'creation time',
            'saved on',
            'added on',
            'saved time',
            'liked on',
            'watch time',
          ) ??
          list(row.label_values).find((x) => x?.timestamp)?.timestamp ??
          row.media?.[0]?.creation_timestamp,
      );
      const account =
        text(
          get(
            'username',
            'author',
            'owner',
            'creator',
            'account',
            'media owner',
            'profile',
            'title',
            'media author',
            'post owner',
          ),
        ) ||
        text(row.username) ||
        text(row.media_owner) ||
        text(row.owner) ||
        text(row.author) ||
        (!['post', 'story', 'comment', 'view', 'watch'].includes(kind) ? text(row.title) : '');
      const url = text(v?.href || row.href || get('url', 'link'));
      if (time || account || url) out.push({ kind, account, time, url });
    }
  }
  return out;
}
