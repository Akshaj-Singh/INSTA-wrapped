import { aliases } from './privacy.js';
import { saveAll, cancelBatch } from './batch.js';
import { play, deck } from './story/player.js';
import { catalog } from './story/catalog.js';
import { date } from './stats/index.js';
import { metrics } from './story/helpers.js';
import { types, titles } from './copy.js';
const root = document.getElementById('review');
function add(parent, tag, str = '', cls = '') {
  const e = document.createElement(tag);
  e.textContent = str;
  e.className = cls;
  parent.append(e);
  return e;
}
function check(parent, str, checked = false) {
  const label = add(parent, 'label'),
    box = add(label, 'input');
  box.type = 'checkbox';
  box.checked = checked;
  add(label, 'span', str);
  return box;
}
function details(text) {
  const d = add(root, 'details');
  add(d, 'summary', text);
  return d;
}
function select(parent, title, values, current) {
  const label = add(parent, 'label', title),
    el = add(label, 'select');
  for (const v of values) add(el, 'option', v).value = v;
  el.value = current;
  return el;
}
export function review({ stats: s, review: r }, demo, opt, reload, erase) {
  root.replaceChildren();
  if (!r.years.length) {
    add(
      root,
      'p',
      'No dated activity recognised. Check the structure inspector or choose all parts of a JSON export.',
    );
    return;
  }
  const fields = add(root, 'div', '', 'fields');
  const year = select(fields, 'Year', r.years, r.year);
  const me = r.people.length
    ? select(fields, r.owner ? 'Your chat name' : 'Confirm your chat name', r.people, r.me)
    : null;
  if (me && !r.owner)
    add(
      root,
      'div',
      'We guessed from chat membership. Pick your own name above if needed.',
      'hint',
    );
  add(
    root,
    'div',
    Intl.DateTimeFormat().resolvedOptions().timeZone + ' · Device time zone',
    'hint',
  );
  if (s) {
    add(
      root,
      'p',
      date(s.lo) +
        ' – ' +
        date(s.hi) +
        ' · ' +
        [
          s.total && s.total + ' chats',
          s.counts.like && s.counts.like + ' post likes',
          s.sent && s.sent.toLocaleString() + ' messages sent',
        ]
          .filter(Boolean)
          .join(' · '),
    );
    if (metrics(s).length < 2 || s.lo === s.hi)
      add(root, 'p', 'Limited coverage. Select all categories for a fuller story.');
  } else
    add(root, 'p', 'Nothing remains for this year. Change the filters or select another year.');
  const blur = check(root, 'Blur names in the story and saved images', opt.blur ?? true);
  add(
    root,
    'div',
    'Labels replace names. Review each slide before sharing. Words and free text can still identify people.',
    'hint',
  );
  const extended = check(root, 'Include all available bonus slides', !!opt.extended);
  const button = add(root, 'button', '', 'primary');
  button.id = 'watch';
  const downloads=add(root,'div','','bulk');
  const all=add(downloads,'button','Download all slides (ZIP)');
  all.id='downloadAll';
  const info=add(downloads,'span','','hint');
  info.setAttribute('role','status');
  add(downloads,'div','One 1080 × 1920 PNG per selected slide. Private messages stay out of the ZIP.','hint');
  all.onclick=()=>saveAll(all,s,deck(s,extended.checked),aliases(blur.checked),0,demo);
  for(const box of [blur,extended])box.addEventListener('change',()=>{cancelBatch();info.textContent=''});
  button.addEventListener('click',cancelBatch);
  const hide = details('Hide people or chats'),
    search = add(hide, 'input');
  search.type = 'search';
  search.placeholder = 'Find a name or chat';
  search.setAttribute('aria-label', search.placeholder);
  const list = add(hide, 'div', '', 'scroll'),
    hidden = new Set(opt.hidden),
    people = new Set(opt.people);
  add(
    hide,
    'div',
    'Hiding a person excludes every chat they appear in and matching account names. Review controls show real names.',
    'hint',
  );
  const choices = [
    ...r.menus.map((c) => [c.group ? 'Group' : 'Chat', c.name, c.id, hidden]),
    ...[...new Set([...r.people, ...r.accounts])]
      .filter((n) => n !== r.me)
      .map((n) => ['Person', n, n, people]),
  ];
  let limit = 80;
  function populate() {
    list.replaceChildren();
    const found = choices.filter((v) => v[1].toLowerCase().includes(search.value.toLowerCase()));
    for (const [type, n, id, set] of found.slice(0, limit)) {
      const box = check(list, type + ' · ' + n, set.has(id));
      box.onchange = () => {
        if (box.checked) set.add(id);
        else set.delete(id);
        dirty();
      };
    }
    if (found.length > limit)
      add(list, 'button', 'Show more').onclick = () => {
        limit += 80;
        populate();
      };
  }
  populate();
  search.oninput = () => {
    limit = 80;
    populate();
  };
  let changed = false;
  function dirty() {
    cancelBatch(); downloads.hidden=true; changed = true;
    button.textContent = 'Apply changes';
    button.disabled = false;
  }
  function label() {
    if (!changed) {
      downloads.hidden=!s; button.disabled = !s;
      button.textContent = s
        ? 'Play story · ' + deck(s, extended.checked).length + ' slides'
        : 'Choose another year';
    }
  }
  label();
  year.onchange = dirty;
  if (me) me.onchange = dirty;
  extended.onchange = label;
  button.onclick = () => {
    if (changed)
      reload({
        year: +year.value,
        me: me?.value,
        years: r.years,
        hidden: [...hidden],
        people: [...people],
        blur: blur.checked,
        extended: extended.checked,
      });
    else play(s, demo, blur.checked, extended.checked, erase);
  };
  if (s) {
    const missing = catalog.filter((m) => !m.isAvailable(s)),
      skip = details('Skipped slides · ' + missing.length);
    const ul = add(skip, 'ul');
    for (const m of missing) add(ul, 'li', titles[m.id] + ' — ' + m.reason);
    const more = details('Your totals and coverage'),
      stats = add(more, 'ul');
    for (const [k, n] of metrics(s)) add(stats, 'li', k + ' · ' + n.toLocaleString());
    for (const [k, v] of Object.entries(s.sources))
      add(stats, 'li', k + ' · ' + date(v.lo) + ' – ' + date(v.hi));
    if (s.groups.length)
      add(
        stats,
        'li',
        'Group ranking · ' + s.groups.map((g) => g.name + ' (' + g.n + ')').join(', '),
      );
    if (s.saved.length)
      add(
        stats,
        'li',
        'Most saved · ' +
          s.saved
            .slice(0, 3)
            .map(([n, v]) => n + ' (' + v + ')')
            .join(', '),
      );
    if (s.words.length)
      add(
        stats,
        'li',
        'Repeated words · ' + s.words.map(([n, v]) => n + ' (' + v + ')').join(', '),
      );
    if (s.type >= 0) {
      const why = details('Personality scores');
      types.forEach(([n, desc], i) =>
        add(why, 'p', n + ' · ' + Math.round(s.scores[i] * 100) + '% — ' + desc),
      );
      add(
        why,
        'p',
        'Highest score wins. Ties go to the first type listed. See README for formulas.',
      );
    }
  }
  if (r.warnings.length)
    add(root, 'div', 'Empty or unsupported files · ' + r.warnings.join(', '), 'hint');
  add(
    root,
    'div',
    'Processing uses temporary memory. Changing filters rereads your ZIP. Deleting clears this page. Original files, downloads and clipboard copies stay on your device.',
    'hint',
  );
}
