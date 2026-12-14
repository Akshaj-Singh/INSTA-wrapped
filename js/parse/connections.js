import { rows, fields } from './common.js';
import { text } from './encoding.js';
import { timeOf } from './dates.js';
export function connections(data, direction) {
  const out = [];
  for (const row of rows(data)) {
    const first = row?.string_list_data?.[0],
      get = fields(row);
    const account =
      text(row?.title) ||
      text(first?.value) ||
      text(get('username', 'account', 'name') || row?.username);
    if (account)
      out.push({
        account,
        direction,
        time: timeOf(first?.timestamp ?? row.timestamp ?? get('time', 'date', 'timestamp')),
      });
  }
  return out;
}
