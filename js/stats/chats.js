import { config as k } from '../config.js';
import { bump, rank } from './language.js';
export function median(a) {
  if (a.length < k.minReplies) return null;
  a.sort((x, y) => x - y);
  return (a[Math.floor(a.length / 2)] + a[Math.floor((a.length - 1) / 2)]) / 2;
}
export function analyseChat(c, me, lo, hi, lang, totals) {
  const arr = c.items,
    emoji = new Map(),
    roles = new Map(),
    acts = new Map(),
    replies = [],
    other = [],
    months = Array(12).fill(0);
  let sent = 0,
    night = 0,
    starts = 0,
    mine = 0,
    runs = 0,
    incoming = 0,
    outgoing = 0,
    laugh = 0,
    early = 0,
    start = 0,
    run = 0,
    both = false,
    best = null,
    lastLaugh = Infinity;
  for (let i = arr.length - 1; i >= 0; i--) {
    const m = arr[i];
    if (m.sender === me && k.laugh.test(m.text)) lastLaugh = m.time;
    else if (
      m.sender !== me &&
      (lastLaugh - m.time <= k.laughMinutes * 60000 ||
        m.reactions.some(([a, r]) => a === me && k.laugh.test(r)))
    )
      laugh++;
  }
  for (let i = 0; i < arr.length; i++) {
    const m = arr[i],
      prev = arr[i - 1],
      gap = prev ? (m.time - prev.time) / 1000 : Infinity,
      isMe = m.sender === me,
      d = new Date(m.time),
      month = d.getMonth();
    months[month]++;
    if (d.getHours() < k.nightEnd) night++;
    if (m.time < (lo + hi) / 2) early++;
    if (isMe) {
      sent++;
      if (m.type === 'share') outgoing++;
    } else if (m.type === 'share') incoming++;
    if (gap >= k.silenceHours * 3600) {
      starts++;
      if (isMe) mine++;
    }
    if (gap > k.sessionMinutes * 60) {
      start = i;
      both = false;
    }
    if (m.sender !== arr[start].sender) both = true;
    const duration = m.time - arr[start].time;
    if (both && duration > (best?.duration || 0))
      best = { duration, time: arr[start].time, count: i - start + 1, name: c.name };
    if (prev && prev.sender !== m.sender) {
      if (gap <= k.replyHours * 3600) (isMe ? replies : other).push(gap);
      if (prev.sender === me && i - run >= k.run) {
        for (let j = run; j <= i - k.run; j++)
          if (arr[j + k.run - 1].time - arr[j].time <= k.runMinutes * 60000) {
            runs++;
            break;
          }
      }
      run = i;
    }
    bump(roles, m.sender);
    m.reactions.forEach(([actor]) => bump(acts, actor));
    lang.read(m.text, isMe, emoji, month < totals.firstMonth + 2, month > totals.lastMonth - 2);
    m.text = '';
  }
  if (!c.group) for (const reply of replies) totals.replies.push(reply);
  return {
    name: c.name,
    group: c.group,
    n: arr.length,
    sent,
    received: arr.length - sent,
    months,
    night,
    starts,
    mine,
    runs,
    best,
    incoming,
    outgoing,
    laugh,
    early,
    change: arr.length - 2 * early,
    reply: median(replies),
    theirs: median(other),
    emoji: rank(emoji)[0]?.[0],
    first: arr[0].time,
    quote: c.quote,
    quiet: c.group ? c.others.find((n) => !roles.has(n) && !acts.has(n)) : undefined,
    roles: c.group ? rank(roles) : [],
    reactors: c.group ? rank(acts) : [],
  };
}
