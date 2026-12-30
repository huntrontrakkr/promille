/* Promille · finished ink plates and a lightweight texture sampler for custom lettering. */
(() => {
  'use strict';
  // The order within each texture sheet is the order of its 12-row samples.
  const charts = new Map([
    ['transfer', ['midnight','finis']],
    ['extra-transfer', ['cheers','tomorrow','salute','nocturne','waltz']],
    ['court-transfer', ['to-hold']]
  ].flatMap(([name,words])=>words.map((word,index)=>[word,{file:name+'.webp',index}])));
  const papers = ['hard','writing','copy'];
  const supplies = ['normal','flooded','lean','dry','plain'];
  // 33 samples of 128 absorption curves measured from the finished plates.
  const curves = Uint8Array.from(atob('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AAAAAAAAAAAAAAAAAAAAAAAAAAAJGis5RFBaY2x1fYSLkZedoqessLW4vMDDxsnMz9HU1tja3N7g4ePk5ufo6evs7e7v8PDx8vPz9PX19vb39/j4+Pn5+vr6+/v7+/z8/Pz8/f39/f39/f7///////////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUVKTdEUFtlbnd+ho2TmZ+kqa6ytrq+wsXIy87Q0tXX2dvd3+Di5OXm6Onq6+zt7u/w8fHy8/T09fX29vf3+Pj5+fn6+vr7+/v7/Pz8/Pz9/f39/f39/v7+/////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsgMkFOWmRud3+HjpWboaarsLS4vMDDxsnMz9HU1tja3N7g4ePk5ufo6evs7e7v7/Dx8vLz9PT19vb39/f4+Pn5+fr6+vv7+/v8/Pz8/Pz9/f39/f39/v7+/v7/////////////CAgICAgICAgICAgICAgICAgICAgICAgICRQsP01bZnF6g4uSmZ+lqq+zuLy/w8bJzM/R1NbY2tze4OHj5ebn6Orr7O3u7/Dw8fLz8/T09fb29/f3+Pj5+fn6+vr6+/v7+/z8/Pz8/f39/f39/f3+/v7+/v7+/v////////////8gICAgICAgICAgICAgICAgICAgICAgICU+UmJveoSNlZyiqK2yt7u/w8bJzM/S1NfZ293f4OLk5ebo6err7O3u7/Dx8fLz8/T19fb29/f3+Pj5+fn6+vr6+/v7+/z8/Pz8/f39/f39/f3+/v7+/v7+/v7+/v7+/////////////0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NMZniGkZqiqa+0ub7CxsnMz9LV19nb3t/h4+Tm5+jq6+zt7u/w8PHy8vP09PX19vb39/j4+Pn5+fr6+vv7+/v7/Pz8/Pz8/f39/f39/f3+/v7+/v7+/v7+/v7+/v7+////////////////bGxsbGxsbGxsbGxsbGxsbGxsbGxscoucp7C3vcLHy87S1dfa3N7g4uTl5+jp6uvt7u/v8PHy8/P09PX19vb39/j4+Pn5+fr6+vv7+/v7/Pz8/Pz8/f39/f39/f39/v7+/v7+/v7+/v7+/v7+/v////////////////////////+Xl5eXl5eXl5eXl5eXl5eXl5eXl5equ8XM0NXY297g4uTm6Onq7O3u7/Dx8fLz9PT19fb29/f4+Pj5+fn6+vr6+/v7+/z8/Pz8/P39/f39/f39/f3+/v7+/v7+/v7+/v7+/v7+/v///////////////////////////////////8LCwsLCwsLCwsLCwsLCwsLCwsLCwtTd4eXn6uvt7u/x8vLz9PX19vb39/j4+fn5+vr6+vv7+/v7/Pz8/Pz8/f39/f39/f39/v7+/v7+/v7+/v7+/v7+/v7+////////////////////////////////////////////////////5OTk5OTk5OTk5OTk5OTk5OTk5OTk7vL09fb39/j5+fn6+vr7+/v7/Pz8/Pz9/f39/f39/f3+/v7+/v7+/v7+/v7+/v7+/v7////////////////////////////////////////////////////////////////////////////5+fn5+fn5+fn5+fn5+fn5+fn5+fn8/P39/f7+/v7+/v7+/v7+/v7+////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////'), c => c.charCodeAt(0));
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
  function read(source) {
    const copy = document.createElement('canvas');
    const width = copy.width = source.width, height = copy.height = source.height;
    if (!width || !height) throw new Error('The lettering needs a nonempty canvas.');
    const ctx = copy.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(source,0,0);
    return ctx.getImageData(0,0,width,height);
  }
  async function image(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    return read(img);
  }

  // Transfer measured edge densities and grain to a new alpha mask. The original
  // plates use direct renders. Custom text uses this sampled approximation.
  function transfer(source, chart, index, paper, ink) {
    const {data:p,width:w,height:h} = source;
    const count = w*h, stride = w+1;
    const density = new Float32Array((h+1)*stride);
    const dist = new Float32Array(count);
    const grade = papers.indexOf(paper);
    const offset = index*12 + 4*grade + (supplies.indexOf(ink)%4);
    const row = 128*48*offset;
    const inside = i => p[i*4+3]>=128;
    // Distance to the other side of a stroke, and a summed-area table for nib width.
    for (let y=0,i=0; y<h; y++) {
      let sum=0;
      for (let x=0; x<w; x++,i++) {
        const at = (y+1)*stride+x+1;
        sum += p[i*4+3]/255;
        density[at] = density[at-stride] + sum;
        const on = inside(i);
        let d = 12;
        if (x) d = inside(i-1)===on ? dist[i-1]+1 : 1;
        if (y) {
          d = Math.min(d,inside(i-w)===on ? dist[i-w]+1 : 1);
          if (x) d = Math.min(d,inside(i-w-1)===on ? dist[i-w-1]+1.414 : 1.414);
          if (x+1<w) d = Math.min(d,inside(i-w+1)===on ? dist[i-w+1]+1.414 : 1.414);
        }
        dist[i] = Math.min(12,d);
      }
    }
    for (let y=h-1,i=count-1; y>=0; y--) {
      const y0 = Math.max(0,y-8)*stride, y1 = Math.min(h,y+9)*stride;
      for (let x=w-1; x>=0; x--,i--) {
        const on = inside(i);
        let d = dist[i];
        if (x+1<w) d = Math.min(d,inside(i+1)===on ? dist[i+1]+1 : 1);
        if (y+1<h) {
          d = Math.min(d,inside(i+w)===on ? dist[i+w]+1 : 1);
          if (x) d = Math.min(d,inside(i+w-1)===on ? dist[i+w-1]+1.414 : 1.414);
          if (x+1<w) d = Math.min(d,inside(i+w+1)===on ? dist[i+w+1]+1.414 : 1.414);
        }
        dist[i] = d;
        const k=i*4, alpha=p[k+3];
        if (d>5 && !on && !alpha) { p[k]=0; continue; }
        const x0=Math.max(0,x-8), x1=Math.min(w,x+9);
        const mass=density[y1+x1]-density[y1+x0]-density[y0+x1]+density[y0+x0];
        const band=Math.min(3,Math.max(0,Math.floor(4*mass/289)));
        const bin=clamp(5+Math.round(on?d:-d),0,15);
        const grain=chart[4*((grade*128+(y&127))*128+(x&127))+2];
        const sample=chart[4*(row+grain*128+16*band+bin)];
        const onset=row+Math.floor(48*y/h)*128+Math.floor(128*x/w);
        p[k]=ink==='plain' ? alpha : Math.max(sample,alpha*[.54,.76,.35,.15][supplies.indexOf(ink)]);
        p[k+1]=clamp(chart[onset*4+1]+(grain-7)*.6,0,127);
      }
    }
    return source;
  }

  window.createPromilleInk = function(canvas,{base='assets/press/'}={}) {
    const ctx=canvas.getContext('2d');
    let epoch=0, frame=0, current, first, result, active, closed=false;
    const textures = new Map();
    let position=1;
    let state={word:'midnight', paper:'hard', ink:'normal', color:'#16141e', progress:1};
    const gain=new Float32Array(128);
    function pause() { cancelAnimationFrame(frame); frame=0; }
    function seek(p) {
      position=clamp(+p||0,0,1);
      if (!result || closed) return;
      const at=position*32, a=Math.min(31,Math.floor(at)), t=at-a;
      for(let j=0;j<128;j++) gain[j]=((1-t)*curves[a*128+j]+t*curves[(a+1)*128+j])/255;
      const pixels=result.data;
      for(let j=0;j<active.length;j++) {
        const k=active[j];
        pixels[k+3]=first[k]*gain[first[k+1]];
      }
      ctx.putImageData(result,0,0);
    }
    function colorize() {
      const color=state.color.replace(/^#/,'');
      const rgb=parseInt(color.length===3 ? [...color].map(c=>c+c).join('') : color,16);
      const pixels=result.data;
      for(let j=0;j<active.length;j++) {
        const k=active[j];
        pixels[k]=rgb>>16;
        pixels[k+1]=(rgb>>8)&255;
        pixels[k+2]=rgb&255;
      }
    }
    function apply(data) {
      canvas.width=data.width; canvas.height=data.height;
      first=data.data;
      result=ctx.createImageData(data.width,data.height);
      const list=new Uint32Array(data.width*data.height);
      let n=0;
      for(let i=0;i<first.length;i+=4)if(first[i])list[n++]=i;
      active=list.subarray(0,n);
    }
    async function show(opts={},source) {
      if (closed) return;
      pause();
      const id=++epoch;
      const next={...state,...opts};
      const {word,paper,ink}=next;
      if (!charts.has(word) || !papers.includes(paper) || !supplies.includes(ink)) throw new Error('Unknown plate, paper or ink.');
      const key=word+'-'+(ink==='plain' ? 'plain' : paper+'-'+ink);
      if (source) {
        const {file:name,index}=charts.get(word);
        if (!textures.has(name)) textures.set(name,image(base+name).catch(e=>{textures.delete(name);throw e;}));
        const chart=await textures.get(name);
        if (id!==epoch) return;
        apply(transfer(read(source),chart.data,index,paper,ink));
        current=null;
      } else if (key!==current) {
        const plate=await image(base+key+'.webp?v=1001');
        if (id!==epoch) return;
        apply(plate);
        current=key;
      }
      state=next;
      colorize();
      seek(next.progress);
      return true;
    }
    function play({duration=5400,onFrame,onEnd}={}) {
      if (!result || closed) return;
      pause();
      const start=performance.now();
      function tick(now) {
        const p=clamp((now-start)/Math.max(1,duration),0,1);
        seek(p); onFrame?.(p);
        if (p<1) frame=requestAnimationFrame(tick);
        else {frame=0;onEnd?.();}
      }
      tick(start);
    }
    return {
      render:options=>show(options), fromCanvas:(source,options)=>show(options,source),
      play,pause,seek,
      get progress(){return position;},
      dispose(){closed=true; ++epoch; pause(); first=result=active=undefined; textures.clear();}
    };
  };
})();
