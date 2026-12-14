import { ZipWriter, BlobWriter, TextReader } from '../vendor/zip.js';
import { inspect } from '../js/zip/reader.js';
import { safe } from '../js/zip/detect.js';
const log = document.querySelector('pre');
function test(label, pass) {
  log.textContent += (pass ? 'PASS ' : 'FAIL ') + label + '\n';
}
async function zip(entries) {
  const writer = new ZipWriter(new BlobWriter());
  for (const [path, text] of entries) await writer.add(path, new TextReader(text));
  return new File([await writer.close()], 'private.zip');
}
async function rejects(file, expected) {
  try {
    await inspect([file]);
    test(expected, false);
  } catch (e) {
    test(expected, e.message === expected);
  }
}
const path = 'private/messages/inbox/private_person/message_';
const a = await zip([
  [path + '2.json', '{"messages":[{"content":"private text","sender_name":"private"}]}'],
  ['private.json', '{'],
  ['photo.jpg', 'unused'],
]);
const b = await zip([
  [path + '1.json', '{"messages":[{"private":"<script>","timestamp_ms":123456789}]}'],
]);
const r = await inspect([a, b]);
test('Two parts, three JSON entries, media ignored', r.parts === 2 && r.count === 3);
test('Invalid JSON isolated', r.skipped === 1 && r.ok === 2);
test('No private folder, key, filename or values', !/private|script|123456789/.test(r.report));
test('Thread aliases stable', new Set(r.report.match(/thread_\d+/g)).size === 1);
test('Schema and chat detected', r.chat && r.report.includes('content : string'));
test('Unsafe paths', !safe('../x.json') && !safe('/a.json') && !safe('C:/b.json'));
await rejects(await zip([['index.html', 'x']]), 'html');
await rejects(await zip([['photo.jpg', 'x']]), 'none');
await rejects(new File(['bad'], 'bad.zip'), 'damaged');
await rejects(new File(['bad'], 'bad.txt'), 'format');
import { sample, garble } from '../tools/sample.js';
import { fixText } from '../js/parse/encoding.js';
import { collect } from '../js/parse/collect.js';
import { compute } from '../js/stats/index.js';
import { median } from '../js/stats/chats.js';
import { messages } from '../js/parse/messages.js';
import { interactions } from '../js/parse/common.js';
import { timeOf } from '../js/parse/dates.js';
import { topics } from '../js/parse/topics.js';
import { connections } from '../js/parse/connections.js';
import { profile } from '../js/parse/profile.js';
import { aliases } from '../js/privacy.js';
import { deck } from '../js/story/player.js';
for (const str of ['👍🏽👩🏽‍🚀', 'नमस्ते', 'తెలుగు', 'اردو', 'Plain English', 'Café']) {
  test('Encoding ' + str, fixText(str) === str && fixText(garble(str)) === str);
}
const t = new Date(2024, 0, 1, 1).getTime(),
  sec = t / 1000;
