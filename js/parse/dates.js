export function timeOf(value) {
  if (typeof value === 'string' && !/^\d+(\.\d+)?$/.test(value)) return null;
  if (!['string', 'number'].includes(typeof value)) return null;
  const n = Number(value),
    ms = Math.trunc(n < 1e11 ? n * 1000 : n);
  return Number.isFinite(ms) && ms >= Date.UTC(2010, 0) && ms <= Date.now() + 86400000 ? ms : null;
}
export const yearOf = (t) => new Date(t).getFullYear();
export const inYear = (item, year) => item.time != null && yearOf(item.time) === Number(year);
export function defaultYear(years) {
  return Object.keys(years).sort((a, b) => years[b].activity - years[a].activity || b - a)[0];
}
