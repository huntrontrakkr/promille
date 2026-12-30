(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const { faces, alphabet, extras } = PROMILLE;
  const family = key => 'Promille ' + faces[key].label;
  const byKey = new Map();
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const unicode = cp => 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  // WebKit can run a deferred script before linked @font-face rules are
  // registered. An empty result at that point is temporary.
  async function loadFace(font) {
    const query = '60px "' + font + '"';
    let matches = await document.fonts.load(query);
    if (!matches.length) {
      if (document.readyState !== 'complete') {
        await new Promise(resolve => window.addEventListener('load', resolve, {once: true}));
      }
      await document.fonts.ready;
      matches = await document.fonts.load(query);
    }
    if (!matches.length) throw new Error('Cannot load ' + font);
    return font;
  }
  function load(font) {
    if (!byKey.has(font)) {
      const pending = loadFace(font).catch(error => {
        byKey.delete(font);
        throw error;
      });
      byKey.set(font, pending);
    }
    return byKey.get(font);
  }
  const watch = (el, callback, rootMargin = '100px 0px') => {
    if (!('IntersectionObserver' in window)) return callback();
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        observer.disconnect();
        callback();
      }
    }, {rootMargin});
    observer.observe(el);
  };
  function menu(open) {
    $('menu').setAttribute('aria-expanded', String(open));
    $('navigation').classList.toggle('shown', open);
  }
  $('menu').onclick = () => menu($('menu').getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', event => {
    if (event.target !== $('menu')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('navigation').classList.contains('shown')) {
      menu(false);
      $('menu').focus();
    }
  });

  // Center the ink rather than the advance. The slant and ascender height
  // both change significantly as the pen loses its bearings.
  const title = $('live-title');
  const frames = [
    [0, .041, 3.289, .938, -.019],
    [.06, .043, 3.538, 1.023, -.023],
    [.12, .04, 3.943, 1.155, -.052],
    [.2, -.01, 4.499, 1.379, -.09],
    [.35, -.024, 5.329, 1.616, -.099],
    [.5, -.179, 5.987, 1.771, -.132]
  ];
  let amount = 0;
  let titleWidth, titleHeight;
  function placeTitle() {
    let i = frames.findIndex(row => row[0] >= amount);
    i = Math.max(i, 1);
    const a = frames[i-1], b = frames[i];
    const u = (amount - a[0]) / (b[0] - a[0]);
    const [,left,right,top,bottom] = a.map((v, j) => v + (b[j] - v) * u);
    const size = Math.min(titleWidth/(right-left),titleHeight/(top-bottom));
    title.style.fontSize = size + 'px';
    title.style.left = (titleWidth/2 - (left+right)*.5*size) + 'px';
    title.style.top = (titleHeight/2 + ((top+bottom)*.5-.142)*size) + 'px';
  }
  function titleSize() {
    const box = title.parentElement.getBoundingClientRect();
    titleWidth = box.width;
    titleHeight = box.height;
    placeTitle();
  }
  titleSize();
  new ResizeObserver(titleSize).observe(title.parentElement);
  load('Promille Title').then(() => title.parentElement.classList.add('ready')).catch(() => {});

  const specimens = {
    executive: ['Hold my calls until January.', 'Fountain pen, printed capitals and quick joins.', 1.5],
    'bold-commercial': ['Yours, until midnight.', 'A pointed pen, with hairlines and swelling downstrokes.', 1.97],
    italic: ['A new year, a clean page.', 'A formal Italian hand, written with a broad edge.', 1.4],
    corsiva: ['Just one more dance.', 'An italic with a faster rhythm and a steeper lean.', 1.55],
    'textura-book': ['The bells begin to ring.', 'A gothic book hand with closely spaced strokes.', 1.46],
    'textura-colophon': ['Thus ends the year.', 'A heavier hand for the last line of the book.', 1.45],
    arris: ['See you in the morning.', 'Angular strokes from Arris Italic Thin, written separately.', 1.42]
  };
  const samples = {
    party: ['Table for two, please.', 'The pleasure of your company', 'Supper at eight.', 'Wear your dancing shoes!', 'On the last night of December', 'At the stroke of midnight', 'ADMIT TWO · Grand Ballroom'],
    table: ['Put it on my tab.', 'Two glasses, if you please.', 'Olives, bread & salted butter', 'Oysters on ice', 'Good bread and a little wine', 'The house special', 'CHEESE & PEARS'],
    morning: ['I resign, effective yesterday.', 'With my sincerest apologies,', 'Where are my spectacles?', 'I seem to have your hat.', 'And so the sun rose', 'The end of all my vows', 'Coffee. Black. Two sugars.'],
    newyear: 'Happy New Year!',
    toasts: 'Santé! Prost! ¡Salud! Na zdraví!',
    verse: 'The clock struck twelve.\nThe band played on.',
    accents: 'Šťastný nový rok! Santé, Łódź!',
    numbers: '31.12.2026  ·  23:59  ·  0.8‰',
    pangram: 'Sphinx of black quartz, judge my vow.',
    alphabet: 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz'
  };
  const rows = [];
  let marksChecked = false;
  function checkMarks(font) {
    if (marksChecked) return;
    marksChecked = true;
    root.classList.toggle('composite-marks', promilleNeedsComposites(font));
  }
  const format = n => n.toFixed(4).replace(/(\.\d\d)0+$/, '$1').replace(/(\.\d\d\d)0$/, '$1');
  Object.entries(specimens).forEach(([key,[sample,desc,leading]]) => {
    const font = family(key);
    const article = make('article', undefined, 'hand');
    article.id = key;
    const header = make('div', undefined, 'hand-top');
    const select = make('select');
    select.setAttribute('aria-label', 'Set the shared axis using a ' + faces[key].label + ' preset');
    const current = new Option('Custom', '');
    current.disabled = true;
    select.add(current);
    for (const [value, name] of faces[key].points) {
      select.add(new Option(name + ' · ' + format(value), String(value)));
    }
    select.onchange = () => {
      stop();
      setLevel(Number(select.value));
    };
    const wrapper = make('div', undefined, 'select-wrap');
    wrapper.append(select);
    header.append(make('h3',faces[key].label), make('p',desc), wrapper);
    const proof = make('div', sample, 'writing proof');
    proof.style.setProperty('--leading', leading);
    proof.setAttribute('dir','auto');
    const waiting = make('span', 'Loading ' + faces[key].label + '…', 'loading small');
    waiting.hidden = true;
    article.append(header, waiting, proof);
    $('hands').append(article);
    rows.push({key,proof,select,sample});
    $('glyph-face').add(new Option(faces[key].label,key));
    watch(article, () => {
      const delayed = setTimeout(() => { waiting.hidden = false; },450);
      load(font).then(() => {
        checkMarks(font);
        proof.style.fontFamily = '"' + font + '"';
        proof.classList.add('loaded');
        clearTimeout(delayed);
        waiting.hidden = true;
      }).catch(() => {
        clearTimeout(delayed);
        waiting.textContent = 'The preview could not load. Check your connection and reload.';
        waiting.hidden = false;
        proof.hidden = true;
      });
    });
  });
  const known = new Set([...alphabet,' ','\u00a0']);
  const wordInput = $('custom');
  function showText() {
    const choice = $('samples').value;
    const sample = choice === 'custom' ? wordInput.value : samples[choice];
    const lines = rows.map((row,i) => ((Array.isArray(sample) ? sample[i] : sample) || row.sample).normalize('NFC'));
    const text = lines.join('').replaceAll('\n','');
    const other = [...new Set([...text].filter(c => !known.has(c)))];
    const extraMarks = /\p{Mark}/u.test(text);
    $('fallback').hidden = !(other.length || extraMarks);
    $('fallback').textContent = other.length ? 'Some styles may fall back to another font for ' + other.join(' ') :
      extraMarks ? 'Check the placement of combining marks. Some letter and accent combinations have no anchor.' : '';
    rows.forEach((row,i) => { row.proof.textContent = lines[i]; });
  }
  wordInput.oninput = () => {
    $('samples').value = wordInput.value ? 'custom' : 'distinct';
    showText();
  };
  $('samples').onchange = () => {
    const sample = samples[$('samples').value];
    wordInput.value = typeof sample === 'string' && !sample.includes('\n') ? sample : '';
    showText();
  };
  $('reset').onclick = () => {
    $('samples').value = 'distinct';
    wordInput.value = '';
    showText();
    wordInput.focus({preventScroll:true});
  };
  let resized = false;
  function showSize() {
    const slider = $('size');
    $('px').textContent = slider.value + ' px';
    root.style.setProperty('--size',slider.value + 'px');
    slider.style.setProperty('--fill',(slider.value-slider.min)/(slider.max-slider.min)*100+'%');
  }
  function autoSize() {
    if (resized) return;
    $('size').value = Math.min(84, Math.max(43, Math.round(innerWidth * .079)));
    showSize();
  }
  $('size').oninput = () => { resized = true; showSize(); };
  autoSize();
  window.addEventListener('resize', autoSize);

  // Fit the ink itself, including entry strokes, overhangs and marks.
  const gridCells = [];
  let fitData;
  function fitGrid() {
    if (!fitData || !$('characters').open) return;
    const at = amount * 8;
    const stop = Math.min(3, Math.floor(at));
    const mix = at - stop;
    const stride = gridCells.length * 3;
    const start = stride * stop;
    const value = j => (1-mix)*fitData.charCodeAt(j) + mix*fitData.charCodeAt(j+stride);
    gridCells.forEach((svg,i) => {
      if (!svg) return;
      const j = start + 3*i;
      const w = value(j+2)*32;
      const h = w*1.12;
      const x = (value(j)-128)*25 - w/2;
      const y = (value(j+1)-128)*25 - h/2;
      svg.setAttribute('viewBox', [x,y,w,h].map(Math.round).join(' '));
    });
  }
  function glyphFace() {
    const grid = $('glyphs');
    const key = $('glyph-face').value;
    const font = family(key);
    fitData = atob(PROMILLE_GRID[key]);
    load(font).then(checkMarks).catch(() => {});
    grid.style.fontFamily = '"' + font + '"';
    if (gridCells.length) return fitGrid();
    for (const c of alphabet) {
      const help = unicode(c.codePointAt(0));
      const space = c === ' ' || c === '\u00a0';
      const caption = space ? (c === ' ' ? 'Space' : 'NBSP') : /\p{Mark}/u.test(c) ? 'o' + c : c;
      const glyph = make('button', space ? caption : undefined, space ? 'space' : 'writing');
      let svg;
      if (!space) {
        svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('aria-hidden','true');
        const text = document.createElementNS(ns, 'text');
        text.setAttribute('font-size','1000');
        text.setAttribute('fill','currentColor');
        text.textContent = caption;
        svg.append(text);
        glyph.append(svg);
      }
      gridCells.push(svg);
      glyph.title = help;
      glyph.setAttribute('aria-label', caption + ' ' + help);
      glyph.setAttribute('aria-pressed','false');
      glyph.onclick = () => {
        grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
        glyph.setAttribute('aria-pressed','true');
        $('glyph-info').textContent = caption + '  ·  ' + help + (!space && c !== caption ? ' · Combining mark shown on o' : '');
      };
      grid.append(glyph);
    }
    fitGrid();
  }

  $('characters').ontoggle = () => { if ($('characters').open) glyphFace(); };
  $('glyph-face').onchange = glyphFace;

  // Each ornamental glyph has its own ink bounds. A zero-width ink mark
  // is centered by its actual outline, with a silent space to enable painting.
  const state = {
    initials: {letter: 'P', form: '5', palette: '0', border: 'vine'},
    flourishes: {mark: '2'},
    ink: {category: 's', variant: '1', palette: '0', mirror: false}
  };
  const art = $('ornament');
  const panel = $('extra-options');
  // Top and foot pieces close the two strands. The middle tiles can repeat.
  const borders = {
    vine: ['Rosettes', "'4=8%60%8=5_"],
    curl: ['Buds and curls', '^1467823765_'],
    branch: ['Branches', "'2<*9+>1*95,"],
    feather: ['Feathers', '^#%84&7=3#5_'],
    none: ['None', '']
  };
  const ns = 'http://www.w3.org/2000/svg';
  const canvas = document.createElementNS(ns, 'svg');
  const symbol = document.createElementNS(ns, 'text');
  symbol.setAttribute('font-size', '1000');
  symbol.setAttribute('fill', 'currentColor');
  canvas.append(symbol);
  art.append(canvas);
  let collection = 'initials', artShown = false, toCopy = '', boxData;
  function showBorder(keys, font, palette) {
    art.querySelectorAll('.border-strip').forEach(el=>el.remove());
    art.classList.toggle('framed',!!keys);
    if (!keys) return;
    const strip = document.createElementNS(ns, 'svg');
    strip.classList.add('border-strip');
    const pitch = extras.initials.tileLineHeight * 1000 - 6;
    strip.setAttribute('viewBox', '-615 -240 1080 ' + (pitch * keys.length + 480));
    strip.setAttribute('font-size', '1000');
    strip.setAttribute('fill', 'currentColor');
    strip.setAttribute('font-family',font);
    strip.style.fontPalette = palette;
    Array.from(keys).forEach((k,i)=>{
      const tile = document.createElementNS(ns,'text');
      tile.setAttribute('y',String(453 + i * pitch));
      tile.textContent = k;
      strip.append(tile);
    });
    art.append(strip,strip.cloneNode(true));
  }
  function addChoice(field,name,values) {
    const wrapper = make('div');
    const label = make('label', name);
    label.htmlFor = 'choose-' + field;
    const wrap = make('div',undefined,'select-wrap');
    const select = make('select');
    select.id = label.htmlFor;
    for (const [key, title] of values) select.add(new Option(title, String(key)));
    select.value = state[collection][field];
    select.onchange = () => {
      state[collection][field] = select.value;
      if (field === 'category') {
        state.ink.variant = '1';
        options();
        $(label.htmlFor).focus({preventScroll:true});
      } else updateArt();
    };
    wrap.append(select);
    wrapper.append(label,wrap);
    panel.append(wrapper);
  }
  function options() {
    const data = extras[collection];
    panel.replaceChildren();
    if (collection === 'initials') {
      addChoice('letter','Letter',Array.from(data.keys,k=>[k,k]));
      addChoice('form','Form',data.variants.map(({feature,name},i)=>[i, name + (feature ? ' · ' + feature : '')]));
      addChoice('border','Border',Object.entries(borders).map(([k,[name]])=>[k,name]));
    } else if (collection === 'flourishes') {
      addChoice('mark','Ornament', data.items.map(({key,name})=>[key,name + ' · ' + key]));
    } else {
      addChoice('category','Ink mark',data.categories.map(({key,name})=>[key,name + ' · ' + key]));
      const item = data.categories.find(o => o.key === state.ink.category);
      addChoice('variant','Variation',Array.from({length:item.count},(_,i)=>[i+1, (i+1) + ' of ' + item.count]));
    }
    if (data.palettes) {
      const values = data.palettes.map((name,i)=>[i,name]);
      values.push(['mono','Single color']);
      addChoice('palette','Palette',values);
      const note = make('span','Color support varies by browser.','small palette-note');
      panel.append(note);
    }
    if (collection === 'ink') {
      const mirror = make('label',undefined,'mirror');
      const check = make('input');
      check.type = 'checkbox';
      check.id = 'mirror';
      check.checked = state.ink.mirror;
      check.onchange = () => { state.ink.mirror = check.checked; updateArt(); };
      mirror.append(check,document.createTextNode('Mirror the mark'));
      panel.append(mirror);
    }
    updateArt();
  }
  function placeArt() {
    if (!boxData) return;
    const [initial, maximum] = boxData;
    // Small drops appear beyond some flourishes early in the range.
    const t = Math.min(1, amount * (collection === 'flourishes' ? 4.5 : 3));
    const [l,b,r,h] = initial.map((v,i)=>v+(maximum[i]-v)*t);
    // The short riser bows out early, especially on D and P.
    const margin = (collection === 'initials' ? .09 : .12) * Math.max(r-l,h-b);
    const values = [l-margin,-h-margin,r-l+2*margin,h-b+2*margin];
    canvas.setAttribute('viewBox',values.map(v=>Math.round(v*10000)/10).join(' '));
  }
  function updateArt() {
    const s = state[collection], data = extras[collection];
    const color = s.palette !== 'mono';
    const font = color ? data.family : data.mono;
    let key, text, feature = 'normal', palette = 'normal', tiles = '';
    if (collection === 'initials') {
      const form = data.variants[s.form];
      key = s.letter;
      boxData = [data.boxes[key][s.form],data.maxBoxes[key][s.form]];
      if (form.feature) feature = '"' + form.feature + '" 1';
      if (s.palette === '1') palette = '--reverse';
      text = 'Type ' + key + ' in ' + font + (form.feature ? ' and enable ' + form.feature : '') + '.';
      tiles = borders[s.border][1];
      if (tiles) text += ' Set the border one tile per line at 90 pt with 32 pt leading.';
    } else if (collection === 'flourishes') {
      const item = data.items.find(i=>i.key===s.mark);
      key = item.key;
      boxData = [item.box, item.maxBox];
      text = 'Type ' + key + ' in ' + font + '. ' + (key.toUpperCase() !== key.toLowerCase() ? 'The keys are case sensitive.' : 'Leave room above and below the line.');
    } else {
      const item = data.categories.find(i=>i.key === s.category);
      const n = Number(s.variant);
      const cp = item.pua + n - 1 + (s.mirror ? 16 : 0);
      const [l,b,r,h] = item.boxes[n-1];
      const box = s.mirror ? [-r,b,-l,h] : [l,b,r,h];
      boxData = [box,box];
      key = String.fromCodePoint(cp);
      if (color && s.palette !== '0') palette = '--ink' + s.palette;
      text = 'Type ' + (s.mirror ? item.key.toUpperCase() : item.key) + ' in ' + font +
        (n > 1 ? ' and enable ss' + String(n).padStart(2,'0') : '') +
        ', or paste ' + unicode(cp) + '. Ink marks take up no width.';
    }
    toCopy = key;
    $('copy-border').hidden = !tiles;
    $('recipe').textContent = text;
    $('alt-ornament').textContent = panel.querySelector('select').selectedOptions[0].textContent + ' in ' + font +
      (tiles ? ' with a border of ' + borders[s.border][0].toLowerCase() : '');
    $('copy-result').textContent = '';
    if (!artShown) return;
    symbol.style.fontFeatureSettings = feature;
    symbol.style.fontPalette = palette;
    symbol.style.fontFamily = '"' + font + '"';
    showBorder(tiles, font, palette);
    symbol.textContent = key + (collection === 'ink' ? '\u00a0' : '');
    placeArt();
    if (art.dataset.font !== font) {
      art.dataset.font = font;
      art.classList.remove('loaded');
      load(font).then(() => {
        if (art.dataset.font === font) art.classList.add('loaded');
      }).catch(() => {
        if (art.dataset.font === font) $('copy-result').textContent = 'The preview could not load. Try the printable key map.';
      });
    }
  }
  const switches = document.querySelectorAll('[data-collection]');
  switches.forEach(btn => {
    btn.onclick = () => {
      collection = btn.dataset.collection;
      switches.forEach(b=>b.setAttribute('aria-pressed',String(b === btn)));
      options();
    };
  });
  options();
  watch(art.parentElement, () => {artShown = true; updateArt();});
  const letter = [
    ['Dear friends,',0,10.3],
    ['we agreed at dinner',.03,9.8],
    ['to write down our resolutions',.06,7.4],
    ['before midnight.',.1,9.5],
    ['It now appears that',.15,8],
    ['nobody can read mine.',.2,7],
    ['Happy New Year!',.32,7.5]
  ];
  for (const [message,value,size] of letter) {
    const line = make('div', message, 'writing');
    line.style.cssText = '--level:' + value + ';font-size:'+size+'cqw';
    $('note').append(line);
  }
  watch($('method'), () => load(family('executive')).then(font=>{
    checkMarks(font);
    $('note').style.fontFamily = '"' + font + '"';
    $('note').classList.add('loaded');
  }).catch(()=>{
    $('note').textContent = $('note').getAttribute('aria-label');
    $('note').style.whiteSpace = 'normal';
    $('note').classList.add('loaded');
  }));
  $('read-more').onclick = () => {
    $('technique').hidden = !$('technique').hidden;
    $('read-more').setAttribute('aria-expanded',String(!$('technique').hidden));
  };
  async function copy(text, feedback) {
    try {
      await navigator.clipboard.writeText(text);
      $(feedback).textContent = feedback === 'css-result' ? 'CSS copied.' : text.includes('\n') ? 'Border copied, one tile per line.' : 'Character copied.';
    } catch {
      $(feedback).textContent = 'Copy the selection with Ctrl+C or ⌘C.';
      const area = make('textarea');
      area.readOnly = true;
      area.value = text;
      area.className = 'manual-copy';
      $(feedback).append(area);
      area.focus();
      area.select();
    }
  }
  $('copy-key').onclick = () => copy(toCopy,'copy-result');
  $('copy-border').onclick = () => copy(Array.from(borders[state.initials.border][1]).join('\n'),'copy-result');
  $('copy-css').onclick = () => copy($('technique').querySelector('code').textContent,'css-result');

  // The presets include a half-thousandth. Arrow keys use a coarser step
  // so the entire axis remains practical to explore without a pointer.
  const level = $('level');
  const play = $('play');
  let running = false, direction = 1, lastFrame = 0, timer;
  for (let i = 0; i <= 50; i++) document.querySelector('.ticks').append(make('i'));
  level.step = '0.0005';
  function setLevel(next) {
    amount = Math.max(0,Math.min(.5,Math.round(next*2000)/2000));
    const formatted = format(amount);
    const per = (amount*10).toFixed(formatted.length-3);
    level.value = amount;
    level.setAttribute('aria-valuetext',formatted + ' percent, ' + per + ' per mille');
    $('percent').textContent = formatted + '%';
    $('permille').textContent = per + '‰';
    $('instrument').classList.toggle('precise',formatted.length > 4);
    level.style.setProperty('--fill',amount*200 + '%');
    root.style.setProperty('--level',amount);
    $('code-level').textContent = String(amount);
    for (const {key,select} of rows) {
      const preset = faces[key].points.some(([v]) => v === amount) ? String(amount) : '';
      if (select.value !== preset) select.value = preset;
      if (!preset) select.options[0].text = 'Custom · ' + formatted;
    }
    placeTitle();
    fitGrid();
    if (artShown && collection !== 'ink') placeArt();
    window.dispatchEvent(new CustomEvent('promille:level', {detail:{amount,running}}));
  }
  function playbackLabel() {
    play.setAttribute('aria-pressed',String(running));
    play.setAttribute('aria-label',(running ? 'Pause' : 'Play') + ' the handwriting changes');
    play.querySelector('span').textContent = running ? 'Pause' : 'Play';
    $('percent').setAttribute('aria-live',running ? 'off' : 'polite');
  }
  function stop() {
    running = false;
    cancelAnimationFrame(timer);
    playbackLabel();
    window.dispatchEvent(new CustomEvent('promille:stop'));
  }
  function advance(time) {
    if (!running) return;
    if (time-lastFrame >= 48) {
      const step = Math.min(150,time-lastFrame) / 18000;
      lastFrame = time;
      setLevel(Math.round((amount+direction*step)*1000)/1000);
      if (amount >= .5) direction = -1;
      if (amount <= 0) direction = 1;
    }
    timer = requestAnimationFrame(advance);
  }
  play.onclick = () => {
    if (running) return stop();
    running = true;
    playbackLabel();
    if (amount >= .5) direction = -1;
    if (amount <= 0) direction = 1;
    lastFrame = performance.now();
    timer = requestAnimationFrame(advance);
  };
  level.oninput = () => { stop(); setLevel(+level.value); };
  level.addEventListener('keydown',event => {
    const keys = {ArrowUp:.005, ArrowRight:.005, ArrowDown:-.005, ArrowLeft:-.005, PageUp:.05, PageDown:-.05, Home:-1, End:1};
    if (Object.hasOwn(keys,event.key)) {
      event.preventDefault();
      stop();
      setLevel(amount + keys[event.key]);
    }
  });
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stop();});
  setLevel(0);
})();
