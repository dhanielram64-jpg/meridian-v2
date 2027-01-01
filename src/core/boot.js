// §35 2c: an honest boot loader — only on a cold load whose real readiness is slow, driven by
// three real milestones, with a hard failsafe. No spinner, no fixed duration, no client-route loader.
export const bootFailsafe = 3500;

// pure helpers (smoke-tested)
export const bootShouldShow = (elapsed, ready, reduced) => elapsed >= 180 && !ready && !reduced;

export function bootProgress({ fonts = false, stage = false, route = false } = {}) {
  return Math.min(1, ((fonts ? 1 : 0) + (stage ? 1 : 0) + (route ? 1 : 0)) / 3);
}

export function bootLabel(p) {
  if (p >= 2 / 3 - 1e-9) return 'Ready';
  if (p >= 1 / 3 - 1e-9) return 'Winding the movement';
  return 'Setting the type';
}

export const bootState = {
  shown: false,
  milestones: { fonts: false, stage: false, route: false },
  progress: 0, startedAt: 0, readyAt: null, ms: null, failsafe: false,
  warm: { compiled: 0, ms: 0 }, // §35 2g.2 shader pre-compile (gl/router fills this)
};

const R = 52;
const C = 2 * Math.PI * R;

export function installBoot({ hold = false } = {}) {
  const q = new URLSearchParams(location.search);
  const held = hold || q.get('boot') === 'hold';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lite = reduced || navigator.connection?.saveData === true || document.documentElement.dataset.quality === 'low';
  const t0 = performance.now();
  bootState.startedAt = Math.round(t0);
  let el = null, arc = null, label = null, closed = false, failsafeTimer = 0;

  const prev = window.__meridianStats;
  window.__meridianStats = () => ({ ...(prev ? prev() : {}), boot: bootState });

  const draw = (p) => {
    if (!el) return;
    arc.style.strokeDashoffset = String(C * (1 - p));
    label.textContent = bootLabel(p);
  };
  const ready = () => bootState.milestones.fonts && bootState.milestones.stage && bootState.milestones.route;

  const show = (p) => {
    if (el || closed) return;
    bootState.shown = true;
    el = document.createElement('div');
    el.id = 'boot';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      `<div class="boot-core">` +
      `<svg class="boot-arc" viewBox="0 0 120 120" aria-hidden="true">` +
      `<circle class="boot-arc-track" cx="60" cy="60" r="${R}"/>` +
      `<circle class="boot-arc-fill" cx="60" cy="60" r="${R}" stroke-dasharray="${C.toFixed(1)}"/>` +
      `</svg><span class="boot-mark">MERIDIAN</span></div>` +
      `<span class="boot-label"></span>`;
    document.body.appendChild(el);
    arc = el.querySelector('.boot-arc-fill');
    label = el.querySelector('.boot-label');
    draw(p);
  };

  const skip = (e) => {
    if (e.type === 'keydown' && e.key !== 'Escape') return;
    if (el) leave(true);
  };
  const detach = () => {
    document.removeEventListener('keydown', skip);
    document.removeEventListener('click', skip, true);
  };
  const leave = (instant) => {
    if (closed) return;
    closed = true;
    clearTimeout(failsafeTimer);
    detach();
    if (!el) return;
    if (instant || lite) { el.remove(); el = null; return; }
    draw(1);
    el.classList.add('is-out'); // arc closes, field curtain rises 450ms
    setTimeout(() => { el?.remove(); el = null; }, 460);
  };
  const settle = () => {
    if (closed || held || bootState.readyAt != null || !ready()) return;
    const now = performance.now();
    bootState.readyAt = Math.round(now);
    bootState.ms = Math.round(now - t0);
    draw(1);
    leave(false);
  };

  const mark = (k) => {
    if (!(k in bootState.milestones) || bootState.milestones[k]) return;
    bootState.milestones[k] = true;
    if (held) return; // ?boot=hold freezes the frame at 0.66 for the screenshot
    bootState.progress = bootProgress(bootState.milestones);
    draw(bootState.progress);
    settle();
  };

  document.addEventListener('keydown', skip);
  document.addEventListener('click', skip, true);
  if (held) { bootState.progress = 0.66; show(0.66); return { mark, leave }; }
  if (!lite) {
    setTimeout(() => {
      if (bootShouldShow(performance.now() - t0, ready(), false)) show(bootState.progress);
    }, 180);
  }
  failsafeTimer = setTimeout(() => {
    if (closed || bootState.readyAt != null) return;
    bootState.failsafe = true;
    bootState.readyAt = Math.round(performance.now());
    bootState.ms = Math.round(performance.now() - t0);
    leave(true);
  }, bootFailsafe);
  return { mark, leave };
}
