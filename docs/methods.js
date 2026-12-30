(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const chapter = byId('methods');
  const title = byId('methods-title');
  const close = byId('close-methods');

  // Native disclosure for readers without scripts. Open it before navigating
  // to a bookmarked heading, including when the same link is followed twice.
  const destination = hash => {
    const node = byId(hash.slice(1));
    return node && chapter.contains(node) ? node : null;
  };
  const reveal = hash => {
    const node = destination(hash);
    if (!node) return;
    chapter.open = true;
    if (node === chapter) title.focus({preventScroll:true});
    else if (node.hasAttribute('tabindex')) node.focus({preventScroll:true});
  };
  document.querySelectorAll('a[href="#methods"],a[href="#ink-filter"],.method-index a').forEach(link => {
    link.addEventListener('click', e => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      reveal(link.hash);
    });
  });
  window.addEventListener('hashchange', () => reveal(location.hash));
  title.addEventListener('click', () => {
    if (!chapter.open) requestAnimationFrame(() => {
      if (chapter.open && title.getBoundingClientRect().bottom > innerHeight * .45)
        title.scrollIntoView();
    });
  });
  close.hidden = false;
  close.addEventListener('click', () => {
    chapter.open = false;
    title.focus({preventScroll:true});
    title.scrollIntoView();
  });

  function choices(group, choose) {
    const buttons = [...group.querySelectorAll('button')];
    for (const button of buttons) {
      button.addEventListener('click', () => {
        for (const item of buttons) item.setAttribute('aria-pressed', String(button === item));
        choose(button);
      });
    }
    group.hidden = false;
  }
  const loopCaptions = {
    '0.048':byId('loop-caption').textContent,
    '0.12':'Watch the second loop. Its tip has begun to rise above the other three.',
    '0.20':'At about 0.20% the drawing is largely conjecture. The second loop now reaches higher than the last by about an eighth.',
    '0.23':'The second loop still rises highest. The Arris downstroke in the magnifying glass was written at this setting.',
    '0.35':'The pen reaches further to the right. The four loops still fit on a single line at the original point size.',
    '0.50':'At the far end of the dial, the second loop reaches almost twice as high as it did at 0.00%. The type size has stayed the same.'
  };
  choices(byId('loop-settings'), button => {
    byId('loop-level').textContent = button.textContent;
    byId('loop-letters').style.setProperty('--level',button.dataset.loop);
    byId('loop-caption').textContent = loopCaptions[button.dataset.loop];
  });

  // A point follows the recovered centre of the engraving in writing order.
  // This is a reading of the path, slowed at the two turns, not a timing record.
  const route = byId('k-route'), tip = byId('k-point');
  const slider = byId('trace-position'), play = byId('trace-play');
  const stage = byId('trace-stage');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stops = [
    [310,'The first hairline climbs to the top of the long loop.'],
    [614,'The tines spread under pressure on the way down.'],
    [679,'At the foot, the pen turns back through its own ink.'],
    [774,'A fine line leaves the stem and rises into the shoulder.'],
    [851,'The oval closes as the pen returns to the waist.'],
    [900,'A tiny clockwise curl is tucked inside the turn.'],
    [946,'The stroke narrows into the leg.'],
    [1000,'The last hairline leads into the next letter.']
  ];
  const sweep = byId('k-unfold'), outline = byId('k-outline');
  const startLabel = play.textContent;
  let length = 0, frame = 0, resume = false, edges;
  // Sweeping a constant-width mask along a hairline would reveal the later,
  // heavier pass too early. Form the two edges at each local pen width instead.
  function penEdges() {
    const widths = sweep.dataset.widths.split(' ').map(Number);
    const path = Array.from({length:769},(_,i) => route.getPointAtLength(i*length/768));
    const left = [], right = [];
    for (const [i,p] of path.entries()) {
      const a = path[i-1] || p, b = path[i+1] || p;
      const dx = b.x - a.x, dy = b.y - a.y;
      const j = Math.floor(i/3), t = i/3 - j;
      const width = widths[j]*(1-t) + (widths[j+1] || widths[j])*t;
      // Widths are tenths of a drawing unit. A small overlap is trimmed by the outline.
      const normal = (width/20 + .65)/Math.max(.01,Math.hypot(dx,dy));
      const point = sign => (p.x-sign*dy*normal).toFixed(1) + ',' + (p.y+sign*dx*normal).toFixed(1);
      left.push(point(1));
      right.push(point(-1));
    }
    return [left,right.reverse()];
  }
  function setSweep(position) {
    if (!edges) edges = penEdges();
    const n = Math.round(position*.768)+1;
    sweep.setAttribute('points', edges[0].slice(0,n).join(' ') + ' ' + edges[1].slice(-n).join(' '));
  }
  function trace(position,guideOnly=false) {
    if (!length) length = route.getTotalLength();
    if (!length) return;
    const distance = position * length / 1000;
    const p = route.getPointAtLength(distance);
    const tracing = !guideOnly && position !== 1000;
    outline.setAttribute('opacity',tracing ? '.18' : '1');
    sweep.setAttribute('display',tracing && position ? 'inline' : 'none');
    if (tracing && position) setSweep(position);
    tip.setAttribute('transform','translate(' + p.x + ' ' + p.y + ')');
    tip.removeAttribute('display');
    slider.value = position;
    slider.style.setProperty('--fill',position/10 + '%');
    const description = stops.find(([until]) => position <= until)[1];
    if (stage.textContent !== description) stage.textContent = description;
    slider.setAttribute('aria-valuetext',Math.round(position/10) + '% · ' + description);
  }
  function stopTrace(label) {
    cancelAnimationFrame(frame);
    frame = 0;
    resume = label === 'Resume';
    play.textContent = label;
  }
  const clock = [[0,0],[1320,310],[2610,614],[3600,679],[4390,774],[5090,851],[6050,900],[6430,946],[6900,1000]];
  function tween(value,axis) {
    const i = clock.findIndex((v,j) => j && v[axis] >= value);
    const a = clock[i-1], b = clock[i];
    return a[1-axis] + (b[1-axis]-a[1-axis]) * (value-a[axis]) / (b[axis]-a[axis]);
  }
  play.addEventListener('click', () => {
    if (frame) return stopTrace('Resume');
    if (reduced.matches) return;
    const offset = resume ? tween(slider.valueAsNumber,1) : 0;
    const start = performance.now() - offset;
    play.textContent = 'Pause';
    function move(now) {
      const t = Math.min(6900, Math.max(0,now-start));
      trace(Math.round(tween(t,0)));
      if (t < 6900) frame = requestAnimationFrame(move);
      else stopTrace('Replay');
    }
    frame = requestAnimationFrame(move);
  });
  slider.addEventListener('input', () => {
    stopTrace(slider.valueAsNumber === 1000 ? 'Replay' : 'Resume');
    trace(slider.valueAsNumber);
  });
  reduced.addEventListener('change', () => {
    stopTrace(startLabel);
    if (chapter.open) trace(slider.valueAsNumber,true);
  });
  slider.parentElement.hidden = false;

  // All four drawings share one crop of the same test letter.
  const pictures = [...chapter.querySelectorAll('.ink-stages img')];
  const first = pictures.map(img => img.alt);
  const captions = {
    o: byId('ink-detail').textContent,
    n: 'Follow the thin bridge between the two uprights of the n. The smooth model softens the corners. The final filter leaves a ragged edge.',
    m: 'Compare the three feet of the m. A single broad nib made all three, but the ink gathered differently at each turn.'
  };
  const stages = ['nib','paper','tone','grain'];
  choices(byId('ink-letters'), button => {
    const letter = button.dataset.letter;
    const descriptions = [
      'The clean footprint of a broad nib writing a Textura ' + letter + '.',
      'Ink gathering at the turns of the simulated ' + letter + '.',
      'Gentle gradients at the edges of the smooth model’s ' + letter + '.',
      'Fine variations along the strokes of the final filter’s ' + letter + '.'
    ];
    pictures.forEach((img,i) => {
      img.src = 'assets/methods/' + letter + '-' + stages[i] + '.webp';
      img.alt = letter === 'o' ? first[i] : descriptions[i];
    });
    byId('ink-detail').textContent = captions[letter];
  });

  // The large lens holds the downstroke at the last sample inside the pause.
  // Both views use the same TrueType edges, registered to the pen's clock.
  function showPause(ctx, progress, duration, draw) {
    const time = progress < .2 ? 183 * progress / .2 :
      progress < .55 ? 183 + 93 * (progress - .2) / .35 :
      276 + (duration - 276) * (progress - .55) / .45;
    const ink = '#24385f', tip = '#c43c25', line = '#a77b47';
    const circle = (x,y,r) => {
      ctx.beginPath();
      ctx.arc(x,y,r,0,Math.PI*2);
    };
    // The pen is at (185, -396) in the glyph. Both views centre on this point.
    function mark(x,y,scale,ms,accent) {
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(scale,scale);
      ctx.translate(-185,396);
      ctx.fillStyle = 'rgba(36,56,95,.10)';
      draw(duration);
      ctx.fillStyle = ink;
      draw(ms,accent);
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(101.58,135.63);
    ctx.lineTo(396.91,30.16);
    ctx.moveTo(101.58,188.37);
    ctx.lineTo(396.91,293.84);
    ctx.stroke();
    mark(111,162,.4,time,tip);
    circle(111,162,28);
    ctx.strokeStyle = '#c48548';
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(444,162,140);
    ctx.fillStyle = '#f9f2e0';
    ctx.fill();
    ctx.save();
    ctx.clip();
    mark(444,162,2,Math.min(time,276),tip);
    ctx.restore();
    circle(444,162,140);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  let ink, stroke;
  const paper = byId('drop-field');
  const pen = byId('pause-stroke');
  function drop(motion) {
    const w = paper.clientWidth, h = paper.clientHeight;
    ink.drop(w*.5,h*.5,{variant:1,angle:0,color:'#721636',size:h*.75,spray:false,motion});
  }
  chapter.addEventListener('toggle', () => {
    if (!chapter.open) {
      stopTrace(startLabel);
      if (destination(location.hash)) history.replaceState(history.state,'',location.pathname+location.search);
      ink?.destroy();
      ink = null;
      stroke?.destroy();
      stroke = null;
      return;
    }
    trace(slider.valueAsNumber,true);
    if (!ink && window.PromilleWetInk) {
      paper.parentElement.hidden = false;
      ink = window.PromilleWetInk.attach(paper,{maxMarks:1});
      drop(false);
    }
    if (!stroke && window.PromillePen) {
      pen.parentElement.hidden = false;
      stroke = window.PromillePen.mount(pen,{
        scene:'arris-t', viewBox:[0,0,620,340], drawStroke:showPause,
        autoplay:false, duration:4200
      });
    }
  });
  byId('pause-replay').addEventListener('click', () => stroke?.replay());
  byId('drop-replay').addEventListener('click', () => drop(true));
  reveal(location.hash);
})();
