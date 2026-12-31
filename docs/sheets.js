/* Keep the same variable glyphs in the downloadable print and on the page. */
const PromilleSheets = (() => {
  const {faces} = PROMILLE;
  const cache = new Map();
  function encoded(path) {
    if (cache.has(path)) return cache.get(path);
    const pending = fetch(path).then(r => {
      if (!r.ok) throw Error('Unable to load the print asset.');
      return r.blob();
    }).then(blob=>new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(reader.error);
      reader.readAsDataURL(blob);
    })).catch(e=>{cache.delete(path);throw e;});
    // Keep only a few data URLs in memory while people try different hands.
    if (cache.size>=4) cache.delete(cache.keys().next().value);
    cache.set(path,pending);
    return pending;
  }
  const family = key=>'Promille '+faces[key].label;
  async function embed(key) {
    const serif = key==='Roman'||key==='Italic';
    const src = serif?'assets/evenlode/EvenlodeReading-'+key+'.woff2':'fonts/'+faces[key].stem+'.woff2?v=1003'+(key==='bold-commercial'?'p':'');
    const name = serif?'Evenlode Reading':family(key);
    return `@font-face{font-family:"${name}";font-style:${key==='Italic'?'italic':'normal'};src:url("${await encoded(src)}") format("woff2")}`;
  }
  function canvas(width,height) {
    const c=document.createElement('canvas');
    c.width=width;c.height=height;
    return c;
  }
  async function raster(svg,width,height) {
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
    try {
      const img=new Image();
      img.src=url;
      await img.decode();
      const sheet=canvas(width,height);
      sheet.getContext('2d').drawImage(img,0,0,width,height);
      return sheet;
    } finally {URL.revokeObjectURL(url);}
  }
  function save(canvas,name) {
    return new Promise((resolve,reject)=>{
      canvas.toBlob(blob=>{
        if (!blob) return reject(Error('Could not create PNG.'));
        const a=document.createElement('a');
        a.href=URL.createObjectURL(blob);
        a.download='Promille-'+name+'.png';
        document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
        resolve();
      },'image/png');
    });
  }
  function place(svg,id,amount) {
    svg.style.setProperty('--level',PromilleScale.coordinate(amount));
    // At the end of the dial the tall C approaches the cut edge of the paper.
    // Give the whole toast a little headroom without changing the nib.
    if (id==='cheers') {
      const toast=svg.querySelector('.toast-pen');
      if (toast) {
        const u=Math.max(0,(amount-.21)/.29);
        toast.setAttribute('transform','translate(0 '+(82*u*u)+')');
      }
    }
  }
  function make(print,level) {
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1000 625');
    svg.setAttribute('aria-hidden','true');
    // All artwork and lettering here are the fixed designs in prints.js.
    svg.setAttribute('overflow','hidden');
    svg.innerHTML=print.draw();
    for(const el of svg.querySelectorAll('text[data-face]')) {
      el.setAttribute('font-family',family(el.dataset.face));
      if (el.dataset.feature) el.style.fontFeatureSettings=el.dataset.feature.split(/\s+/).map(tag=>'"'+tag+'" 1').join(',');
    }
    place(svg,print.id,level);
    return svg;
  }
  async function paint(print,amount,width=2000) {
    const height=width*5/8;
    const svg=make(print,amount);
    svg.setAttribute('width',width);
    svg.setAttribute('height',height);
    const keys=new Set(['Roman']);
    if(svg.querySelector('[font-style="italic"]')) keys.add('Italic');
    for (const el of svg.querySelectorAll('text[data-face]')) {
      keys.add(el.dataset.face);
      el.style.fontVariationSettings='"BLAC" '+PromilleScale.coordinate(amount);
    }
    const bg=document.createElementNS(svg.namespaceURI,'rect');
    bg.setAttribute('width','100%');bg.setAttribute('height','100%');bg.setAttribute('fill',print.stock);
    svg.prepend(bg);
    return render(svg,keys,width,height);
  }
  // Work on a detached drawing, since the print export embeds the font and image data.
  async function render(svg,keys,width,height) {
    svg.setAttribute('width',width);
    svg.setAttribute('height',height);
    for (const el of svg.querySelectorAll('image')) {
      el.setAttribute('href',await encoded(el.getAttribute('href')));
    }
    const defs=document.createElementNS(svg.namespaceURI,'style');
    defs.textContent=(await Promise.all([...keys].map(embed))).join('\n');
    svg.prepend(defs);
    return raster(new XMLSerializer().serializeToString(svg),width,height);
  }
  async function mask(face,input,blac,features='') {
    const text=document.createElementNS('http://www.w3.org/2000/svg','text');
    text.setAttribute('x','190');text.setAttribute('y','456');
    text.setAttribute('font-size','160');
    text.setAttribute('font-family',family(face));
    text.style.fontVariationSettings='"BLAC" '+PromilleScale.coordinate(blac);
    text.style.whiteSpace='pre';
    text.textContent=input;
    const [style]=await Promise.all([embed(face),document.fonts.load('160px "'+family(face)+'"',input)]);
    text.style.fontFeatureSettings=[features,promilleNeedsComposites(family(face))?'"ccmp" 0':''].filter(Boolean).join(',') || 'normal';
    const run=new XMLSerializer().serializeToString(text);
    // Find the true ink bounds including marks, swashes and off-baseline strokes.
    const view=document.createElementNS(text.namespaceURI,'svg');
    view.style.cssText='position:absolute;visibility:hidden;pointer-events:none;inset:0 auto auto 0;width:1px;height:1px;overflow:hidden';
    view.append(text);
    document.body.append(view);
    const advance=text.getComputedTextLength();
    view.remove();
    const estimate=Math.max(480,advance+410);
    const q=Math.min(1,3920/estimate);
    const w=Math.ceil(estimate*q),h=Math.ceil(766*q);
    const vec=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w/q} ${h/q}"><style>${style}</style>${run}</svg>`;
    const work=await raster(vec,w,h);
    const pixels=work.getContext('2d').getImageData(0,0,w,h).data;
    let l=w,r=0,t=h,b=0;
    for(let i=3;i<pixels.length;i+=4) if(pixels[i]) {
      const x=(i>>2)%w,y=Math.floor((i>>2)/w);
      if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
    }
    if(r<=l||b<=t) throw Error('Empty ink mask.');
    const sw=r-l+1,sh=b-t+1;
    const fit=Math.min(1148/sw,432/sh);
    const dest=canvas(1208,480);
    const ctx=dest.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(work,l,t,sw,sh,(1208-sw*fit)/2,(480-sh*fit)/2,sw*fit,sh*fit);
    return dest;
  }
  function drop(surface,wet,e,color) {
    const b=surface.getBoundingClientRect();
    const pointer=e && (e.detail || e.pointerType || e.clientX || e.clientY);
    let x=pointer ? (e.clientX-b.left)/b.width : (.1+Math.random()*.8);
    let y=pointer ? (e.clientY-b.top)/b.height : (.13+Math.random()*.74);
    // Map a moving sheet back to paper coordinates. Measuring the displacement
    // from the transformed centre also cancels page zoom and translation.
    const transform=pointer && getComputedStyle(surface).transform;
    if (transform && transform!=='none' && window.DOMMatrixReadOnly) {
      const m=new DOMMatrixReadOnly(transform);
      const det=m.a*m.d-m.b*m.c;
      const w=surface.clientWidth,h=surface.clientHeight;
      if (det && w && h) {
        const dx=(x-.5)*(Math.abs(m.a)*w+Math.abs(m.c)*h);
        const dy=(y-.5)*(Math.abs(m.b)*w+Math.abs(m.d)*h);
        x=.5+(m.d*dx-m.c*dy)/(det*w);
        y=.5+(m.a*dy-m.b*dx)/(det*h);
      }
    }
    const unit=v=>Math.min(1,Math.max(0,v));
    wet.drop(unit(x)*surface.clientWidth,unit(y)*surface.clientHeight,
      {color,size:Math.min(174,surface.clientWidth*(.095+Math.random()*.132))});
  }
  return {make,place,paint,render,mask,save,drop,canvas,family};
})();