test('Seconds and milliseconds', timeOf(sec) === timeOf(t) && timeOf(t) === t);
test(
  'Profile map',
  profile({ profile_user: [{ string_map_data: { Name: { value: 'Test' } } }] })[0].name === 'Test',
);
test(
  'Following wrapper',
  connections({ relationships_following: [{ title: 'alpha' }] }, 'following')[0].account ===
    'alpha',
);
test(
  'Follower string list',
  connections([{ string_list_data: [{ value: 'beta' }] }], 'followers')[0].account === 'beta',
);
test('Interests', topics({ topics: ['Tea', { name: 'Sky' }] }).length === 2);
for (const kind of [
  'like',
  'save',
  'comment',
  'storyLike',
  'post',
  'story',
  'watch',
  'view',
  'poll',
  'slider',
]) {
  const one = interactions(
    [
      {
        label_values: [
          { label: 'Time', timestamp: sec },
          { label: 'Owner', value: 'Sky' },
        ],
      },
    ],
    kind,
  );
  test(kind + ' label values', one.length === 1 && one[0].time === t && one[0].account === 'Sky');
  test(kind + ' empty input', !interactions([], kind).length);
}
test(
  'Saved timestamp map',
  interactions([{ string_map_data: { 'Saved on': { timestamp: sec } } }], 'save')[0].time === t,
);
const entry = (sender_name, delta, content, props) => ({
  sender_name,
  content,
  timestamp_ms: t + delta * 1000,
  ...props,
});
const other = messages(
  {
    messages: [
      'Liked a message',
      'unsent a message',
      'started a video call',
      'call',
      'photo',
      'audio',
      'video',
      'share',
    ].map((v, i) =>
      entry(
        'A',
        i,
        v,
        [
          {},
          {},
          {},
          { call_duration: 20 },
          { photos: [{}] },
          { audio_files: [{}] },
          { videos: [{}] },
          { share: {} },
        ][i],
      ),
    ),
  },
  'id',
);
test(
  'Notice removal and media types',
  other.items.map((m) => m.type).join() === 'photo,voice,video,share' &&
    other.items.every((m) => !m.text),
);
// At 01:00, A sends three, B sends a share, A laughs, B sends text.
// B opens a second session after 7 hours. Next two days each have one like.
// 4 sent + 3 received. Two starts, one each. One triple, 5-minute session.
// 6 night messages. One laugh within 120s and one distinct laugh reaction.
const db = collect();
db.add(
  'messages/inbox/test/message_1.json',
  {
    participants: [{ name: 'A' }, { name: 'B' }],
    messages: [
      entry('A', 0, 'coffee 😂'),
      entry('A', 60, 'coffee'),
      entry('A', 120, 'coffee'),
      entry('B', 180, 'preview', { share: {} }),
      entry('A', 240, 'haha 😂'),
      entry('B', 300, 'ok', { reactions: [{ actor: 'A', reaction: '🤣' }] }),
      entry('B', 26000, 'hi'),
    ],
  },
  1,
);
db.add(
  'liked_posts.json',
  [2, 3].map((day) => ({ title: 'Sky', timestamp: new Date(2024, 0, day, 10).getTime() })),
  1,
);
const tiny = compute(db.finish(), { me: 'A' }).stats;
test('Message totals', tiny.sent === 4 && tiny.received === 3 && tiny.shares === 0);
test(
  'Peak and month',
  tiny.peak === 1 && tiny.hours[1] === 4 && tiny.busy === 0 && tiny.months[0] === 6,
);
test(
  'Three consecutive calendar days',
  tiny.streak.len === 3 && tiny.streak.begin === new Date(2024, 0, 1).getTime(),
);
test('Starts after silence', tiny.mine === 1 && tiny.starts === 2);
test('Run', tiny.runs === 1 && tiny.runner.name === 'B');
test('Session', tiny.session.count === 6 && tiny.session.duration === 300000);
test('Night and month leader', tiny.owl.night === 6 && tiny.calendar[0] === 'B');
test('Reel received', tiny.dealer.incoming === 1 && !tiny.customer);
test('Laugh estimate', tiny.laugh.laugh === 2);
test('Repeated word and emoji', tiny.words[0].join() === 'coffee,3' && tiny.early === '😂');
test('Creator totals', tiny.liked[0].join() === 'Sky,2');
test(
  'Small sample exclusions',
  !tiny.top.length && tiny.type === -1 && !tiny.reply && !tiny.up && !tiny.down,
);
test(
  'Missing cards skipped',
  !deck(tiny, true).some((m) =>
    ['profile', 'type', 'follow', 'saved', 'hype', 'group'].includes(m.id),
  ),
);
// For 1..20, middle entries 10 and 11 give 10.5. Nineteen samples are insufficient.
test(
  'Median threshold',
  median(Array.from({ length: 20 }, (_, i) => i + 1)) === 10.5 &&
    median(Array(19).fill(1)) === null,
);
const files = await sample(),
  data = collect();
const report = await inspect(files, () => {}, data.add);
const parsed = data.finish(),
  { stats: s, review } = compute(parsed);
