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
    arris: ['See you in the morning.', 'Angular strokes from Arris Italic Thin, written separately.', 1.42],
    court: ['A deed in folio', 'An English court hand with narrow counters and long returning strokes.', 1.8]
  };
  const samples = {
    party: ['Table for two, please.', 'The pleasure of your company', 'Supper at eight.', 'Wear your dancing shoes!', 'On the last night of December', 'At the stroke of midnight', 'ADMIT TWO · Grand Ballroom', 'By order of the Queen.'],
    table: ['Put it on my tab.', 'Two glasses, if you please.', 'Olives, bread & salted butter', 'Oysters on ice', 'Good bread and a little wine', 'The house special', 'CHEESE & PEARS', 'A feast for the realm.'],
    morning: ['I resign, effective yesterday.', 'With my sincerest apologies,', 'Where are my spectacles?', 'I seem to have your hat.', 'And so the sun rose', 'The end of all my vows', 'Coffee. Black. Two sugars.', 'The court stands adjourned.'],
    newyear: 'Happy New Year!',
    court: 'Regis · deed · folio',
    toasts: 'Santé! Prost! ¡Salud! Na zdraví!',
    verse: 'The clock struck twelve.\nThe band played on.',
    accents: 'Šťastný nový rok! Santé, Łódź!',
    punctuation: '“Bread & wine?” — “Just water, thanks!”\nSalt ⁊ pepper · half⸗past eleven… 0.8‰',
    numbers: '31.12.2026  ·  23:59  ·  0.8‰',
    pangram: 'Sphinx of black quartz, judge my vow.',
    alphabet: 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz'
  };
  function courtControls(container, proof) {
    const ui = make('div', undefined, 'court-tools');
    const basic = make('div', undefined, 'court-options');
    const advanced = make('details', undefined, 'court-more');
    const extras = make('div', undefined, 'court-options');
    basic.setAttribute('role','group');
    basic.setAttribute('aria-label','Court features');
    advanced.append(make('summary','More Court forms'),extras);
    const tags = new Map();
    const {styles, variants} = faces.court;
    const option = (parent, key, name, on=false) => {
      const check = make('input');
      check.id='court-'+key;
      check.type='checkbox';
      check.checked=on;
      const label = make('label');
      label.title = name + ' (' + key + ')';
      label.append(check, name);
      tags.set(key,check);
      parent.append(label);
    };
    option(basic,'dlig','Discretionary joins',true);
    option(basic,'ss03',styles.ss03,true);
    for(const tag of ['ss01','ss02','ss04','ss05']) option(extras,tag,styles[tag]);
    option(extras,'hist','Historical forms');
    const group = make('div',undefined,'court-variant');
    const chooser = make('select');
    chooser.id='court-variant';
    const label = make('label','Character variant');
    label.htmlFor=chooser.id;
    chooser.add(new Option('Use the current forms',''));
    variants.forEach(([tag,c,name])=>{
      const character = c==='\u0305' ? 'q'+c : c;
      chooser.add(new Option(character+' · '+name+' ('+tag+')',tag));
    });
    const wrap = make('div',undefined,'select-wrap');
    wrap.append(chooser);
    const pair = make('div', undefined, 'court-pair');
    pair.hidden = true;
    const base = make('span');
    const alt = make('span');
    pair.append(base,alt);
    group.append(label,wrap,pair);
    const guidance=make('p','Try “Regis” for the stroke through the e, “deed” for the loop from the d and “folio” for the rising o. Each of the 70 variants overrides its corresponding set.','court-tip');
    const clear=make('button','Font defaults','under');
    clear.type='button';
    clear.title='Turn off all optional Court features';
    const defaults=make('div',undefined,'court-options');
    defaults.append(clear);
    advanced.append(group,guidance);
    ui.append(basic,defaults,advanced);
    function draw(){
      const selected = variants.find(v=>v[0]===chooser.value);
      const options = [...tags].map(([tag,input])=>'"'+tag+'" '+Number(input.checked));
      pair.hidden=!selected;
      if (selected) {
        const [tag,char,name] = selected;
        const cell = char==='\u0305' ? 'q'+char : char;
        pair.style.fontFamily='"'+family('court')+'"';
        base.textContent=alt.textContent=cell;
        pair.setAttribute('aria-label',cell+' compared with '+name);
        pair.title=cell+' · Default and '+name.toLowerCase();
        alt.style.fontFeatureSettings='"'+tag+'" 1, "calt" 0';
        options.push('"'+tag+'" 1');
      }
      clear.disabled=!selected && ![...tags.values()].some(el=>el.checked);
      proof.style.setProperty('--court-options', options.join(', '));
    }
    ui.addEventListener('change',draw);
    const restore = demo => {
      tags.forEach((el,tag)=>{el.checked=demo && (tag==='ss03'||tag==='dlig');});
      chooser.value='';
      draw();
    };
    clear.onclick=()=>restore(false);
    $('reset').addEventListener('click',()=>restore(true));
    $('samples').addEventListener('change',()=>{
      if ($('samples').value==='court') restore(true);
    });
    container.append(ui);
    draw();
  }
  const rows = [];
  const handKeys = Object.keys(specimens);
  const linkedHand = () => handKeys.indexOf(location.hash.slice(1));
  let activeHand = Math.max(0, linkedHand());
  const handSwitch = $('hand-switch');
  const reader = make('span',undefined,'sr');
  reader.setAttribute('role','status');
  $('hands').before(reader);
  let marksChecked = false;
  function checkMarks(font) {
    if (marksChecked) return;
    marksChecked = true;
    root.classList.toggle('composite-marks', promilleNeedsComposites(font));
  }
  const format = n => n.toFixed(4).replace(/(\.\d\d)0+$/, '$1').replace(/(\.\d\d\d)0$/, '$1');
  Object.entries(specimens).forEach(([key,[sample,desc,leading]],index) => {
    const font = family(key);
    const panel = make('div', undefined, 'hand');
    panel.id = key;
    const tab = make('button',faces[key].label);
    tab.type='button';
    tab.id='tab-'+key;
    tab.dataset.hand=key;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',key);
    tab.setAttribute('aria-selected',String(index===activeHand));
    tab.tabIndex=index===activeHand?0:-1;
    tab.addEventListener('click',()=>chooseHand(index));
    handSwitch.append(tab);
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    panel.hidden=index!==activeHand;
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
    const link=make('a',faces[key].label);
    link.href='#characters';
    link.dataset.letterFace=key;
    link.title='Explore the letters of '+faces[key].label;
    link.setAttribute('aria-label',link.title);
    const title=make('h3');
    title.append(link);
    header.append(title,make('p',desc),wrapper);
    const proof = make('div', sample, 'writing proof');
    proof.style.setProperty('--leading', leading);
    proof.setAttribute('dir','auto');
    const waiting = make('span', 'Loading ' + faces[key].label + '…', 'loading small');
    waiting.hidden = true;
    const field = make('div',undefined,'hand-field');
    field.append(waiting,proof);
    panel.append(field,header);
    if(key==='court') courtControls(panel,proof);
    $('hands').append(panel);
    rows.push({key,proof,select,sample,tab,panel,field});
    PromillePages.swipe(field,{
      move:(x,w)=>{proof.style.transform='translateX('+12*Math.tanh(2.8*x/w)+'%)';},
      reset:()=>{const t=proof.style.transform;proof.style.transform='';PromillePages.animate(proof,[{transform:t||'none'},{transform:'none'}],180);},
      turn:step=>{proof.style.transform='';stepHand(step);}
    });
    $('glyph-face').add(new Option(faces[key].label,key));
    watch(panel, () => {
      const delayed = setTimeout(() => { waiting.hidden = false; },180);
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
  const supported = Object.fromEntries(rows.map(({key})=>[key,new Set([...(PROMILLE.alphabets?.[key] || alphabet),' ','\u00a0'])]));
  const wordInput = $('custom');
  function showText() {
    const choice = $('samples').value;
    const sample = choice === 'custom' ? wordInput.value : samples[choice];
    const lines = rows.map((row,i) => ((Array.isArray(sample) ? sample[i] : sample) || row.sample).normalize('NFC'));
    const text = lines[activeHand].replaceAll('\n','');
    const row=rows[activeHand];
    const other = [...new Set([...text].filter(c=>!supported[row.key].has(c)))];
    const extraMarks = /\p{Mark}/u.test(text);
    $('fallback').hidden = !(other.length || extraMarks);
    $('fallback').textContent = other.length ? faces[row.key].label + ' may fall back to another font for ' + other.join(' ') :
      extraMarks ? 'Check the placement of combining marks. Some letter and accent combinations have no anchor.' : '';
    rows.forEach((row,i) => {
      if (row.proof.textContent !== lines[i]) row.proof.textContent = lines[i];
    });
  }
  function chooseHand(index,step=0) {
    if (index<0 || index>=rows.length) return;
    const previous=activeHand;
    activeHand=index;
    for(const [i,row] of rows.entries()){
      const on=i===index;
      row.panel.hidden=!on;
      row.tab.tabIndex=on?0:-1;
      row.tab.setAttribute('aria-selected',String(on));
    }
    const row=rows[index];
    $('hand-position').textContent=String(index+1).padStart(2,'0')+' / '+String(rows.length).padStart(2,'0');
    reader.textContent=faces[row.key].label+', '+(index+1)+' of '+rows.length;
    if(linkedHand()>=0 && linkedHand()!==index)
      history.replaceState(history.state,'',location.pathname+location.search+'#'+row.key);
    showText();
    if(index!==previous) {
      const dir=step||Math.sign(index-previous);
      PromillePages.animate(row.proof,[{opacity:.5,transform:'translateX('+(dir*6)+'%)'},{opacity:1,transform:'none'}],240);
    }
  }
  function stepHand(step) {
    chooseHand(PromillePages.wrap(activeHand+step,rows.length),step);
  }
  $('hand-back').onclick=()=>stepHand(-1);
  $('hand-next').onclick=()=>stepHand(1);
  handSwitch.addEventListener('keydown',event=>{
    const next=PromillePages.keyIndex(event.key,activeHand,rows.length);
    if(next<0 || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    chooseHand(next,event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0);
    rows[next].tab.focus({preventScroll:true});
  });
  chooseHand(activeHand);
  // Show a linked panel before the browser scrolls to it, including on a return from the letter viewer.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const link=event.target.closest('a[href^="#"]');
    if(link && handKeys.includes(link.hash.slice(1)))chooseHand(handKeys.indexOf(link.hash.slice(1)));
  });
  window.addEventListener('hashchange',()=>{
    const index=linkedHand();
    if(index<0)return;
    chooseHand(index);
    rows[index].panel.scrollIntoView({block:'start'});
  });
  wordInput.oninput = () => {
    $('samples').value = wordInput.value ? 'custom' : 'distinct';
    showText();
  };
  $('samples').onchange = () => {
    if ($('samples').value==='court') chooseHand(handKeys.indexOf('court'));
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

  // The release notes link directly to the per-font files.
  function revealDownloads() {
    if (location.hash==='#individual') $('individual').open=true;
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
    line.style.setProperty('--level',value);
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
