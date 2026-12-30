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
  document.querySelectorAll('a[href="#methods"],a[href="#ink-filter"]').forEach(link => {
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
  choices(byId('loop-settings'), button => {
    byId('loop-level').textContent = button.textContent;
    byId('loop-letters').style.setProperty('--level',button.dataset.loop);
  });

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
      if (destination(location.hash)) history.replaceState(history.state,'',location.pathname+location.search);
      ink?.destroy();
      ink = null;
      stroke?.destroy();
      stroke = null;
      return;
    }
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
