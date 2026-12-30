/* The two signs use the actual U+2030 from the most recently chosen hand.
   The tiny header images work even when that entire font is still unloaded. */
const PromilleSign=(()=>{
  'use strict';
  const button=document.getElementById('change-mark');
  const mark=button.querySelector('img');
  const hands=Object.keys(PROMILLE.faces).filter(key=>PROMILLE.faces[key].points);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let current='italic', requested=current, revision=0;
  function label(){
    const name=PROMILLE.faces[current].label;
    button.setAttribute('aria-label','Change per mille sign. Current hand, '+name+'.');
    button.title=name+' · Show the next per mille sign';
    button.dataset.hand=current;
  }
  function select(key){
    if(!hands.includes(key)||key===requested)return;
    requested=key;
    const active=++revision;
    if(current===key)return;
    const base='assets/hands/'+key;
    const icon=key==='italic'?'assets/favicon.svg?v=sign1':base+'-icon.svg';
    const image=new Image();
    image.onload=()=>{
      if(active!==revision)return;
      const old=document.querySelector('link[rel="icon"]');
      const next=old.cloneNode(false);
      next.href=icon;
      old.replaceWith(next);
      mark.src=image.src;
      if(!motion.matches)mark.animate?.([{opacity:.54},{opacity:1}],175);
      current=key;
      label();
    };
    image.onerror=()=>{if(active===revision)requested=current};
    image.src=key==='italic'?'assets/permille.svg?v=sign1':base+'-mark.svg';
  }
  button.disabled=false;
  button.addEventListener('click',()=>select(hands[(hands.indexOf(requested)+1)%hands.length]));
  label();
  return Object.freeze({select});
})();
