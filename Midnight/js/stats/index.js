import { config as k } from '../config.js';
import { language, bump, rank } from './language.js';
import { analyseChat, median } from './chats.js';
export const top = (a, key) => a.filter((v) => v[key] > 0).sort((x, y) => y[key] - x[key])[0];
export const date = (t) =>
  new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const month = (i) => new Date(2020, i, 1).toLocaleDateString('en-US', { month: 'short' });
export const hour = (i) => (i % 12 || 12) + (i < 12 ? ' AM' : ' PM');
export function compute(db, opt = {}) {
  const me = opt.me ?? db.me,
    hidden = new Set(opt.hidden),
    people = new Set(opt.people);
  const years = new Map(),
    all = [],
    chats = [],
    events = [],
    labels = new Map(),
    menus = [];
  function record(t, active) {
    if (!t) return;
    const y = new Date(t).getFullYear();
    if (!years.has(y)) years.set(y, 0);
    if (active) bump(years, y);
  }
  for (const c of db.chats) {
    const others = [...c.people].filter((n) => n !== me),
      group = c.people.size > 2;
    const s = (group ? c.title : others[0]) || c.title || 'Unnamed chat';
    bump(labels, s);
    const name = s + (labels.get(s) > 1 ? ' · ' + labels.get(s) : '');
    const id = menus.length;
    menus.push({ name, id, group });
    if (hidden.has(id) || [...c.people].some((n) => people.has(n)) || !c.people.has(me)) continue;
    chats.push({ name, group, others, items: c.items });
    for (const m of c.items) record(m.time, m.sender === me);
  }
  for (const e of db.events)
    if (!people.has(e.account)) {
      events.push(e);
      record(e.time, ['like', 'comment'].includes(e.kind));
    }
  const ordered = rank(years)
    .sort((a, b) => b[1] - a[1] || b[0] - a[0])
    .map((a) => a[0]);
  const year = Number(opt.year) || ordered[0],
    match = (t) => t && new Date(t).getFullYear() === year;
  const review = {
    menus,
    people: db.people,
    owner: db.owner,
    me,
    years: [...new Set([...ordered, ...(opt.years || [])])],
    year,
    warnings: db.warnings,
    accounts: [...new Set(db.events.map((e) => e.account).filter(Boolean))],
  };
  const hours = Array(24).fill(0),
    months = Array(12).fill(0),
    days = new Set(),
    counts = {},
    sources = {},
    ranks = {},
    following = new Set(),
    followers = new Set();
  let lo = Infinity,
    hi = 0,
    sent = 0,
    received = 0,
    shares = 0,
    night = 0;
  function touch(t, active) {
    lo = Math.min(lo, t);
    hi = Math.max(hi, t);
    if (!active) return;
    const d = new Date(t);
    hours[d.getHours()]++;
    months[d.getMonth()]++;
    days.add(new Date(year, d.getMonth(), d.getDate()).getTime());
  }
  for (const e of events) {
    if (e.kind === 'following') following.add(e.account.toLowerCase());
    if (e.kind === 'followers') followers.add(e.account.toLowerCase());
    if (!match(e.time)) continue;
    touch(e.time, ['like', 'comment'].includes(e.kind));
    counts[e.kind] = (counts[e.kind] || 0) + 1;
    const src = (sources[e.kind] ??= { lo: Infinity, hi: 0 });
    src.lo = Math.min(src.lo, e.time);
    src.hi = Math.max(src.hi, e.time);
    bump((ranks[e.kind] ??= new Map()), e.account);
  }
  for (const c of chats) {
    const items = c.items.filter((m) => match(m.time));
    if (!items.length) continue;
    all.push({ ...c, items, quote: items[0].text.slice(0, 180) });
    for (const m of items) {
      const mine = m.sender === me;
      touch(m.time, mine);
      if (mine) {
        sent++;
        if (m.type === 'share') shares++;
        if (new Date(m.time).getHours() < k.nightEnd) night++;
      } else received++;
    }
  }
  if (!hi) return { review };
  let len = 0,
    prev,
    begin,
    streak;
  for (const t of [...days].sort((a, b) => a - b)) {
    if (prev !== t) {
      len = 0;
      begin = t;
    }
    const d = new Date(t);
    d.setDate(d.getDate() + 1);
    prev = d.getTime();
    if (++len > (streak?.len || 0)) streak = { len, begin, end: t };
  }
  const totals = {
    firstMonth: new Date(lo).getMonth(),
    lastMonth: new Date(hi).getMonth(),
    replies: [],
  };
  const lang = language([...db.people, ...review.accounts, me]);
  const list = all
    .map((c) => {
      const summary = analyseChat(c, me, lo, hi, lang, totals);
      c.items = [];
      return summary;
    })
    .sort((a, b) => b.n - a.n);
  const direct = list.filter((c) => !c.group),
    groups = list.filter((c) => c.group),
    eligible = direct.filter((c) => c.sent >= k.minSide && c.received >= k.minSide);
  const sum = (key) => direct.reduce((a, c) => a + c[key], 0);
  const starts = sum('starts'),
    mine = sum('mine'),
    runs = sum('runs'),
    reply = median(totals.replies);
  const calendar = months.map(
    (_, i) =>
      direct.filter((c) => c.months[i] >= k.minMonth).sort((a, b) => b.months[i] - a.months[i])[0]
        ?.name,
  );
  const change = direct.filter((c) => c.n >= k.minChange && totals.lastMonth > totals.firstMonth);
  const words = rank(lang.words)
    .filter((x) => x[1] > 1)
    .slice(0, 12);
  const liked = rank(ranks.like || []),
    saved = rank(ranks.save || []),
    hype = rank(ranks.storyLike || [])[0];
  const notBack = followers.size ? [...following].filter((n) => !followers.has(n)) : [];
  const p = k.scores,
    avg = direct.length
      ? direct.reduce((n, c) => n + c.outgoing / Math.max(1, c.sent), 0) / direct.length
      : 0;
  const scores = [
    sent && shares / sent / Math.max(p.share, avg * 1.5),
    sent && night / sent / p.night,
    starts && Math.min(runs / starts / p.runs, sum('sent') / starts / p.length),
    reply == null ? 0 : p.instant / Math.max(1, reply),
    (counts.like || 0) / Math.max(p.likes, 10 * sent),
    starts && mine / starts / p.starter,
  ].map((x) => Math.min(1, x));
  const type =
    sent + (counts.like || 0) >= k.minType && Math.max(...scores) > 0
      ? scores.indexOf(Math.max(...scores))
      : -1;
  for (const c of list) if (!eligible.slice(0, 5).includes(c)) delete c.quote;
  return {
    review,
    stats: {
      year,
      me,
      lo,
      hi,
      hours,
      months,
      streak,
      counts,
      sources,
      sent,
      received,
      shares,
      night,
      starts,
      mine,
      runs,
      reply,
      calendar,
      words,
      liked,
      saved,
      hype,
      notBack,
      topics: db.topics.slice(0, 6),
      type,
      scores,
      peak: hours.indexOf(Math.max(...hours)),
      busy: months.indexOf(Math.max(...months)),
      total: list.length,
      top: eligible.slice(0, 5),
      groups,
      session: list
        .map((c) => c.best)
        .filter(Boolean)
        .sort((a, b) => b.duration - a.duration)[0],
      runner: top(direct, 'runs'),
      owl: top(direct, 'night'),
      dealer: top(direct, 'incoming'),
      customer: top(direct, 'outgoing'),
      laugh: top(direct, 'laugh'),
      up: top(change, 'change'),
      down: top(
        change.map((c) => ({ ...c, loss: -c.change })),
        'loss',
      ),
      early: rank(lang.early)[0]?.[0],
      late: rank(lang.late)[0]?.[0],
      evolution: totals.lastMonth - totals.firstMonth >= 3,
    },
  };
}
