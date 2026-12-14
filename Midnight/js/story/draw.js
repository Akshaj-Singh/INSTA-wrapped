import { config } from '../config.js';
import { captions } from '../copy.js';
const paper = '#f5f1e8',
  lime = '#c8ff3d',
  purple = '#7b2ff7',
  pink = '#ff2e7e',
  orange = '#ff8a00',
  ink = '#0e0b16';
const accents = { Activity: purple, People: pink, Taste: orange, Finale: purple };
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 3;
let bg, last;
function background(section, stars) {
  const key = section + stars;
  if (bg && last === key) return bg;
  last = key;
  bg = document.createElement('canvas');
  bg.width = 1080;
  bg.height = 1920;
  const g = bg.getContext('2d');
  g.fillStyle = ink;
  g.fillRect(0, 0, 1080, 1920);
  const glow = (x, y, r, c) => {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, c);
    grad.addColorStop(1, c + '00');
    g.fillStyle = grad;
    g.fillRect(0, 0, 1080, 1920);
  };
  g.globalAlpha = stars ? 0.28 : 0.54;
  glow(960, 260, 860, accents[section]);
  glow(-80, 1590, 910, section === 'Finale' ? pink : accents[section]);
  if (section === 'Finale') glow(950, 1730, 700, orange);
  g.globalAlpha = 0.05;
  g.fillStyle = '#fff';
  for (let i = 0; i < 37000; i++) g.fillRect((i * 773.47) % 1080, (i * i * 17.31) % 1920, 2, 2);
  if (stars)
    for (let i = 0; i < 155; i++) {
      g.globalAlpha = 0.3 + (i % 7) / 12;
      g.fillRect((i * 139) % 1080, (i * i * 71) % 1920, 2 + (i % 5), 2 + (i % 5));
    }
  return bg;
}
export function draw(canvas, slide, d, s, index, demo, t = 1) {
  const g = canvas.getContext('2d'),
    a = accents[slide.section],
    { art, hero, note, rows = [], values: v, tags = [] } = d;
  const grad = g.createLinearGradient(110, 500, 970, 1350);
  for (const [p, c] of [
    [0, '#c799ff'],
    [0.25, purple],
    [0.6, pink],
    [1, orange],
  ])
    grad.addColorStop(p, c);
  function box(x, y, w, h, r, c, outline) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = c;
    g.fill();
    if (outline) {
      g.strokeStyle = outline;
      g.lineWidth = 3;
      g.stroke();
    }
  }
  function circle(x, y, r, c) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
  }
  function label(str, x, y, size, width = 900, color = paper, align = 'center', bold = false) {
    let txt = String(str ?? '').replace(/[\r\n\t]+/g, ' ');
    const font = () => {
      g.font =
        (bold ? '700 ' : '600 ') + size + 'px ' + (bold ? 'Unbounded' : 'Inter') + ', sans-serif';
    };
    font();
    if (g.measureText(txt).width > width) {
      size = Math.max(30, Math.floor((size * width * 0.92) / g.measureText(txt).width));
      font();
    }
    if (g.measureText(txt).width > width) {
      let out = '';
      for (const { segment } of new Intl.Segmenter().segment(txt)) {
        if (g.measureText(out + segment + '…').width > width) break;
        out += segment;
      }
      txt = out + '…';
    }
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'middle';
    if (g.shadowBlur) {
      g.strokeText(txt, x, y, width);
      g.shadowBlur = 0;
    }
    g.fillText(txt, x, y, width);
  }
  function wrap(str, y, size, width = 875, color = paper) {
    if (!str) return;
    g.font = '600 ' + size + 'px Inter,sans-serif';
    const lines = [''];
    for (const w of str.split(' ')) {
      if (g.measureText(lines.at(-1) + ' ' + w).width > width && lines.at(-1) && lines.length < 3)
        lines.push(w);
      else lines[lines.length - 1] += (lines.at(-1) ? ' ' : '') + w;
    }
    lines.forEach((l, i) =>
      label(l, 540, y + (i - (lines.length - 1) / 2) * size * 1.2, size, width, color),
    );
  }
  function sticker(x, y, r) {
    g.save();
    g.translate(x, y);
    g.rotate(0.27);
    g.fillStyle = lime;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      let u = (i * Math.PI) / 8,
        b = i % 2 ? r * 0.32 : r;
      g.lineTo(Math.cos(u) * b, Math.sin(u) * b);
    }
    g.fill();
    g.restore();
  }
  const q = ease(t * 1.6);
  g.drawImage(background(slide.section, art === 'stars'), 0, 0);
  label(config.name, 78, 118, 35, 560, paper, 'left', true);
  label(demo ? 'SAMPLE DATA' : String(s.year), 1002, 118, 35, 350, lime, 'right', true);
  box(76, 179, 928, 2, 1, '#ffffff45');
  label(
    String(index + 1).padStart(2, '0') + '   /   ' + slide.section.toUpperCase(),
    80,
    256,
    33,
    700,
    lime,
    'left',
  );
  sticker(947, 265, 52 * q);
  g.save();
  g.globalAlpha = q;
  g.translate(0, 55 * (1 - q));
  if (art === 'record') {
    label('Your year,', 76, 415, 112, 930, paper, 'left', true);
    label('after midnight', 76, 550, 100, 930, paper, 'left', true);
    g.save();
    g.translate(540, 1000);
    g.rotate(-0.32 + (1 - q) * 0.7);
    const rainbow = g.createConicGradient(0, 0, 0);
    [orange, pink, purple, '#b18bff', pink, orange].forEach((c, i) =>
      rainbow.addColorStop(i / 5, c),
    );
    circle(0, 0, 342, rainbow);
    for (let r = 135; r < 340; r += 9) {
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.strokeStyle = '#14001c66';
      g.lineWidth = 3;
      g.stroke();
    }
    circle(0, 0, 128, ink);
    circle(0, 0, 22, paper);
    g.beginPath();
    g.ellipse(0, 0, 477, 101, 0, 0, Math.PI * 1.13);
    g.strokeStyle = paper;
    g.lineWidth = 5;
    g.stroke();
    g.restore();
    sticker(805, 777, 88 * q);
    g.shadowColor = ink;
    g.shadowBlur = 35;
    g.lineWidth = 16;
    g.strokeStyle = ink;
    label(hero, 540, 1010, 194, 920, lime, 'center', true);
    label(note, 540, 1440, 55);
    label(rows[0]?.[0], 540, 1525, 44);
  } else {
    label(d.title, 76, 403, 84, 930, paper, 'left', true);
    if (art === 'trading') {
      box(60, 545, 960, 990, 76, grad);
      box(72, 557, 936, 966, 65, '#130b22');
      sticker(540, 668, 67 * q);
    }
    if (art === 'numbers' || art === 'cards') {
      const h = Math.min(435, 1000 / rows.length);
      rows.forEach(([k, n], i) => {
        const f = ease(t * 1.8 - i * 0.19),
          y = 1025 + (i - rows.length / 2) * h;
        g.globalAlpha = f;
        box(76, y, 928, h - 20, 46, '#100b20cf', '#ffffff40');
        label(k, 128, y + h * 0.24, 43, 830, paper, 'left');
        label(
          typeof n === 'number' ? Math.round(n * f).toLocaleString('en-US') : n,
          125,
          y + h * 0.63,
          Math.min(164, h * 0.49),
          828,
          lime,
          'left',
          true,
        );
      });
      g.globalAlpha = q;
    } else if (art === 'podium') {
      const pos = [
        [540, 760],
        [228, 866],
        [852, 920],
        [320, 1300],
        [760, 1300],
      ];
      rows.forEach(([n, count], i) => {
        const [x, y] = pos[i],
          f = ease(t * 2.4 - (rows.length - 1 - i) * 0.33);
        g.save();
        g.globalAlpha = f;
        g.translate(x, y + 130 * (1 - f));
        if (i >= 3) g.rotate(i === 3 ? -0.09 : 0.09);
        const w = i >= 3 ? 380 : 294;
        box(-w / 2, -154, w, 337, 20, i === 0 ? lime : paper);
        circle(0, -58, 68, ink);
        label(
          n
            .split(' ')
            .map((z) => Array.from(z)[0])
            .slice(0, 2)
            .join(''),
          0,
          -58,
          47,
          110,
          paper,
          'center',
          true,
        );
        label(n, 0, 61, 39, w - 22, ink);
        label('#' + (i + 1) + ' · ' + count, 0, 128, 34, w - 16, ink, 'center', true);
        g.restore();
      });
    } else if (art === 'timeline') {
      rows.forEach(([m, n], i) => {
        const y = 555 + 83 * i;
        g.globalAlpha = ease(t * 2 - i * 0.095);
        label(m, 98, y, 39, 150, paper, 'left', true);
        circle(
          305,
          y,
          13,
          n.startsWith('—')
            ? '#999'
            : 'hsl(' + ([...n].reduce((a, b) => a + b.codePointAt(0) * 47, 0) % 360) + ' 88% 77%)',
        );
        label(n, 369, y, 45, 595, paper, 'left');
      });
      g.globalAlpha = q;
    } else {
      const clock = art === 'clock',
        bars = art === 'bars',
        card = art === 'trading',
        compact = rows.length >= 3;
      let y = clock
        ? 996
        : card
          ? 822
          : bars || compact
            ? 651
            : rows.length || art === 'meter' || art === 'split'
              ? 782
              : 935;
      if (clock || art === 'timer') {
        const cy = clock ? 1000 : 774;
        for (let i = 0; i < (clock ? 24 : 60); i++) {
          g.save();
          g.translate(540, cy);
          g.rotate((i * 2 * Math.PI) / (clock ? 24 : 60));
          const h = clock ? 12 + (135 * v[i]) / Math.max(...v) : i % 5 ? 14 : 36;
          box(
            -9,
            -(clock ? 278 : 300) - h * q,
            18,
            h * q,
            9,
            clock && s.peak === i ? lime : '#ffffff85',
          );
          g.restore();
        }
      }
      if (hero)
        label(
          hero,
          540,
          y,
          art === 'word' ? 220 : compact ? 122 : 170,
          clock ? 506 : art === 'timer' ? 560 : 885,
          lime,
          'center',
          true,
        );
      if (note && slide.id !== 'taste')
        wrap(
          note,
          y + (clock ? 109 : card ? 140 : compact ? 107 : 144),
          clock ? 35 : 44,
          clock ? 445 : 844,
        );
      if (bars) {
        v.forEach((n, i) => {
          const h = ((355 * n) / Math.max(...v)) * q;
          box(96 + i * 76, 1252 - h, 48, Math.max(4, h), 18, s.busy === i ? lime : '#ffffff75');
          label('JFMAMJJASOND'[i], 120 + i * 76, 1308, 33);
        });
      }
      if (art === 'split' || art === 'meter') {
        box(100, 1040, 880, 42, 21, '#fff5');
        box(100, 1040, 880 * v[0] * q, 42, 21, lime);
        if (art === 'meter') box(93 + 880 * v[0] * q, 1014, 14, 94, 7, paper);
      }
      const rh = compact ? 117 : 150;
      const start = bars
        ? 1450
        : card
          ? 1140
          : slide.id === 'taste'
            ? 620
            : !hero
              ? 1030 - ((rows.length - 1) * rh) / 2
              : art === 'timer'
                ? 1280
                : compact
                  ? 937
                  : 1170;
      rows.forEach(([k, n], i) => {
        const cy = start + i * rh,
          f = ease(t * 2 - 0.15 * i);
        g.globalAlpha = f;
        const x = art === 'bubbles' ? 80 + i * 65 : 92,
          w = art === 'bubbles' ? 790 : 896;
        box(
          x,
          cy - rh * 0.42,
          w,
          rh * 0.84,
          art === 'bubbles' ? [52, 52, 52, 5] : 30,
          '#120e20db',
          '#ffffff44',
        );
        const right = n !== '';
        label(k, x + 34, cy, 42, right ? w * 0.46 : w - 68, paper, 'left');
        if (right) label(n, x + w - 34, cy, 42, w * 0.43, lime, 'right');
      });
      g.globalAlpha = q;
      if (slide.id === 'taste' && tags.length) {
        label(note, 540, 1030, 49, 885, paper, 'center', true);
        tags.forEach((n, i) => {
          const x = 315 + (i % 2) * 450,
            cy = 1165 + Math.floor(i / 2) * 120;
          g.save();
          g.translate(x, cy);
          g.rotate(i % 2 ? 0.045 : -0.045);
          box(-210, -48, 420, 96, 48, i % 2 ? paper : lime);
          label(n, 0, 0, 41, 385, ink);
          g.restore();
        });
      }
    }
  }
  g.restore();
  if (d.fine) wrap(d.fine, 1618, 34, 910, '#e6dcec');
  const options = captions[slide.id];
  d.caption = options[(s.sent + s.year + index) % options.length];
  box(74, 1716, 930, 2, 1, '#ffffff50');
  wrap(d.caption, 1800, 45);
}
