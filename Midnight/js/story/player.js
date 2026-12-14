import { track } from '../analytics.js';
import { saveAll,cancelBatch } from '../batch.js';
import { catalog } from './catalog.js';
import { draw } from './draw.js';
import { config } from '../config.js';
import { aliases } from '../privacy.js';
import { save } from '../share.js';
const $ = (s) => document.getElementById(s);
export function deck(s, extended = false) {
  const core = catalog.slice(0, 16).filter((m) => m.isAvailable(s));
  const bonus = catalog.slice(16).filter((m) => m.isAvailable(s));
  for (let i = 1; i < s.top.length; i++) bonus.push({ ...catalog[11], profileIndex: i });
  const stop = core.findIndex((m) => m.section === 'Finale');
  core.splice(stop, 0, ...bonus.slice(0, extended ? bonus.length : Math.max(0, 15 - core.length)));
  return core;
}
let close = () => {};
export const closeStory = () => close();
export async function play(s, demo, blur, extended, erase) {
  const dialog = $('player'),
    canvas = $('slide'),
    slides = deck(s, extended),
    names = aliases(blur);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let at = 0,
    word = 0,
    reveal = false,
    paused = true,
    elapsed = 0,
    age = 0,
    held = 0,
    frame,
    live = true,
    previous = performance.now(),
    duration,
    model,
    ending = false;
  const abort = new AbortController(),
    listen = (el, event, fn) => el.addEventListener(event, fn, { signal: abort.signal });
  close = () => {
    live = false;cancelBatch();
    cancelAnimationFrame(frame);
    abort.abort();
    dialog.close();
    canvas.width = 1080;
    canvas.removeAttribute('aria-label');
    $('spoken').textContent = $('notice').textContent = '';
    $('progress').replaceChildren();
    close = () => {};
  };
  dialog.showModal();track('story_start');
  await document.fonts.ready;
  if (!live) return;
  const bars = slides.map(() => {
    const i = document.createElement('i'),
      b = document.createElement('b');
    i.append(b);
    $('progress').append(i);
    return b;
  });
  function getModel(privateText = false) {
    const m = slides[at];
    return m.render(s, { ...names, word, reveal: privateText, profileIndex: m.profileIndex });
  }
  function paint(t = 1) {
    draw(canvas, slides[at], model, s, at, demo, t);
  }
  function refresh() {
    model = getModel(reveal);
    paint();
    const desc = [
      demo ? 'Sample data' : '',
      at + 1 + ' of ' + slides.length,
      model.title,
      model.hero,
      model.note,
      ...(model.rows || []).flat(),
      ...(model.tags || []),
      model.fine,
      model.caption,
    ]
      .filter((x) => x != null)
      .join(' · ');
    $('spoken').textContent = desc;
    canvas.setAttribute('aria-label', desc);
    $('extra').hidden = !model.action;
    $('extra').textContent = reveal ? 'Hide' : model.action || '';
  }
  function pause(flag) {
    paused = flag;
    $('pause').textContent = paused ? 'Play' : 'Pause';
  }
  function go(n) {
    if (n >= slides.length) {
      ending = true;
      pause(true);
      $('end').hidden = false;
      $('next').textContent = 'Replay';
      return;
    }
    ending = false;
    $('end').hidden = true;
    at = Math.max(0, n);
    elapsed = age = held = 0;
    reveal = false;
    $('notice').textContent = '';
    $('next').textContent = at === 0 ? 'Start' : at === slides.length - 1 ? 'Finish' : 'Next';
    $('back').disabled = !at;
    refresh();
    duration = model.rows?.length >= 4 || model.art === 'podium' ? config.listMs : config.slideMs;
    bars.forEach((b, i) => (b.style.transform = 'scaleX(' + (i < at ? 1 : 0) + ')'));
    if (!at) pause(true);
    if (!reduced) paint(0);
  }
  function next() {
    if (ending) {
      go(0);
      return;
    }
    if (!at) pause(reduced);
    go(at + 1);
  }
  function tick(now) {
    const delta = Math.max(0, Math.min(80, now - previous));
    previous = now;
    if (!held && !document.hidden && !ending) {
      if (!paused) elapsed += delta;
      if (!reduced && age < 950) {
        age += delta;
        paint(Math.min(age / 950, 1));
      }
      bars[at].style.transform = 'scaleX(' + Math.min(1, elapsed / duration) + ')';
      if (elapsed >= duration) next();
    }
    if (live) frame = requestAnimationFrame(tick);
  }
  listen($('next'), 'click', next);
  listen($('back'), 'click', () => go(at - 1));
  listen($('again'), 'click', () => go(0));
  listen($('erase'), 'click', erase);
  listen($('pause'), 'click', () => {
    if (ending) go(0);
    pause(!paused);
  });
  listen($('exit'), 'click', close);
  listen(dialog, 'cancel', (e) => {
    e.preventDefault();
    close();
  });
  listen(document, 'keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') go(at - 1);
    else if (e.code === 'Space') {
      e.preventDefault();
      pause(!paused);
    }
  });
  listen(canvas, 'contextmenu', (e) => e.preventDefault());
  listen(canvas, 'pointerdown', (e) => {
    held = performance.now();
    canvas.setPointerCapture(e.pointerId);
  });
  listen(canvas, 'pointercancel', () => (held = 0));
  listen(canvas, 'pointerup', (e) => {
    const tap = held && performance.now() - held < 300;
    held = 0;
    if (tap) e.offsetX < canvas.clientWidth * 0.4 ? go(at - 1) : next();
  });
  listen($('extra'), 'click', () => {
    pause(true);
    if (slides[at].id === 'word') word = 1 - word;
    else reveal = !reveal;
    refresh();
  });
  listen($('saveAll'),'click',async()=>{
    pause(true);
    const status=$('saveAll').parentElement.querySelector('[role=status]');
    await saveAll($('saveAll'),s,slides,names,word,demo);
    if(live)$('notice').textContent=status.textContent;
  });
  listen($('save'), 'click', async () => {
    pause(true);
    const m = slides[at],
      out = document.createElement('canvas');
    out.width = 1080;
    out.height = 1920;
    const allow =
      reveal &&
      m.id === 'profile' &&
      confirm(
        'Include the visible message in this PNG? It may contain names even if blurring is on. Cancel saves without the message.',
      );
    draw(out, m, getModel(allow || (reveal && m.id === 'follow')), s, at, demo);
    try {
      await save(out, 'Midnight-' + s.year + '-' + (at + 1) + '.png', () => live);
    } catch {
      if (live) $('notice').textContent = 'Could not save. Try another browser.';
    }
  });
  go(0);
  $('next').focus();
  frame = requestAnimationFrame(tick);
}
