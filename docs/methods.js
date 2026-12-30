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
  document.querySelectorAll('a[href="#methods"],a[href="#ink-filter"],a[href="#filter-kit"]').forEach(link => {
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
    '0.20':'The second loop is about an eighth taller than the last.',
    '0.23':'The second loop is still the tallest. The joins are beginning to wander.',
    '0.35':'The pen reaches further to the right. The four loops still fit on a single line at the original point size.',
    '0.50':'The second loop is nearly twice as tall as it was at 0.0‰.'
  };
  const loop=byId('loop-letters');
  const setLoop=amount=>loop.style.setProperty('--level',PromilleScale.coordinate(+amount));
  setLoop(byId('loop-settings').querySelector('[aria-pressed=true]').dataset.loop);
  choices(byId('loop-settings'), button => {
    byId('loop-level').textContent = button.textContent;
    setLoop(button.dataset.loop);
    byId('loop-caption').textContent = loopCaptions[button.dataset.loop];
  });

  // All four drawings share one crop of the same test letter.
  const pictures = [...chapter.querySelectorAll('.ink-stages img')];
  const first = pictures.map(img => img.alt);
  const captions = {
    o: byId('ink-detail').textContent,
    n: 'The fine bridge between the two stems of the n has a ragged edge.',
    m: 'The same broad nib left three different pools of ink at the feet of the m.'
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

  chapter.addEventListener('toggle', () => {
    if (!chapter.open && destination(location.hash)) {
      history.replaceState(history.state,'',location.pathname+location.search);
    }
  });
  reveal(location.hash);
})();
