/* Promille · optional canvas proofs. Process previews are uncalibrated RGB. */
(() => {
  'use strict';
  // Tapered outlines traced from individual hatch marks on the reference sheet.
  const nibs = [[-0.513,0.79,[-63,5,-69,1,-60,-5,-16,-7,52,-7,64,-4,70,1,62,6,50,8]],[-0.485,0.77,[-49,4,-54,1,-55,-2,-47,-6,41,-7,51,-5,55,-1,49,4,38,6,-8,7]],[-0.421,0.81,[-54,7,-62,3,-54,-4,-8,-8,46,-7,58,-3,64,3,49,8,1,5]],[-0.462,0.74,[-45,4,-51,0,-51,-4,-44,-6,3,-5,39,-8,52,-3,51,0,43,5,28,7,-9,7]],[-0.472,0.61,[-36,7,-40,2,-35,-5,-7,-9,30,-8,37,-4,40,2,37,7,31,10,2,7]],[-0.456,0.67,[-49,7,-55,2,-48,-4,-10,-8,42,-7,50,-4,56,2,52,6,43,8,0,6]],[-0.484,0.79,[-64,6,-69,1,-63,-4,-32,-7,51,-8,62,-5,70,0,65,5,51,8]],[-0.806,0.65,[-58,4,-56,0,-49,-2,-1,-6,45,-4,55,-1,59,3,47,6,5,3,-49,5]],[-0.577,0.8,[-42,4,-47,-4,-40,-8,-1,-6,37,-9,45,-7,47,-3,37,6,20,9,-14,9]],[-0.773,0.66,[-55,-1,-54,-4,-48,-5,0,-4,44,-5,56,-2,44,4,14,5,-37,4,-50,2]],[-0.603,0.6,[-44,4,-50,-2,-43,-6,0,-5,39,-8,46,-6,50,-2,41,5,26,7,-7,7]],[-0.691,0.52,[-46,5,-48,1,-42,-2,0,-6,38,-4,46,-1,49,3,40,6,5,3]],[-0.726,0.79,[-65,5,-66,3,-64,0,-54,-4,2,-9,51,-6,61,-2,67,3,63,6,52,8,-1,5,-57,8]],[-0.826,0.76,[-62,3,-61,-1,-53,-4,1,-7,48,-5,57,-3,63,2,58,5,47,7,-54,6]],[-0.793,0.59,[-61,1,-65,-3,-56,-6,-2,-4,52,-7,65,-3,61,1,51,5,19,7,-28,6]],[-0.752,0.69,[-52,1,-55,-3,-47,-5,43,-6,55,-2,53,1,45,4,22,6,-26,5]]];
  // Mean density at 17 input tints, sampled on hard paper with a broad nib.
  const ramp = [0,0.0,0.0003,0.001,0.0075,0.0478,0.0268,0.0323,0.1146,0.9312,0.9393,0.9444,0.9473,0.9523,0.9661,0.9706,0.977];
  const clamp = n => Math.min(1,Math.max(0,n));
  const cache = new WeakMap();
  function color(spec) {
    const s=spec.replace(/^#/,'');
    const rgb=parseInt(s.length===3 ? [...s].map(c=>c+c).join('') : s,16);
    return [rgb>>16,(rgb>>8)&255,rgb&255];
  }
  function masks(source,seed,pitch) {
    const w=source.width,h=source.height;
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(source,0,0);
    const src=ctx.getImageData(0,0,w,h).data;
    const alpha=(x,y) => (x<0||x>=w||y<0||y>=h) ? 0 : src[4*(Math.floor(y)*w+Math.floor(x))+3];
    // Stroke geometry follows broad changes of the underlying silhouette.
    let s=seed|0;
    function roll() { s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296; }
    ctx.clearRect(0,0,w,h);
    for(let row=0;row<h/pitch;row++)for(let col=0;col<w/pitch;col++){
      const x=(col+.5+roll()*.66-.33+(row%2)*.37)*pitch;
      const y=(row+.5+roll()*.66-.33)*pitch;
      const [slant,load,outline]=nibs[Math.floor(roll()*nibs.length)];
      if(alpha(x,y)<18)continue;
      const d=pitch*.75;
      const dx=alpha(x+d,y)-alpha(x-d,y),dy=alpha(x,y+d)-alpha(x,y-d);
      let turn=Math.atan2(dx,-dy)-slant;
      if(turn>Math.PI/2)turn-=Math.PI;
      if(turn<-Math.PI/2)turn+=Math.PI;
      const angle=slant+turn*Math.min(.92,Math.hypot(dx,dy)/200);
      const unit=pitch/55;
      const a=unit*Math.cos(angle),b=unit*Math.sin(angle);
      ctx.setTransform(a,b,-b,a,x,y);
      ctx.globalAlpha=Math.min(1,load*1.10);
      ctx.beginPath();
      for(let n=0;n<outline.length;n+=2)ctx.lineTo(outline[n],outline[n+1]);
      ctx.fill();
    }
    ctx.resetTransform();ctx.globalAlpha=1;
    const hatch=ctx.getImageData(0,0,w,h).data;
    return hatch;
  }
  function plates(rgb,mix,plate) {
    const peak=Math.max(...rgb);
    const stock=rgb.map(v=>peak ? 1-v/peak : 0);
    stock.push(1-peak/255);
    return stock.map((v,i)=>{
      if((plate==='cmy' && i===3) || (plate!=='composite' && plate!=='cmy' && plate!==['cyan','magenta','yellow','black'][i]))return 0;
      const j=Math.min(15,Math.floor(v*16)), t=v*16-j;
      return v*(1-mix)+mix*(ramp[j]*(1-t)+ramp[j+1]*t);
    });
  }
  function apply(source,destination,{mode='hatch',color:tint='#500c21',progress=1,plate='composite',
     inkMix=.5,strokeOpacity=.88,ground=.32,pitch=11,seed=7}={}) {
    const w=source.width,h=source.height;
    if (!w||!h) return;
    const p=clamp(progress),rgb=color(tint);
    if(destination.width!==w) destination.width=w;
    if(destination.height!==h) destination.height=h;
    const ctx=destination.getContext('2d',{willReadFrequently:true});
    if(!p){ctx.clearRect(0,0,w,h);return;}
    const img=source.getContext('2d').getImageData(0,0,w,h);
    const data=img.data;
    if(mode==='hatch') {
      // Reuse marks between frames while keeping the current ink coverage.
      let hash=w*3+h;
      for(let j=3;j<data.length;j+=997*4)hash=(hash*31+data[j])|0;
      const id=[w,h,hash,seed,pitch].join('/');
      let ref=cache.get(source);
      if(!ref||ref.id!==id){
        ref={id,ink:masks(source,seed,Math.max(4,pitch))};cache.set(source,ref);
      }
      const under=clamp(ground),strength=clamp(strokeOpacity);
      for(let i=0;i<data.length;i+=4){
        if(!data[i+3])continue;
        const density=under+(1-under)*strength*ref.ink[i+3]/255;
        data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];
        data[i+3]*=density*p;
      }
    } else if(mode==='cmyk') {
      const amount=plates(rgb,clamp(inkMix),plate);
      // In a single spot color, one or more process plates may carry no ink.
      const runs=amount.map((v,i)=>v>0?i:-1).filter(i=>i>=0);
      const stage=p*runs.length;
      const layer=runs[Math.floor(stage)];
      const phase=stage-Math.floor(stage);
      const wave=new Float32Array(w);
      if(p<1)for(let x=0;x<w;x++)wave[x]=h*(1.1*phase-.05 + .045*(.5-x/w) + .012*Math.sin(x*.019+layer));
      for(let i=0;i<runs.length;i++)if(i>stage)amount[runs[i]]=0;
      for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
        const a=data[i+3];if(!a)continue;
        const f=p===1?1:clamp((wave[x]-y)/4+.5);
        const k=1-amount[3]*(layer===3?f:1);
        const r=k*(1-amount[0]*(layer===0?f:1));
        const g=k*(1-amount[1]*(layer===1?f:1));
        const b=k*(1-amount[2]*(layer===2?f:1));
        // Keep white clear for a reversible proof on the viewer's paper.
        const low=Math.min(r,g,b),opacity=1-low;
        if(!opacity){data[i+3]=0;continue;}
        data[i]=255*(r-low)/opacity;data[i+1]=255*(g-low)/opacity;data[i+2]=255*(b-low)/opacity;
        data[i+3]=a*opacity;
      }
    } else throw new Error('Choose hatch or cmyk.');
    ctx.putImageData(img,0,0);
    return destination;
  }
  window.PromillePrint={apply};
})();
