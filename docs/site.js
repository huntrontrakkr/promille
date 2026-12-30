(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const { faces, alphabet } = PROMILLE;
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
      if (entries[entries.length-1].isIntersecting) {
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

  let marksChecked = false;
  function checkMarks(font) {
    if (marksChecked) return;
    marksChecked = true;
    root.classList.toggle('composite-marks', promilleNeedsComposites(font));
  }
  const format = PromilleScale.number;
  PromilleTester({faces,alphabet,make,load,checkMarks,family,watch,format});

  // The release notes link directly to the per-font files.
  function revealDownloads() {
    const row=document.getElementById(location.hash.slice(1));
    if (row && $('individual').contains(row)) {
      $('individual').open=true;
      if (row.id!=='individual') requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));
    }
  }
  revealDownloads();
  window.addEventListener('hashchange',revealDownloads);

  const letter = [
    ['Dear friends,',0],
    ['we agreed at dinner',.03],
    ['to write down our resolutions',.06],
    ['before midnight.',.1],
    ['It now appears that',.15],
    ['nobody can read mine.',.2],
    ['Happy New Year!',.32]
  ];
  for (const [message,value] of letter) {
    const line = make('div', message, 'writing');
    line.style.setProperty('--level',PromilleScale.coordinate(value));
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
  PromilleViewer({load, checkMarks, copy, make, unicode, family});
  $('copy-css').onclick = () => copy($('technique').querySelector('pre code').textContent,'css-result');

  // The presets include a half-thousandth. Arrow keys use a coarser step
  // so the entire axis remains practical to explore without a pointer.
  const level = $('level');
  const play = $('play');
  let running = false, direction = 1, lastFrame = 0, timer;
  for (let i = 0; i <= 50; i++) document.querySelector('.ticks').append(make('i'));
  level.step = '0.005';
  function setLevel(next) {
    amount = Math.max(0,Math.min(.5,Math.round(next*2000)/2000));
    const value = PromilleScale.dial(amount);
    const formatted = format(value);
    level.value = value;
    level.setAttribute('aria-valuetext',formatted+' per mille');
    $('permille').textContent = formatted+'‰';
    $('instrument').classList.toggle('precise',formatted.length > 4);
    level.style.setProperty('--fill',amount*200 + '%');
    root.style.setProperty('--level',PromilleScale.coordinate(amount));
    $('code-level').textContent = String(PromilleScale.coordinate(amount));
    placeTitle();
    window.dispatchEvent(new CustomEvent('promille:level', {detail:{amount,running}}));
  }
  function playbackLabel() {
    play.setAttribute('aria-pressed',String(running));
    play.setAttribute('aria-label',(running ? 'Pause' : 'Play') + ' the handwriting changes');
    play.querySelector('span').textContent = running ? 'Pause' : 'Play';
    $('permille').setAttribute('aria-live',running ? 'off' : 'polite');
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
  level.oninput = () => { stop(); setLevel(PromilleScale.simulation(+level.value)); };
  level.addEventListener('keydown',event => {
    const keys = {ArrowUp:.005, ArrowRight:.005, ArrowDown:-.005, ArrowLeft:-.005, PageUp:.05, PageDown:-.05, Home:-1, End:1};
    if (Object.hasOwn(keys,event.key)) {
      event.preventDefault();
      stop();
      setLevel(amount + keys[event.key]);
    }
  });
  document.addEventListener('visibilitychange',()=>{if (document.hidden) stop();});
  setLevel(PromilleScale.simulation(PromilleScale.peak));
})();
