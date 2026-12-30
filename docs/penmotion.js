/* Promille pen illustrations · 1.000 */
(function (win) {
  'use strict';
  const scenes = new Map();
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, Number(x) || 0));
  const mix = (x, y, t) => x + (y - x) * t;
  const turn = Math.PI * 2;

  function unpack(data, width, count) {
    const s = atob(data);
    let k = 0, j = 0, zero = 0;
    function integer() {
      let b, n = 0, shift = 0;
      do {
        b = s.charCodeAt(k++); n |= (b & 127) << shift; shift += 7;
      } while (b & 128);
      return n;
    }
    const out = new Float32Array(count * width);
    while (j < out.length) {
      let value = 0;
      if (zero) zero--;
      else {
        const v = integer();
        if (v === 0) zero = integer() - 1;
        else value = (v >>> 1) ^ -(v & 1);
      }
      out[j] = value + (j < width ? 0 : out[j - width]);
      j++;
    }
    return out;
  }

  function span(a, b, t) {
    if (!t || a === b) return a;
    if (t === 1) return b;
    const out = new Float32Array(a.length);
    for (let i = 0; i < out.length; i++) out[i] = mix(a[i], b[i], t);
    return out;
  }

  // TrueType curves retain the original implied midpoints and winding.
  function outline(raw, counts, inkDrop = false) {
    const path = new Path2D();
    let start = 0;
    const x = i => raw[2 * i], y = i => inkDrop ? raw[2*i+1] : raw[2*i+1] >> 1;
    const on = i => !inkDrop && (raw[2*i+1] & 1);
    for (const n of counts) {
      const last = start + n - 1;
      let tail = last, first = start;
      if (on(start)) { path.moveTo(x(start), y(start)); first++; }
      else if (on(last)) { path.moveTo(x(last), y(last)); tail--; }
      else path.moveTo((x(last) + x(start)) / 2, (y(last) + y(start)) / 2);
      let prev = -1;
      for (let i = first; i <= tail; i++) {
        if (on(i)) {
          if (prev === -1) path.lineTo(x(i), y(i));
          else path.quadraticCurveTo(x(prev), y(prev), x(i), y(i));
          prev = -1;
        } else {
          if (prev !== -1) path.quadraticCurveTo(x(prev), y(prev), (x(prev) + x(i)) / 2, (y(prev) + y(i)) / 2);
          prev = i;
        }
      }
      if (prev !== -1) {
        if (on(start)) path.quadraticCurveTo(x(prev), y(prev), x(start), y(start));
        else if (on(last)) path.quadraticCurveTo(x(prev), y(prev), x(last), y(last));
        else path.quadraticCurveTo(x(prev), y(prev), (x(last) + x(start)) / 2, (y(last) + y(start)) / 2);
      }
      path.closePath();
      start += n;
    }
    return path;
  }

  const total = counts => counts.reduce((a, b) => a + b, 0);
  function disc(p, x, y, r) {
    p.moveTo(x + r, y); p.arc(x, y, r, 0, turn); p.closePath();
  }
  // A moving pointed nib. Each adjacent pair of pressure samples contributes
  // a tapered section. Overlaps accumulate, including at retraced stems.
  function deposit(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0) {
      const u = dy / d, v = -dx / d;
      p.moveTo(a.x + u*a.r, a.y + v*a.r);
      p.lineTo(b.x + u*b.r, b.y + v*b.r);
      p.lineTo(b.x - u*b.r, b.y - v*b.r);
      p.lineTo(a.x - u*a.r, a.y - v*a.r);
      p.closePath();
    }
    disc(p, b.x, b.y, b.r);
  }
  function steel(letter) {
    const art = outline(unpack(letter.edges, 2, total(letter.counts)), letter.counts);
    const a = unpack(letter.route, 4, letter.n);
    const points = [];
    for (let i = 0; i < a.length; i += 4)
      points.push({t:a[i], x:a[i+1]/2, y:a[i+2]/2, r:a[i+3]/2});
    return {art, points, duration:points[points.length-1].t, delay:letter.delay||0};
  }
  function steelAt(ctx, part, elapsed, tip) {
    const {art, points, duration} = part;
    if (elapsed >= duration) { ctx.fill(art); return; }
    if (elapsed <= 0) return;
    const nib = new Path2D();
    let a = points[0], b = a;
    disc(nib, a.x, a.y, a.r);
    for (let i = 1; i < points.length; i++) {
      b = points[i];
      if (b.t > elapsed) {
        const t = clamp((elapsed - a.t) / Math.max(1, b.t - a.t));
        b = {x:mix(a.x,b.x,t), y:mix(a.y,b.y,t), r:mix(a.r,b.r,t)};
        deposit(nib, a, b);
        break;
      }
      deposit(nib, a, b);
      a = b;
    }
    ctx.save();
    ctx.clip(art);
    ctx.fill(nib);
    if (tip) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, Math.min(6, b.r*.65), 0, turn);
      ctx.fillStyle = tip; ctx.fill();
    }
    ctx.restore();
  }

  // Restrict both quill edges to the same instant, splitting the last
  // quadratic exactly. The current cross-section is the pen's live edge.
  function quillPath(data, t) {
    const n = data.length / 5;
    const p = new Path2D();
    const endpoint = (j, side) => j === n-2
        ? data[(j+1)*5 + side]
        : (data[j*5 + side] + data[(j+1)*5 + side]) / 2;
    const row = (j, s) => data[j*5 + s];
    let j = 1, before = 0, end = endpoint(j, 0);
    p.moveTo(row(0,1), row(0,2));
    while (end <= t && j < n-2) {
      p.quadraticCurveTo(row(j,1), row(j,2), endpoint(j,1), endpoint(j,2));
      before = end; j++; end = endpoint(j,0);
    }
    const f = end === before ? 1 : clamp((t-before)/(end-before));
    const from = s => j === 1 ? row(0,s) : endpoint(j-1,s);
    const ctrl = s => mix(from(s), row(j,s), f);
    const to = s => mix(ctrl(s), mix(row(j,s), endpoint(j,s), f), f);
    const Lx = to(1), Ly = to(2), Rx = to(3), Ry = to(4);
    p.quadraticCurveTo(ctrl(1),ctrl(2),Lx,Ly);
    p.lineTo(Rx,Ry);
    p.quadraticCurveTo(ctrl(3),ctrl(4),from(3),from(4));
    while (--j > 0)
      p.quadraticCurveTo(row(j,3),row(j,4),j === 1 ? row(0,3) : endpoint(j-1,3),j === 1 ? row(0,4) : endpoint(j-1,4));
    p.closePath();
    return {p, Lx,Ly,Rx,Ry};
  }
  function quillModel(model) {
    const count = total(model.counts);
    const knots = model.steps;
    const tracks = model.tracks.map(row => unpack(row, 5, count));
    // Retain fractions of a font unit when a detail is drawn under magnification.
    if (model.precision) for (const row of tracks)
      for (let i=0; i<row.length; i++) row[i] /= model.precision;
    const drops = model.drops.map(piece => {
      const size = total(piece.counts);
      const empty = new Float32Array(size*2);
      return {counts:piece.counts, steps:piece.levels.map(a => a ? unpack(a,2,size) : empty)};
    });
    const supports = tracks.map((track, level) => {
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      function include(x,y) {
        left = Math.min(left,x); top = Math.min(top,y);
        right = Math.max(right,x); bottom = Math.max(bottom,y);
      }
      for (let k=0; k<track.length; k+=5) {
        include(track[k+1],track[k+2]); include(track[k+3],track[k+4]);
      }
      for (const [,,id,[a,b,c,d],offsets] of model.stamps) {
        const [x,y] = offsets[level];
        const {steps,counts} = drops[id];
        const coords = steps[level];
        // A droplet can collapse to a single point far outside the drawing.
        // Reserve space for a contour at each end of its first visible interval.
        let u = 0;
        for (const count of counts) {
          const end = u+2*count;
          let live = false;
          for (let k=Math.max(0,level-1); k<=Math.min(steps.length-1,level+1) && !live; k++) {
            const q = steps[k];
            for (let r=u+2; r<end; r+=2)
              if (q[r] !== q[u] || q[r+1] !== q[u+1]) { live = true; break; }
          }
          if (live) for(let z=u; z<end; z+=2)
            include(x+a*coords[z]+c*coords[z+1],y-b*coords[z]-d*coords[z+1]);
          u=end;
        }
      }
      return [left,top,right-left,bottom-top];
    });
    return level => {
      const v = level * 32768;
      let i = 0;
      while (i+1 < knots.length && v >= knots[i+1]) i++;
      const j = Math.min(i + 1, knots.length - 1);
      const f = i === j ? 0 : clamp((v-knots[i])/(knots[j]-knots[i]));
      const raw = span(tracks[i],tracks[j],f);
      let t = 0, k = 0;
      const strokes = model.counts.map(n => {
        const data = raw.subarray(k, k + 5*n);
        const duration = data[data.length-5];
        const item = {data, start:t, duration, art:quillPath(data,duration).p};
        k += n*5;
        t += duration + 225;
        return item;
      });
      const paths = drops.map(piece => {
        const coords = span(piece.steps[i],piece.steps[j],f);
        return {art:outline(coords,piece.counts,true),coords};
      });
      const stains = [];
      for (const [stroke, sample, id, rot, offsets] of model.stamps) {
        const {art,coords} = paths[id];
        const x = mix(offsets[i][0], offsets[j][0], f);
        const y = mix(offsets[i][1], offsets[j][1], f);
        const [a,b,c,d] = rot;
        if (!coords.some(v => v !== 0)) continue;
        const start = strokes[stroke].start + strokes[stroke].data[sample*5];
        stains.push({art, start, a,b,c,d,x,y});
      }
      const bounds = span(supports[i],supports[j],f);
      return {strokes,stains,bounds,duration:t-225};
    };
  }
  function quillAt(ctx, model, elapsed, tip) {
    for (const stroke of model.strokes) {
      const now = elapsed - stroke.start;
      if (now <= 0) break;
      if (now >= stroke.duration) ctx.fill(stroke.art);
      else {
        const q = quillPath(stroke.data,now);
        ctx.fill(q.p);
        if (tip && Math.hypot(q.Rx-q.Lx,q.Ry-q.Ly) > 5) {
          ctx.save(); ctx.beginPath(); ctx.moveTo(q.Lx,q.Ly); ctx.lineTo(q.Rx,q.Ry);
          ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = tip;
          ctx.stroke(); ctx.restore();
        }
      }
    }
    for (const drop of model.stains) {
      const age = elapsed - drop.start;
      if (age <= 0) continue;
      const scale = 1 - Math.pow(1 - clamp(age/125),3);
      ctx.save();
      ctx.translate(drop.x,drop.y);
      ctx.scale(scale,scale);
      ctx.transform(drop.a,-drop.b,drop.c,-drop.d,0,0);
      ctx.fill(drop.art);
      ctx.restore();
    }
  }

  function prepare(key) {
    const data = scenes.get(key);
    if (!data) throw new Error('Load the Promille illustration for ' + key + ' first.');
    if (data.model) return data.model;
    const letters = data.word ? data.word.map(steel) : [];
    let time = 0;
    letters.forEach((item,index) => {
      if (index === 1) time += 120;
      time += item.delay;
      item.start = time;
      time += item.duration;
    });
    const makeQuill = data.ornament && quillModel(data.ornament);
    data.model = {letters, time, makeQuill};
    return data.model;
  }
  const defaults = {
    cheers: {ink:'#500c21', accent:'#ae742e', duration:4300},
    band: {ink:'#f1c684', accent:'#fff5dd', duration:3800},
    promille: {ink:'#fff5dd', accent:'#f1c684', duration:2600}
  };
  function mount(canvas, options = {}) {
    const name = options.scene || 'cheers';
    const opt = Object.assign({}, defaults[name], options);
    const scene = prepare(name);
    const ctx = canvas.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let level = clamp(opt.level,0,.5);
    let flourish = scene.makeQuill && scene.makeQuill(level);
    let width = 0, height = 0, raf = 0, last = null, dead = false;
    let progress = opt.autoplay === false || reduced.matches ? 1 : 0;
    let playing = progress === 0;
    let visible = !('IntersectionObserver' in win);
    const duration = Math.max(1, Number(opt.duration));
    const wantTip = opt.tip !== false;

    function frameAt(f) {
      if (dead || !width || !height) return;
      let box;
      if (name === 'band') {
        const [x,y,w,h] = flourish.bounds;
        box = [x-w*.018,y-h*.056,w*1.036,h*1.112];
      } else if (name === 'cheers') box = [18,-1400,3580,1875];
      else box = opt.viewBox || [58,-1410,4878,1440.8];
      const [x,y,w,h] = box, scale = Math.min(width/w,height/h);
      ctx.resetTransform(); ctx.clearRect(0,0,width,height);
      ctx.setTransform(scale,0,0,scale,(width-w*scale)/2-x*scale,(height-h*scale)/2-y*scale);
      ctx.fillStyle = opt.ink;
      if (flourish && opt.drawStroke) {
        opt.drawStroke(ctx, f, flourish.duration, (time, tip) => quillAt(ctx, flourish, time, tip));
      } else if (name === 'band') {
        quillAt(ctx, flourish, f*(flourish.duration+125), wantTip && opt.accent);
      } else {
        const letterEnd = name === 'cheers' ? .675 : 1;
        const elapsed = clamp(f/letterEnd)*scene.time;
        for (const letter of scene.letters) {
          if (elapsed <= letter.start) break;
          steelAt(ctx,letter,elapsed-letter.start,wantTip && opt.accent);
        }
        if (name === 'cheers' && f > .71) {
          ctx.save();
          ctx.translate(2360,260); ctx.scale(.54,.54); ctx.translate(-1403,250);
          ctx.fillStyle = opt.accent;
          quillAt(ctx,flourish,clamp((f-.71)/.29)*(flourish.duration+1),false);
          ctx.restore();
        }
      }
    }
    function resize(entries) {
      if (dead) return;
      // A turning or tilted print has a transformed bounding rectangle.
      // Use its flat CSS canvas size so the pen never stretches on return.
      const rect = entries && entries[0] && entries[0].contentRect;
      const css = rect ? null : win.getComputedStyle(canvas);
      const w = rect ? rect.width : parseFloat(css.width) || canvas.clientWidth;
      const h = rect ? rect.height : parseFloat(css.height) || canvas.clientHeight;
      const px = Math.min(3, win.devicePixelRatio || 1, 4096/Math.max(1,w,h));
      width = Math.round(w*px); height = Math.round(h*px);
      if (!width || !height) return;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      frameAt(progress);
    }
    function loop(timestamp) {
      raf = 0;
      if (dead || !playing || !visible || document.hidden) return;
      if (last !== null) progress = clamp(progress + (timestamp-last)/duration);
      last = timestamp;
      frameAt(progress);
      if (progress >= 1) {
        playing = false; last = null;
        if (opt.onFinish) opt.onFinish();
      } else raf = requestAnimationFrame(loop);
    }
    function sync() {
      last = null;
      if (raf) cancelAnimationFrame(raf);
      raf = playing && visible && !dead && !document.hidden ? requestAnimationFrame(loop) : 0;
    }
    function pause() { playing = false; sync(); }
    function finish() {
      const changed = progress !== 1 || playing;
      pause(); progress = 1; frameAt(progress);
      if (changed && !dead && opt.onFinish) opt.onFinish();
    }
    function play() {
      if (dead) return;
      if (reduced.matches) { finish(); return; }
      if (progress === 1) progress = 0;
      playing = true; frameAt(progress); sync();
    }
    function replay() { progress = 0; play(); }
    function seek(value) { pause(); progress = reduced.matches ? 1 : clamp(value); frameAt(progress); }
    function setLevel(value) {
      if (name !== 'band' || dead || level === clamp(value,0,.5)) return;
      level = clamp(value,0,.5);
      flourish = scene.makeQuill(level);
      frameAt(progress);
    }
    function motionChange() { if (reduced.matches) finish(); }
    const size = 'ResizeObserver' in win ? new ResizeObserver(resize) : null;
    if (size) size.observe(canvas);
    win.addEventListener('resize',resize);
    const view = 'IntersectionObserver' in win ? new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      sync();
    }) : null;
    if (view) view.observe(canvas);
    document.addEventListener('visibilitychange',sync);
    if (reduced.addEventListener) reduced.addEventListener('change',motionChange);
    function destroy() {
      dead = true; pause();
      if (view) view.disconnect();
      if (size) size.disconnect();
      if (reduced.removeEventListener) reduced.removeEventListener('change',motionChange);
      document.removeEventListener('visibilitychange',sync);
      win.removeEventListener('resize',resize);
    }
    resize(); sync();
    if (reduced.matches && opt.autoplay !== false && opt.onFinish)
      queueMicrotask(() => { if (!dead) opt.onFinish(); });
    return {replay,pause,play,finish,seek,setLevel,destroy,
      get progress(){return progress;}, get playing(){return playing;}};
  }
  win.PromillePen = {mount, register(name, model) { scenes.set(name,model); }};
})(window);
