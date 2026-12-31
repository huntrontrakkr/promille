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
  const loop=byId('loop-letters');
  const setLoop=amount=>loop.style.setProperty('--level',PromilleScale.coordinate(+amount));
  setLoop(byId('loop-settings').querySelector('[aria-pressed=true]').dataset.loop);
  choices(byId('loop-settings'), button => {
    byId('loop-level').textContent = button.textContent;
    setLoop(button.dataset.loop);
  });

  // All four drawings share one crop of the same test letter.
  const pictures = [...chapter.querySelectorAll('.ink-stages img')];
  const first = pictures.map(img => img.alt);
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
  });

  chapter.addEventListener('toggle', () => {
    if (!chapter.open && destination(location.hash)) {
      history.replaceState(history.state,'',location.pathname+location.search);
    }
  });
  reveal(location.hash);
})();
