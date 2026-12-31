// Promille web font drawing data · SIL Open Font License 1.1 · See OFL.txt
const PromilleOutlines = (() => {
  'use strict';
  const cache = new Map(), f = Math.fround;
  const faces = ['executive','bold-commercial','italic','corsiva','textura-book','textura-colophon','arris','court'];

  function get(face, part) {
    const url = 'assets/outlines/' + face + '.' + part + '.bin?v=1003'+(face==='bold-commercial'?'p':'');
    if (!cache.has(url)) {
      cache.set(url, fetch(url).then(async response => {
        if (!response.ok) throw Error('Could not load outline data');
        const data = new Response(response.body.pipeThrough(new DecompressionStream('deflate')));
        if (part === 'map' || part === 'runs') return data.json();
        return new Uint8Array(await data.arrayBuffer());
      }).catch(error => { cache.delete(url); throw error; }));
    }
    return cache.get(url);
  }

  // Interpolate untouched TrueType points separately on each contour and axis.
  function fill(base, ends, touched, values) {
    const result = new Float32Array(base.length);
    let first=0, k=0;
    for (const end of ends) {
      const start=k;
      while (k<touched.length && touched[k]<end) k++;
      for (let i=start; i<k; i++) {
        const next=i+1<k ? i+1 : start;
        const a=touched[i], b=touched[next];
        result[a]=values[i];
        let x=base[a], y=base[b], dx=values[i], dy=values[next];
        if (x>y) { [x,y]=[y,x]; [dx,dy]=[dy,dx]; }
        const span = b>a ? b : b+end-first;
        for (let j=a+1; j<span; j++) {
          const p=j<end ? j : j-end+first, z=base[p];
          result[p]=x===y ? (dx===dy?dx:0) :
            z<=x ? dx : z>=y ? dy : dx+(dy-dx)*(z-x)/(y-x);
        }
      }
      first=end;
    }
    return result;
  }

  function read(bytes, pos) {
    function uint() {
      let n=0, s=0, b;
      do {
        if (pos>=bytes.length || s>28) throw Error('Invalid outline data');
        b=bytes[pos++]; n|=(b&127)<<s; s+=7;
      } while (b&128);
      return n;
    }
    function vector(n) {
      const arr=new Float32Array(n);
      for (let i=0,v=0; i<n; i++) {
        const w=uint();
        arr[i]=v+=(w>>>1)^-(w&1);
      }
      return arr;
    }
    let n=0;
    const ends=Array.from({length:uint()},()=>n+=uint());
    const on=bytes.subarray(pos,pos+Math.ceil(n/8));
    pos+=on.length;
    const x=vector(n), y=vector(n);
    const tuples=Array.from({length:uint()},()=>{
      const r=uint(), count=uint();
      if (!count) return [r,vector(n),vector(n)];
      let last=-1;
      const touched=Array.from({length:count},()=>last+=1+uint());
      return [r,fill(x,ends,touched,vector(count)),fill(y,ends,touched,vector(count))];
    });
    return {ends,on,x,y,tuples};
  }

  // Implied midpoints belong to the curve, never to the editable points.
  function pathOf(points, start, end) {
    const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
    const xy=p=>(Math.round(p[0]*1000)/1000)+' '+(Math.round(p[1]*1000)/1000);
    const a=points[start], b=points[end-1];
    let initial, control=null;
    if (a[2]) { initial=a; start++; }
    else if (b[2]) { initial=b; end--; }
    else initial=mid(a,b);
    let path='M'+xy(initial);
    for (let i=start; i<end; i++) {
      const p=points[i];
      if (control) path+='Q'+xy(control)+' '+xy(p[2] ? p : mid(control,p));
      else if (p[2]) path+='L'+xy(p);
      control=p[2] ? null : p;
    }
    if (control) path+='Q'+xy(control)+' '+xy(initial);
    return path+'Z';
  }

  async function load(face, character) {
    if (!faces.includes(face)) throw RangeError('Unknown writing style');
    const [metrics,regions,rows,letters,index]=await get(face,'map');
    if (!Object.hasOwn(letters,character)) throw RangeError('No outline for this character');
    const [width,layers]=letters[character];
    let runs;
    const pending=[];
    const glyphs=new Map();
    for (const [x,y,parts] of layers) {
      for (const [id] of parts) {
        const [group,start]=index[id];
        pending.push(get(face,group).then(data => glyphs.set(id,read(data,start))));
      }
    }
    if ([width,...layers.flatMap(([x,y])=>[x,y])].some(i=>typeof rows[i]==='number')) {
      pending.push(get(face,'runs').then(data=>runs=data));
    }
    await Promise.all(pending);
    return (amount=0) => {
      // HarfBuzz normalizes in 16.16 before converting to the F2.14 axis.
      const u=Math.max(0,Math.min(16384,Math.round(Math.round(f(f((+amount||0)*10)/5)*65536)/4)));
      const scale=regions.map(([a,b,c]) => u===b ? 1 :
        (u<=a || u>=c) ? 0 : f(u<b ? (u-a)/(b-a) : (c-u)/(c-b)));
      function measure(i,round=true) {
        const row=rows[i];
        if (typeof row==='number') return runs[row][u];
        let d=0;
        for (let j=1;j<row.length;j+=2) d=f(d+f(scale[row[j]]*row[j+1]));
        return row[0]+(round ? Math.sign(d)*Math.round(Math.abs(d)) : d);
      }
      const points=[];
      let path='', left=Infinity, bottom=Infinity, right=-Infinity, top=-Infinity;
      for (const [a,b,parts] of layers) {
        const ox=measure(a), oy=measure(b);
        for (const [id,s,t] of parts) {
          const glyph=glyphs.get(id), {ends,on}=glyph;
          const x=glyph.x.slice(), y=glyph.y.slice();
          for (const [r,dx,dy] of glyph.tuples) {
            const k=scale[r];
            if (!k) continue;
            for (let j=0; j<x.length; j++) {
              x[j]+=f(k*dx[j]); y[j]+=f(k*dy[j]);
            }
          }
          const tx=ox+measure(s,false), ty=oy+measure(t,false);
          const offset=points.length;
          for (let j=0; j<x.length; j++) {
            const px=x[j]+tx, py=y[j]+ty;
            left=Math.min(left,px); right=Math.max(right,px);
            bottom=Math.min(bottom,py); top=Math.max(top,py);
            points.push([px,py,!!(on[j>>3]&(1<<(j&7)))]);
          }
          let from=offset;
          for (const end of ends) {
            path+=pathOf(points,from,offset+end);
            from=offset+end;
          }
        }
      }
      const bounds=points.length ? [left,bottom,right,top] : null;
      return {...metrics,path,points,bounds,advance:measure(width)};
    };
  }
  return {load};
})();
