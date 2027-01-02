import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp, smoothstep } from '../core/motion.js';
import { createCallouts } from '../ui/callouts.js';
import { createSuitFilm } from '../ui/suit-film.js';
import { SUIT, suitFrameAt } from '../config/suit.js';

// §36b beat 4 (The Suit) owns the last 1 - B4 of the scroll. Beats 0-3 keep their old share,
// so 0..B4 is the same 380vh the wrist world timeline was authored for (coda: 380vh -> 550vh).
const B4 = SUIT.beat4;
const STARTS = [0, 0.30 * B4, 0.60 * B4, 0.85 * B4, B4];
const CTA_V = B4 + SUIT.scrub[1] * (1 - B4); // the end card waits for the hero frame, not the scrub

// V2.19 Coda driver: local progress c 0..1 over .coda — beats, readout, CTA, world swap.
export function createCodaStory({ scroll, onActive, onProgress, getWorld, onPause3d }) {
  const root = document.querySelector('[data-coda]');
  if (!root) return { enable() {}, disable() {}, progress: () => 0, isActive: () => false };
  const html = document.documentElement;
  const beats = [...root.querySelectorAll('.coda-beat')];
  const beatsBox = root.querySelector('.coda-beats');
  const hud = root.querySelector('.coda-hud');
  const cta = root.querySelector('.coda-cta');
  const endCard = root.querySelector('[data-coda-end]');
  const suit = createSuitFilm({ scroll, root });
  const reduced = scroll.reduced;
  const motion = (window.__meridianMotion ||= {});
  const CODA_CALLOUTS = ['coda-case', 'coda-dial', 'coda-cal', 'coda-crystal'];
  const calloutLayer = document.querySelector('#showcase-callouts');
  let calloutIds = [];
  const callouts = createCallouts({
    layer: calloutLayer,
    items: [
      // §28b ronde 3: side is the part's own side of the exploded stack (case/cal right,
      // dial/crystal left), and the mobile pair keeps the approved case+dial (cap 2)
      { id: 'coda-case', side: 'right', priority: 4 },
      { id: 'coda-dial', side: 'left', priority: 3 },
      { id: 'coda-cal', side: 'right', priority: 2 },
      { id: 'coda-crystal', side: 'left', priority: 1 },
    ],
    getCamera: () => getWorld?.()?.getCamera?.() || null,
    getAnchors: () => getWorld?.()?.calloutAnchors?.() || {},
    // §28b ronde 3: the exploded stack's anchors sit behind neighbouring parts by design and the
    // idle sway made point-occlusion flap (CAL dropped at 1280/1920, 2 labels at 1024)
    getOccluders: () => [],
    getSilhouette: () => getWorld?.()?.calloutSilhouette?.() || null,
    active: () => calloutIds,
    maxVisible: () => (matchMedia('(max-width: 1023px), (orientation: portrait)').matches ? 2 : 4),
    safeRects: () => [
      root.querySelector('.coda-beat.is-active .ch-text'),
      hud,
      cta,
      document.querySelector('.site-head'),
    ],
    autoSide: true,
    wrapSafe: true,
    // §28b ronde 3: length first (short, parallel leaders) — the exploded stack's part boxes
    // overlap, so a depth-weighted score pushed labels to diagonals that crossed other leaders
    depthWeight: 2,
    maxLeader: (m) => (m ? 140 : 340),
    reduced,
  });
  CODA_CALLOUTS.forEach((id, i) => {
    const el = calloutLayer?.querySelector(`[data-callout="${id}"]`);
    if (el) el.style.transitionDelay = `${i * 55}ms`;
  });
  function setCodaCallouts(ids) {
    calloutIds = ids;
    callouts.setActive(ids);
  }
  let trigger = null, beat0Trigger = null, enabled = false, act = false, c = 0;
  let lastBeat = -1, lastRead = false, lastCta = false, lastPhase = '', lastFrame = -1;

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
    for (let k = 0; k < STARTS.length; k++) if (v >= STARTS[k]) i = k;
    showBeat(i);
    if (!reduced) {
      const ids = i === 0 && v > 0.015 && v < STARTS[1] - 0.002 ? CODA_CALLOUTS : [];
      if (ids.length !== calloutIds.length) setCodaCallouts(ids);
    }
    const read = v >= 0.60 * B4, ct = v >= CTA_V;
    if (read !== lastRead) { lastRead = read; hud.classList.toggle('is-on', read); }
    if (ct !== lastCta) {
      lastCta = ct;
      cta.classList.toggle('is-on', ct);
      beatsBox.classList.toggle('has-cta', ct);
    }
    // §35 2b.5 end card: scrub-linked — grows in over the last 8% of the coda, shrinks away on scroll up
    if (endCard) {
      const e = smoothstep(CTA_V, 1, v);
      endCard.style.opacity = e.toFixed(3);
      endCard.style.visibility = e > 0.01 ? 'visible' : 'hidden';
      endCard.style.transform = `scale(${(0.96 + 0.04 * e).toFixed(4)})`;
      endCard.style.setProperty('--coda-rule', e.toFixed(3));
      endCard.style.setProperty('--coda-dim', (e * 0.82).toFixed(3));
      endCard.style.pointerEvents = e > 0.6 ? 'auto' : 'none';
      endCard.setAttribute('aria-hidden', e > 0.6 ? 'false' : 'true');
      if (motion.coda == null) motion.coda = {};
      motion.coda.end = +e.toFixed(3);
    }
    // §36b beat 4: live 3D → crossfade → sequence scrub → hold. One direction; scroll back reverses.
    if (suit) {
      const q4 = clamp((v - B4) / (1 - B4));
      const [s0, s1] = SUIT.swap, e1 = SUIT.scrub[1];
      const ph = q4 < s0 ? '3d' : q4 < s1 ? 'swap' : q4 < e1 ? 'film' : 'film-hold';
      const k = clamp((q4 - s0) / (s1 - s0));
      const a = ph === '3d' ? 0 : ph === 'swap' ? smoothstep(0, 1, k) : 1;
      root.style.setProperty('--suit-a', a.toFixed(3));
      // the wash is the copy's backdrop before the sequence arrives: at full strength through the
      // 3d phase, then it eases as the frames take over (they carry their own cream field)
      root.style.setProperty('--suit-grade', (q4 < s0 ? 1 : smoothstep(0, s1, q4)).toFixed(3));
      root.style.setProperty('--suit-wipe', k.toFixed(3));
      root.style.setProperty('--suit-wipe-o', Math.sin(Math.PI * k).toFixed(3));
      if (ph !== lastPhase) { lastPhase = ph; root.dataset.codaPhase = ph; }
      const fi = suitFrameAt(q4, suit.state().n || SUIT.desktop.count);
      if (ph !== '3d' && fi !== lastFrame) { lastFrame = fi; root.dataset.suitFrame = String(fi); }
      suit.set(q4, ph, onPause3d);
    }
    // Keep the wrist world behind the CTA even while scrub progress lags behind the scroll end.
    if (trigger) setActive(!!trigger.isActive || ct);
    onProgress?.(v);
  }

  function setActive(on) {
    const next = !!on;
    if (!next) setCodaCallouts([]);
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
      suit?.enable();
      root.dataset.codaPhase = 'film-hold';
      callouts.start();
      beats.forEach((b) => { b.classList.add('is-active'); b.removeAttribute('aria-hidden'); });
      hud.classList.add('is-on');
      cta.classList.add('is-on');
      if (endCard) { endCard.style.opacity = '1'; endCard.style.visibility = 'visible'; endCard.style.setProperty('--coda-rule', '1'); endCard.style.setProperty('--coda-dim', '0.82'); endCard.setAttribute('aria-hidden', 'false'); }
      motion.coda = { ...(motion.coda || {}), end: 1 };
      trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (s) => setActive(!!s.isActive),
      });
      const beat0 = root.querySelector('.coda-beat[data-beat="0"]');
      if (beat0) {
        beat0Trigger = ScrollTrigger.create({
          trigger: beat0,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (s) => setCodaCallouts(s.isActive ? CODA_CALLOUTS : []),
        });
        const br = beat0.getBoundingClientRect();
        setCodaCallouts(br.bottom > 0 && br.top < innerHeight ? CODA_CALLOUTS : []);
      }
      setActive(!!trigger.isActive);
      onProgress?.(1);
      return;
    }
    callouts.start();
    suit?.enable();
    trigger = ScrollTrigger.create({
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (s) => apply(clamp(s.progress)),
      // at the very bottom the trigger sits on its end edge (progress 1, isActive false):
      // the coda is still the section on screen, so keep the wrist world behind the CTA
      onToggle: (s) => setActive(!!s.isActive || s.progress >= CTA_V),
      onRefresh: (s) => { apply(clamp(s.progress)); setActive(!!s.isActive || s.progress >= CTA_V); },
    });
    setActive(!!trigger.isActive || trigger.progress >= CTA_V);
    apply(clamp(trigger.progress));
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    trigger?.kill();
    trigger = null;
    beat0Trigger?.kill();
    beat0Trigger = null;
    setActive(false);
    suit?.disable();
    lastPhase = ''; lastFrame = -1;
    root.dataset.codaPhase = '3d';
    delete root.dataset.suitFrame;
    for (const k of ['--suit-a', '--suit-grade', '--suit-wipe', '--suit-wipe-o']) root.style.removeProperty(k);
    onPause3d?.(false);
    callouts.stop();
    hud.classList.remove('is-on');
    lastBeat = -1; lastRead = false; lastCta = false;
    beats.forEach((b) => b.classList.remove('is-active'));
    cta.classList.remove('is-on');
    beatsBox.classList.remove('has-cta');
  }

  return { enable, disable, progress: () => c, isActive: () => act };
}
