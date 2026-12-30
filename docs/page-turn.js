/* Horizontal page turns. Leave vertical scrolling and pinch zoom to the browser. */
const PromillePages = (() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = (n,length) => ((n % length) + length) % length;
  function swipe(surface, {move, turn, reset}) {
    let start, skipTap = false;
    function clear() {
      if (!start) return;
      const drag = start.drag;
      start = null;
      if (drag) reset?.();
    }
    surface.addEventListener('dragstart', event => event.preventDefault());
    surface.addEventListener('pointerdown', e => {
      if (!e.isPrimary) { clear(); return; }
      if (e.button || e.target.closest('button, input, a, select')) return;
      clear();
      skipTap = false;
      start = {id:e.pointerId, x:e.clientX, y:e.clientY, time:e.timeStamp, width:surface.clientWidth};
    });
    surface.addEventListener('pointermove', e => {
      if (!start || e.pointerId !== start.id) return;
      const x = e.clientX - start.x, y = e.clientY - start.y;
      if (!start.drag) {
        if (Math.max(Math.abs(x),Math.abs(y)) < 9) return;
        if (Math.abs(x) < Math.abs(y) * 1.24) { skipTap = true; clear(); return; }
        start.drag = skipTap = true;
        if (surface.hasPointerCapture && surface.isConnected) {
          try { surface.setPointerCapture(e.pointerId); } catch { /* The pointer has already left. */ }
        }
      }
      if (!reduced.matches) move?.(x, start.width);
    });
    surface.addEventListener('pointerup', e => {
      if (!start || start.id !== e.pointerId) return;
      const {x,y,width,time,drag} = start;
      start = null;
      const dx = e.clientX - x, dy = e.clientY - y;
      const distance = Math.abs(dx), quick = distance > 28 && distance > (e.timeStamp - time) * .45;
      if ((distance >= Math.min(78,width * .14) || quick) && distance > Math.abs(dy) * 1.24) {
        skipTap = true;
        turn(dx < 0 ? 1 : -1);
      } else if (drag) reset?.();
    });
    for (const type of ['pointercancel','lostpointercapture']) {
      surface.addEventListener(type, e => {
        // On touch, taking capture from a child releases its implicit capture.
        if (type === 'lostpointercapture' && e.target !== surface) return;
        if (start?.id === e.pointerId) clear();
      });
    }
    surface.addEventListener('pointerleave', e => {
      if (start?.id === e.pointerId && !start.drag) clear();
    });
    surface.addEventListener('click', e => {
      if (skipTap && e.detail) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      skipTap = false;
    }, true);
  }

  function keyIndex(key, i, count) {
    if (key === 'Home') return 0;
    if (key === 'End') return count - 1;
    if (key === 'ArrowLeft' || key === 'ArrowRight') return wrap(i + (key === 'ArrowLeft' ? -1 : 1), count);
    return -1;
  }

  function animate(el, frames, duration = 320) {
    if (reduced.matches || !el.animate) return;
    return el.animate(frames, {duration, easing:'cubic-bezier(.2,.75,.24,1)'});
  }

  // A short side-to-side motion for the ink proofs and the glyph pages.
  function browse(surface, change, target = surface) {
    let motion;
    function settle(direction) {
      motion?.cancel();
      const start = direction ? 'translateX(' + (direction * 10) + '%)' : target.style.transform;
      target.style.transform = '';
      motion = animate(target, [{transform:start,opacity:direction ? .55 : 1},{transform:'none',opacity:1}], 265);
    }
    swipe(surface, {
      move(x,w) {
        motion?.cancel();
        target.style.transform = 'translateX(' + 13 * Math.tanh(2.8*x/w) + '%)';
      },
      reset: () => settle(0),
      turn(direction) {
        target.style.transform = '';
        change(direction);
        settle(direction);
      }
    });
    return settle;
  }
  return {wrap,swipe,keyIndex,animate,browse};
})();
