/* Three pages on the axis. Each word is a complete shaped run from the web
   fonts. The pen coordinates stay with it when the lines reflow. */
(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const desk=$('pages'), leaf=$('leaf'), art=$('leaf-art'), words=$('leaf-words');
  const caption=$('word-label'), buttons=[...$('page-picker').children];
  const ids=buttons.map(b=>b.dataset.page), turn=PromillePages;
  const store=new Map();
  const quote=['The letter','The reply','The parable'];
  const hands=['Executive','Italic Corsiva','Textura Book, Colophon & Initials'];
  const sheets=PromilleSheets;
  const colors=['#19375d','#17483e','#231b1a'];
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const star=(x,y,r,c)=>`<path fill="${c}" transform="translate(${x} ${y}) scale(${r/12})" d="M0-12Q1.3-1.6 9 0Q1.3 1.6 0 12Q-1.3 1.6-9 0Q-1.3-1.6 0-12"/>`;
  const type=(s,x,y,size,tracking,fill,italic=false)=>`<text font-family="Evenlode Reading" font-size="${size}" letter-spacing="${tracking}" font-style="${italic?'italic':'normal'}" text-anchor="middle" fill="${fill}" x="${x}" y="${y}" style="font-variation-settings:'opsz' 22">${s}</text>`;

  // Letterhead engraved in two inks. Windows, string courses and cast shadows.
  function hotel() {
    const brass='#93642e', ink='#25456a';
    function bay(x,y,w,columns,stories,roof) {
      const top=y-(roof?10:3);
      const steps=repeat(stories,i=>`<g transform="translate(${x} ${y+4+i*9})">${repeat(columns,j=>{
        const dx=3+(w-6)/columns*(j+.5);
        return `<path d="M${dx-2.5} 5V0h5v5M${dx-.8} 5V.8h2v4M${dx-3} 5.5h6" stroke-width=".9"/>`;
      })}</g>`);
      const dormers=roof?repeat(columns,i=>`<path d="M${x+3+(w-6)/columns*(i+.5)-2.4} ${y-2}v-5l2.4-2 2.4 2v5Z" fill="#fff8e1"/>`):'';
      return `<g><path d="M${x} 87V${y}l5 ${top-y}h${w-10}l5 ${y-top}V87" fill="#fdf2d7"/>
        <path d="M${x-1} ${y-1}h${w+2}m-1 2h-${w}m0 ${9*stories+1}h${w}M${x+2} ${y}V87M${x+w-2} ${y}V87" stroke-width="1.6"/>
        ${steps}${dormers}</g>`;
    }
    const half=`<path d="M34 76l-14 4-28 3H-106M40 31H89m-35 3h25m9-7h10M-115 88h112M-110 91h85M-83 94h34" stroke-width=".85"/>
      ${bay(-99,48,83,9,4,true)}${bay(-101,40,28,3,5,true)}
      ${bay(-47,41,33,3,5,true)}
      <path d="M-88 30V16l11 2-11 4M-32 31V20M-33 21l9 1-8 3" stroke-width=".85"/>
      <path d="M-104 83l-6-6-4 1-3-4 2-1-5-5 5-1-2-5 6-1 1-3 7 5 4-1 2 6-2 5 2 2-5 4Z" fill="#f9efd4"/>
      <path d="M-105 87l-1-18m0 10-6-7m6 3 5-4m-8-3-5-3m10 3 3-3"/>
      <path d="M-142 86h25m-11 3h20M-120 80h-9m-4-13h-8M-78 23h14m3 0h7" stroke-width=".8"/>`;
    return `<g transform="translate(0 29)"><g transform="translate(500 4)" stroke="${ink}" stroke-width="1.05" fill="none">
      ${half}<g transform="scale(-1 1)">${half}</g>
      ${bay(-19,35,38,4,5,true)}
      <path d="M-16 34L0 24l16 10ZM-7 88V77a7 7 0 1 1 14 0v11M0 24V6l13 2-13 5" fill="#fff2da"/>
      <path d="M-22 35H22M-18 68H18M-10 87V74M10 87V74M-24 90H24" stroke-width="1.65"/>
      <path d="M-12 68l12-5 12 5Z" fill="#fff2da"/></g>
      ${type('HOTEL ASTOR',502,143,36,5,ink)}
      ${type('NEW YORK',502,173,18,5,ink)}
      ${type('Room 712',202,132,22,.5,brass,true)}
      ${type('31 December',798,132,22,.5,brass,true)}
      <path d="M86 147h222M692 147h222M86 151h185M729 151h185" stroke="${brass}"/>
      ${star(318,147,9,brass)+star(682,147,9,brass)}</g>`;
  }

  // A silk topper, sketched by the recipient of the letter.
  function hat() {
    const pen='#144138', red='#9c2928', gilt='#956126';
    const side=`<path d="M83 140h176c92 0 64-42 35-30-15 6-8 26 11 17 10-5 14-18 30-15 21 3 23 39 55 20M236 146c101 14 76-66 125-33m-36 15c15 12 31 16 48 11" stroke="${pen}" fill="none" stroke-width="1.45"/>
      <path d="M331 111q4-19 27-19-6 17-27 19m-18 27q18 18 42 12-19-12-42-12" fill="${pen}"/>${star(383,112,10,gilt)}`;
    return `${side}<g transform="translate(1000 0) scale(-1 1)">${side}</g>
      ${type('1 January',182,123,24,.4,pen,true)}${type('12.15 a.m.',815,123,24,.4,pen,true)}
      <g transform="translate(499 100) rotate(-9)" stroke-linejoin="round" stroke-linecap="round" stroke="${pen}" stroke-width="2.4" fill="none">
        <path d="M-94 28Q-66 15-39 22C21 26 64 17 92 8 109 3 115 16 99 28Q75 45 10 57C-30 63-83 58-98 46Q-110 34-94 28Z" fill="#ebe6c8"/>
        <path d="M-99 35Q-87 47-24 50Q28 52 78 30Q98 21 105 12M-90 30Q-71 25-56 25M-86 33Q-72 30-66 31M-63 53L-21 55" stroke-width="1.35"/>
        <path d="M-61-51C-57-68 50-67 62-52Q55-14 59 28Q9 56-57 32Q-53-15-61-51" fill="#225247"/>
        <path d="M-50-48Q-8-36 55-48L52-39Q10-27-51-40Z" fill="#2e5c4f"/>
        ${repeat(39,i=>`<path d="M${-57+i*3} ${-45+9*Math.sin(i/38*3.14)}q${4-i*.21} 24 ${3-i*.15} 53" opacity="${.14+.38*Math.pow(Math.sin(.16*i),4)}" stroke="#f4dca6" stroke-width=".9"/>`)}
        <path d="M-57 12Q5 33 58 7L59 28Q5 54-57 32Z" fill="${red}"/>
        <path d="M-56 17Q1 38 57 12M-56 28Q5 48 57 24" stroke="#f2cda5" stroke-width="1"/>
        <path d="M-60-51C-52-34 45-35 62-52C50-67-53-69-60-51Z" fill="#3f7769"/>
        <path d="M-55-52Q-38-61 20-60M-46-52Q-30-57-12-56" stroke="#f7e2ac" stroke-width="1.15"/>
        <path d="M-52 11l18 10 13-4-3 17-12-8-15 1Z" fill="${red}"/>
      </g>${star(590,48,11,gilt)}${star(405,84,6,gilt)}${star(613,69,5,gilt)}`;
  }

  function illumination(box) {
    const {w,h,initial:[x,y,size],paras,sz}=box, s=w/1000;
    const red='#ac291d',blue='#15467d',gold='#aa731b';
    const edge=(h-2*y), width=Math.min(w*.091,edge/11);
    const vine=(j,lo,len)=>`<image href="assets/pages/margin.svg" x="${w*.92-len/22}" y="${lo}" width="${len/11}" height="${len}" transform="${j%2?`translate(0 ${2*lo+len}) scale(1 -1)`:''}"/>`;
    const count=Math.max(1,Math.round(edge/(11*width)));
    const ornament=`<g fill="${gold}" stroke="${red}" stroke-width="1.6"><path d="M88 66L100 53 112 66 100 79Z"/>
      <path d="M123 65H297L318 60 334 65 318 70 297 65M142 71H271" fill="none"/>
      <path d="M182 65c14-16 33-14 54 0-9 7-34 9-54 0" fill="${blue}" stroke="none"/></g>
      ${star(100,66,6,'#fff3bc')}${star(318,65,10,gold)}`;
    const tail=`<path d="M222 0H460Q500-18 536 0H777" fill="none" stroke="${red}" stroke-width="1.5"/>
      ${repeat(7,j=>star(500+(j-3)*19,0,j===3?21:9,[red,blue,gold][j%3]))}`;
    const segment=edge/count;
    return `<g transform="scale(${s})">${ornament}<g transform="translate(1000) scale(-1 1)">${ornament}</g>
      ${type('THE BOOK OF THE HAT',501,74,21,2,red)}
      <g transform="translate(0 ${h/s-62})">${tail}</g></g>
      <path d="M${x-14*s} ${y}V${h-y} M${w*.859} ${y}V${h-y}" stroke="${red}" stroke-width="${s}" opacity=".35"/>
      <image href="assets/pages/initial-a.svg" x="${x}" y="${y}" width="${size}" height="${size}"/>
      ${repeat(count,j=>vine(j,y+j*segment,segment))}
      ${paras.map(([x0,y0,k])=>{
        const ink=k===3?red:blue;
        return `<g transform="translate(${x0+sz*.15} ${y0-sz*.31}) scale(${sz/57})">
          <path d="M12-16C-12-23-16 0-2 6L-2 18H3V-12H7V18H11V-12L15-15Z" fill="${ink}"/>
          <path d="M-8 10Q-9 23 14 21" stroke="${gold}" stroke-width="1.5" fill="none"/></g>`;
      }).join('')}`;
  }
  function stationery(j,box) {
    const {w,h}=box, letter=j===0;
    const texture=j===2?'#f8ebcc':letter?'#fffae9':'#e3ebde';
    const tint=j===2?'#ad702f':letter?'#b78047':'#4d7862';
    const light=`<linearGradient id="leaf-wash" x2=".93" y2=".23">
      <stop stop-color="${tint}" stop-opacity=".16"/><stop offset=".04" stop-color="${tint}" stop-opacity=".04"/>
      <stop offset=".59" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="${tint}" stop-opacity=".08"/></linearGradient>`;
    const fold=`<linearGradient id="leaf-fold" x2="0" y2="1">
      <stop offset="0" stop-color="#7e5c37" stop-opacity="0"/><stop offset=".48" stop-color="#7e5c37" stop-opacity=".055"/>
      <stop offset=".497" stop-color="#725941" stop-opacity=".115"/><stop offset=".518" stop-color="#fff" stop-opacity=".36"/>
      <stop offset=".63" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    const crease=(y,angle)=>`<rect width="${w*1.08}" height="${w*.10}" x="${-w*.04}" y="${y-w*.05}" transform="rotate(${angle} ${w/2} ${y})" fill="url(#leaf-fold)"/>`;
    // A few small flecks of rag paper. No variation between screen and export.
    let seed=42851;
    const noise=()=>((seed=seed*16807%2147483647)/2147483647);
    return `<defs>${light}${fold}</defs>
      <rect width="100%" height="100%" fill="${texture}"/>
      <rect width="100%" height="100%" fill="url(#leaf-wash)"/>
      <g fill="${tint}">${repeat(j===2?230:70,()=>`<ellipse opacity="${(.05+noise()*.19).toFixed(2)}" cx="${Math.round(noise()*w)}" cy="${Math.round(noise()*h)}" rx="${(.3+noise()*1.8).toFixed(1)}" ry="${(.2+noise()).toFixed(1)}"/>`)}</g>
      ${j===2?illumination(box):crease(h*.335,-.38)+crease(h*.675,.21)+`<g transform="scale(${w/1000})">${letter?hotel():hat()}</g>`}`;
  }
  function story(j) {
    const data=PROMILLE_LEAVES[ids[j]];
    const list=[];
    data.copy.forEach(([face,text],paragraph)=>{
      text.split(' ').forEach(word=>list.push({face,paragraph,word,level:data.settings[list.length]}));
    });
    return {data,list};
  }
  function drawing(j,box,list,paths) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox',`0 0 ${box.w} ${box.h}`);
    svg.innerHTML=stationery(j,box);
    const scale=box.sz/(j===0?1500:1000);
    box.xy.forEach(([x,y],i)=>{
      const {face,paragraph,level}=list[i];
      const path=document.createElementNS(svg.namespaceURI,'path');
      const color=face==='textura-colophon'?(paragraph===6?'#15467d':'#ac291d'):colors[j];
      path.setAttribute('transform',`translate(${x} ${y}) scale(${scale} ${-scale})`);
      path.setAttribute('fill',color);
      path.setAttribute('d',paths[i]);
      path.dataset.level=level;
      path.dataset.face=face;
      svg.append(path);
    });
    return svg;
  }
  function ink(id) {
    if (store.has(id)) return store.get(id);
    const request=fetch('assets/pages/'+id+'.json').then(response=>{
      if(!response.ok) throw Error('Unavailable print');
      return response.json();
    }).then(paths=>{
      if (!Array.isArray(paths)||paths.length!==PROMILLE_LEAVES[id].settings.length)
        throw Error('Incomplete print');
      return paths;
    }).catch(error=>{store.delete(id);throw error;});
    store.set(id,request);
    return request;
  }

  const fromHash=()=>ids.indexOf(location.hash.slice(1));
  let current=Math.max(0,fromHash()), measured=-1, selected=-1, token=0, near=false;
  let keyboardWord=false, mouseX, mouseY;
  let sample=story(current), ready=false, saving=false;
  const format=v=>(v.toFixed(3).replace(/0$/,''))+'%';
  const measure=()=>leaf.clientWidth>=670?0:leaf.clientWidth>=455?1:2;
  const dims=()=>sample.data.layouts[measured];
  function clearWord() {
    words.children[selected]?.setAttribute('aria-selected','false');
    words.removeAttribute('aria-activedescendant');
    caption.hidden=true;
    selected=-1;
  }
  function point(i,keyboard=false) {
    if (!ready || !words.children[i] || (selected===i && !keyboard))return;
    clearWord();
    const el=words.children[i],item=sample.list[i];
    selected=i;
    keyboardWord=keyboard;
    words.setAttribute('aria-activedescendant',el.id);
    el.setAttribute('aria-selected','true');
    if(keyboard)el.scrollIntoView({block:'nearest',inline:'nearest'});
    caption.firstElementChild.textContent=item.word;
    caption.lastElementChild.textContent=format(item.level);
    caption.hidden=false;
    const x=el.offsetLeft+(el.offsetWidth-caption.offsetWidth)/2;
    caption.style.left=Math.max(4,Math.min(leaf.clientWidth-caption.offsetWidth-4,x))+'px';
    const above=el.offsetTop-caption.offsetHeight-8;
    const y=leaf.getBoundingClientRect().top+above;
    caption.style.top=(y>=$('instrument').getBoundingClientRect().bottom+6?above:el.offsetTop+el.offsetHeight+8)+'px';
  }
  function options(j,box,list) {
    const frag=document.createDocumentFragment();
    box.xy.forEach(([,,l,t,r,b],i)=>{
      const option=document.createElement('span');
      const {level,word,face}=list[i];
      option.id='leaf-word-'+i;
      option.setAttribute('role','option');
      option.setAttribute('aria-label',word+' · '+format(level)+' · '+sheets.family(face));
      option.setAttribute('aria-selected','false');
      if(j===2&&!i) {
        l=box.initial[0]; t=box.initial[1];
      }
      option.style.left=(l-2)/box.w*100+'%';
      option.style.width=(r-l+4)/box.w*100+'%';
      option.style.top=(t-3)/box.h*100+'%';
      option.style.height=(b-t+6)/box.h*100+'%';
      option.dataset.index=i;
      frag.append(option);
      if (j===2&&!i) {
        // The decorative A and the letters 'nd' are one word, with one stop.
        const size=box.initial[2];
        const hit=document.createElement('i');
        hit.style.cssText=`position:absolute;left:0;top:100%;width:${(size+2)/(r-l+4)*100}%;height:${(size-b+t-3)/(b-t+6)*100}%`;
        hit.dataset.index=0;
        option.append(hit);
      }
    });
    return frag;
  }
  function setMeasure() {
    measured=measure();
    const box=dims();
    leaf.style.aspectRatio=box.w+' / '+box.h;
    leaf.style.backgroundColor=['#fffae9','#e3ebde','#f8ebcc'][current];
  }
  function updateSave() {
    $('save-page').textContent=saving?'Saving…':'Save PNG';
    $('save-page').disabled=saving||!ready;
  }
  async function present() {
    clearWord();
    const n=++token, j=current, id=ids[j], box=dims(), msg=$('leaf-load');
    ready=false;
    words.replaceChildren();
    words.hidden=true;
    words.tabIndex=-1;
    words.setAttribute('aria-label',quote[j]+' word by word');
    updateSave();
    art.replaceChildren();
    msg.textContent='Opening '+quote[j].toLowerCase()+'…';
    msg.hidden=false;
    if (!near)return;
    try {
      const paths=await ink(id);
      if(n!==token)return;
      art.append(drawing(j,box,sample.list,paths));
      words.append(options(j,box,sample.list));
      words.hidden=false;
      ready=true;
      updateSave();
      words.tabIndex=0;
      msg.hidden=true;
      if (document.activeElement===words && words.matches(':focus-visible'))point(0);
    }catch(error) {
      if (n!==token)return;
      msg.textContent='The writing could not be loaded.';
      const retry=document.createElement('button');
      retry.textContent='Try again';
      retry.onclick=present;
      msg.append(retry);
    }
  }
  function select(j,remember=false,returnToTop=false) {
    current=turn.wrap(j,buttons.length);
    sample=story(current);
    if (remember && (fromHash()>=0 || location.hash==='#pages')) {
      history.replaceState(history.state,'',location.pathname+location.search+'#'+ids[current]);
    }
    buttons.forEach((b,i)=>{
      b.tabIndex=i===current?0:-1;
      b.setAttribute('aria-pressed',String(i===current));
    });
    $('leaf-title').textContent=quote[current];
    $('leaf-face').textContent=hands[current];
    setMeasure();
    present();
    if(returnToTop && leaf.getBoundingClientRect().top<$('instrument').clientHeight)
      leaf.scrollIntoView({block:'start'});
  }
  const settle=turn.browse($('leaf-surface'),step=>select(current+step,true),leaf);
  function step(d) {
    if (!d) return;
    select(current+d,true,true);
    settle(Math.sign(d));
  }
  buttons.forEach((b,i)=>{
    b.onclick=()=>step(i-current);
    b.onkeydown=e=>{
      let next=turn.keyIndex(e.key,current,buttons.length);
      if(e.key==='ArrowDown'||e.key==='ArrowUp')next=turn.wrap(current+(e.key==='ArrowDown'?1:-1),buttons.length);
      if(next<0)return;
      e.preventDefault();
      step(next-current);
      buttons[current].focus({preventScroll:true});
    };
  });
  $('page-next').onclick=()=>step(1);
  $('page-back').onclick=()=>step(-1);
  words.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    // A keyboard scroll can generate a pointer event over a different word
    // without the mouse moving. Only real movement should resume hovering.
    const moved=mouseX!==undefined && (e.clientX!==mouseX||e.clientY!==mouseY);
    mouseX=e.clientX;
    mouseY=e.clientY;
    if (keyboardWord && !moved)return;
    keyboardWord=false;
    if (e.target.dataset.index===undefined)clearWord();
    else point(+e.target.dataset.index);
  });
  words.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!keyboardWord)clearWord();});
  words.addEventListener('click',e=>{
    if (e.target.dataset.index!==undefined)point(+e.target.dataset.index);
    else clearWord();
  });
  words.onfocus=()=>{if(words.matches(':focus-visible'))point(0,true)};
  words.onblur=clearWord;
  words.onkeydown=e=>{
    const max=sample.list.length-1;
    const keys={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1};
    if(e.key==='Escape'){clearWord();return;}
    const next=e.key==='Home'?0:e.key==='End'?max:Object.hasOwn(keys,e.key)?selected+keys[e.key]:null;
    if(next===null)return;
    e.preventDefault();
    point(Math.min(max,Math.max(0,next)),true);
  };
  $('read-page').onclick=()=>{
    const text=$('page-text'), story=sample.data.copy.map(([,p])=>p);
    $('transcript-title').textContent=quote[current];
    if(current===2)story.splice(0,2,story.slice(0,2).join(' '));
    text.replaceChildren(...story.map(s=>{
      const p=document.createElement('p');p.textContent=s;return p;
    }));
    $('transcript').showModal();
  };
  $('save-page').onclick=async()=>{
    const j=current, id=ids[j], {data,list}=sample, box=data.layouts[0];
    const status=$('page-status');
    saving=true;
    updateSave();
    status.className='sr';
    status.textContent='Preparing '+quote[j].toLowerCase()+'.';
    try {
      const svg=drawing(j,box,list,await ink(id));
      const surface=await sheets.render(svg,j===2?['Roman']:['Roman','Italic'],2000,2*box.h);
      await sheets.save(surface,id);
      status.textContent='Saved '+quote[j].toLowerCase()+'.';
    } catch {
      status.className='print-warning';
      status.textContent='Could not save the page. Check your connection and try again.';
    } finally {
      saving=false;
      updateSave();
    }
  };
  addEventListener('hashchange',()=>{
    const dest=fromHash();
    if (dest>=0 && current!==dest)select(dest);
  });
  new ResizeObserver(()=>{
    if(measure()!==measured){setMeasure();present();}
    else if(selected>=0)clearWord();
  }).observe(leaf);
  near=fromHash()>=0||location.hash==='#pages'||!('IntersectionObserver' in window);
  select(current);
  if (!near) {
    const observe=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      near=true;
      observe.disconnect();
      present();
    },{rootMargin:'350px 0px'});
    observe.observe(desk);
  }
})();
