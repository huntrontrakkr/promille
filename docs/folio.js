/* Opening signature, live specimens, stains and print downloads. */
(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const rack=$('rack'), sheets=PromilleSheets, prints=PROMILLE_PRINTS;
  let level=PromilleScale.simulation(+$('level').value), selected=0, inView=false, pen, flourish;
  const hasPen=name=>window.PromillePen?.has?.(name);
  const signature=$('signature'), title=signature.parentElement;
  const replayTitle=$('replay-title');
  let signatureFade;
  function trace(requested=false) {
    if (!hasPen('promille')) return;
    if (!requested && (motion.matches || location.hash && location.hash!=='#top')) return;
    try {
      pen ||= PromillePen.mount(signature,{scene:'promille',duration:2470,autoplay:false,
        viewBox:[61.5,-1407,4872,1435.5],
        onFinish(complete){
          title.classList.remove('tracing');
          if (complete && level && !motion.matches) {
            signatureFade=signature.animate?.([{visibility:'visible',opacity:1},{visibility:'visible',opacity:0}],300);
            $(title.classList.contains('ready')?'live-title':'first-ink').animate?.([{opacity:0},{opacity:1}],300);
          }
        }});
      signatureFade?.cancel();
      title.classList.add('tracing');
      if (!requested) document.querySelector('.introduction').classList.add('twinkle');
      pen.replay(requested);
    } catch {
      title.classList.remove('tracing');
      if (replayTitle) replayTitle.hidden=true;
    }
  }
  if (replayTitle && hasPen('promille')) {
    replayTitle.hidden=false;
    replayTitle.onclick=()=>{
      const rect=title.getBoundingClientRect();
      if (rect.top<0 || rect.bottom>innerHeight) title.scrollIntoView({block:'center',behavior:'instant'});
      trace(true);
    };
  }
  trace();
  document.documentElement.classList.remove('opening');
  // A light hand leaves the page clean. As the pen strays, gold drops collect
  // in the margins. Reversing the slider takes them away in the same order.
  const surround=document.querySelector('.hero-art');
  const trail=[
    [.035,.139,.205,.041,1,35],[.072,.875,.762,.058,2,68],[.115,.175,.70,.027,0,91],
    [.16,.754,.101,.066,3,12],[.205,.096,.652,.057,2,27],[.25,.94,.36,.077,1,117],
    [.29,.276,.138,.048,0,34],[.33,.782,.865,.042,3,171],[.38,.115,.39,.059,3,79],
    [.405,.9,.64,.038,0,14],[.46,.836,.243,.065,2,-34],[.49,.21,.848,.063,1,54]
  ];
  const mobile=[
    [.075,.268],[.926,.722],[.204,.634],[.886,.079],[.043,.676],[.964,.366],
    [.24,.079],[.842,.934],[.037,.425],[.939,.588],[.803,.28],[.108,.89]
  ];
  let glints, lastDrop=0, heroVisible=true, heroSize=0;
  function shine() {
    if(!heroVisible || !window.PromilleWetInk) return;
    const count=trail.filter(row=>level>=row[0]).length;
    const w=surround.clientWidth,h=surround.clientHeight;
    const resized=heroSize!==w;
    if((count===lastDrop && !resized)||(!count && !lastDrop)) return;
    glints ||= PromilleWetInk.attach(surround);
    const rising=count>lastDrop && (!resized || !heroSize);
    if(!rising) {glints.clear();lastDrop=0;}
    heroSize=w;
    for(let i=lastDrop;i<count;i++){
      const [,u,v,d,variant,angle]=trail[i];
      const [x,y]=w<=670?mobile[i]:[u,v];
      glints.drop(w*x,h*y,{variant,angle,size:Math.min(102,h*.16,w*d),
        color:'#ffce87',opacity:i%3===2?.55:.85,motion:rising});
    }
    lastDrop=count;
  }
  // Attaching the first ink layer installs its own size observer. Do that
  // outside the current resize notification, including on the opening preset.
  let shineFrame;
  new ResizeObserver(()=>{
    cancelAnimationFrame(shineFrame);
    shineFrame=requestAnimationFrame(shine);
  }).observe(surround);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{heroVisible=entries[entries.length-1].isIntersecting;shine();}).observe(surround);
  }
  if (hasPen('band')) {
    flourish=PromillePen.mount($('band'),{scene:'band',level});
    $('band').parentElement.classList.add('moving');
  }
  const pages=PromillePages;
  const mod=i=>pages.wrap(i,prints.length);
  const number=n=>String(n).padStart(2,'0');
  const printStyles={
    cheers:['bold-commercial','Spencerian'],
    charter:['court','Court'],
    ticket:['arris','Arris'],
    supper:['italic','Italic'],
    receipt:['executive','Executive'],
    chronicle:['textura-book','Book'],
    resolution:['corsiva','Corsiva'],
    midnight:['textura-colophon','Colophon']
  };
  function setPaths(print) {
    const [key]=printStyles[print.id], family=PROMILLE.faces[key].label;
    $('print-test').href='#'+key;
    $('print-ink').dataset.inkFace=key;
    $('print-letters').dataset.letterFace=key;
    $('print-download').href='#download-'+key;
    $('print-test').setAttribute('aria-label','Type tester for '+family);
    $('print-ink').setAttribute('aria-label','Ink proof in '+family);
    $('print-letters').setAttribute('aria-label','Letters in '+family);
    $('print-download').setAttribute('aria-label','Download '+family);
    document.querySelector('.print-paths').setAttribute('aria-label','Explore '+family);
  }
  const leaves=prints.map((print,i)=>{
    const preview=new Image();
    preview.alt='';
    preview.loading='lazy';
    preview.src='assets/prints/'+print.id+'.webp'+(print.id==='midnight'?'?v=trim2':print.id==='charter'?'?v=1001b':['resolution','supper'].includes(print.id)?'?v=1001':'');
    const paper=document.createElement('div');
    paper.className='print';
    paper.dataset.print=print.id;
    paper.style.background=print.stock;
    paper.setAttribute('role','button');
    paper.setAttribute('aria-label',print.alt+' Tap to add ink.');
    paper.append(preview);
    rack.append(paper);
    const tab=document.createElement('button');
    tab.type='button';
    tab.title=print.title+' · '+print.face;
    tab.setAttribute('aria-label',tab.title);
    const thumbnail=preview.cloneNode();
    thumbnail.draggable=false;
    thumbnail.style.backgroundColor=print.stock;
    const [key,short]=printStyles[print.id];
    const label=document.createElement('span'),name=document.createElement('small');
    label.textContent=print.title;
    name.textContent=PROMILLE.faces[key].label;
    const abbreviated=document.createElement('b');
    abbreviated.textContent=short;
    label.append(name);
    tab.append(abbreviated);
    tab.dataset.print=print.id;
    tab.prepend(thumbnail,label);
    $('positions').append(tab);
    tab.onclick=()=>choose(i);
    tab.onkeydown=e=>{
      if (e.key==='ArrowDown'||e.key==='ArrowUp') {
        e.preventDefault();
        choose(i+(e.key==='ArrowDown'?1:-1));
      } else if (!turnPage(e)) return;
      leaves[selected].tab.focus({preventScroll:true});
    };
    paper.onclick=e=>{if (i===selected) splash(e);};
    paper.onkeydown=e=>{
      if(e.key===' '||e.key==='Enter') { e.preventDefault();splash(); }
    };
    return {print,paper,preview,tab};
  });
  function splash(e) {
    const leaf=leaves[selected];
    status();
    leaf.wet ||= PromilleWetInk.attach(leaf.paper,{bleed:true,trim:true});
    sheets.drop(leaf.paper,leaf.wet,e,leaf.print.color);
    $('print-clear').disabled=false;
    $('print-status').textContent=leaf.wet.count+(leaf.wet.count===1?' splash':' splashes')+' on '+leaf.print.title.toLowerCase()+'.';
  }
  function showLive(leaf,value) {
    const {svg,print}=leaf;
    if (leaf.pen) {
      leaf.pen.hidden=true;
      if (!leaf.script.parentNode) svg.append(leaf.script);
    }
    sheets.place(svg,print.id,value);
    leaf.preview.hidden=true;
    svg.style.visibility='visible';
    svg.style.setProperty('--level',PromilleScale.coordinate(value));
  }
  // The recorded stroke was written at zero. Ease this sheet alone from
  // that drawing to its current typeset position, leaving the dial untouched.
  function settleToast(leaf,complete) {
    if (!level || !leaf.ready || leaf!==leaves[selected]) return;
    if (!complete || motion.matches) return showLive(leaf,level);
    const start=performance.now();
    function step(now) {
      const u=Math.min(1,Math.max(0,(now-start)/420));
      showLive(leaf,level*u*u*(3-2*u));
      leaf.settling=u<1?requestAnimationFrame(step):0;
    }
    step(start);
  }
  function pose(leaf,replay=false) {
    if (!inView && !replay) return;
    const {print}=leaf;
    if (leaf.settling) cancelAnimationFrame(leaf.settling);
    if (!leaf.svg) {
      leaf.svg=sheets.make(print,level);
      const runs=[...leaf.svg.querySelectorAll('[data-face]')];
      leaf.fonts=[...new Set(runs.map(el=>el.dataset.face))];
      if (print.id==='cheers' && hasPen('cheers')) {
        leaf.script=leaf.svg.querySelector('.toast-pen');
        leaf.script.remove();
      }
      leaf.svg.style.visibility='hidden';
      leaf.preview.after(leaf.svg);
    }
    const svg=leaf.svg;
    if (!leaf.writing && leaf.script) {
      const c=document.createElement('canvas');
      c.className='drawn';
      c.setAttribute('aria-hidden','true');
      svg.after(c);
      leaf.pen=c;
      leaf.writing=PromillePen.mount(c,{scene:'cheers',ink:print.color,accent:'#a8712b',duration:3850,
        autoplay:false,minVisible:.9,onFinish:complete=>settleToast(leaf,complete)});
    }
    if (leaf.writing) {
      if (replay || !leaf.written) {
        leaf.written=true;
        leaf.writing.replay(replay);
      }
      if (!level || leaf.writing.playing || !leaf.ready) {
        leaf.script.remove();
        leaf.preview.hidden=true;
        svg.style.visibility='visible';
        leaf.pen.hidden=false;
      }
      if (!level) return;
    }
    if (!leaf.ready && !leaf.loading) {
      leaf.loading=Promise.all(leaf.fonts.map(name=>document.fonts.load('100px "'+sheets.family(name)+'"'))).then(loaded=>{
        if (loaded.some(matches=>!matches.length)) throw Error('Hand unavailable');
        leaf.ready=true;
        if (leaf===leaves[selected]) pose(leaf);
      }).catch(()=>{
        leaf.loading=null;
        if(leaf===leaves[selected]) status('Showing a still print. Reload to try the live lettering.');
      });
    }
    if (leaf.ready && !leaf.writing?.playing) showLive(leaf,level);
  }
  function status(text='') {
    $('print-status').textContent=text;
    $('print-status').className=text?'print-warning':'sr';
  }
  function storeLeaf(entry) {
    if (!entry.svg) return;
    if (entry.settling) cancelAnimationFrame(entry.settling);
    entry.writing?.finish();
    entry.written=false;
    entry.svg.style.visibility='hidden';
    entry.preview.hidden=false;
    if (entry.pen) entry.pen.hidden=true;
  }
  let flight, lift;
  function land() {
    lift?.cancel();
    lift=null;
    if (!flight) return;
    const {entry,animation}=flight;
    animation.cancel();
    entry.paper.classList.remove('leaving');
    if(entry!==leaves[selected]) storeLeaf(entry);
    flight=null;
  }
  function choose(n,opening=false) {
    rack.classList.remove('dragging');
    const old=selected, focusInRack=rack.contains(document.activeElement);
    land();
    const outgoing=leaves[old], sheet=outgoing.paper;
    const dragged=sheet.style.transform || 'none';
    sheet.style.transform='';
    selected=mod(n);
    const changed=old!==selected;
    const leaf=leaves[selected],{print}=leaf;
    if(changed && inView && !motion.matches) {
      const sign=mod(selected-old)<=prints.length/2 ? -1 : 1;
      // Pull the top sheet away, keeping its actual ink and lettering intact.
      const animation=pages.animate(sheet,[
        {transform:dragged,opacity:1},
        {transform:'translate('+sign*52+'%, 4%) rotate('+sign*6+'deg)',opacity:0}
      ],330);
      if (animation) {
        sheet.classList.add('leaving');
        flight={entry:outgoing,animation};
        animation.onfinish=()=>{if(flight?.animation===animation)land();};
      }
      lift=pages.animate(leaf.paper,[
        {transform:'translate('+(-sign*2)+'%, 1.5%) rotate('+(-sign*1.8)+'deg) scale(.98)'},
        {transform:'none'}
      ],320);
    }
    leaves.forEach((entry,i)=>{
      const distance=mod(i-selected);
      const at=distance>prints.length/2?distance-prints.length:distance;
      entry.paper.dataset.at=at;
      entry.paper.tabIndex=at===0?0:-1;
      entry.paper.setAttribute('aria-hidden',String(at!==0));
      entry.tab.setAttribute('aria-pressed',String(at===0));
      entry.tab.tabIndex=at===0?0:-1;
      if (at!==0 && flight?.entry!==entry) storeLeaf(entry);
    });
    if (changed) {
      status();
      if (location.hash==='#specimens' || location.hash==='#rack') {
        const link=new URL(location.href);
        link.searchParams.set('print',print.id);
        history.replaceState(history.state,'',link);
      }
    }
    if(!opening||location.hash==='#specimens'||location.hash==='#rack')PromilleSign.select(printStyles[print.id][0]);
    setPaths(print);
    $('folio-count').textContent=number(selected+1)+' / '+number(prints.length);
    $('print-title').textContent=print.title;
    $('print-font').textContent=print.face;
    $('zoom-title').textContent=print.title;
    $('print-clear').disabled=!leaf.wet?.count;
    $('write-again').hidden=print.id!=='cheers' || !hasPen('cheers');
    pose(leaf);
    if (focusInRack) leaf.paper.focus({preventScroll:true});
  }
  pages.swipe(rack,{
    move(dx,width) {
      land();
      rack.classList.add('dragging');
      const distance=width*Math.tanh(dx/width);
      leaves[selected].paper.style.transform='translateX('+distance+'px) rotate('+distance/width*7+'deg)';
    },
    reset() {
      rack.classList.remove('dragging');
      const paper=leaves[selected].paper, from=paper.style.transform;
      paper.style.transform='';
      if (from) lift=pages.animate(paper,[{transform:from},{transform:'none'}],240);
    },
    turn:step=>choose(selected+step)
  });
  function turnPage(e) {
    const next=pages.keyIndex(e.key,selected,prints.length);
    if (next<0) return false;
    e.preventDefault();
    choose(next);
    return true;
  }
  rack.addEventListener('keydown',turnPage);
  // Move the live print so ink, pen position and the selected axis survive a zoom.
  const viewer=$('enlargement'), zoom=$('print-zoom');
  if (typeof viewer.showModal==='function') {
    zoom.hidden=false;
    zoom.onclick=()=>{
      land();
      viewer.append(rack);
      viewer.showModal();
    };
    $('zoom-close').onclick=()=>viewer.close();
    viewer.onkeydown=e=>{if (!e.defaultPrevented) turnPage(e);};
    viewer.onclick=e=>{if (e.target===viewer) viewer.close();};
    viewer.onclose=()=>{
      land();
      $('print-space').append(rack);
      zoom.focus({preventScroll:true});
    };
  }
  $('zoom-previous').onclick=$('previous').onclick=()=>choose(selected-1);
  $('zoom-next').onclick=$('next').onclick=()=>choose(selected+1);
  $('write-again').onclick=()=>{
    const leaf=leaves[selected];
    const rect=leaf.paper.getBoundingClientRect();
    if (rect.top<$('instrument').offsetHeight || rect.bottom>innerHeight)
      leaf.paper.scrollIntoView({block:'center',behavior:'instant'});
    pose(leaf,true);
  };
  $('print-clear').onclick=()=>{
    leaves[selected].wet?.clear();
    $('print-clear').disabled=true;
    status();
  };
  $('print-save').onclick=async()=>{
    const leaf=leaves[selected], button=$('print-save'), value=level;
    button.disabled=true;
    button.textContent='Saving…';
    leaf.writing?.finish();
    try {
      const art=await sheets.paint(leaf.print,value);
      if(leaf.wet) await leaf.wet.draw(art.getContext('2d'));
      await sheets.save(art,leaf.print.id);
      status();
    } catch {
      status('Could not save this print. Check the connection and try again.');
    } finally {
      button.disabled=false;
      button.textContent='Save PNG';
    }
  };
  function requestedPrint() {
    const id=new URLSearchParams(location.search).get('print');
    return Math.max(0,prints.findIndex(p=>p.id===id));
  }
  addEventListener('popstate',()=>{
    if (location.hash==='#rack'||location.hash==='#specimens') choose(requestedPrint());
  });
  choose(requestedPrint(),true);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      inView=entry.isIntersecting;
      if(inView) pose(leaves[selected]);
    },{threshold:.16}).observe(rack);
  } else {inView=true;pose(leaves[selected]);}
  addEventListener('promille:level',event=>{
    level=event.detail.amount;
    if (pen?.playing && !event.detail.running) pen.finish();
    shine();
    const writing=leaves[selected].writing;
    if (writing?.playing && writing.progress>0 && !event.detail.running) writing.finish();
    if (inView) pose(leaves[selected]);
    if ($('band').getBoundingClientRect().top<innerHeight+90) flourish?.setLevel(level);
  });
  if (flourish && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{if(entries[entries.length-1].isIntersecting)flourish.setLevel(level);},{rootMargin:'80px'}).observe($('band'));
  }
  motion.addEventListener?.('change',()=>choose(selected));
})();
