import { rows, fields } from './common.js';
import { text } from './encoding.js';
export function profile(data) {
  for (const row of [...rows(data), data]) {
    const get = fields(row);
    const name = text(get('name', 'full name', 'display name') || row?.name || row?.full_name);
    const username = text(get('username', 'user name') || row?.username);
    if (name || username) return [{ name, username }];
  }
  return [];
}
