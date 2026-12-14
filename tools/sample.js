import { ZipWriter, BlobWriter, TextReader, configure } from '../vendor/zip.js';
configure({ useWebWorkers: false });
export const garble = (s) => String.fromCharCode(...new TextEncoder().encode(s));
export async function sample(big = false) {
  const w = [0, 1].map(() => new ZipWriter(new BlobWriter()));
  const add = (path, x, i = 0) =>
    w[i].add(
      'export/your_instagram_activity/' + path + '.json',
      new TextReader(typeof x === 'string' ? x : JSON.stringify(x)),
    );
  await add('sample_marker', { fictional: 'midnight-synthetic-v1' });
  const me = 'Mira Moon',
    names = [
      'Tara Nova',
      'Kavi Sky',
      'Nila Ray',
      'Pixel Fox',
      'Zoya Star',
      'Nila Ray',
      'Instagram User',
      '<script>',
      'Studio Club',
    ];
  const year = 2025,
    t = (m, d, h) => new Date(year, m, d, h).getTime();
  let seed = 4382;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  await add('personal_information/personal_information', {
    profile_user: [{ string_map_data: { Name: { value: me } } }],
  });
  for (const [i, name] of names.entries()) {
    const path = 'messages/inbox/room_' + i + '/message_',
      people = i === 8 ? [me, ...names.slice(0, 3)] : [me, name];
    const packet = (messages) => ({
      participants: people.map((name) => ({ name })),
      title: name,
      messages,
    });
    const rows = [];
    for (let m = 0; m < 12; m++)
      for (let d = 1; d <= Math.max(1, 8 - i) + (m === 7 ? 3 : 0); d++) {
        const start = t(m, d, i === 0 ? 1 : i + 11);
        for (let j = 0; j < 6; j++) {
          const sender_name =
            i === 8 ? people[j % 4] : i === 7 ? name : [0, 1, 2, 4].includes(j) ? me : name;
          const item = {
            sender_name,
            timestamp_ms: start + j * 62000 + Math.floor(rnd() * 5000),
            content: garble(
              [
                'coffee tonight ' + (m < 6 ? '😂' : '👩🏽‍🚀'),
                'चलो coffee 👍🏽',
                'సరే',
                'movie?',
                'haha बिल्कुल',
                'ٹھیک ہے',
              ][j],
            ),
          };
          if (j === 5 || (j === 2 && d % 2)) {
            delete item.content;
            item.share = { link: 'https://www.instagram.com/reel/fake' + j };
          }
          rows.push(item);
        }
      }
    if (i === 0) {
      for (const content of ['Liked a message', 'unsent a message', 'call'])
        rows.push({
          content,
          sender_name: me,
          timestamp_ms: t(1, 1, 0),
          ...(content === 'call' ? { call_duration: 35 } : {}),
        });
      for (const time of [t(0, 1, 0) - 1000, t(0, 1, 0)])
        rows.push({ sender_name: me, timestamp_ms: time, content: 'New year!' });
    }
    const cut = Math.floor(rows.length / 2);
    await add(path + '2', packet(rows.slice(0, cut).reverse()));
    await add(path + '1', packet(rows.slice(cut).reverse()), 1);
    if (!i) await add(path + '2', packet(rows.slice(0, cut).reverse()), 1);
  }
  if (big)
    await add('messages/inbox/large/message_1', {
      participants: [{ name: me }, { name: 'Test' }],
      messages: Array.from({ length: 100000 }, (_, i) => ({
        sender_name: i % 2 ? me : 'Test',
        timestamp_ms: t(2, 1, 1) + i * 1000,
        content: 'hello',
      })),
    });
  const items = Array.from({ length: 174 }, (_, i) => ({
    title: ['pixel.garden', 'moon.bakes', 'loop.studio'][i % 3],
    string_list_data: [{ timestamp: t(i % 12, 1 + (i % 20), 18) / 1000 }],
  }));
  await add('likes/liked_posts', { likes_media_likes: items });
  await add('saved/saved_posts', { saved_saved_media: items.slice(0, 24) });
  await add('story_interactions/story_likes', items.slice(0, 30));
  await add(
    'comments/post_comments_1',
    items
      .slice(0, 46)
      .map((x) => ({
        label_values: [{ label: 'Time', timestamp: x.string_list_data[0].timestamp }],
      })),
  );
  await add('preferences/recommended_topics', {
    topics: ['Space', 'Indie music', 'Street photography', 'Baking', 'Travel', 'Design'],
  });
  await add('connections/followers_1', items.slice(0, 2));
  await add('connections/following', { relationships_following: items.slice(0, 3) });
  await add('ads_and_topics/videos_watched', {
    videos_watched: [{ timestamp: t(11, 10, 10) }, { timestamp: t(11, 13, 20) }],
  });
  await add('media/posts_1', []);
  await add('other/broken', '{');
  return Promise.all(
    w.map(async (v, i) => new File([await v.close()], 'sample-' + (i + 1) + '.zip')),
  );
}