test(
  'Sample split, damaged and empty entries',
  report.parts === 2 && report.skipped === 1 && review.warnings.includes('posts'),
);
// Room zero has 8 days × 12 months + 3 August days, 6 messages/day,
// plus a New Year text. Room one has 7 × 12 + 3 days, 6 messages/day.
test('First chat 99 × 6 + 1', s.top[0].n === 595 && s.top[0].sent === 397);
test('Second chat 87 × 6', s.top[1].n === 522 && s.top[1].sent === 348);
test(
  'No repeated file or system notices',
  s.total === 9 && s.top[0].first === new Date(2025, 0, 1).getTime(),
);
test('Year boundary', review.year === 2025 && review.years.includes(2024));
test(
  'Two identical names kept separate',
  review.menus.filter((x) => x.name.startsWith('Nila Ray')).length === 2,
);
test(
  'Script and deleted names remain plain strings',
  review.people.includes('<script>') && review.people.includes('Instagram User'),
);
test('One-sided chat excluded', !s.top.some((c) => c.name === '<script>'));
// One group has (12 + 3) × 6 messages and four participants.
test('Group isolated', s.groups.length === 1 && s.groups[0].n === 90);
// 174 likes, 24 saves, 30 story likes divided evenly between 3 creators.
// Three unique followed, two followers. 46 distinct submitted comments.
test(
  'Likes, saves, comments',
  s.liked[0][1] === 58 && s.saved[0][1] === 8 && s.counts.comment === 46,
);
test(
  'Following and stories',
  s.hype[1] === 10 && s.notBack.length === 1 && s.counts.following === 3,
);
// Every second incoming turn that has a reply is followed about 62s later.
// In 99 days the first room sends an inbound share every day and gets 50 back.
test('Both reply medians', Math.abs(s.top[0].reply - 62) < 5 && Math.abs(s.top[0].theirs - 62) < 5);
test('Both share directions', s.dealer.incoming === 99 && s.customer.outgoing === 50);
test('Emoji windows', s.early === '😂' && s.late === '👩🏽‍🚀');
// Extra 3 August days × 6 messages in room one.
test('Half-period change', s.up.change === 18);
test('Instant reply hits cap', s.type === 3 && s.scores[3] === 1);
test(
  'Private labels',
  aliases(true).name('Real') === 'Friend 1' && aliases(false).name('Real') === 'Real',
);
const big = collect();
await inspect(await sample(true), () => {}, big.add);
const large = compute(big.finish()).stats;
test(
  '100,000 alternating messages',
  large.top[0].n === 100000 && large.top[0].reply === 1 && large.sent === s.sent + 50000,
);
// The two viewing records span December 10 to 13 only.
test(
  'Partial viewing coverage',
  s.counts.watch === 2 &&
    new Date(s.sources.watch.lo).getDate() === 10 &&
    new Date(s.sources.watch.hi).getDate() === 13,
);
// A 21-message direct thread with a 13-hour break must not yield 20 replies in either direction.
const gaps = collect(),
  gapMessages = Array.from({ length: 41 }, (_, i) =>
    entry(i % 2 ? 'B' : 'A', i * 60 + (i >= 2 ? 13 * 3600 : 0), 'hi'),
  );
gaps.add('messages/inbox/gap/message_1.json', { messages: gapMessages }, 1);
const gr = compute(gaps.finish(), { me: 'A' }).stats;
test('13-hour gap excluded', gr.top[0].reply === null && gr.top[0].theirs === 60);
const dates = collect();
dates.add(
  'liked_posts.json',
  [new Date(2024, 1, 28, 12), new Date(2024, 1, 29, 12), new Date(2024, 2, 1, 12)].map((d) => ({
    timestamp: +d,
    title: 'A',
  })),
  1,
);
test('Leap day in local streak', compute(dates.finish()).stats.streak.len === 3);
// 40 early and 20 late messages yield a decline of 20.
const decline = collect();
decline.add(
  'messages/inbox/decline/message_1.json',
  {
    messages: Array.from({ length: 60 }, (_, i) =>
      entry(i % 2 ? 'B' : 'A', i + (i >= 40 ? 100 * 86400 : 0), 'hi'),
    ),
  },
  1,
);
test('Quieter second half', compute(decline.finish(), { me: 'A' }).stats.down.loss === 20);
test(
  'No unrelated links in reel count',
  messages({ messages: [entry('A', 0, '', { share: { link: 'https://example.invalid' } })] }, 'x')
    .items[0].type === 'attachment',
);
log.textContent += 'Finished';
