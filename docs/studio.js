/* The preset words use the full ink model. Custom lettering uses its sampled textures. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const paper=$('paper'), view=$('ink-preview'), status=$('paper-message');
  const sheet=PromilleSheets;
  const press=createPromilleInk(view), wet=PromilleWetInk.attach(paper,{bleed:true});
  const bar=$('drying'), play=$('soak'), field=$('ink-line'), face=$('ink-hand');
  const live=$('ink-moving'), writing=live.querySelector('text');
  const court=$('court-ink'), joins=$('court-joins'), endings=$('court-endings');
  const proofs={
    midnight:['corsiva',.06],finis:['textura-colophon',.02],cheers:['bold-commercial',0],
    tomorrow:['executive',.1],salute:['italic',.08],nocturne:['textura-book',.04],waltz:['arris',.14],
    'to-hold':['court',.06]
  };
  const proofText=key=>key[0].toUpperCase()+key.slice(1).replaceAll('-',' ');
  const sampleFor=Object.fromEntries(Object.entries(proofs).map(([key,[hand]])=>[hand,key]));
  const hands=Object.keys(PROMILLE.faces).filter(key=>sampleFor[key]);
  hands.forEach(id=>face.add(new Option(PROMILLE.faces[id].label,id)));
  face.value='corsiva';
  let word='midnight', color='#6a112c', gesture, ticker, pending=0, timer;
  let seen=false, visible=false, stopped=false, staged=false, level=PromilleScale.simulation(+$('level').value);
  let lastCustom, lastAmount, lastFace;
  let maskQueue=Promise.resolve();
  function features(style) {
    return style==='court'?'"dlig" '+Number(joins.checked)+', "ss03" '+Number(endings.checked):'';
  }
  function notice(text) {
    status.hidden=!text;
    status.textContent=text;
  }
  function moving() {
    const txt=field.value.trim().normalize('NFC');
    if(!txt || !lastCustom || lastCustom.text!==txt || lastFace!==face.value) return;
    notice('');
    live.style.display='block';
    view.hidden=true;
    writing.textContent=txt;
    writing.setAttribute('font-family',sheet.family(face.value));
    writing.setAttribute('fill',color);
    const w=writing.getComputedTextLength()+112;
    live.setAttribute('viewBox',[-w/2,-158-level*128,w,224+level*235].join(' '));
  }
  function still() {
    view.hidden=false;
    live.style.display='none';
  }
  function selection(group,selected) {
    for (const btn of document.querySelectorAll(group)) btn.setAttribute('aria-pressed',String(btn===selected));
  }
  function label(p) {
    const percent=Math.round(100*p);
    $('dry-label').textContent=p===1?'Dry':p===0?'Fresh':percent+'%';
    bar.value=percent;
    bar.style.setProperty('--fill',percent+'%');
    bar.setAttribute('aria-valuetext',percent+' percent absorbed');
    if (!gesture) play.textContent=p>0&&p<1?'Resume':'Replay';
  }
  function display(p) {
    if (!staged) return;
    press.seek(p);
    label(p);
  }
  function halt() {
    cancelAnimationFrame(ticker);
    gesture=null;
  }
  function animate(from=0) {
    if (!staged) return;
    halt();
    const duration=4400;
    const start=performance.now()-from*duration;
    let last=-Infinity;
    gesture=true;
    play.textContent='Pause';
    function tick(now) {
      if (!gesture) return;
      const percent=Math.max(0,Math.min((now-start)/duration,1));
      if (percent===1) {
        halt();
        display(1);
        return;
      }
      if (now-last>31) {
        display(percent);
        last=now;
      }
      ticker=requestAnimationFrame(tick);
    }
    tick(performance.now());
  }
  function settle() {halt();if(staged)display(1);}
  function ready(on) {
    staged=on;
    for (const el of [play,bar,$('save-paper')]) el.disabled=!on;
  }
  function schedule(auto=false,delay=0) {
    court.hidden=face.value!=='court';
    if(!seen) return;
    const epoch=++pending;
    clearTimeout(timer);
    halt();
    ready(false);
    timer=setTimeout(()=>render(epoch,auto),delay);
  }
  async function render(id,auto) {
    const custom=word==='custom';
    const text=field.value.trim().normalize('NFC');
    const blac=level;
    const style=face.value;
    const ink=$('supply').value, stock=$('stock').value;
    const reference=custom?sampleFor[style]:word;
    const options={ink,paper:stock,word:reference,color,progress:1};
    const delayed=setTimeout(()=>{if(id===pending) notice('Preparing the ink…');},480);
    try {
      if (custom && !text) {
        $('ink-warning').hidden=true;
        $('ink-warning').textContent='';
        still();
        notice('Type a word to try the ink.');
        return;
      }
      let ok;
      if(custom) {
        const known=new Set([...(PROMILLE.alphabets?.[style]||PROMILLE.alphabet),' ','\u00a0']);
        const settings=features(style);
        const fallback=[...new Set([...text].filter(c=>!known.has(c)))];
        $('ink-warning').hidden=!fallback.length;
        $('ink-warning').textContent=fallback.length?'Another font may supply '+fallback.join(' '):'';
        if(!lastCustom || lastAmount!==blac || lastFace!==style || lastCustom.text!==text || lastCustom.settings!==settings) {
          // Some font loaders cannot decode the same embedded face twice at
          // once. Only rasterize the newest entry after its predecessor ends.
          const next=maskQueue.then(()=>id===pending?sheet.mask(style,text,blac,settings):null);
          maskQueue=next.then(()=>{},()=>{});
          const source=await next;
          if(id!==pending) return;
          const marks=promilleNeedsComposites(sheet.family(style))?'"ccmp" 0':'';
          writing.style.fontFeatureSettings=[settings,marks].filter(Boolean).join(',')||'normal';
          lastCustom={source,text,settings};
          lastAmount=blac;lastFace=style;
        }
        ok=await press.fromCanvas(lastCustom.source,options);
      } else ok=await press.render(options);
      if(!ok || id!==pending) return;
      still();
      ready(true);
      notice('');
      paper.dataset.paper=stock;
      const [hand,value]=proofs[reference];
      const message=custom?(ink==='plain'?'Your text at the current slider setting.':'Your text uses the slider and a texture sampled from this hand’s ink proofs.') :
        PROMILLE.faces[hand].label+' at '+PromilleScale.label(value)+'. '+
        (ink==='plain'?'The unfiltered outline.':'Rendered with the original ink filter.');
      $('paper-info').textContent=message+(custom && style==='court'?' Try “Regis” for a join or “deed” for a final loop.':'');
      paper.setAttribute('aria-label',(custom?text:proofText(word))+'. '+message+' Add an ink splash.');
      if(auto && !motion.matches && visible && !document.hidden) animate();
      else display(1);
    } catch {
      if(id===pending) {
        ready(false);
        notice('Couldn’t prepare that sample. Try another setting or reload the page.');
      }
    } finally {clearTimeout(delayed);}
  }
  function enter() {
    visible=true;
    if(!seen) {
      seen=true;
      schedule(true);
      if(!wet.count) {
        wet.drop(paper.clientWidth*.87,paper.clientHeight*.145,{
          color,size:Math.max(46,paper.clientWidth*.115),angle:12,variant:3,opacity:.93
        });
        $('clear-paper').disabled=false;
      }
    } else if (word==='custom' && level!==lastAmount) schedule();
  }
  ready(false);
  if('IntersectionObserver' in window) {
    // On a phone the slider and Save can both be visible below the paper.
    // Keep the print current for as long as any studio control is in reach.
    new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      if (!visible) settle();
      else if (seen && word==='custom' && level!==lastAmount) schedule();
    }).observe($('studio'));
    new IntersectionObserver(entries=>{
      if (entries[entries.length-1].isIntersecting && !seen) enter();
    },{threshold:.17}).observe(paper);
  } else enter();
  for (const button of document.querySelectorAll('[data-ink]')) {
    button.style.setProperty('--color',button.dataset.ink);
    button.onclick=()=>{
      color=button.dataset.ink;
      selection('[data-ink]',button);
      schedule();
    };
  }
  for (const button of document.querySelectorAll('[data-word]')) {
    button.onclick=()=>{
      word=button.dataset.word==='custom'?'custom':$('plate').value;
      selection('[data-word]',button);
      PromilleSign.select(word==='custom'?face.value:proofs[word][0]);
      $('proofs').hidden=word==='custom';
      $('try-hand').hidden=word==='custom';
      $('custom-ink').hidden=word!=='custom';
      if(word==='custom') {field.focus({preventScroll:true});field.select();}
      schedule(word!=='custom');
    };
  }
  $('print-ink').addEventListener('click',event=>{
    if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey) return;
    const id=sampleFor[event.currentTarget.dataset.inkFace];
    if (!id) return;
    $('plate').value=id;
    document.querySelector('[data-word="proof"]').click();
  });
  $('try-hand').onclick=()=>{
    const selected=$('plate').value;
    field.value=proofText(selected);
    face.value=proofs[selected][0];
    if(face.value==='court') joins.checked=endings.checked=true;
    document.querySelector('[data-word="custom"]').click();
  };
  $('plate').onchange=()=>{
    word=$('plate').value;
    PromilleSign.select(proofs[word][0]);
    if(!lastCustom) face.value=proofs[word][0];
    schedule(true);
  };
  play.onclick=()=>{
    if(gesture) {
      halt();
      play.textContent='Resume';
    } else animate(+bar.value===100?0:+bar.value/100);
  };
  bar.oninput=()=>{halt();display(+bar.value/100);};
  for (const id of ['stock','supply']) $(id).onchange=()=>schedule(true);
  face.onchange=()=>{PromilleSign.select(face.value);schedule();};
  court.onchange=()=>schedule();
  field.oninput=()=>schedule(false,190);
  addEventListener('promille:level',event=>{
    level=event.detail.amount;
    if(word!=='custom'||!visible) return;
    moving();
    if(event.detail.running) {
      if (!stopped) {
        ++pending;
        clearTimeout(timer);
        halt();
        ready(false);
      }
      stopped=true;
      $('paper-info').textContent='Pause the slider to print this setting.';
      return;
    }
    schedule(false,210);
  });
  addEventListener('promille:stop',()=>{
    if(stopped && word==='custom') schedule(false,180);
    stopped=false;
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settle();});
  motion.addEventListener?.('change',()=>{if(motion.matches)settle();});
  function drop(e) {
    sheet.drop(paper,wet,e,color);
    $('clear-paper').disabled=false;
    $('ink-status').textContent=wet.count+(wet.count===1?' splash':' splashes')+' on the sheet.';
  }
  $('splash').onclick=()=>drop();
  paper.onclick=drop;
  function changeHand(step) {
    const select=word==='custom'?face:$('plate');
    select.selectedIndex=PromillePages.wrap(select.selectedIndex+step,select.options.length);
    select.onchange();
  }
  PromillePages.browse(paper,changeHand);
  paper.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' ') {e.preventDefault();drop();}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') {e.preventDefault();changeHand(e.key==='ArrowRight'?1:-1);}
  };
  $('clear-paper').onclick=()=>{
    wet.clear();
    $('clear-paper').disabled=true;
    $('ink-status').textContent='Splashes cleared.';
  };
  $('save-paper').onclick=async()=>{
    const button=$('save-paper');
    button.disabled=true;
    button.textContent='Saving…';
    try {
      settle();
      const width=1800, height=Math.round(width*paper.clientHeight/paper.clientWidth);
      const dest=sheet.canvas(width,height),ctx=dest.getContext('2d');
      ctx.fillStyle=getComputedStyle(paper).backgroundColor;
      ctx.fillRect(0,0,width,height);
      const scale=Math.min(.90*width/view.width,.86*height/view.height);
      const x=view.width*scale,y=view.height*scale;
      ctx.drawImage(view,(width-x)/2,(height-y)/2,x,y);
      await wet.draw(ctx);
      await sheet.save(dest,'ink-'+word);
      $('ink-status').textContent='Saved the dry print.';
    } catch {notice('Couldn’t save this print. Try again.');}
    finally {button.disabled=!staged;button.textContent='Save PNG';}
  };
})();
