import { clockNow } from '../core/horology.js';

// §33 Lost time: the 404 keeps a live local clock (horology §29) and a "Wind the watch" button
// that runs the second hand to the next second, then hands you back to the collection.
export function initLost() {
  const clock = document.querySelector('[data-lost-clock]');
  if (!clock) return;
  const timeEl = clock.querySelector('[data-lost-time]');
  const hh = clock.querySelector('[data-lost-h]');
  const mm = clock.querySelector('[data-lost-m]');
  const ss = clock.querySelector('[data-lost-s]');
  const wind = clock.querySelector('[data-lost-wind]');
  const status = clock.querySelector('[data-lost-wind-status]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;
  let raf = 0;
  let winding = false;

  function draw(sec) {
    const h = Math.floor(sec / 3600) % 24;
    const m = Math.floor(sec / 60) % 60;
    const s = sec % 60;
    timeEl.textContent = [h, m, Math.floor(s)].map((v) => String(v).padStart(2, '0')).join(':');
    hh.setAttribute('transform', `rotate(${((h % 12) * 30 + m * 0.5).toFixed(2)} 60 60)`);
    mm.setAttribute('transform', `rotate(${(m * 6 + s * 0.1).toFixed(2)} 60 60)`);
    ss.setAttribute('transform', `rotate(${(s * 6).toFixed(2)} 60 60)`);
  }

  function stop() {
    clearInterval(timer);
    timer = 0;
    cancelAnimationFrame(raf);
    raf = 0;
    winding = false;
  }

  function start() {
    stop();
    draw(clockNow());
    if (!reduced.matches) timer = setInterval(() => { if (!winding) draw(clockNow()); }, 1000);
  }

  wind?.addEventListener('click', () => {
    status.textContent = '';
    if (reduced.matches || winding) {
      draw(clockNow());
      status.textContent = 'Still ticking. Head back →';
      return;
    }
    winding = true;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 1000);
      const sec = clockNow();
      draw(sec);
      // one full turn of the second hand while the real second comes round
      ss.setAttribute('transform', `rotate(${(sec * 6 + k * 360).toFixed(2)} 60 60)`);
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        winding = false;
        draw(clockNow());
        status.textContent = 'Still ticking. Head back →';
      }
    };
    raf = requestAnimationFrame(step);
  });

  window.addEventListener('meridian:route', (e) => {
    if (e.detail?.key === 'lost') start();
    else stop();
  });
  if (document.body.dataset.view === 'lost') start();
}
