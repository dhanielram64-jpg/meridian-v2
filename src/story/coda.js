import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp } from '../core/motion.js';

const STARTS = [0, 0.30, 0.60, 0.85];

// V2.19 Coda driver: local progress c 0..1 over .coda — beats, readout, CTA, world swap.
export function createCodaStory({ scroll, onActive, onProgress }) {
  const root = document.querySelector('[data-coda]');
  if (!root) return { enable() {}, disable() {}, progress: () => 0, isActive: () => false };
  const html = document.documentElement;
  const beats = [...root.querySelectorAll('.coda-beat')];
  const beatsBox = root.querySelector('.coda-beats');
  const hud = root.querySelector('.coda-hud');
  const cta = root.querySelector('.coda-cta');
  const reduced = scroll.reduced;
  let trigger = null, enabled = false, act = false, c = 0;
  let lastBeat = -1, lastRead = false, lastCta = false;

  function showBeat(i) {
    if (i === lastBeat) return;
    lastBeat = i;
    beats.forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      b.setAttribute('aria-hidden', k === i ? 'false' : 'true');
    });
  }

  function apply(v) {
    c = v;
    let i = 0;
    for (let k = 0; k < 4; k++) if (v >= STARTS[k]) i = k;
    showBeat(i);
    const read = v >= 0.60, ct = v >= 0.92;
    if (read !== lastRead) { lastRead = read; hud.classList.toggle('is-on', read); }
    if (ct !== lastCta) {
      lastCta = ct;
      cta.classList.toggle('is-on', ct);
      beatsBox.classList.toggle('has-cta', ct);
    }
    // Keep the wrist world behind the CTA even while scrub progress lags behind the scroll end.
    if (trigger) setActive(!!trigger.isActive || ct);
    onProgress?.(v);
  }

  function setActive(on) {
    const next = !!on;
    html.classList.toggle('is-coda', next);
    hud.classList.toggle('is-hidden', !next);
    if (act === next) return;
    act = next;
    onActive?.(next);
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    if (reduced) {
      beats.forEach((b) => { b.classList.add('is-active'); b.removeAttribute('aria-hidden'); });
      hud.classList.add('is-on');
      cta.classList.add('is-on');
      trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (s) => setActive(!!s.isActive),
      });
      setActive(!!trigger.isActive);
      onProgress?.(1);
      return;
    }
    trigger = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (s) => apply(clamp(s.progress)),
      // at the very bottom the trigger sits on its end edge (progress 1, isActive false):
      // the coda is still the section on screen, so keep the wrist world behind the CTA
      onToggle: (s) => setActive(!!s.isActive || s.progress >= 0.92),
      onRefresh: (s) => { apply(clamp(s.progress)); setActive(!!s.isActive || s.progress >= 0.92); },
    });
    setActive(!!trigger.isActive || trigger.progress >= 0.92);
    apply(clamp(trigger.progress));
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    trigger?.kill();
    trigger = null;
    setActive(false);
    hud.classList.remove('is-on');
    lastBeat = -1; lastRead = false; lastCta = false;
    beats.forEach((b) => b.classList.remove('is-active'));
    cta.classList.remove('is-on');
    beatsBox.classList.remove('has-cta');
  }

  return { enable, disable, progress: () => c, isActive: () => act };
}
