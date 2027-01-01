import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { MODELS, TURNS, chapterRange, TEASER_OFFSET, INTRO_END, FINALE_START, DISSOLVE_FX, buildShowcaseQuery, chapterFromProgress } from '../config/showcase.js';
import { applyTheme, lerpTheme, fadeTheme, THEMES } from '../core/theme.js';
import { clamp, smoothstep, cssMs } from '../core/motion.js';
import { setSelected } from '../core/session.js';
import { createCallouts } from '../ui/callouts.js';
import { mechAt } from '../gl/mech.js';

const pad3 = (n) => String(Math.round(n)).padStart(3, '0');

// DOM-side director for the Showcase story: chapters, themes, HUD, rail, intertitle.
export function createShowcaseStory({ scroll, onProgress, getWorld }) {
  const root = document.querySelector('.view--showcase');
  const story = root?.querySelector('.story');
  const intertitle = root?.querySelector('.intertitle');
  const hud = root?.querySelector('.hud');
  const rail = root?.querySelector('.rail');
  const chapters = new Map();
  root?.querySelectorAll('.chapter').forEach((el) => chapters.set(el.dataset.chapter, el));
  const railBtns = rail ? [...rail.querySelectorAll('[data-model-go]')] : [];
  const hudNum = hud?.querySelector('[data-hud-num]');
  const hudName = hud?.querySelector('[data-hud-name]');
  const hudReadout = hud?.querySelector('[data-hud-readout]');
  const hudCh = hud?.querySelector('[data-hud-ch]');
  const html = document.documentElement;
  // §35 2g: the chapter 3 control row (x-ray) + shareable progress
  const xrayBtn = root?.querySelector('[data-xray]');
  const xrayLabel = xrayBtn?.querySelector('[data-xray-label]');
  function setXrayUi(on) {
    if (!xrayBtn) return;
    xrayBtn.setAttribute('aria-pressed', String(on));
    if (xrayLabel) xrayLabel.textContent = on ? 'Close X-ray' : 'X-ray case';
  }
  xrayBtn?.addEventListener('click', () => {
    const on = xrayBtn.getAttribute('aria-pressed') !== 'true';
    setXrayUi(on);
    getWorld?.()?.setXray?.(on);
  });
  let urlTok = 0, pendingUrl = '';
  function syncUrl() {
    const link = chapterFromProgress(lastP);
    dm().deepLink = link;
    const want = link ? `/${buildShowcaseQuery(link)}` : '/';
    if (want === pendingUrl || want === location.pathname + location.search) return;
    pendingUrl = want;
    clearTimeout(urlTok);
    urlTok = setTimeout(() => {
      pendingUrl = '';
      if (location.pathname !== '/' || html.classList.contains('is-transitioning')) return;
      const a = document.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      if (location.pathname + location.search === want) return;
      history.replaceState({ key: 'showcase' }, '', want);
    }, 350);
  }
  const CALLOUT_IDS = new Set(['origin-3', 'depth-2', 'orbit-3', 'split-3', 'veil-3']);
  let activeCallout = null;
  let activeCalloutSet = new Set();
  const callouts = createCallouts({
    layer: document.querySelector('#showcase-callouts'),
    items: [...CALLOUT_IDS].map((id) => ({ id, priority: 1 })),
    getCamera: () => getWorld?.()?.getCamera?.() || null,
    getAnchors: () => {
      const w = getWorld?.();
      if (w && activeCallout) w.setCalloutTarget?.(activeCallout);
      return w?.calloutAnchors?.() || {};
    },
    getOccluders: () => getWorld?.()?.calloutOccluders?.() || [],
    getSilhouette: () => getWorld?.()?.calloutSilhouette?.() || null,
    active: () => activeCalloutSet,
    maxVisible: () => 1,
    reduced: scroll.reduced,
    safeRects: () => [
      root?.querySelector('.chapter.is-active .ch-text'),
      hud,
      rail,
      root?.querySelector('.intertitle'),
      document.querySelector('.site-head'),
    ],
  });
  function setCalloutChapter(chapterId) {
    const id = CALLOUT_IDS.has(chapterId) ? chapterId : null;
    if (id === activeCallout) return;
    activeCallout = id;
    activeCalloutSet = id ? new Set([id]) : new Set();
    callouts.setActive(activeCalloutSet);
    if (!id) getWorld?.()?.setCalloutTarget?.(null);
  }
  let trigger = null;
  let enabled = false;
  let lastChapter = null;
  let lastP = 0;
  let snap = true;
  const chaptersEl = story?.querySelector('.chapters');
  const dm = () => (window.__meridianMotion ||= { active: 0, peak: 0, lastRoute: null });
  dm().dissolve = Object.entries(DISSOLVE_FX).map(([pair, f]) => ({ pair, mode: f.mode, swirl: f.swirl, additive: f.additive }));
  let lastModel = -1;
  let lastTheme = '';
  let lastIt = '';
  let lastReadout = '';

  function activeChapterAt(p) {
    if (p < INTRO_END) return 'intro';
    if (p >= FINALE_START) return 'finale';
    for (let i = 0; i < MODELS.length; i++) {
      for (let c = 0; c < 4; c++) {
        const [a, b] = chapterRange(i, c);
        if (p >= a && p < b) return `${MODELS[i].id}-${c + 1}`;
      }
    }
    return null;
  }

  function modelAt(p) {
    for (let i = 0; i < MODELS.length; i++) {
      if (p >= MODELS[i].start && p < MODELS[i].end) return i;
    }
    for (const t of TURNS) {
      if (p >= t.start && p < t.end) return p < (t.start + t.end) / 2 ? t.from : t.to;
    }
    if (p >= FINALE_START) return -1; // finale: all together
    return 0;
  }

  function setChapter(id) {
    if (id === lastChapter) return;
    const from = lastChapter;
    for (const [key, el] of chapters) {
      const on = key === id;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', on ? 'false' : 'true');
    }
    lastChapter = id;
    // §35 2g.4: the x-ray control exists only while the exploded chapter is on screen
    const ch3 = /-3$/.test(id || '');
    if (xrayBtn) xrayBtn.hidden = !ch3;
    if (!ch3) { setXrayUi(false); getWorld?.()?.setXray?.(false); }
    // §35 2b.2: handoff progress (0..1) for the audit; a jump snaps straight to 1
    dm().chapter = { from, to: id, p: snap ? 1 : 0, t0: performance.now(), ms: scroll.reduced ? 120 : 420 };
    // §32.4 Collection Index scroll-spy reads the same chapter id.
    window.dispatchEvent(new CustomEvent('meridian:chapter', { detail: id }));
  }

  function themeAt(p) {
    if (p >= FINALE_START) return 'finale';
    for (const t of TURNS) {
      if (p >= t.start && p < t.end) {
        const k = (p - t.start) / (t.end - t.start);
        return k < 0.5 ? MODELS[t.from].theme : MODELS[t.to].theme;
      }
    }
    const i = modelAt(p);
    return i >= 0 ? MODELS[i].theme : 'origin';
  }

  // §35 2e.4: inside a turn the theme is scrubbed from progress — no time-based snap at
  // t=0.5, the crossfade peak sits on the dissolve's own midpoint
  function themeScrub(p) {
    for (let i = 0; i < TURNS.length; i++) {
      const t = TURNS[i];
      if (p < t.start || p >= t.end) continue;
      const k = (p - t.start) / (t.end - t.start);
      const from = MODELS[t.from].theme, to = MODELS[t.to].theme;
      const m = scroll.reduced ? (k < 0.5 ? 0 : 1) : smoothstep(0.12, 0.88, k);
      document.documentElement.dataset.theme = k < 0.5 ? from : to;
      lerpTheme(from, to, m);
      dm().themeMix = +m.toFixed(3);
      lastTheme = to;
      return true;
    }
    return false;
  }

  // §35 2b.1: crossfade the five colour vars over --dur-scene (starts at the middle of the
  // dissolve, ends with it); a jump or reduced motion applies the theme at once.
  function setThemeFor(p) {
    if (themeScrub(p)) return;
    const key = themeAt(p);
    // the route swap applies the route's own theme, so the local `lastTheme` can desync from
    // what is actually on screen (returning to /showcase applied 'origin' while lastTheme
    // was still 'veil' → the early return left the page on the wrong theme)
    const onScreen = document.documentElement.dataset.theme || null;
    if (key === lastTheme && key === onScreen) return;
    const from = onScreen || lastTheme || key;
    const first = lastTheme === null && snap;
    lastTheme = key;
    if (first || snap || scroll.reduced) {
      applyTheme(key);
      dm().themeMix = 1;
      return;
    }
    document.documentElement.dataset.theme = key;
    dm().themeMix = 0;
    fadeTheme(from, key, cssMs('--dur-scene', 560), (m) => { dm().themeMix = m; });
  }

  function setIntertitle(p) {
    for (let i = 0; i < TURNS.length; i++) {
      const t = TURNS[i];
      if (p >= t.start && p < t.end) {
        const k = (p - t.start) / (t.end - t.start);
        const next = MODELS[t.to];
        const sig = `turn${i}`;
        if (sig !== lastIt) {
          lastIt = sig;
          intertitle.querySelector('.it-kicker').textContent = `${next.num} / 05`;
          intertitle.querySelector('.it-name').textContent = next.name.toUpperCase();
          intertitle.querySelector('.it-line').textContent = t.line;
        }
        const op = smoothstep(0.02, 0.08, k) * (1 - smoothstep(0.92, 0.98, k)); // full strength across the whole turn
        intertitle.style.opacity = op.toFixed(3);
        intertitle.style.setProperty('--it', k.toFixed(3));
        intertitle.classList.toggle('is-on', op > 0.01);
        return;
      }
    }
    if (lastIt !== '') {
      lastIt = '';
      intertitle.style.opacity = '0';
      intertitle.classList.remove('is-on');
    }
  }

  function setHud(p, chapterId, modelIdx) {
    const m = modelIdx >= 0 ? MODELS[modelIdx] : null;
    if (hud) {
      hud.classList.toggle('is-hidden', !m || chapterId === 'intro' || chapterId === 'finale');
      if (m) {
        if (hudNum) hudNum.textContent = m.num;
        if (hudName) hudName.textContent = m.name.toUpperCase();
        const chN = /^[a-z]+-([1-4])$/.test(chapterId || '') ? Number(chapterId.slice(-1)) : 0;
        if (hudCh && chN) hudCh.textContent = `CH 0${chN} / 04`;
      }
      // readout: only chapters that declare one
      let text = '';
      const el = chapterId ? chapters.get(chapterId)?.querySelector('[data-readout]') : null;
      if (el && modelIdx >= 0) {
        const raw = el.dataset.readout;
        const [a, b] = chapterId ? chapterRange(modelIdx, Number(el.dataset.ch) - 1) : [0, 1];
        const q = clamp((p - a) / (b - a));
        if (raw === 'BEZEL') text = `BEZEL ${pad3(mechAt(MODELS[modelIdx].id, Number(el.dataset.ch), q).bezelDeg)}°`;
        else if (raw === 'DEPTH') text = `DEPTH ${(300 * q).toFixed(1).padStart(5, '0')} M`;
        else if (raw === 'LUNAR') text = `LUNAR CYCLE ${(29.5 * (1 - q)).toFixed(1).padStart(4, '0')} / 29.5 D`;
        else if (raw === 'CHRONO') {
          const sec = modelIdx === 3 && chapterId === 'split-4' ? 30.0 * Math.sin(Math.PI * clamp((p - a) / (b - a))) * 0.0 + 30 * (modelIdx === 3 ? clamp((p - a) / (b - a)) : 0) : 0;
          const s = Math.min(30 * 60, Math.round(sec * 10)) / 10;
          text = `CHRONO ${pad3(Math.floor(s / 60))}:${String(Math.floor(s % 60)).padStart(2, '0')}.${Math.floor((s * 10) % 10)}`;
        } else text = raw;
      }
      if (hudReadout && text !== lastReadout) {
        lastReadout = text;
        hudReadout.textContent = text;
        hudReadout.classList.toggle('is-on', !!text);
      }
    }
    if (rail) {
      const hide = !m || chapterId === 'intro' || chapterId === 'finale';
      rail.classList.toggle('is-hidden', hide);
      railBtns.forEach((b, i) => {
        const on = i === modelIdx && !hide;
        b.classList.toggle('is-active', on);
        if (on) b.setAttribute('aria-current', 'true');
        else b.removeAttribute('aria-current');
      });
    }
  }

  function onUpdate(self) {
    const p = clamp(self.progress);
    snap = lastP === 0 ? true : Math.abs(p - lastP) > 0.12;
    if (chaptersEl && p !== lastP) chaptersEl.dataset.dir = p > lastP ? 'down' : 'up';
    lastP = p;
    const modelIdx = modelAt(p);
    const chapterId = activeChapterAt(p);
    if (modelIdx >= 0 && chapterId && chapterId !== 'intro' && chapterId !== 'finale') {
      setSelected(MODELS[modelIdx].id);
    }
    setChapter(chapterId);
    const ch = dm().chapter;
    if (ch && ch.p < 1 && chapterId === ch.to) ch.p = snap ? 1 : clamp((performance.now() - ch.t0) / ch.ms);
    setThemeFor(p);
    setIntertitle(p);
    setHud(p, chapterId, modelIdx);
    setCalloutChapter(chapterId);
    syncUrl();
    onProgress?.(p);
  }

  function scrollToP(p, { immediate = false } = {}) {
    const top = story.offsetTop + p * (story.offsetHeight - window.innerHeight);
    if (immediate || scroll.reduced) {
      scroll.scrollTo(top, { immediate: true });
      window.scrollTo(0, top); // also applies while Lenis is stopped mid-route swap
      ScrollTrigger.update();
      return;
    }
    scroll.scrollTo(top, {
      duration: 1.0,
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    });
  }

  function scrollToModel(i, opts) {
    if (!story || !MODELS[i]) return;
    scrollToP(MODELS[i].start + 0.02, opts);
  }

  // §29 deep link: land on a single chapter (1..4) instead of the top of the model segment.
  function scrollToChapter(modelId, ch = 1) {
    const i = MODELS.findIndex((m) => m.id === modelId);
    if (!story || i < 0) return false;
    const n = clamp(Math.round(ch), 1, 4);
    const [a, b] = chapterRange(i, n - 1);
    const p = n === 1 ? MODELS[i].start + 0.02 : (a + b) / 2;
    scrollToP(p, { immediate: true });
    // §35 2g fix: enable() refreshes the trigger on the next frame and re-measures the page;
    // re-assert the jump once so a reloaded deep link never lands back at the top
    requestAnimationFrame(() => scrollToP(p, { immediate: true }));
    return true;
  }

  // keyboard clicks (detail 0) only: pointer taps are handled on rail pointerup because
  // setPointerCapture retargets the click to the rail itself (V2.20).
  railBtns.forEach((b) => b.addEventListener('click', (e) => {
    if (e.detail !== 0) return;
    scrollToModel(Number(b.dataset.modelGo));
  }));
  if (rail) {
    // drag / swipe rail: snap one model per 1/5 of rail width
    let sx = 0, sw = 1, startIdx = 0, dragging = false, moved = false, tapBtn = null;
    rail.addEventListener('pointerdown', (e) => {
      dragging = true; moved = false; sx = e.clientX; sw = rail.getBoundingClientRect().width;
      startIdx = Math.max(0, railBtns.findIndex((b) => b.classList.contains('is-active')));
      tapBtn = e.target.closest('[data-model-go]');
      rail.setPointerCapture?.(e.pointerId);
    });
    rail.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 10) moved = true;
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      if (!moved) {
        if (tapBtn) scrollToModel(Number(tapBtn.dataset.modelGo));
        tapBtn = null;
        return;
      }
      tapBtn = null;
      const dx = e.clientX - sx;
      const steps = Math.round((-dx / sw) * railBtns.length) || Math.sign(-dx) || 0;
      const target = clamp(startIdx + steps, 0, MODELS.length - 1);
      scrollToModel(target);
    };
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointercancel', () => { dragging = false; tapBtn = null; });
  }

  function enable() {
    if (enabled) return;
    enabled = true;
    lastChapter = null; lastModel = -1; lastTheme = ''; lastIt = ''; lastReadout = ''; pendingUrl = '';
    activeCallout = null; activeCalloutSet = new Set(); callouts.setActive([]);
    callouts.start();
    trigger = ScrollTrigger.create({
      trigger: story,
      start: 'top top',
      end: 'bottom bottom',
      scrub: scroll.reduced ? true : 0.5,
      onUpdate,
      onRefresh: onUpdate,
    });
    onUpdate(trigger);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }
  function disable() {
    if (!enabled) return;
    enabled = false;
    trigger?.kill();
    trigger = null;
    clearTimeout(urlTok);
    callouts.stop();
    activeCallout = null; activeCalloutSet = new Set();
    getWorld?.()?.setCalloutTarget?.(null);
  }

  return { enable, disable, scrollToModel, scrollToChapter, setProgress(p) { onProgress?.(clamp(p)); }, get progress() { return trigger ? clamp(trigger.progress) : 0; } };
}
