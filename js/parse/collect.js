import { messages } from './messages.js';
import { profile } from './profile.js';
import { topics } from './topics.js';
import { connections } from './connections.js';
import { interactions } from './common.js';
const kinds = {
  liked_posts: 'like',
  liked_comments: 'commentLike',
  post_comments: 'comment',
  reels_comments: 'comment',
  saved_posts: 'save',
  story_likes: 'storyLike',
  polls: 'poll',
  emoji_sliders: 'slider',
  posts: 'post',
  stories: 'story',
  videos_watched: 'watch',
  posts_viewed: 'view',
};
export function collect() {
  const chats = new Map(),
    events = [],
    interests = new Set(),
    accounts = [],
    warnings = new Set(),
    seen = new Map();
  let last;
  function add(path, data, part) {
    const p = path.split('/'),
      file = p
        .pop()
        .toLowerCase()
        .replace(/(_\d+)?\.json$/, '');
    if (file === 'message') {
      const id = p.slice(-2).join('/'),
        c = messages(data, id);
      if (!c.items.length) {
        warnings.add(file);
        return;
      }
      if (!chats.has(id)) chats.set(id, { ...c, items: [], seen: new Map() });
      const chat = chats.get(id);
      if (last && last !== chat) last.seen.clear();
      last = chat;
      c.people.forEach((n) => chat.people.add(n));
      for (const m of c.items) {
        const key = m.time + '|' + m.sender,
          prev = chat.seen.get(key);
        if (prev && prev.some((v) => v.part !== part && JSON.stringify(v.m) === JSON.stringify(m)))
          continue;
        if (!prev) chat.seen.set(key, []);
        chat.seen.get(key).push({ m, part });
        chat.items.push(m);
      }
      return;
    }
    let rows = [];
    if (['personal_information', 'profile_information', 'account_information'].includes(file)) {
      rows = profile(data);
      accounts.push(...rows);
    } else if (file === 'recommended_topics') {
      rows = topics(data);
      rows.forEach((t) => interests.add(t.name));
    } else if (['following', 'followers'].includes(file) || Object.hasOwn(kinds, file)) {
      rows = ['following', 'followers'].includes(file)
        ? connections(data, file).map((x) => ({ ...x, kind: file }))
        : interactions(data, kinds[file]);
      for (const r of rows) {
        const key = JSON.stringify(r);
        if (!seen.has(key)) seen.set(key, part);
        if (seen.get(key) === part) events.push(r);
      }
    } else return;
    if (
      !rows.length ||
      rows.every((x) => x.kind && !x.time && !['following', 'followers'].includes(x.kind))
    )
      warnings.add(file);
  }
  function finish() {
    seen.clear();
    const names = new Map();
    for (const c of chats.values()) {
      delete c.seen;
      c.items.sort((a, b) => a.time - b.time);
      for (const n of c.people) names.set(n, (names.get(n) || 0) + 1);
    }
    const people = [...names.keys()].sort((a, b) => names.get(b) - names.get(a));
    const owner = accounts.flatMap((a) => [a.name, a.username]).find((n) => names.has(n));
    return {
      chats: [...chats.values()],
      events,
      topics: [...interests],
      warnings: [...warnings],
      people,
      owner,
      me: owner || people[0] || accounts[0]?.name || accounts[0]?.username || '',
    };
  }
  return { add, finish };
}
