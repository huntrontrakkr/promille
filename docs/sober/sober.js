'use strict';
const list = [
  {
    title: 'Executive',
    sample: 'Meet me at noon.',
    name: 'Promille Sober Executive',
    base: 'Promille Executive',
    shared: false,
    thumb: ['Ag', 79],
    features: [['calt', 'Contextual forms', true]],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberExecutive.ttf',
    web: 'fonts/PromilleSoberExecutive.woff2',
  },
  {
    title: 'Spencerian',
    sample: 'Yours truly,',
    name: 'Promille Sober Spencerian',
    base: 'Promille Spencerian',
    shared: false,
    thumb: ['Ag', 54],
    features: [
      ['calt', 'Contextual forms', true],
      ['ss01', 'Flourishes', false],
    ],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberSpencerian.ttf',
    web: 'fonts/PromilleSoberSpencerian.woff2',
  },
  {
    title: 'Italic',
    sample: 'A quiet hour?',
    name: 'Promille Sober Italic',
    base: 'Promille Italic',
    shared: false,
    thumb: ['Ag', 65],
    features: [
      ['calt', 'Contextual forms', true],
      ['liga', 'Ligatures', true],
      ['ss01', 'Looped qu', false],
      ['ss02', 'Modern question mark', false],
    ],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberItalic-Regular.ttf',
    web: 'fonts/PromilleSoberItalic-Regular.woff2',
  },
  {
    title: 'Italic Corsiva',
    sample: 'A quiet hour?',
    name: 'Promille Sober Italic Corsiva',
    base: 'Promille Italic Corsiva',
    shared: false,
    thumb: ['Ag', 63],
    features: [
      ['calt', 'Contextual forms', true],
      ['liga', 'Ligatures', true],
      ['ss01', 'Looped qu', false],
      ['ss02', 'Modern question mark', false],
    ],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberItalic-Corsiva.ttf',
    web: 'fonts/PromilleSoberItalic-Corsiva.woff2',
  },
  {
    title: 'Arris',
    sample: 'Forms of the pen',
    name: 'Promille Sober Arris',
    base: 'Promille Arris',
    shared: false,
    thumb: ['Ag', 63],
    features: [['calt', 'Contextual forms', true]],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberArris.ttf',
    web: 'fonts/PromilleSoberArris.woff2',
  },
  {
    title: 'Court',
    sample: 'By my hand',
    name: 'Promille Sober Court',
    base: 'Promille Court',
    shared: false,
    thumb: ['Ag', 60],
    features: [
      ['calt', 'Contextual forms', true],
      ['liga', 'Ligatures', true],
      ['dlig', 'Discretionary ligatures', false],
      ['ss03', 'Word endings', false],
    ],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberCourt.ttf',
    web: 'fonts/PromilleSoberCourt.woff2',
  },
  {
    title: 'Textura Book',
    sample: 'Anno domini',
    name: 'Promille Sober Textura Book',
    base: 'Promille Textura Book',
    shared: false,
    thumb: ['Ag', 65],
    features: [
      ['calt', 'Contextual forms', true],
      ['liga', 'Ligatures', true],
    ],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberTexturaBook.ttf',
    web: 'fonts/PromilleSoberTexturaBook.woff2',
  },
  {
    title: 'Textura Colophon',
    sample: 'Finis operis',
    name: 'Promille Sober Textura Colophon',
    base: 'Promille Textura Colophon',
    shared: false,
    thumb: ['Ag', 63],
    features: [['calt', 'Contextual forms', true]],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberTexturaColophon.ttf',
    web: 'fonts/PromilleSoberTexturaColophon.woff2',
  },
  {
    title: 'Textura Initials',
    sample: 'N',
    name: 'Promille Sober Textura Initials',
    base: 'Promille Textura Initials',
    shared: false,
    thumb: ['N', 27],
    features: [['ss01', 'Letter alone', false]],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberTexturaInitials.ttf',
    web: 'fonts/PromilleSoberTexturaInitials.woff2',
  },
  {
    title: 'Initials Mono',
    sample: 'D',
    name: 'Promille Sober Initials Mono',
    base: 'Promille Initials Mono',
    shared: false,
    thumb: ['N', 27],
    features: [['ss01', 'Letter alone', false]],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberInitialsMono.ttf',
    web: 'fonts/PromilleSoberInitialsMono.woff2',
  },
  {
    title: 'Flourishes',
    sample: '2',
    name: 'Promille Sober Flourishes',
    base: 'Promille Flourishes',
    shared: false,
    thumb: ['2', 21],
    features: [],
    ttf: 'https://raw.githubusercontent.com/huntrontrakkr/promille/main/fonts/sober/PromilleSoberFlourishes.ttf',
    web: 'fonts/PromilleSoberFlourishes.woff2',
  },
  {
    title: 'Ink',
    sample: 's',
    name: 'Promille Ink',
    base: 'Promille Ink',
    shared: true,
    thumb: ['s', 44],
    features: [['ss03', 'Third variant', false]],
    ttf: 'https://github.com/huntrontrakkr/promille/releases/download/v1.004/PromilleInk.ttf',
    web: '../fonts/PromilleInk.woff2',
  },
  {
    title: 'Ink Color',
    sample: 's',
    name: 'Promille Ink Color',
    base: 'Promille Ink Color',
    shared: true,
    thumb: ['s', 44],
    features: [['ss03', 'Third variant', false]],
    ttf: 'https://github.com/huntrontrakkr/promille/releases/download/v1.004/PromilleInkColor.ttf',
    web: '../fonts/PromilleInkColor.woff2',
  },
];
const $ = (id) => document.getElementById(id),
  make = (tag, cls = '') => {
    const e = document.createElement(tag);
    e.className = cls;
    return e;
  };
