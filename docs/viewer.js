'use strict';
/* Four collections, one drawing surface. Each keeps its own selection. */
function PromilleViewer({load, checkMarks, copy, make, unicode, family}) {
  const $ = id => document.getElementById(id);
  const {alphabet:shared, alphabets={}, extras} = PROMILLE;
  const {flourishes} = PROMILLE_VIEW;
  const alphabetFor = face => alphabets[face] || shared;
  let alphabet, words, names, readings;
  const pages = PromillePages;
  const ns = 'http://www.w3.org/2000/svg';
  const svgPart = (tag, attrs = {}) => {
    const node = document.createElementNS(ns, tag);
    for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
    return node;
  };
  const pressed = (button,on) => button.setAttribute('aria-pressed',String(on));
  const switchSet = [...document.querySelectorAll('[data-collection]')];
  const anchors = {letters:'#characters',initials:'#ornaments',flourishes:'#flourishes',ink:'#inkblots'};
  const fromHash = () => Object.keys(anchors).find(k=>anchors[k]===location.hash);
  const board = $('artboard'), bench = board.closest('.bench'), art = $('ornament');
  const proof = $('letter-proof'), select = $('glyph-face'), grid = $('glyphs'), find = $('find-character');
  const markGrid = $('marks'), panel = $('extra-options');
  const caption = $('glyph-info'), name = $('art-name');
  let collection = fromHash() || 'letters';
  let visible = false, ready = false, amount = +$('level').value, toCopy = '';
  const state = {
    letters: {key:'P', common:'P', face:'bold-commercial', mode:'single', group:0},
    initials: {letter:'P', form:'5', palette:'0', border:'vine'},
    flourishes: {mark:'2'},
    ink: {category:'s', variant:'1', palette:'0', mirror:false}
  };
  const letter = state.letters;
  const isMark = c => /\p{Mark}/u.test(c);
  const isSpace = c => /\p{Separator}/u.test(c);
  const spaces = {' ':'Space','\u00a0':'NBSP','\u2002':'En','\u2003':'Em','\u2007':'Fig.',
    '\u2008':'Punct.','\u2009':'Thin','\u200a':'Hair','\u202f':'NNBSP'};
  const display = c => isMark(c) ? 'o' + c : c;
  const code = c => unicode(c.codePointAt(0));
  const hint = text => { $('copy-result').textContent = text; };
  const setKey = (node, on) => {
    pressed(node,on);
    node.tabIndex = on ? 0 : -1;
  };
  function mixed(rows) {
    const position = amount * (rows.length - 1) * 2;
    const i = Math.min(rows.length - 2,Math.floor(position)), f = position - i;
    return rows[i].map((x,j)=> x + (rows[i+1][j]-x)*f);
  }

  // Keyboard arrows follow the actual number of columns at this width.
  function keyboardGrid(target, getKeys, change) {
    target.addEventListener('keydown',e=>{
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const keys = getKeys(), i = keys.indexOf(e.target);
      if (i < 0) return;
      let next = pages.keyIndex(e.key,i,keys.length);
      if (e.key==='ArrowUp' || e.key==='ArrowDown') {
        const width = getComputedStyle(target).gridTemplateColumns.split(' ').length;
        next = Math.max(0,Math.min(keys.length-1, i + (e.key==='ArrowUp' ? -width : width)));
      }
      if (next<0 && e.key.length===1 && e.key!==' ') next=keys.findIndex(k=>k.dataset.key===e.key);
      if (next<0) return;
      e.preventDefault();
      change(keys[next]);
      getKeys()[next]?.focus({preventScroll:true});
    });
  }
  const standardGroups = [
    ['All',()=>true],['A–Z',c=>/[A-Z]/.test(c)],['a–z',c=>/[a-z]/.test(c)],
    ['Extended',c=>/\p{Letter}/u.test(c) && !/[a-z]/i.test(c)],
    ['0–9',c=>/\p{Number}/u.test(c)],['Marks',isMark],
    ['Punctuation',c=>/\p{Punctuation}/u.test(c)],
    ['Symbols',c=>/[\p{Symbol}\p{Separator}]/u.test(c)]
  ];
  const courtGroups = [...standardGroups,
    ['Court only',c=>!shared.includes(c)],
    ['Scribal',c=>'&,;¶^-⁊⸗⸿⹎⁁⹝\u0305ꝐꝑꝒꝓꝖꝗꝚꝛꝰſȜȝÞþÐð'.includes(c)]
  ];
  let cells=[],keys=[],fitData,groups=standardGroups;
  function cellBox(i) {
    const stop = Math.min(3,Math.floor(amount*8)), mix = amount*8-stop;
    const stride = alphabet.length * 3;
    const j = stride*stop+3*i;
    const get = p => (1-mix)*fitData.charCodeAt(j+p) + mix*fitData.charCodeAt(j+p+stride);
    return [(get(0)-128)*25,(get(1)-128)*25,get(2)*32];
  }
  function fitCells() {
    if (!cells.length) return;
    const styles=getComputedStyle(grid);
    const columns=Number(styles.getPropertyValue('--cols'));
    const height=keys[0]?.offsetHeight;
    if (!height || !columns) return;
    const top=Math.max(0,Math.floor(grid.scrollTop/height)-2);
    const bottom=Math.ceil((grid.scrollTop+grid.clientHeight)/height)+2;
    for (const button of keys.slice(columns*top,columns*bottom)) {
      const i = button.num, {svg} = cells[i];
      if (!svg) continue;
      const [cx,cy,w]=cellBox(i);
      svg.setAttribute('viewBox',[cx-w/2,cy-w*.56,w,w*1.12].map(Math.round).join(' '));
    }
  }
  function revealKey(button) {
    const y = button.offsetTop, h = button.offsetHeight;
    if (y<grid.scrollTop) grid.scrollTop=y;
    else if (y+h>grid.scrollTop+grid.clientHeight) grid.scrollTop=y+h-grid.clientHeight;
  }
  function showGroup(index) {
    letter.group=index;
    Array.from($('glyph-groups').children).forEach((b,j)=>pressed(b,j===index));
    const valid=groups[index][1];
    keys=[];
    for (const {button} of cells) {
      button.hidden=!valid(button.dataset.key);
      if(!button.hidden) keys.push(button);
    }
    grid.scrollTop=0;
    pickLetter(valid(letter.key)?letter.key:keys[0].dataset.key);
  }
  function pickLetter(c) {
    if(!c || !alphabet.includes(c)) return;
    letter.key=c;
    if(shared.includes(c)) letter.common=c;
    if (!groups[letter.group][1](c)) return showGroup(0);
    const selected=cells[alphabet.indexOf(c)].button;
    const previous=grid.querySelector('[aria-pressed=true]');
    if(previous && previous!==selected) setKey(previous,false);
    setKey(selected,true);
    revealKey(selected);
    fitCells();
    updateLetter();
  }
  function makeGrid() {
    grid.replaceChildren();
    $('glyph-groups').replaceChildren();
    const fragment=document.createDocumentFragment();
    cells=Array.from(alphabet,(c,i)=>{
      const space = isSpace(c);
      const caption = space ? spaces[c] : display(c);
      const button = make('button',space ? caption : undefined,space ? 'space' : 'writing');
      button.type='button';
      button.dataset.key=c;
      button.num=i;
      button.title=code(c)+' · '+names[i];
      button.setAttribute('aria-label',names[i]+' · '+code(c));
      setKey(button,false);
      let svg;
      if (!space) {
        svg=svgPart('svg',{'aria-hidden':true});
        const text=svgPart('text',{'font-size':1000,fill:'currentColor'});
        text.textContent=caption;
        svg.append(text);
        button.append(svg);
      }
      button.onclick=()=>pickLetter(c);
      fragment.append(button);
      return {button,svg};
    });
    grid.append(fragment);
    for (const [index,[label,valid]] of groups.entries()) {
      const btn=make('button',label==='0–9' && letter.face==='court'?'Numbers':label);
      btn.type='button';
      btn.title=label+' · '+Array.from(alphabet).filter(valid).length;
      btn.onclick=()=>showGroup(index);
      $('glyph-groups').append(btn);
    }
  }
  keyboardGrid(grid,()=>keys,b=>pickLetter(b.dataset.key));
  grid.addEventListener('scroll',fitCells,{passive:true});
  new ResizeObserver(()=>{
    if (!visible || collection!=='letters') return;
    const selected=grid.querySelector('[aria-pressed=true]');
    if (selected) revealKey(selected);
    fitCells();
  }).observe(grid);
  function findLetter() {
    const input=find.value.normalize('NFC');
    const hex=input.match(/^(?:U\+)?([0-9a-f]{4})$/i);
    if(!hex && /^U\+[0-9a-f]{0,3}$/i.test(input)) {hint('');return;}
    const c=hex ? String.fromCodePoint(parseInt(hex[1],16)) : Array.from(input)[0];
    if(!c) {hint('');return;}
    if(!alphabet.includes(c)) {
      if(alphabets.court?.includes(c)) {
        hint('This character is available in Court. ');
        const jump=make('button','Show in Court','under');
        jump.type='button';
        jump.onclick=()=>{
          letter.face='court';
          letter.key=c;
          letter.group=0;
          showLetters();
          grid.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
        };
        $('copy-result').append(jump);
      } else hint('This character is outside the '+(letter.face==='court'?'Court':'shared')+' alphabet.');
      return;
    }
    pickLetter(c);
    if(hex || !/^U$/i.test(input)) find.select();
  }
  find.onfocus=()=>find.select();
  find.oninput=e=>{if(!e.isComposing) findLetter();};
  find.oncompositionend=findLetter;
  find.onkeydown=e=>{
    if(e.key==='Escape') {find.value='';hint('');}
    if(e.key==='Enter') {e.preventDefault();findLetter();}
  };
  select.value=letter.face;
  select.onchange=()=>{
    letter.face=select.value;
    showLetters();
  };
  function showLetters() {
    select.value=letter.face;
    const chars=alphabetFor(letter.face);
    const rebuild=alphabet!==chars;
    alphabet=chars;
    ({words,names,readings={}}=PROMILLE_VIEW.faces?.[letter.face] || PROMILLE_VIEW);
    groups=letter.face==='court' ? courtGroups : standardGroups;
    if(!groups[letter.group]) letter.group=0;
    if(!alphabet.includes(letter.key)) {
      letter.key=letter.common;
      if(!groups[letter.group][1](letter.key)) letter.group=0;
    }
    $('letter-count').textContent=String(alphabet.length);
    grid.setAttribute('aria-label',alphabet.length+' characters in '+family(letter.face));
    $('letter-options').classList.toggle('court',letter.face==='court');
    find.placeholder='Type or U+…';
    find.setAttribute('aria-description','Type or paste one character or its Unicode code, such as U+204A.');
    fitData=atob(PROMILLE_GRID[letter.face]);
    const font=family(letter.face);
    grid.style.fontFamily=proof.style.fontFamily=JSON.stringify(font);
    if(rebuild) makeGrid();
    showGroup(letter.group);
    load(font).then(f=>{
      checkMarks(f);
      if(collection==='letters' && font===family(letter.face)) drawLetter();
    }).catch(()=>{if(collection==='letters' && font===family(letter.face)) hint('The type sample could not load. Check your connection.');});
  }


  // One shaped string keeps contextual substitutions and kerning intact.
  // Per-hand metrics are fetched only on entering the word view.
  const wordSets=new Map();
  function wordBoxes(face) {
    if (!wordSets.has(face)) {
      const count=alphabetFor(face).length;
      const request=fetch('assets/outlines/'+face+'.words.bin?v=1001').then(async r=>{
        if (!r.ok) throw Error('Could not load word metrics.');
        const stream=r.body.pipeThrough(new DecompressionStream('deflate'));
        const data=new DataView(await new Response(stream).arrayBuffer());
        if(data.byteLength!==8*count*21) throw Error('Wrong set of word metrics.');
        const rows=Array.from({length:count},()=>[]);
        for(let step=0;step<=20;step++) rows.forEach((samples,i)=>{
          const offset=8*(step*count+i);
          samples.push([0,1,2,3].map(j=>(step?samples[step-1][j]:0)+10*data.getInt16(offset+2*j,true)));
        });
        return rows;
      }).catch(e=>{wordSets.delete(face);throw e;});
      wordSets.set(face,request);
    }
    return wordSets.get(face);
  }
  const layer=$('letter-ink'), live=$('glyph-text'), inkPath=$('glyph-path'), ghost=$('sober-path');
  const guides=$('guide-lines'), dots=$('nodes');
  // These are OpenType choices on the same character. The copy button always
  // supplies the encoded character, including when a variant is on display.
  const variant=make('select'), reading=make('label','Court reading'), wrap=make('span',undefined,'select-wrap');
  variant.id='glyph-reading';
  reading.id='glyph-reading-label';
  reading.hidden=true;
  wrap.append(variant);
  reading.append(wrap);
  $('letter-options').append(reading);
  variant.onchange=()=>drawLetter();
  let variantKey='';
  function syncReading() {
    const list=letter.mode==='word' && readings[letter.key];
    const key=list ? letter.key : '';
    if (key===variantKey) return;
    variantKey=key;
    reading.hidden=!list;
    variant.replaceChildren();
    if (!list) return;
    variant.add(new Option('As typed',''));
    for (const [tag,label] of list) variant.add(new Option(label,tag));
  }
  const lens=make('canvas');
  lens.id='point-lens';
  proof.append(lens);
  let outline, joined, requestId=0;
  inkPath.setAttribute('transform','scale(1 -1)');
  ghost.setAttribute('transform','scale(1 -1)');
  function drawGuides(w,h,x,y,s,metrics,word) {
    guides.replaceChildren();
    if (!metrics || (!$('guides').checked && metrics.bounds)) return;
    const ratio=word ? 1000/metrics.upem : 1;
    const lines=[['Baseline',0],['x-height',metrics.xheight],['Capital',metrics.cap],['Ascender',metrics.ascender],['Descender',metrics.descender]];
    const used=[];
    for (const [label,value] of lines) {
      const top=Math.round(y-value*s*ratio)+.5;
      if (top<3 || top>h-3 || used.some(t=>Math.abs(top-t)<19)) continue;
      used.push(top);
      const line=svgPart('line',{x1:0,x2:w,y1:top,y2:top});
      guides.append(line);
      if (top<20 || w<340 && Math.abs(top-h/2)<20 && word) continue;
      const left=svgPart('text',{x:10,y:top-6});
      left.textContent=label;
      guides.append(left);
      if (w>390 && !word) {
        const right=svgPart('text',{x:w-10,y:top-6,'text-anchor':'end'});
        right.textContent=value;
        guides.append(right);
      }
    }
    if (!word) {
      for (const pos of [x,x+s*metrics.advance]) {
        guides.append(svgPart('line',{x1:pos,x2:pos,y1:0,y2:h,'stroke-dasharray':'3 4'}));
      }
    }
  }

  function surface(canvas,w,h) {
    const dpr=Math.min(devicePixelRatio||1,3);
    if (canvas.width!==Math.round(w*dpr) || canvas.height!==Math.round(h*dpr)) {
      canvas.width=Math.round(w*dpr);
      canvas.height=Math.round(h*dpr);
    }
    const ctx=canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    return ctx;
  }
  // Batch the nodes into two paths. Some capitals have thousands of points.
  function nodes(ctx,x,y,scale,points,radius,limit) {
    const on=new Path2D(),off=new Path2D();
    for(const [px,py,curve] of points) {
      const cx=x+scale*px,cy=y-scale*py;
      if (limit && (limit.x-cx)**2+(limit.y-cy)**2 > limit.rr) continue;
      if(curve) {
        on.moveTo(cx+radius,cy);
        on.arc(cx,cy,radius,0,Math.PI*2);
      } else {
        off.rect(cx-radius*.73,cy-radius*.73,radius*1.46,radius*1.46);
      }
    }
    ctx.fillStyle='#ae5b16';ctx.fill(off);
    ctx.fillStyle='#1b355a';ctx.fill(on);
  }
  let focus=[.7,.32], currentPlot, pendingLens;
  function magnify() {
    if(!currentPlot || !visible || collection!=='letters') return;
    const {w,h,x,y,s,points,path}=currentPlot;
    const ctx=surface(lens,w,h);
    const px=(focus[0]*w-x)/s,py=(y-focus[1]*h)/s;
    let i=0,best=Infinity;
    // Keep the lens on the nearest actual node, even as the slider moves.
    for (let k=0;k<points.length;k++) {
      const p=points[k],d=(p[0]-px)**2+(p[1]-py)**2;
      if (d<best) {best=d;i=k;}
    }
    const [u,v]=points[i], cx=x+s*u, cy=y-s*v;
    const r=Math.min(103,w*.207,h*.22), margin=r+11;
    const gutter=$('guides').checked && w>445 ? 36 : 0;
    const left=margin+gutter, right=w-margin-gutter;
    const candidates=[[left,margin],[right,margin],[left,h-margin],[right,h-margin]];
    let score=Infinity,mx,my;
    for (const [a,b] of candidates) {
      const dist=Math.hypot(cx-a,cy-b);
      let value=dist/w + (dist<r*1.45 ? 25 : 0);
      for(const p of points) {
        if ((x+s*p[0]-a)**2+(y-s*p[1]-b)**2<r*r) value+=5/points.length;
      }
      if(value<score) {score=value;mx=a;my=b;}
    }
    const lengths=[];
    for(let k=Math.max(1,i-8);k<Math.min(points.length,i+8);k++){
      lengths.push(s*Math.hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1]));
    }
    lengths.sort((a,b)=>a-b);
    const gap=lengths[Math.floor(lengths.length/2)] || .5;
    const zoom=Math.min(70,Math.max(4,Math.round(11/gap))), scale=s*zoom;
    const dot=Math.max(4,r/zoom);
    const circle=(a,b,r)=>{ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI);};
    ctx.save();
    ctx.strokeStyle='#a0642b';
    ctx.fillStyle='#e5b7724a';
    ctx.lineWidth=1.2;
    circle(cx,cy,dot);ctx.fill();ctx.stroke();
    const direction=Math.atan2(my-cy,mx-cx);
    ctx.beginPath();
    ctx.moveTo(cx+Math.cos(direction)*dot,cy+Math.sin(direction)*dot);
    ctx.lineTo(mx,my);
    ctx.setLineDash([2,4]);ctx.stroke();ctx.setLineDash([]);
    circle(mx,my,r);
    ctx.fillStyle='#fffbef';ctx.fill();ctx.stroke();
    ctx.clip();
    ctx.save();
    ctx.translate(mx-scale*u,my+scale*v);
    ctx.scale(scale,-scale);
    ctx.lineWidth=1.3/scale;
    ctx.strokeStyle='#1d3256';ctx.fillStyle='#1d32561c';
    ctx.fill(path);ctx.stroke(path);
    ctx.restore();
    nodes(ctx,mx-scale*u,my+scale*v,scale,points,3.3,{x:mx,y:my,rr:(r+4)**2});
    ctx.restore();
  }
  function pointAt(e) {
    if(!currentPlot || collection!=='letters') return;
    const r=board.getBoundingClientRect();
    focus=[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
    cancelAnimationFrame(pendingLens);
    pendingLens=requestAnimationFrame(magnify);
  }
  board.addEventListener('pointermove',e=>{if(!e.buttons && e.pointerType==='mouse') pointAt(e);});
  board.addEventListener('click',pointAt);
  function plot(w,h,x,y,s,data) {
    const points=data?.points;
    dots.hidden=lens.hidden=!points?.length;
    currentPlot=null;
    if (dots.hidden) return;
    const radius=Math.max(.68,Math.min(2.65,Math.sqrt(w*h/points.length)*.073));
    nodes(surface(dots,w,h),x,y,s,points,radius);
    currentPlot={w,h,x,y,s,points,path:new Path2D(data.path)};
    magnify();
  }
  function drawLetter() {
    if (!visible || !ready || collection!=='letters') return;
    const w=board.clientWidth,h=board.clientHeight;
    if (!w || !h) return;
    const word=letter.mode==='word', c=letter.key, i=alphabet.indexOf(c);
    const space=isSpace(c);
    const data=outline?.(amount);
    const points=!word && !space && data && $('points').checked;
    const compare=!word && !space && data && $('sober').checked && amount>0;
    const base=compare ? outline(0) : null;
    const run=word ? words[i] : display(c);
    const tag=word && variant.value;
    const ccmp=document.documentElement.classList.contains('composite-marks') ? '"ccmp" 0, ' : '';
    live.style.fontFeatureSettings=tag ? ccmp+'"'+tag+'" 1' : '';
    live.textContent=word || !data ? run : '';
    let bounds;
    if (word && joined) bounds=mixed(joined[i]);
    else if (word) {
      const length=live.getComputedTextLength() || 550*run.length;
      bounds=[-.2*length,-520-750*amount,1.2*length,1150+1000*amount];
    } else if (data) {
      bounds=data.bounds ? data.bounds.slice() : [0,-data.upem*.25,data.advance,data.upem*.65];
      if (base?.bounds) bounds=bounds.map((v,j)=>j<2?Math.min(v,base.bounds[j]):Math.max(v,base.bounds[j]));
    } else {
      const [cx,cy,size]=cellBox(i);
      bounds=[cx-size*.45,-cy-size*.5,cx+size*.45,-cy+size*.5];
    }
    const [left,bottom,right,top]=bounds;
    const em=word?1000:data?.upem||1000;
    const floor=space && !word ? .62 : .42;
    const room=$('guides').checked && data ? Math.min(w*.16,w<400?48:62) : 0;
    const sx=Math.min(w-2*room,w*(word ? .86 : .76))/Math.max(right-left,em*floor);
    const sy=h*(word?.68:.75)/Math.max(top-bottom,em*floor);
    const s=Math.min(sx,sy);
    const x=(w-s*(left+right))/2, y=(h+s*(top+bottom))/2;
    $('letter-view').setAttribute('viewBox',[0,0,w,h].join(' '));
    layer.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');
    ghost.setAttribute('d',base?.path||'');
    inkPath.setAttribute('d',word?'':data?.path||'');
    inkPath.classList.toggle('outline',!!points);
    drawGuides(w,h,x,y,s,data,word);
    plot(w,h,x,y,s,points ? data : null);
    const detail=word ? 'In context'+(tag?'  ·  '+tag:'') : data ? 'Advance '+data.advance+' / '+em : family(letter.face);
    caption.textContent=code(c)+'  ·  '+detail;
    $('alt-ornament').textContent=names[i]+' in '+family(letter.face)+(word?', shown in '+run:'')+
      (tag?', '+variant.selectedOptions[0].textContent:'')+'.';
  }
  const courtNotes={
    ',':'A virgule is a rising pen stroke. In Court you can use it in place of a comma.',
    ';':'Compare two strokes in a punctus elevatus from 1330 with one continuous gesture in an example from 1439.',
    '¶':'Compare the fine return from a C in 1403 with the two tall stems of a paragraph mark in 1475.',
    '^':'A scribe could show where to insert words with a low point or two short strokes below the line.',
    '&':'Court gives the ampersand a second reading, the Tironian et.',
    '\u0305':'A folded stroke over a letter marked a contraction in a record from 1439.',
    '-':'The hyphen can rise in one stroke or two.',
    '⁊':'The Tironian et means “and”. In Court you can also set & with cv43.',
    '⸗':'The double oblique hyphen marks a word break. Compare the single stroke at U+2E5D.',
    '⹝':'The single oblique hyphen rises to the right. Compare the double stroke at U+2E17.',
    '⸿':'This C-shaped paragraph mark follows an example from 1403. Compare the two readings of ¶.',
    '⹎':'This punctus elevatus follows an example from 1390. Compare the three readings of the semicolon.',
    '⁁':'A small point below the line marks an insertion. Compare the two readings of the caret.',
    'ꝑ':'A stroke through the stem lets a single p stand for per.',
    'ꝓ':'The flourish on this p can stand for pro.',
    'ꝛ':'With historical forms enabled, r takes this shape after o, b or p.',
    'ſ':'With historical forms enabled, s takes this long form before a lowercase letter.'
  };
  function letterSettings() {
    const word=letter.mode==='word', c=letter.key, space=isSpace(c), court=letter.face==='court';
    const recipe=$('recipe'), noteForSign=court && courtNotes[c];
    syncReading();
    const supported=typeof PromilleOutlines!=='undefined' && 'DecompressionStream' in window;
    $('guides').disabled=!supported || (!word && space);
    $('points').disabled=$('sober').disabled=!supported || word || space;
    for (const button of document.querySelectorAll('[data-mode]')) pressed(button,button.dataset.mode===letter.mode);
    let note='';
    if (word && court) note=noteForSign || 'Shown with Court’s default forms.';
    else if (word) note='Set as a single run in '+family(letter.face)+', with contextual forms enabled.';
    else if (space) note='The dashed lines mark the width of the space.';
    else if (isMark(c)) note='Shown on a lowercase o. Only the combining mark is copied.';
    else if (!supported) note='This browser displays the live type without point or guide overlays.';
    else if ($('points').checked) note='Move or tap to magnify. Blue dots lie on the curve. Gold squares control its shape.';
    else if ($('sober').checked) note='The gold outline marks the same letter at 0.00%.';
    else if (noteForSign) note=noteForSign;
    else if (letter.face.startsWith('textura-') && '&⁊'.includes(c)) note='The Tironian et means “and”. Type & for this form in Textura. Choose ss03 for an ampersand.';
    else if (letter.face.startsWith('textura-') && ',:;'.includes(c)) note='In Textura the comma, colon and semicolon share a medieval pause mark, the punctus elevatus.';
    else if (c==='⁊') note='The Tironian et means “and”. Its cross stroke distinguishes it from a seven.';
    else if (c==='⸗') note='The double oblique hyphen marks a word break at the end of a line. This sign stays double with ss03.';
    else if ((letter.face.startsWith('textura-') || ['italic','corsiva'].includes(letter.face)) && '-‐‑'.includes(c)) note='In this hand a typed hyphen gives two rising strokes. Choose ss03 for a single hyphen.';
    else if (c==='ȷ') note='Dotless j. Compare it with j and with the stem of ĵ, where the circumflex replaces the dot.';
    else note='Use the slider to change the stroke, or choose Points to inspect the curves.';
    recipe.textContent=note;
    if (word && court) {
      const tester=make('a','Try joins (dlig) and word endings (ss03) in the Court tester.');
      tester.href='#court';
      recipe.append(' ',tester);
    } else if (readings[c]) {
      const compare=make('button','Compare readings in context','under');
      compare.type='button';
      compare.onclick=()=>{
        document.querySelector('[data-mode=word]').click();
        const sticky=getComputedStyle(drawing).position==='sticky';
        variant.focus({preventScroll:sticky});
        if(sticky) reading.scrollIntoView({block:'start'});
      };
      recipe.append(' ',compare);
    }
    return supported;
  }
  function updateLetter() {
    hint('');
    const id=++requestId, face=letter.face, c=letter.key;
    toCopy=c;
    name.textContent=names[alphabet.indexOf(c)];
    if (document.activeElement!==find) find.value='';
    $('copy-border').hidden=true;
    outline=joined=null;
    const enabled=letterSettings();
    drawLetter();
    if (!enabled) return;
    const context=letter.mode==='word';
    Promise.all([PromilleOutlines.load(face,display(c)),context ? wordBoxes(face) : null]).then(([fn,boxes])=>{
      if (requestId!==id || collection!=='letters') return;
      outline=fn; joined=boxes;
      drawLetter();
    }).catch(()=>{
      if (requestId!==id || collection!=='letters') return;
      hint('The live type is available. Reload for exact outlines and guides.');
    });
  }
  document.querySelectorAll('[data-mode]').forEach(btn=>btn.onclick=()=>{
    if (letter.mode===btn.dataset.mode) return;
    letter.mode=btn.dataset.mode;
    updateLetter();
  });
  for(const id of ['points','guides','sober']) $(id).onchange=()=>{
    letterSettings();
    drawLetter();
  };
  new ResizeObserver(drawLetter).observe(board);

  // Top and foot pieces close the two strands. The middle tiles can repeat.
  const borders = {
    vine: ['Rosettes', "'4=8%60%8=5_"],
    curl: ['Buds and curls', '^1467823765_'],
    branch: ['Branches', "'2<*9+>1*95,"],
    feather: ['Feathers', '^#%84&7=3#5_'],
    none: ['None', '']
  };
  const canvas = document.createElementNS(ns, 'svg');
  const symbol = document.createElementNS(ns, 'text');
  symbol.setAttribute('font-size', '1000');
  symbol.setAttribute('fill', 'currentColor');
  canvas.append(symbol);
  art.append(canvas);
  let boxData, tiles='', markCells=[];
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
    makeMarkGrid();
    updateArt();
  }


  const inkItem = () => extras.ink.categories.find(i=>i.key===state.ink.category);
  const inkCode = n => inkItem().pua + Number(n) - 1 + (state.ink.mirror ? 16 : 0);
  function inkBox(n) {
    const [l,b,r,t] = inkItem().boxes[n-1];
    return (state.ink.mirror ? [-r,b,-l,t] : [l,b,r,t]).map(v=>v*1000);
  }
  function initialBox(key) {
    const {form}=state.initials, data=extras.initials;
    const min=data.boxes[key][form], max=data.maxBoxes[key][form];
    const t=Math.min(1,amount*3);
    return min.map((v,i)=>(v+(max[i]-v)*t)*1000);
  }
  function makeMarkGrid() {
    const data=extras[collection];
    markGrid.replaceChildren();
    const entries=collection==='initials' ? Array.from(data.keys,k=>[k,k]) :
      collection==='flourishes' ? data.items.map(({key,name})=>[key,name]) :
      Array.from({length:inkItem().count},(_,i)=>[String(i+1),inkItem().name+' '+(i+1)]);
    markCells=entries.map(([key,description])=>{
      const button=make('button');
      button.type='button';
      button.dataset.key=key;
      button.title=description;
      button.setAttribute('aria-label',description);
      const svg=svgPart('svg',{'aria-hidden':true});
      const text=svgPart('text',{'font-size':1000,fill:'currentColor'});
      svg.append(text);
      button.append(svg);
      button.onclick=()=>selectMark(key);
      markGrid.append(button);
      return {button,svg,text,key};
    });
  }
  function selectMark(key) {
    const field={initials:'letter',flourishes:'mark',ink:'variant'}[collection];
    state[collection][field]=key;
    $('choose-'+field).value=key;
    updateArt();
  }
  keyboardGrid(markGrid,()=>markCells.map(m=>m.button),b=>selectMark(b.dataset.key));

  function fit(node,[l,b,r,t],margin) {
    const pad=Math.max(r-l,t-b)*margin;
    node.setAttribute('viewBox',[l-pad,-t-pad,r-l+pad*2,t-b+pad*2].map(v=>Math.round(10*v)/10).join(' '));
  }
  // The nib can change aspect ratio. Keep each ornament's longest span
  // constant even where the limiting side of the paper would otherwise flip.
  const frames=new Map();
  function flourishBox(key) {
    const sequence=flourishes[key];
    if(!frames.has(key)) {
      const ratios=sequence.map(([l,b,r,t])=>{
        const w=r-l,h=t-b,span=Math.max(w,h);
        return [w/span,h/span];
      });
      frames.set(key,[0,1].map(i=>Math.max(...ratios.map(a=>a[i]))));
    }
    const [l,b,r,t]=mixed(sequence);
    const span=Math.max(r-l,t-b);
    const [w,h]=frames.get(key).map(ratio=>ratio*span);
    return [(l+r-w)/2,(b+t-h)/2,(l+r+w)/2,(b+t+h)/2];
  }
  function placeArt() {
    if (collection==='letters') return;
    const box=key=>collection==='initials'?initialBox(key):collection==='ink'?inkBox(key):flourishBox(key);
    // Only the outline made by the nib determines the framing. The drops
    // are separate pieces of the same glyph and can travel over the margins.
    fit(canvas,box(boxData),collection==='initials' ? .085 : .115);
    for(const cell of markCells) fit(cell.svg,box(cell.key),.16);
  }
  function updateArt() {
    const s = state[collection], data = extras[collection];
    const font = s.palette!=='mono' ? data.family : data.mono;
    let key, text, feature = 'normal', palette = 'normal', detail;
    tiles = '';
    if (collection === 'initials') {
      const form = data.variants[s.form];
      boxData = key = s.letter;
      if (form.feature) feature = '"' + form.feature + '" 1';
      if (s.palette === '1') palette = '--reverse';
      name.textContent='Textura Initial '+key;
      detail=form.name;
      text='Type '+key+' in '+font+(form.feature?' and enable '+form.feature:'')+'.';
      tiles=borders[s.border][1];
      if (tiles) {
        detail+=' · '+borders[s.border][0];
        text+=' Set border tiles one per line at 90 pt with 32 pt leading.';
      }
    } else if (collection === 'flourishes') {
      const item=data.items.find(i=>i.key===s.mark);
      boxData=key=item.key;
      name.textContent=item.name;
      detail='Key '+key+' · '+code(key);
      text='Type '+key+' in '+font+'. '+(key.toUpperCase()!==key.toLowerCase()?'The keys are case sensitive.':'Leave room above and below the line.');
    } else {
      const item=inkItem(), n=Number(s.variant);
      boxData=s.variant;
      key=String.fromCodePoint(inkCode(n));
      if(s.palette!=='mono' && s.palette!=='0') palette='--ink'+s.palette;
      name.textContent=item.name+' '+n+' of '+item.count;
      detail=code(key)+' · '+(s.mirror?'Mirrored':'Zero width');
      text='Type '+(s.mirror?item.key.toUpperCase():item.key)+' in '+font+
        (n>1?' and enable ss'+String(n).padStart(2,'0'):'')+
        ', or paste '+code(key)+'. Ink marks take up no width.';
    }
    toCopy=key;
    caption.textContent=detail;
    $('copy-border').hidden=!tiles;
    $('recipe').textContent=text;
    $('alt-ornament').textContent=name.textContent+' in '+font+(tiles?' with a border of '+borders[s.border][0].toLowerCase():'');
    hint('');
    const paint=(node,char)=>{
      node.style.fontFeatureSettings=feature;
      node.style.fontPalette=palette;
      node.style.fontFamily=JSON.stringify(font);
      node.textContent=char+(collection==='ink'?'\u00a0':'');
    };
    paint(symbol,key);
    showBorder(tiles,font,palette);
    for(const cell of markCells) {
      setKey(cell.button,cell.key===boxData);
      paint(cell.text,collection==='ink'?String.fromCodePoint(inkCode(cell.key)):cell.key);
    }
    placeArt();
    if (art.dataset.font!==font || !art.classList.contains('loaded')) {
      art.dataset.font=font;
      art.classList.remove('loaded');
      markGrid.classList.remove('loaded');
      load(font).then(()=>{
        if(art.dataset.font!==font) return;
        art.classList.add('loaded');
        markGrid.classList.add('loaded');
      }).catch(()=>{
        if(art.dataset.font===font && collection!=='letters') hint('The preview could not load. Try the printable key map.');
      });
    }
  }

  function stepKey(step) {
    if(collection==='letters') {
      const i=keys.findIndex(k=>k.dataset.key===letter.key);
      pickLetter(keys[pages.wrap(i+step,keys.length)].dataset.key);
    } else {
      const i=markCells.findIndex(k=>k.key===boxData);
      selectMark(markCells[pages.wrap(i+step,markCells.length)].key);
    }
  }
  $('glyph-prev').onclick=()=>stepKey(-1);
  $('glyph-next').onclick=()=>stepKey(1);
  board.onkeydown=e=>{
    if(e.metaKey || e.ctrlKey || e.altKey) return;
    if(currentPlot && collection==='letters' && e.shiftKey && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const axis=e.key==='ArrowUp'||e.key==='ArrowDown'?1:0;
      focus[axis]=Math.max(0,Math.min(1,focus[axis]+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-.05:.05)));
      magnify();
      return;
    }
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();
      stepKey(e.key==='ArrowRight'?1:-1);
    } else if((e.key==='Home'||e.key==='End') && collection==='letters' && keys.length) {
      e.preventDefault();
      pickLetter(keys[e.key==='Home'?0:keys.length-1].dataset.key);
    } else if(e.key.length===1 && collection==='letters' && alphabet?.includes(e.key)) {
      e.preventDefault();
      pickLetter(e.key);
    }
  };
  $('copy-key').onclick=()=>copy(toCopy,'copy-result');
  $('copy-border').onclick=()=>copy(Array.from(tiles).join('\n'),'copy-result');

  function showPage(next, remember=false) {
    if(remember && fromHash() && location.hash!==anchors[next]) {
      history.replaceState(history.state,'',location.pathname+location.search+anchors[next]);
    }
    const single=next==='letters';
    collection=next;
    requestId++;
    bench.dataset.page=next;
    switchSet.forEach(b=>pressed(b,b.dataset.collection===next));
    proof.hidden=$('letter-options').hidden=!single;
    art.hidden=$('companion-options').hidden=single;
    if(single) {
      art.classList.remove('framed');
      art.querySelectorAll('.border-strip').forEach(s=>s.remove());
    }
    if (!ready) return;
    if (single) showLetters();
    else options();
  }
  function swap(delta) {
    const i=switchSet.findIndex(b=>b.dataset.collection===collection);
    showPage(switchSet[pages.wrap(i+delta,switchSet.length)].dataset.collection,true);
  }
  const settle=pages.browse(board,swap,$('drawing-page'));
  switchSet.forEach((button,index)=>{
    button.onclick=()=>{
      if (button.dataset.collection===collection) return;
      const current=switchSet.findIndex(b=>b.dataset.collection===collection);
      showPage(button.dataset.collection,true);
      settle(Math.sign(index-current));
    };
    button.onkeydown=e=>{
      const next=pages.keyIndex(e.key,index,switchSet.length);
      if(next<0) return;
      e.preventDefault();
      switchSet[next].click();
      switchSet[next].focus({preventScroll:true});
    };
  });
  document.querySelectorAll('a[href="#characters"],a[href="#ornaments"],a[href="#inkblots"],a[href="#flourishes"]').forEach(a=>{
    a.addEventListener('click',e=>{
      if(e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const page=Object.keys(anchors).find(k=>anchors[k]===a.hash);
      if (a.dataset.letterFace) letter.face=a.dataset.letterFace;
      showPage(page);
    });
  });
  addEventListener('hashchange',()=>{const page=fromHash();if(page && collection!==page)showPage(page);});
  function redraw() {
    if(!visible) return;
    if(collection==='letters') {fitCells();drawLetter();}
    else if(collection!=='ink') placeArt();
  }
  function enter(shown) {
    visible=shown;
    if (!visible) return;
    if (!ready) {
      ready=true;
      showPage(collection);
    } else redraw();
  }
  const drawing=board.closest('.drawing');
  new ResizeObserver(()=>{
    bench.style.setProperty('--drawing-height',Math.ceil(drawing.getBoundingClientRect().height)+'px');
  }).observe(drawing);
  // On phones the preview stays above the controls while the grid scrolls.
  // Keep an item reached with the keyboard below the edge of the preview.
  bench.querySelector('.options').addEventListener('focusin',e=>{
    if (!e.target.matches(':focus-visible') || getComputedStyle(drawing).position!=='sticky') return;
    requestAnimationFrame(()=>{
      if(document.activeElement!==e.target) return;
      const r=e.target.getBoundingClientRect();
      if (r.top<drawing.getBoundingClientRect().bottom+4 || r.bottom>innerHeight-4) {
        e.target.scrollIntoView({block:'start'});
      }
    });
  });
  const dial=$('instrument');
  new ResizeObserver(()=>{
    bench.style.setProperty('--dial-height',Math.ceil(dial.getBoundingClientRect().height)+'px');
  }).observe(dial);
  showPage(collection);
  if('IntersectionObserver' in window) {
    // A fragment jump can queue the original and final position together.
    new IntersectionObserver(entries=>enter(entries[entries.length-1].isIntersecting),
      {rootMargin:'180px'}).observe($('characters'));
  } else enter(true);
  addEventListener('promille:level',e=>{amount=e.detail.amount;redraw();});
}