const face = $('face'),
  copy = $('copy'),
  size = $('size'),
  statusBox = $('status'),
  stage = $('window'),
  ctx = document.createElement('canvas').getContext('2d');
let i = 1,
  mode = 'Sober',
  typed = '',
  locked = false,
  run = 0,
  ot = {},
  waiting;
const curr = () => list[i],
  quote = (s) => '"' + s + '"';
function family(m) {
  return m === 'Original' ? curr().base : curr().name;
}
function chosen() {
  return curr().shared ? ['Shared'] : mode === 'Both' ? ['Sober', 'Original'] : [mode];
}
function label(m) {
  return { Original: 'Original · 0‰', Shared: 'Shared mark' }[m] || m;
}
function fmt(s) {
  return (
    Object.entries(s)
      .map(([k, v]) => quote(k) + ' ' + Number(v))
      .join(', ') || 'normal'
  );
}
function fill() {
  const str = copy.value;
  for (const sample of stage.querySelectorAll('.sample')) {
    const name = sample.dataset.name,
      m = sample.dataset.mode;
    sample.style.fontFamily = quote(name);
    sample.style.fontFeatureSettings = fmt(ot);
    sample.style.fontVariationSettings = m === 'Original' ? '"BLAC" 0' : 'normal';
    sample.style.fontSize = size.value + 'px';
    sample.textContent = str;
    ctx.font = size.value + 'px ' + quote(name);
    const box = ctx.measureText(str),
      px = Number(size.value),
      x = box.actualBoundingBoxLeft || 0,
      w = box.actualBoundingBoxRight || box.width;
    const room = Math.max(24, 0.18 * px),
      top = box.actualBoundingBoxAscent || 0,
      bot = box.actualBoundingBoxDescent || 0;
    sample.style.paddingLeft = Math.ceil(Math.max(0, x) + room) + 'px';
    sample.style.paddingRight = Math.ceil(Math.max(0, w - box.width) + room) + 'px';
    sample.style.paddingTop = Math.ceil(Math.max(34, top - px * 0.78 + 36)) + 'px';
    sample.style.paddingBottom = Math.ceil(Math.max(18, bot - px * 0.33 + 20)) + 'px';
  }
  $('value').value = size.value + ' px';
}
async function display() {
  const tick = ++run;
  stage.replaceChildren();
  statusBox.hidden = true;
  clearTimeout(waiting);
  waiting = setTimeout(() => {
    if (tick === run) {
      statusBox.hidden = false;
      statusBox.textContent = 'Loading the drawing…';
    }
  }, 300);
  const shown = chosen();
  for (const m of shown) {
    const line = make('div', 'panel'),
      cap = make('div', 'tag'),
      sample = make('div', 'sample');
    cap.textContent = label(m);
    sample.dataset.mode = m;
    sample.dataset.name = family(m);
    sample.style.visibility = 'hidden';
    line.append(cap, sample);
    stage.append(line);
  }
  fill();
  try {
    const fonts = await Promise.all(
      shown.map((m) => document.fonts.load('56px ' + quote(family(m)), curr().sample)),
    );
    if (tick !== run) return;
    if (fonts.some((a) => !a.length)) throw Error('Missing drawing');
    clearTimeout(waiting);
    statusBox.hidden = true;
    if (!locked) fit();
    fill();
    const panels = Array.from(stage.querySelectorAll('.panel'));
    if (panels.length > 1) {
      for (const pane of panels)
        pane.onscroll = () => {
          for (const other of panels)
            if (other !== pane && Math.abs(other.scrollLeft - pane.scrollLeft) > 1)
              other.scrollLeft = pane.scrollLeft;
        };
    }
    stage.querySelectorAll('.sample').forEach((x) => (x.style.visibility = 'visible'));
  } catch (e) {
    if (tick !== run) return;
    clearTimeout(waiting);
    statusBox.hidden = false;
    statusBox.textContent =
      'This file couldn’t be loaded. Choose a different drawing or reload to try again.';
  }
}
function fit() {
  const item = curr();
  ctx.font = '100px ' + quote(family(chosen()[0]));
  const box = ctx.measureText(copy.value || item.sample),
    width = Math.max(1, box.width, box.actualBoundingBoxLeft + box.actualBoundingBoxRight);
  const height = Math.max(60, box.actualBoundingBoxAscent + box.actualBoundingBoxDescent);
  size.value = Math.floor(
    Math.max(
      18,
      Math.min(
        148,
        (Math.max(160, stage.clientWidth - 76) * 100) / width,
        ((stage.clientWidth < 640 ? 152 : 240) * 100) / height,
      ),
    ),
  );
}
function controls() {
  const item = curr(),
    modes = item.shared ? ['Shared'] : ['Sober', 'Original', 'Both'];
  if (!modes.includes(mode) && !item.shared) mode = 'Sober';
  $('modes').replaceChildren();
  for (const m of modes) {
    const b = make('button', 'pill');
    b.textContent = m === 'Original' ? '0‰ original' : m === 'Shared' ? 'Shared mark' : m;
    b.setAttribute('aria-pressed', String(item.shared || mode === m));
    b.disabled = modes.length === 1;
    b.onclick = () => {
      mode = m;
      controls();
      display();
    };
    $('modes').append(b);
  }
}
function choose(j) {
  const wasText = i < 8;
  i = (j + list.length) % list.length;
  face.selectedIndex = i;
  if (i >= 8 || !wasText) {
    locked = false;
    typed = '';
  }
  const item = curr();
  copy.value = typed || item.sample;
  ot = {};
  $('current').textContent = item.name;
  $('ttf').href = item.ttf;
  $('woff2').href = item.web;
  $('ttf').setAttribute('aria-label', 'Download ' + item.name + ' TTF');
  $('woff2').setAttribute('aria-label', 'Download ' + item.name + ' WOFF2');
  $('number').textContent = String(i + 1).padStart(2, '0') + ' / 13';
  $('features').replaceChildren();
  $('features').hidden = !item.features.length;
  for (const [key, name, on] of item.features) {
    const l = make('label'),
      c = make('input');
    c.type = 'checkbox';
    c.checked = on;
    ot[key] = +on;
    c.onchange = () => {
      ot[key] = +c.checked;
      fill();
    };
    l.append(c, name);
    $('features').append(l);
  }
  [...$('strip').children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  controls();
  display();
}
for (const [j, item] of list.entries()) {
  face.add(new Option(item.title, String(j)));
  const b = make('button'),
    ex = make('span');
  ex.setAttribute('aria-hidden', 'true');
  ex.style.fontFamily = quote(item.name);
  ex.style.fontSize = item.thumb[1] + 'px';
  ex.textContent = item.thumb[0];
  b.append(ex, item.title);
  b.onclick = () => {
    choose(j);
    document.querySelector('header').scrollIntoView({ block: 'start' });
  };
  $('strip').append(b);
}
face.onchange = () => choose(face.selectedIndex);
$('prev').onclick = () => choose(i - 1);
$('next').onclick = () => choose(i + 1);
size.oninput = () => {
  locked = true;
  fill();
};
copy.oninput = () => {
  typed = copy.value;
  locked = true;
  fill();
};
$('reset').onclick = () => {
  typed = '';
  locked = false;
  mode = 'Sober';
  choose(i);
};
let frame;
window.addEventListener('resize', () => {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    if (!locked) fit();
    fill();
  });
});
document.querySelector('main').hidden = false;
choose(i);
