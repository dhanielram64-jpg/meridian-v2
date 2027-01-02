// Audit V2 #4 lab runner (GitHub Actions): Showcase / Coda / Atelier / Studio × 7 viewports.
// Writes audit-out/shots.jsonl + watch-only JPEGs (+ full-UI JPEGs for a few ids).
// env: AUDIT_URL (default http://127.0.0.1:4173), AUDIT_OUT (default audit-out), AUDIT_VPS (subset), AUDIT_CDP (attach instead of launch).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { THEMES, accentOn } from '../../src/core/theme.js';
import { MODELS as SHOW_MODELS, chapterRange, TURNS, FINALE_START } from '../../src/config/showcase.js';
import { STUDIO, byId, defaultVariant, money, priceOf } from '../../src/config/models.js';
import { SPECS } from '../../src/config/specs.js';

// §32 expectations derived from the same config the pages read (never re-typed copy).
const FINALE_EXPECT = SHOW_MODELS.map((mm) => {
  const m = byId(mm.id);
  return `${m.num} ${m.name} — from ${money(priceOf(m, defaultVariant(m)))}`;
});
const INDEX_EXPECT = SHOW_MODELS.map((mm) => {
  const m = byId(mm.id);
  const sp = SPECS[mm.id];
  return {
    id: mm.id,
    name: m.name,
    price: `from ${money(priceOf(m, defaultVariant(m)))}`,
    specs: `Cal. ${sp.calibre} · ${sp.jewels} jewels · ${sp.vph.toLocaleString('en-US')} vph · ${sp.reserve} h reserve · ${sp.water}`,
  };
});

const URL = (process.env.AUDIT_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const OUT = process.env.AUDIT_OUT || 'audit-out';
// AUDIT_GATES: all (default) | base (shots + gates 1-8 + P3) | base2 (gates 9-12) | new (gates 13-16)
// §30 ronde 2: d1440 base crossed the 15m limit, so gates 9-12 get their own shard
const PART = (process.env.AUDIT_GATES || 'all').trim();
const NEW = PART === 'all' || PART === 'new';
const BASE = PART === 'all' || PART === 'base';
const BASE2 = PART === 'all' || PART === 'base2';
fs.mkdirSync(OUT, { recursive: true });

const VPS = [
  [375, 812, 'p375'], [412, 915, 'p412'], [768, 1024, 't768'], [1024, 768, 'l1024'],
  [1280, 800, 'l1280'], [1440, 900, 'd1440'], [1920, 1080, 'd1920'],
].filter((v) => !process.env.AUDIT_VPS || process.env.AUDIT_VPS.split(',').includes(v[2]));

const SHOWCASE = [
  [0.020, 'intro', null], [0.062, 'origin-1', null], [0.102, 'origin-2', null], [0.144, 'origin-3', null], [0.184, 'origin-4', null],
  [0.215, null, 'DEPTH'], [0.248, 'depth-1', null], [0.288, 'depth-2', null], [0.328, 'depth-3', null], [0.368, 'depth-4', null],
  [0.401, null, 'ORBIT'], [0.434, 'orbit-1', null], [0.474, 'orbit-2', null], [0.514, 'orbit-3', null], [0.554, 'orbit-4', null],
  [0.587, null, 'SPLIT'], [0.620, 'split-1', null], [0.660, 'split-2', null], [0.700, 'split-3', null], [0.740, 'split-4', null],
  [0.773, null, 'VEIL'], [0.806, 'veil-1', null], [0.846, 'veil-2', null], [0.886, 'veil-3', null], [0.926, 'veil-4', null],
  [0.975, 'finale', null],
];
// §36b ronde 1: STARTS = [0, .2073, .4145, .5873, .6909] — one probe per beat (beat 2 and beat 3
// had none; the old 0.72/0.93 pair were both beat 4) and beat 4 measured in its film phase
// (q4 .353); the hold is measured by g28.
const CODA = [[0.14, 'coda-0'], [0.31, 'coda-1'], [0.50, 'coda-2'], [0.64, 'coda-3'], [0.80, 'coda-4']];
const ATELIER = [
  [0.02, 'at-hero'], [0.12, 'at-01'], [0.26, 'at-02'], [0.41, 'at-03'], [0.55, 'at-04'], [0.70, 'at-05'], [0.82, 'at-06'],
  [0.8925, 'at-e0'], [0.9079, 'at-e1'], [0.9238, 'at-e2'], [0.9396, 'at-e3'], [0.9554, 'at-e4'], [0.9692, 'at-e5'], [0.985, 'at-e6'],
];
const FULL_UI = new Set(['intro', 'finale', 'coda-0', 'coda-4', 'studio', 'at-01', 'at-02', 'at-03', 'at-04', 'at-05', 'at-e5', 'origin-3']);
const RAIL_VPS = new Set(['p375', 'p412']);

const HIDE_SHOW = '.site-head,.hud,.rail,.intertitle > *,.skip-link,.chapter,.ghost,.site-foot,.coda,.coda-hud,.coda-cta,.coda-end,.coda-poster,.tray-panel,.tray-scrim,.index-overlay,.hero,.hero--studio,.studio-side,.studio-viewer,.studio-hotspots,.studio-card,.studio-hud,.studio-chrono,.loupe,.studio-fallback,.view--atelier,.view--lost,.callout-layer,.callout-layer *{visibility:hidden !important}';
// §36b ronde 1: HIDE_SHOW carried .coda, which took the canvas, the still, .coda-grade and the wash
// with it — every coda shot measured a bare wrist (or an empty field). The coda probe hides the copy
// and the chrome only; the stage it sits on stays.
// §36b ronde 2: the extra selector must live INSIDE the one selector list — appending
// ',.coda-beat .ch-text > *{...}' after the closing brace made a rule whose prelude starts with ','
// (invalid → dropped), so the copy stayed in the watch shot and hideOk was false everywhere.
const CODA_HIDE = (HIDE_SHOW.replace('.coda,', '').replace('.chapter,', '')
  .replace('{visibility:hidden !important}', ',.coda-beat .ch-text > *{visibility:hidden !important}'));
// the atelier copy goes but its .ch-text plate (background + halo) stays: that plate IS the real
// backdrop of the text, hiding it would photograph the bench/shadow scenery behind it.
const HIDE_AT = '.site-head,.hud,.rail,.intertitle > *,.skip-link,.ghost,.at-ghost,.site-foot,.tray-panel,.tray-scrim,.index-overlay,.view--atelier .chapter .ch-text > *,.view--atelier .chapter .ch-num,.view--atelier .chapter .ch-text::before,.view--atelier .chapter .kicker::after,.hud--atelier,.at-readout,.at-labels,.callout-layer,.story--other{visibility:hidden !important}';
const HIDE_ST = '.site-head,.hud,.rail,.skip-link,.site-foot,.tray-panel,.tray-scrim,.index-overlay,.studio-hotspots,.studio-card,.studio-side,.hero--studio,.studio-viewer-hint,.studio-hud,.studio-modes,.studio-chrono,.studio-fit,.loupe,.callout-layer,.callout-layer *{visibility:hidden !important}';

const browser = process.env.AUDIT_CDP
  ? await chromium.connectOverCDP(process.env.AUDIT_CDP, { timeout: 20000 })
  : await chromium.launch({
      headless: true,
      // headless pages that are not "visible" get their rAF throttled: a 560ms theme fade then
      // jumps 0 → 1 in one tick and a 700ms fly timeline finishes before the probe can seek
      args: [
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage',
        '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
        '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling',
      ],
    });

const jsonl = path.join(OUT, 'shots.jsonl');
fs.writeFileSync(jsonl, '');
const emit = (row) => fs.appendFileSync(jsonl, JSON.stringify(row) + '\n');

async function waitGl(page) {
  await page.waitForFunction(() => document.documentElement.classList.contains('has-gl') || document.documentElement.classList.contains('no-gl'), null, { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(1500);
}

// overlap% / min contrast of a rect, read straight off the JPEG (same math as analyze.py), used only to
// decide whether a shot is worth retaking — the report is still recomputed from the files by analyze.py.
const probe = (page, b64, rect, color) => page.evaluate(async ({ url, rect, color }) => {
  try {
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const px = (x, y) => (y * c.width + x) * 4;
    const ch = [[], [], []];
    for (let y = rect.t; y < rect.b; y += 4) for (let x = rect.l; x < rect.r; x += 4) { const i = px(x, y); for (let k = 0; k < 3; k++) ch[k].push(d[i + k]); }
    if (!ch[0].length) return null;
    const med = ch.map((a) => { a.sort((p, q) => p - q); return a[a.length >> 1]; });
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const L = (r, g2, b) => 0.2126 * lin(r) + 0.7152 * lin(g2) + 0.0722 * lin(b);
    const m = (color || '').match(/[\d.]+/g) || [0, 0, 0];
    const Lt = L(+m[0], +m[1], +m[2]);
    let area = 0, hit = 0, worst = 99;
    for (let y = rect.t; y < rect.b; y += 2) for (let x = rect.l; x < rect.r; x += 2) {
      const i = px(x, y), r2 = d[i], g2 = d[i + 1], b2 = d[i + 2];
      area++;
      if (Math.abs(r2 - med[0]) + Math.abs(g2 - med[1]) + Math.abs(b2 - med[2]) > 36) hit++;
      const Lb = L(r2, g2, b2), ct = (Math.max(Lt, Lb) + 0.05) / (Math.min(Lt, Lb) + 0.05);
      if (ct < worst) worst = ct;
    }
    return { ov: +(100 * hit / area).toFixed(2), mc: +worst.toFixed(2) };
  } catch { return null; }
}, { url: 'data:image/jpeg;base64,' + b64, rect, color });

// Applies the hide CSS and waits until every targeted element really computes hidden (2 rAF per try,
// 5 tries). Returns hideOk — a slow runner can otherwise capture a stale frame with the UI still painted.
// If the shot still reads overlap >0.5% or contrast <4.5 the hide is re-applied and the frame taken once
// more after 400 ms (transient compositor frame: fading plate, passing shadow band); better one is kept.
async function shot(page, cdp, vp, id, hideCss, full, rect, color) {
  if (full) await page.screenshot({ path: path.join(OUT, `${vp}-${id}-full.jpg`), type: 'jpeg', quality: 82 });
  const applyHide = () => page.evaluate((css) => new Promise((res) => {
    let s = document.getElementById('__aud');
    if (!s) { s = document.createElement('style'); s.id = '__aud'; document.head.appendChild(s); }
    s.textContent = css;
    const sel = css.replace(/\{[^}]*\}/g, '').split(',').map((x) => x.trim()).filter(Boolean);
    // §36b ronde 2: visibility transitions (240ms delay on .coda-cta / chapter copy) left the old 5×rAF
    // window too short — poll up to ~900ms and return the selectors still visible (diagnostic + gate).
    const leaks = () => sel.filter((q) => { try { return [...document.querySelectorAll(q)].some((e) => { const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && e.getClientRects().length > 0; }); } catch { return false; } });
    let tries = 0;
    const step = () => {
      const bad = leaks();
      if (!bad.length) return res([]);
      if (++tries >= 15) return res(bad.slice(0, 4));
      setTimeout(step, 60);
    };
    step();
  }), hideCss);
  const grab = async () => (await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data;
  let lk = await applyHide();
  let hideOk = lk.length === 0;
  let b64 = await grab();
  const out = { hideOk, retried: false };
  if (lk.length) out.hideLeak = lk;
  if (rect && color) {
    let p = await probe(page, b64, rect, color);
    if (p && (p.ov > 0.5 || p.mc < 4.5)) {
      lk = await applyHide();
      hideOk = lk.length === 0;
      if (lk.length) out.hideLeak = lk;
      await page.waitForTimeout(400);
      const b2 = await grab();
      const p2 = await probe(page, b2, rect, color);
      out.retried = true;
      if (p2 && (p2.ov < p.ov || (p2.ov === p.ov && p2.mc > p.mc))) { b64 = b2; p = p2; }
    }
    if (p) { out.ov = p.ov; out.mc = p.mc; }
  }
  fs.writeFileSync(path.join(OUT, `${vp}-${id}-watch.jpg`), Buffer.from(b64, 'base64'));
  await page.evaluate(() => { const s = document.getElementById('__aud'); if (s) s.textContent = ''; });
  out.hideOk = hideOk;
  return out;
}

// the atelier story scrub eases ~0.5s after a scroll: read the plate only once the published
// progress has converged and the plate's own transitions are done, else the frame is captured
// mid-handoff (flake: hairline at 48% width, chapter 04 plate with no callout yet)
const atSettle = (page, pt) => page.waitForFunction((q) => {
  const p = window.__at?.p;
  return p == null || Math.abs(p - q) < 0.004;
}, pt, { timeout: 6000, polling: 100 }).catch(() => {});
const atPlate = (page) => page.waitForFunction(() => {
  const tx = document.querySelector('.view--atelier .chapter.is-active .ch-text');
  return !tx || tx.getAnimations({ subtree: true }).every((a) => a.playState !== 'running');
}, null, { timeout: 4000, polling: 100 }).catch(() => {});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

for (const [w, h, vp] of VPS) {
  const mobile = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const errs = [], reqs = [];
  const watch = (page) => {
    page.on('console', (m) => { if (m.type() === 'error') errs.push(`${vp} ${page.url().replace(URL, '')} ${m.text().slice(0, 180)}`); });
    page.on('pageerror', (e) => errs.push(`${vp} ${page.url().replace(URL, '')} PAGEERROR ${e.message.slice(0, 180)}`));
    page.on('request', (r) => reqs.push(r.url()));
  };
  const base = { vp, docW: 0, cliW: 0, hasGl: false, glLost: false };
  const docW = async (page) => page.evaluate(() => ({ docW: document.documentElement.scrollWidth, cliW: document.documentElement.clientWidth, hasGl: document.documentElement.classList.contains('has-gl'), glLost: document.documentElement.classList.contains('gl-lost') }));
  // §35: seek the showcase story to a progress value and wait until the world actually drew it.
  // `window.scrollTo` + a fixed sleep read the previous frame under load (turn t stuck at 0.50,
  // themeMix sampled twice) — so wait for the scroll to land, then for two rendered frames.
  const seekQ = async (page, p) => {
    for (let i = 0; i < 2; i++) {
      const y = await page.evaluate((q) => {
        const s = document.querySelector('.view--showcase .story');
        const top = s.getBoundingClientRect().top + scrollY;
        const rg = Math.max(0, s.getBoundingClientRect().height - innerHeight);
        const to = Math.round(top + rg * q);
        window.scrollTo(0, to);
        return to;
      }, p);
      const hit = await page.waitForFunction((to) => Math.abs(scrollY - to) <= 2, y, { timeout: 4000 })
        .then(() => true).catch(() => false);
      if (hit) break;
    }
    const f0 = await page.evaluate(() => window.__meridianStats?.().frames ?? 0);
    await page.waitForFunction((f) => ((window.__meridianStats?.().frames ?? 0) - f) >= 2, f0, { timeout: 6000 }).catch(() => {});
  };

  if (BASE) {
  /* ---------------- Showcase `/` + Coda ---------------- */
  {
    const page = await ctx.newPage();
    watch(page);
    const cdp = await ctx.newCDPSession(page);
    await page.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(page);
    const geo = await page.evaluate(() => {
      const story = document.querySelector('.story');
      const coda = document.querySelector('.coda');
      return {
        top: story.getBoundingClientRect().top + scrollY,
        range: Math.max(0, story.getBoundingClientRect().height - innerHeight),
        codaTop: coda ? coda.getBoundingClientRect().top + scrollY : 0,
        codaH: coda ? coda.getBoundingClientRect().height : 0,
      };
    });

    for (const [pt, expChap, expTurn] of SHOWCASE) {
      const id = expChap || `turn-${expTurn.toLowerCase()}`;
      const run = async (reloaded) => {
        // scroll can settle in the gap between two beats: re-scroll up to 3×, then try pt ±0.003 (still
        // inside the beat); never emit a row whose state does not match the point it claims to be.
        const stateNow = () => page.evaluate(() => {
          const a = [...document.querySelectorAll('.view--showcase .chapters .chapter.is-active')];
          return { n: a.length, beat: a[0]?.dataset.chapter ?? null, itOn: !!document.querySelector('.view--showcase .intertitle.is-on') };
        });
        const good = (s) => (expTurn ? s.itOn : s.n === 1 && s.beat === expChap);
        let attempts = 0, okState = false;
        for (const p of [pt, pt, pt, pt + 0.003, pt + 0.003, pt - 0.003, pt - 0.003]) {
          attempts++;
          // the camera rides the scroll: a late refresh/anchor that nudges scrollY by a few px
          // changes the frame (origin-3 zoom, finale pull), so re-pin until scrollY holds still
          let stable = false;
          for (let k = 0; k < 3 && !stable; k++) {
            await page.evaluate((p) => {
              const s = document.querySelector('.story');
              const top = s.getBoundingClientRect().top + scrollY;
              const rg = Math.max(0, s.getBoundingClientRect().height - innerHeight);
              window.scrollTo(0, Math.round(top + rg * p));
            }, p);
            await page.waitForTimeout(500);
            const a = await page.evaluate(() => Math.round(scrollY));
            await page.waitForTimeout(200);
            stable = Math.abs(a - (await page.evaluate(() => Math.round(scrollY)))) <= 1;
          }
          if (good(await stateNow())) { okState = true; break; }
        }
        if (!okState) return { lost: false, hideOk: true, badState: true, attempts };
        // §35 2b.1: the theme crossfade keeps running for --dur-scene after the Turn, so the text
        // colour and the field must both be read once it has settled (no read mid-crossfade)
        await page.waitForFunction(() => (window.__meridianMotion?.themeMix ?? 1) >= 1, null, { timeout: 3000 }).catch(() => {});
        const info = await page.evaluate(({ expTurn }) => {
          const SH = document.querySelector('.view--showcase') || document;
          const act = [...SH.querySelectorAll('.chapters .chapter.is-active')];
          const ch = act[0] || null;
          const it = SH.querySelector('.intertitle.is-on');
          const r = (el) => { if (!el) return null; const q = el.getBoundingClientRect(); return q.width > 1 ? { l: Math.max(0, Math.round(q.left)), t: Math.max(0, Math.round(q.top)), r: Math.min(innerWidth, Math.round(q.right)), b: Math.min(innerHeight, Math.round(q.bottom)) } : null; };
          let rect = null, color = null;
          if (expTurn) {
            const nm = it?.querySelector('.it-name');
            rect = r(nm);
            color = nm ? getComputedStyle(nm).color : null;
          } else {
            const tx = ch?.querySelector('.ch-text');
            rect = r(tx);
            color = tx ? getComputedStyle(tx.querySelector('.ch-h') || tx).color : null;
          }
          const rail = SH.querySelector('.rail');
          const rr = rail && getComputedStyle(rail).display !== 'none' && getComputedStyle(rail).visibility !== 'hidden' ? rail.getBoundingClientRect() : null;
          let railGap = null, railHit = false;
          if (rr && !expTurn) {
            let maxB = 0;
            for (const e of (ch?.querySelectorAll('.ch-h,.ch-body,.ch-kicker,.ch-readout,.ch-teaser') || [])) {
              const q = e.getBoundingClientRect();
              if (q.width < 1 || q.height < 1) continue;
              if (q.bottom > maxB) maxB = q.bottom;
              if (q.right > rr.left && q.left < rr.right && q.bottom > rr.top && q.top < rr.bottom) railHit = true;
            }
            if (maxB > 0) railGap = Math.round(rr.top - maxB);
          }
          return {
            rect, color, bg: getComputedStyle(document.body).backgroundColor,
            theme: document.documentElement.dataset.theme || null,
            beat: ch?.dataset.chapter || (it ? 'turn' : null),
            act: act.length, itOn: !!it, itName: it?.querySelector('.it-name')?.textContent || null,
            hudHidden: SH.querySelector('.hud')?.classList.contains('is-hidden') ?? null,
            railGap, railHit,
          };
        }, { expTurn });
        const d = await docW(page);
        const file = `${vp}-${id}-watch.jpg`;
        const cap = await shot(page, cdp, vp, id, HIDE_SHOW, FULL_UI.has(id) && !reloaded, info.rect, info.color);
        emit({ ...base, ...d, ...info, id, section: 'showcase', pt, expChap, expTurn, file, reloaded, attempts, hideOk: cap.hideOk, hideLeak: cap.hideLeak, retried: cap.retried });
        return { lost: d.glLost, hideOk: cap.hideOk, attempts };
      };
      let r = await run(false);
      if (!r.badState && (r.lost || !r.hideOk)) { await page.reload({ waitUntil: 'load' }); await waitGl(page); r = await run(true); }
      console.log(vp, id, 'done', r.lost ? 'GL-LOST' : '', r.hideOk ? '' : 'HIDE-FAIL', r.badState ? 'SKIP-BAD-STATE' : '', 'attempts=' + r.attempts);
    }

    const runCoda = async (c, id, reloaded) => {
      // measure the coda box fresh (its height changes once the pin/callout layer is laid out)
      await page.evaluate((c) => {
        const el = document.querySelector('.coda');
        const top = el.getBoundingClientRect().top + scrollY;
        const rg = Math.max(0, el.getBoundingClientRect().height - innerHeight);
        window.scrollTo(0, Math.round(top + rg * c));
      }, c);
      // the sequence loads on demand: wait for the frame matching this scroll to be drawn, else the
      // shot lands mid-load (d1440/l1280 at c=.93 came back as an empty field)
      await page.waitForFunction(() => {
        const s = window.__suit, st = s && s.state;
        if (!st) return true;
        return !st.active || st.paused3d || st.static || (st.want >= 0 && st.shown === st.want);
      }, null, { timeout: 9000, polling: 100 }).catch(() => {});
      await page.waitForTimeout(1000);
      let settleOk = null, callDbg = null;
      if (id === 'coda-0') {
        // the exploded pose keeps damping and flips occlusion mid-fade, so require the beat-0
        // callouts to hold steady for ~1s before the full shot, then shoot at once
        settleOk = false;
        let hold = null, streak = 0;
        for (let i = 0; i < 30; i++) {
          await page.waitForTimeout(250);
          const st = await page.evaluate(() => {
            const labs = [...document.querySelectorAll('#showcase-callouts .callout')].filter((e) => e.dataset.callout.startsWith('coda-'));
            const need = matchMedia('(max-width: 1023px), (orientation: portrait)').matches ? 2 : 4;
            const on = labs.filter((e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return c.visibility !== 'hidden' && +c.opacity > 0.95 && r.width > 0; }).length;
            const ln = [...document.querySelectorAll('#showcase-callouts .callout-line')]
              .filter((g) => g.dataset.calloutLine.startsWith('coda-') && g.classList.contains('is-active')).length;
            return { on, need, ln, ids: labs.filter((e) => e.classList.contains('is-active')).map((e) => e.dataset.callout).sort().join(',') };
          });
          callDbg = st;
          if (st.on >= st.need && st.ln >= st.need) { streak = st.ids === hold ? streak + 1 : 1; hold = st.ids; }
          else streak = 0;
          if (streak >= 3) { settleOk = true; break; }
        }
        console.log('coda0 settle', settleOk, JSON.stringify(callDbg));
        // §28b ronde 3: gate 12 beat-0 probe on EVERY viewport (cheap: no extra scrolling)
        // §30 ronde 2: the sway changes the pose inside beat 0 — probe three progresses and
        // require every beat-0 callout to stay up in each (labels dropped at 0.16)
        const codaProbe = () => page.evaluate(() => {
          const layer = document.querySelector('#showcase-callouts');
          if (!layer) return { labels: [], lines: [], count: 0, dbg: null, mobile: false };
          const labels = [...layer.querySelectorAll('.callout')].filter((e) => e.dataset.callout.startsWith('coda-')).map((el) => {
            const r = el.getBoundingClientRect(), cs = getComputedStyle(el), op = +cs.opacity;
            const sil = layer.__sil && layer.__sil[el.dataset.callout] ? { ...layer.__sil[el.dataset.callout] } : null;
            return { id: el.dataset.callout, op, vis: cs.visibility, on: cs.visibility !== 'hidden' && op > 0.05 && r.width > 0,
              inVp: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, sil,
              rect: { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } };
          });
          const lines = [...layer.querySelectorAll('.callout-line')].filter((g) => g.dataset.calloutLine.startsWith('coda-')).map((g) => {
            const p = g.querySelector('.callout-path'), dot = g.querySelector('.callout-dot');
            let len = 0; try { len = p.getTotalLength(); } catch {}
            const pts = []; try { for (let i = 0; i <= 32; i++) { const q = p.getPointAtLength(len * i / 32); pts.push([+q.x.toFixed(1), +q.y.toFixed(1)]); } } catch {}
            const cs = getComputedStyle(p), gs = getComputedStyle(g), ds = dot ? getComputedStyle(dot) : null;
            return { id: g.dataset.calloutLine, active: g.classList.contains('is-active'), len: +len.toFixed(1), pts,
              vis: cs.visibility, disp: cs.display, gvis: gs.visibility, gdisp: gs.display,
              dotVis: ds ? ds.visibility : null, dotOp: ds ? +ds.opacity : 0 };
          });
          return { labels, lines, count: labels.filter((x) => x.on).length, dbg: layer.__dbg || null,
            mobile: matchMedia('(max-width: 1023px), (orientation: portrait)').matches };
        });
        const p0 = await codaProbe();
        emit({ ...base, id: 'coda0-probe', section: 'gate', gate: 'coda-beat0', settleOk, ...p0 });
        const scrollCoda = (c) => page.evaluate((c) => {
          const el = document.querySelector('.coda');
          const top = el.getBoundingClientRect().top + scrollY;
          const rg = Math.max(0, el.getBoundingClientRect().height - innerHeight);
          window.scrollTo(0, Math.round(top + rg * c));
        }, c);
        const samples = [{ c: 0.14, count: p0.count, mobile: p0.mobile, labels: p0.labels, lines: p0.lines, dbg: p0.dbg }];
        for (const c of [0.16, 0.10, 0.19]) {
          await scrollCoda(c);
          await page.waitForTimeout(900);
          const s = await codaProbe();
          samples.push({ c, count: s.count, mobile: s.mobile, labels: s.labels, lines: s.lines, dbg: s.dbg });
        }
        emit({ ...base, id: 'coda0-samples', section: 'gate', gate: 'coda-beat0-samples', samples });
        // back to the shot progress and let the fade finish before the full screenshot
        await scrollCoda(0.14);
        await page.waitForFunction(() => {
          const labs = [...document.querySelectorAll('#showcase-callouts .callout')].filter((e) => e.dataset.callout.startsWith('coda-'));
          const need = matchMedia('(max-width: 1023px), (orientation: portrait)').matches ? 2 : 4;
          return labs.filter((e) => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.95; }).length >= need;
        }, null, { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(400);
      } else {
        // §28b: no stale beat-0 leader may linger in the shot — wait for hidden lines
        await page.waitForFunction(() => [...document.querySelectorAll('#showcase-callouts .callout-line')]
          .filter((g) => g.dataset.calloutLine.startsWith('coda-'))
          .every((g) => { const c = getComputedStyle(g); return c.visibility === 'hidden' || c.display === 'none'; }),
          null, { timeout: 4000 }).catch(() => {});
        await page.waitForTimeout(200);
      }
      const info = await page.evaluate(() => {
        const beat = document.querySelector('.coda-beat.is-active');
        const tx = beat?.querySelector('.ch-text');
        const r = tx?.getBoundingClientRect();
        return {
          rect: r && r.width ? { l: Math.max(0, Math.ceil(r.left) + 1), t: Math.max(0, Math.ceil(r.top) + 1), r: Math.min(innerWidth, Math.floor(r.right) - 1), b: Math.min(innerHeight, Math.floor(r.bottom) - 1) } : null,
          color: tx ? getComputedStyle(tx.querySelector('.ch-h') || tx).color : null,
          bg: getComputedStyle(document.body).backgroundColor,
          theme: document.documentElement.dataset.theme || null,
          beat: beat?.dataset.beat ?? null, ctaOn: !!document.querySelector('.coda-cta.is-on'),
        };
      });
      const d = await docW(page);
      const file = `${vp}-${id}-watch.jpg`;
      const cap = await shot(page, cdp, vp, id, CODA_HIDE, FULL_UI.has(id) && !reloaded, info.rect, info.color);
      emit({ ...base, ...d, ...info, id, section: 'coda', c, file, reloaded, hideOk: cap.hideOk, hideLeak: cap.hideLeak, retried: cap.retried, settleOk, callDbg });
      return cap.hideOk;
    };
    for (const [c, id] of CODA) {
      let ok = await runCoda(c, id, false);
      if (!ok) { await page.reload({ waitUntil: 'load' }); await waitGl(page); ok = await runCoda(c, id, true); }
      console.log(vp, id, 'done', ok ? '' : 'HIDE-FAIL');
    }

    const runCta = async () => {
      await page.evaluate(({ top, ch, vh }) => window.scrollTo(0, Math.round(top + ch - vh)), { top: geo.codaTop, ch: geo.codaH, vh: h });
      await page.waitForTimeout(1000);
      const cta = await page.evaluate(() => {
        const c = document.querySelector('.coda-cta.is-on');
        const r = c?.getBoundingClientRect();
        return { ctaOn: !!c, ctaRect: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)] : null };
      });
      const d = await docW(page);
      await page.screenshot({ path: path.join(OUT, `${vp}-coda-cta-full.jpg`), type: 'jpeg', quality: 82 });
      const cap = await shot(page, cdp, vp, 'coda-cta', HIDE_SHOW, false);
      emit({ ...base, ...d, ...cta, id: 'coda-cta', section: 'coda', rect: null, file: `${vp}-coda-cta-watch.jpg`, hideOk: cap.hideOk, retried: cap.retried });
      return { hideOk: cap.hideOk, ctaOn: cta.ctaOn };
    };
    let ctaRes = await runCta();
    if (!ctaRes.hideOk) { await page.reload({ waitUntil: 'load' }); await waitGl(page); ctaRes = await runCta(); }
    console.log(vp, 'coda-cta', 'ctaOn=' + ctaRes.ctaOn, 'hideOk=' + ctaRes.hideOk);
    await page.close();
  }

  /* ---------------- Atelier `/atelier` ---------------- */
  {
    const page = await ctx.newPage();
    watch(page);
    const cdp = await ctx.newCDPSession(page);
    await page.goto(URL + '/atelier', { waitUntil: 'load', timeout: 90000 });
    await waitGl(page);
    const geo = await page.evaluate(() => {
      const s = document.querySelector('[data-atelier-story]');
      return { h: s.getBoundingClientRect().height + s.getBoundingClientRect().top + scrollY, vh: innerHeight };
    });
    for (const [pt, id] of ATELIER) {
      const run = async (reloaded) => {
        await page.evaluate(({ pt, gh, vh }) => window.scrollTo(0, Math.round(pt * Math.max(0, gh - vh))), { pt, gh: geo.h, vh: geo.vh });
        await atSettle(page, pt);
        await page.waitForTimeout(1000);
        await atPlate(page);
        const info = await page.evaluate(() => {
          const root = document.querySelector('.view--atelier');
          const ch = root?.querySelector('.chapter.is-active');
          const tx = ch?.querySelector('.ch-text');
          const r = tx?.getBoundingClientRect();
          const hr = document.querySelector('.hud--atelier')?.getBoundingClientRect();
          // measure the plate's padding box: a bottom-layout plate carries its own 1px
          // border-top, and counting the plate's rule as "scene under the copy" failed the
          // overlap gate on every short bottom plate (200/boxHeight %)
          // +2: the 1px hairline (ch-text::before) lives inside the padding box, one row below the clip
          const bw = tx ? [tx.clientLeft + 1, tx.clientTop + 1] : [0, 0];
          return {
            hud: hr && hr.width > 1 ? { l: Math.round(hr.left), t: Math.round(hr.top), r: Math.round(hr.right), b: Math.round(hr.bottom) } : null,
            rect: r && r.width ? { l: Math.max(0, Math.ceil(r.left) + bw[0] + 1), t: Math.max(0, Math.ceil(r.top) + bw[1] + 1), r: Math.min(innerWidth, Math.floor(r.right) - bw[0] - 1), b: Math.min(innerHeight, Math.floor(r.bottom) - bw[1] - 1) } : null,
            color: tx ? getComputedStyle(tx.querySelector('.ch-h') || tx).color : null,
            bg: getComputedStyle(document.body).backgroundColor,
            theme: document.documentElement.dataset.theme || null,
            beat: ch?.dataset.chapter ?? null,
            at: window.__at ?? null,
            year: root?.querySelector('[data-ghost-year]')?.textContent || '',
          };
        });
        const d = await docW(page);
        const file = `${vp}-${id}-watch.jpg`;
        const cap = await shot(page, cdp, vp, id, HIDE_AT, FULL_UI.has(id) && !reloaded, info.rect, info.color);
        // if the epilogue beats drifted while the capture ran, the plate under the measured rect is gone: re-shoot
        const beatAfter = await page.evaluate(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter ?? null);
        return { ...base, ...d, ...info, id, section: 'atelier', pt, file, reloaded, beatAfter, lost: d.glLost, drift: beatAfter !== info.beat, hideOk: cap.hideOk, retried: cap.retried };
      };
      let res = await run(false);
      if (res.drift) res = await run(false);
      if (res.lost || !res.hideOk) { await page.reload({ waitUntil: 'load' }); await waitGl(page); res = await run(true); }
      const { lost, drift, ...row } = res;
      emit(row);
      console.log(vp, id, 'done', lost ? 'GL-LOST' : '', drift ? 'DRIFT' : '', row.hideOk ? '' : 'HIDE-FAIL');
    }
    await page.close();
  }

  /* ---------------- Studio `/studio` ---------------- */
  {
    const page = await ctx.newPage();
    watch(page);
    const cdp = await ctx.newCDPSession(page);
    await page.goto(URL + '/studio', { waitUntil: 'load', timeout: 90000 });
    await waitGl(page);
    await page.waitForTimeout(2500);
    const runStudio = async () => {
      const info = await page.evaluate(() => {
        const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), vis: cs.visibility, disp: cs.display }; };
        const btns = [...document.querySelectorAll('.studio-models button')].map((b) => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((b) => b.w > 0 && b.h > 0);
        const smallTap = btns.filter((b) => b.w < 44 || b.h < 44).length;
        const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
        const fb = document.querySelector('.studio-fallback');
        return {
          hero: q('.hero--studio'), side: q('.studio-side'), viewer: q('.studio-viewer'), panel: q('.studio-panel'),
          hud: q('.studio-hud'), modes: q('.studio-modes'),
          modelBtns: btns.length, smallTap, sw, cw,
          sh: document.documentElement.scrollHeight, ih: innerHeight,
          fallbackShown: fb ? getComputedStyle(fb).display !== 'none' && getComputedStyle(fb).visibility !== 'hidden' : false,
        };
      });
      const d = await docW(page);
      await page.evaluate(() => window.dispatchEvent(new Event('studio-reset')));
      await page.waitForTimeout(80);
      await page.screenshot({ path: path.join(OUT, `${vp}-studio-full.jpg`), type: 'jpeg', quality: 82 });
      const cap = await shot(page, cdp, vp, 'studio', HIDE_ST, false);
      return { ...base, ...d, ...info, id: 'studio', section: 'studio', rect: null, file: `${vp}-studio-watch.jpg`, docW: info.sw, cliW: info.cw, hideOk: cap.hideOk, retried: cap.retried };
    };
    let stu = await runStudio();
    if (!stu.hideOk) { await page.reload({ waitUntil: 'load' }); await waitGl(page); await page.waitForTimeout(2500); stu = await runStudio(); }
    emit(stu);
    console.log(vp, 'studio', JSON.stringify({ smallTap: stu.smallTap, modelBtns: stu.modelBtns, hasGl: stu.hasGl, glLost: stu.glLost, hideOk: stu.hideOk }));
    await page.close();
  }

  /* ---------------- §34 Studio wrist try-on + light scenes (gate 24) ---------------- */
  {
    const page = await ctx.newPage();
    const perr = [];
    page.on('pageerror', (e) => perr.push(e.message.slice(0, 160)));
    watch(page);
    const cdp = await ctx.newCDPSession(page);
    await page.goto(URL + '/studio', { waitUntil: 'load', timeout: 90000 });
    await waitGl(page);
    await page.waitForTimeout(2200);

    const rect = async () => page.evaluate(() => {
      const r = document.querySelector('[data-studio-drag]').getBoundingClientRect();
      const hr = document.querySelector('.hero--studio')?.getBoundingClientRect();
      const pr = document.querySelector('.studio-panel')?.getBoundingClientRect();
      const x = Math.max(0, Math.round(r.left));
      const y = Math.max(0, Math.round(hr && hr.height > 1 ? Math.max(r.top, hr.bottom + 8) : r.top));
      let b = Math.min(innerHeight, Math.round(r.bottom));
      if (pr && pr.height > 1 && getComputedStyle(document.querySelector('.studio-panel')).position === 'fixed' && pr.top > y + 60) b = Math.min(b, Math.round(pr.top) - 4);
      return { x, y, width: Math.max(40, Math.min(Math.round(r.width), innerWidth - x)), height: Math.max(40, b - y) };
    });
    const grab = async (r, scale = 1) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: { ...r, scale } })).data;
    const load = (b64) => page.evaluate(async (b64) => {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + b64; });
      const S = 240;
      const c = document.createElement('canvas'); c.width = S; c.height = S;
      const g = c.getContext('2d');
      const s0 = Math.min(im.width, im.height); // centre square: no aspect stretch, piece stays in frame
      g.drawImage(im, (im.width - s0) / 2, (im.height - s0) / 2, s0, s0, 0, 0, S, S);
      const d = g.getImageData(0, 0, S, S).data;
      const out = new Uint8Array(S * S * 3);
      let lume = 0;
      for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
        out[j] = d[i]; out[j + 1] = d[i + 1]; out[j + 2] = d[i + 2];
        if (d[i + 1] > 140 && d[i + 1] - d[i] > 50 && d[i + 1] - d[i + 2] > 25) lume++; // emissive lume only
      }
      let s = 0; for (let i = 0; i < out.length; i++) s += out[i];
      return { d: Array.from(out), lume, mean: +(s / out.length).toFixed(1) };
    }, b64);
    // mean diff plus the share of pixels that really moved (a dial swap is a small area of a big crop)
    // lume: pixels that are brighter than the daylight frame and lean green (a glow, not a reflection)
    const glow = (day, night) => {
      let n = 0;
      for (let i = 0; i < day.d.length; i += 3) {
        const dg = night.d[i + 1] - day.d[i + 1];
        if (dg > 35 && night.d[i + 1] > 130 && night.d[i + 1] >= night.d[i + 2] - 6) n++;
      }
      return n;
    };
    // lume is a handful of small bars: scan the full-resolution frame, not a 240² resample
    const lumeScan = (b64) => page.evaluate(async (b64) => {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = 'data:image/png;base64,' + b64; });
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, im.width, im.height).data;
      let green = 0;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], gg = d[i + 1], b = d[i + 2];
        if (gg > 140 && gg > r * 1.35 && gg > b * 1.1) green++;
      }
      return green;
    }, b64);

    const diff = (a, b) => {
      let s = 0, hi = 0;
      for (let i = 0; i < a.d.length; i += 3) {
        const d0 = Math.abs(a.d[i] - b.d[i]) + Math.abs(a.d[i + 1] - b.d[i + 1]) + Math.abs(a.d[i + 2] - b.d[i + 2]);
        s += d0;
        if (d0 > 45) hi++;
      }
      return { mean: +(s / a.d.length).toFixed(2), hi: +(100 * hi / (a.d.length / 3)).toFixed(2) };
    };
    const st = () => page.evaluate(() => ({
      mode: document.querySelector('.view--studio')?.dataset.studioMode ?? null,
      view: document.querySelector('.view--studio')?.dataset.studioView ?? null,
      href: location.href.replace(location.origin, ''),
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      card: !document.querySelector('[data-studio-card]')?.hidden,
      loupe: !document.querySelector('.loupe')?.hidden,
      light: [...document.querySelectorAll('[data-light-btn]')].find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.lightBtn ?? null,
      model: document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model ?? null,
      fitCat: document.querySelector('[data-studio-fit]')?.dataset.fitCategory ?? null,
    }));

    await page.evaluate(() => window.dispatchEvent(new Event('studio-reset')));
    await page.waitForTimeout(700);
    const R = await rect();
    await page.waitForTimeout(260);
    const obj = await load(await grab(R));

    // a variant option repaints the piece in object mode
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('[data-opt][data-group="case"]')].find((x) => x.getAttribute('aria-pressed') !== 'true');
      b?.click();
    });
    await page.waitForTimeout(900);
    const dv = diff(obj, await load(await grab(R)));
    const variantDiff = dv.mean, variantHi = dv.hi;

    // drag turns the object
    const cx = R.x + R.width / 2, cy = R.y + R.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 130, cy + 20, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(650);
    const dd = diff(obj, await load(await grab(R)));
    const dragDiff = dd.mean, dragHi = dd.hi;

    // fit slider widens the wrist proportion
    await page.evaluate(() => {
      const el = document.querySelector('[data-fit-toggle]');
      if (el?.getAttribute('aria-expanded') !== 'true') el?.click();
      const r = document.querySelector('[data-fit-range]');
      r.value = '21'; r.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(300);

    // wrist try-on (fit back to the standard 17 cm so the slider test has room)
    await page.evaluate(() => {
      const r = document.querySelector('[data-fit-range]');
      r.value = '17'; r.dispatchEvent(new Event('input', { bubbles: true }));
    });
    // the fit guide is a popover on a phone: collapse it again or it covers the canvas
    await page.evaluate(() => {
      const t = document.querySelector('[data-fit-toggle]');
      if (t?.getAttribute('aria-expanded') === 'true') t.click();
    });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.dispatchEvent(new Event('studio-reset')));
    await page.waitForTimeout(600);
    const obj2 = await load(await grab(R));
    await page.click('[data-wear-btn="wrist"]');
    await page.waitForTimeout(1100);
    const wristState = await st();
    const wr = await load(await grab(R));
    const dw = diff(obj2, wr);
    const wristDiff = dw.mean, wristHi = dw.hi;
    await page.screenshot({ path: path.join(OUT, `${vp}-studio-wrist-full.jpg`), type: 'jpeg', quality: 82 });
    // §33 ronde 4 (P1-C): record the two control rows in wrist mode + a controls-free frame, so the
    // gate can measure whether the piece is drawn behind them (field_overlap probe)
    const wctl = await page.evaluate(() => {
      const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
      return { wristHud: q('.studio-hud'), wristModes: q('.studio-modes') };
    });
    await shot(page, cdp, vp, 'studio-wrist', HIDE_ST, false);

    // a variant still repaints the piece on the wrist
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('[data-opt][data-group="dial"]')].find((x) => x.getAttribute('aria-pressed') !== 'true');
      b?.click();
    });
    await page.waitForTimeout(900);
    const dvw = diff(wr, await load(await grab(R)));
    const wristVariantDiff = dvw.mean, wristVariantHi = dvw.hi;

    // fit slider on the wrist
    await page.evaluate(() => {
      const r = document.querySelector('[data-fit-range]');
      r.value = '21'; r.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.waitForTimeout(500);
    const fit21 = await load(await grab(R));
    const df = diff(wr, fit21);
    const fitDiff = df.mean, fitHi = df.hi;
    const fitCat = (await st()).fitCat;

    // hotspot opens its card while on the wrist
    await page.evaluate(() => { const b = [...document.querySelectorAll('[data-spot]')].find((x) => x.style.visibility !== 'hidden'); b?.click(); });
    await page.waitForTimeout(400);
    const card = (await st()).card;
    await page.keyboard.press('Escape').catch(() => {});
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
    await page.waitForTimeout(250);

    // loupe
    await page.evaluate(() => document.querySelector('[data-loupe-toggle]')?.click());
    await page.waitForTimeout(450);
    const loupe = (await st()).loupe;
    await page.evaluate(() => document.querySelector('[data-loupe-toggle]')?.click());
    await page.waitForTimeout(250);

    // deep link + copy-link state
    await page.goto(URL + '/studio?view=wrist', { waitUntil: 'load', timeout: 60000 });
    await waitGl(page);
    await page.waitForTimeout(1800);
    const deep = await st();

    // light scenes: night lume on Depth must beat daylight
    await page.evaluate(() => document.querySelector('.studio-tab[data-model="depth"]')?.click());
    await page.waitForTimeout(1400);
    const R2 = await rect();
    await page.evaluate(() => document.querySelector('[data-light-btn="day"]')?.click());
    await page.waitForTimeout(900);
    const dayRaw = await grab(R2, 3);
    const dayShot = await load(dayRaw);
    await page.evaluate(() => document.querySelector('[data-light-btn="night"]')?.click());
    await page.waitForTimeout(900);
    const nightRaw = await grab(R2, 3);
    const nightShot = await load(nightRaw);
    const dn = diff(dayShot, nightShot);
    const nightDiff = dn.mean, nightHi = dn.hi, lumeGlow = glow(dayShot, nightShot);
    const lumeNight3 = await lumeScan(nightRaw), lumeDay3 = await lumeScan(dayRaw);
    await page.screenshot({ path: path.join(OUT, `${vp}-studio-wrist-night-full.jpg`), type: 'jpeg', quality: 82 });

    // caseback leaves the wrist for the object view
    await page.evaluate(() => document.querySelector('[data-view-btn="back"]')?.click());
    await page.waitForTimeout(900);
    const cb = await st();

    // reset returns object + front + daylight
    await page.evaluate(() => document.querySelector('[data-reset]')?.click());
    await page.waitForTimeout(800);
    const reset = await st();

    // reduced motion: the mode switch is instant and the frame is still
    let reducedMode = null, reducedStill = null;
    {
      const p2 = await ctx.newPage();
      await p2.emulateMedia({ reducedMotion: 'reduce' });
      await p2.goto(URL + '/studio?view=wrist', { waitUntil: 'load', timeout: 60000 });
      await waitGl(p2);
      await p2.waitForTimeout(1600);
      const cdp2 = await ctx.newCDPSession(p2);
      reducedMode = await p2.evaluate(() => document.querySelector('.view--studio')?.dataset.studioMode ?? null);
      const r2 = await p2.evaluate(() => {
        const r = document.querySelector('[data-studio-drag]').getBoundingClientRect();
        const x = Math.max(0, Math.round(r.left)), y = Math.max(0, Math.round(r.top));
        return { x, y, width: Math.max(40, Math.min(Math.round(r.width), innerWidth - x)), height: Math.max(40, Math.min(Math.round(r.height), innerHeight - y)) };
      });
      const g2 = async () => (await cdp2.send('Page.captureScreenshot', { format: 'png', clip: { ...r2, scale: 1 } })).data;
      const a = await load(await g2());
      await p2.waitForTimeout(600);
      reducedStill = diff(a, await load(await g2())).mean;
      await p2.close();
    }

    emit({ ...base, section: 'gate', gate: 24, id: 'studio-34', mode: wristState.mode, wristDiff, wristHi, variantDiff, variantHi, wristVariantDiff, wristVariantHi,
      dragDiff, dragHi, fitDiff, fitHi, fitCat, card, loupe, casebackMode: cb.mode, casebackView: cb.view,
      deepMode: deep.mode, deepHref: deep.href, resetMode: reset.mode, resetView: reset.view, resetLight: reset.light,
      lightNight: nightShot.lume, lightDay: dayShot.lume, nightDiff, nightHi, lumeGlow, lumeNight3, lumeDay3, sw: reset.sw, cw: reset.cw, perr, reducedMode, reducedStill, ...wctl });
    console.log(vp, 'studio-34', JSON.stringify({ wristDiff, variantDiff, dragDiff, fitDiff, nightDiff, lume: [dayShot.lume, nightShot.lume], reducedStill }));
    await page.close();
  }

  }

  /* ---------------- §25/§25b/§25c functional gates ---------------- */
  if (vp === 'p375' || vp === 'd1440') {
    const mkCtx = (reduced = false) => browser.newContext({
      viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1,
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    });
    const openPage = async (path, { reduced = false } = {}) => {
      const c = await mkCtx(reduced);
      const p = await c.newPage();
      watch(p);
      const cdp = await c.newCDPSession(p);
      await p.goto(URL + path, { waitUntil: 'load', timeout: 90000 });
      await waitGl(p);
      return { c, p, cdp };
    };
    const imgDiff = (page, a, b) => page.evaluate(async ({ a, b }) => {
      const load = async (s) => { const img = new Image(); img.src = 'data:image/png;base64,' + s; await img.decode(); return img; };
      const A = await load(a), B = await load(b);
      const iw = Math.min(A.width, B.width), ih = Math.min(A.height, B.height);
      const cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, iw, ih).data;
      g.clearRect(0, 0, iw, ih); g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, iw, ih).data;
      let s = 0, n = 0;
      for (let i = 0; i < da.length; i += 16) { s += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]); n += 3; }
      return +(s / n).toFixed(3);
    }, { a, b });
    const clipShot = async (page, cdp, rect) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: rect })).data;
    const centerClip = { x: Math.max(0, Math.round((w - 300) / 2)), y: Math.max(0, Math.round((h - 300) / 2)), width: Math.min(300, w), height: Math.min(300, h), scale: 1 };
    const clipOf = async (page, sel) => page.evaluate((sel) => {
      const e = document.querySelector(sel); if (!e) return null;
      const r = e.getBoundingClientRect(); const l = Math.max(0, r.left), t = Math.max(0, r.top), rr = Math.min(innerWidth, r.right), bb = Math.min(innerHeight, r.bottom);
      if (rr - l < 20 || bb - t < 20) return null;
      return { x: Math.round(l), y: Math.round(t), width: Math.round(rr - l), height: Math.round(bb - t), scale: 1 };
    }, sel);
    const navTo = async (page, key) => {
      const vis = page.locator(`.site-head a[data-nav="${key}"]:visible`);
      if (await vis.count()) { await vis.first().click(); return; }
      await page.locator('[data-open-index]:visible').first().click();
      await page.waitForTimeout(350);
      await page.locator(`#index-overlay a[data-nav="${key}"]:visible`).first().click();
    };
    const waitRoute = async (page, key, ms = 3000) => {
      await page.waitForFunction((k) => document.documentElement.dataset.route === k && !document.documentElement.classList.contains('is-transitioning'), key, { timeout: ms }).catch(() => {});
    };
    // after a route change the scroll lerp keeps easing for a moment: wait for the showcase to
    // settle on some chapter before reading the beat (does not assume which one)
    const anyChapter = async (page) => {
      await page.waitForFunction(() => !!document.querySelector('.view--showcase .chapter.is-active'), null, { timeout: 7000 }).catch(() => {});
      await page.waitForTimeout(400);
    };
    const scrollStory = async (page, p) => page.evaluate((p) => {
      const s = document.querySelector('.story'); const top = s.getBoundingClientRect().top + scrollY;
      const rg = Math.max(0, s.getBoundingClientRect().height - innerHeight);
      window.scrollTo(0, Math.round(top + rg * p));
    }, p);

    if (BASE) {
    /* 1 — is-coda (normal + reduced) */
    {
      const codaState = async (page) => {
        const top = await page.evaluate(() => {
          const cs = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return { o: +c.opacity, pe: c.pointerEvents }; };
          return { coda: document.documentElement.classList.contains('is-coda'), rail: cs('.view--showcase .rail'), hud: cs('.view--showcase .hud') };
        });
        await scrollStory(page, 0.45);
        await page.waitForFunction(() => {
          const b = document.querySelector('.view--showcase .chapter.is-active');
          const r = document.querySelector('.view--showcase .rail'), h = document.querySelector('.view--showcase .hud');
          return !!b && r && h && +getComputedStyle(r).opacity > 0.5 && +getComputedStyle(h).opacity > 0.5;
        }, null, { timeout: 8000 }).catch(() => {});
        const mid = await page.evaluate(() => {
          const cs = (s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); return { o: +c.opacity, pe: c.pointerEvents }; };
          return { beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null, rail: cs('.view--showcase .rail'), hud: cs('.view--showcase .hud') };
        });
        await page.evaluate(() => { const c = document.querySelector('.coda'); window.scrollTo(0, Math.round(c.getBoundingClientRect().top + scrollY + c.getBoundingClientRect().height - innerHeight)); });
        await page.waitForFunction(() => document.documentElement.classList.contains('is-coda') && !!document.querySelector('.coda-cta.is-on'), null, { timeout: 8000 }).catch(() => {});
        const bottom = await page.evaluate(() => ({ coda: document.documentElement.classList.contains('is-coda'), cta: !!document.querySelector('.coda-cta.is-on'), y: Math.round(scrollY) }));
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForFunction(() => {
          const r = document.querySelector('.view--showcase .rail');
          return !document.documentElement.classList.contains('is-coda') && r && +getComputedStyle(r).opacity < 0.05;
        }, null, { timeout: 8000 }).catch(() => {});
        const back = await page.evaluate(() => ({ coda: document.documentElement.classList.contains('is-coda'), railOpacity: +(getComputedStyle(document.querySelector('.view--showcase .rail')).opacity), y: Math.round(scrollY) }));
        return { top, mid, bottom, back };
      };
      const n = await openPage('/');
      const normal = await codaState(n.p);
      await n.c.close();
      const r = await openPage('/', { reduced: true });
      const reduced = await codaState(r.p);
      await r.c.close();
      emit({ vp, id: 'g1-coda', section: 'gate', gate: 1, normal, reduced });
      console.log(vp, 'g1-coda', JSON.stringify({ nTop: normal.top, nBack: normal.back, rTop: reduced.top, rBack: reduced.back }));
    }

    /* 2 — rail tap + rail drag */
    {
      const g = await openPage('/');
      await scrollStory(g.p, 0.10); await g.p.waitForTimeout(900);
      let tapErr = null;
      try { await g.p.locator('.view--showcase .rail [data-model-go="1"]').click({ timeout: 6000 }); } catch (e) { tapErr = String(e.message || e).slice(0, 160); }
      await g.p.waitForFunction(() => (document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || '').startsWith('depth-'), null, { timeout: 8000 }).catch(() => {});
      const tap = await g.p.evaluate(() => ({ y: Math.round(scrollY), beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null }));
      await scrollStory(g.p, 0.10); await g.p.waitForTimeout(900);
      const startY = await g.p.evaluate(() => Math.round(scrollY));
      const rb = await g.p.locator('.view--showcase .rail').boundingBox();
      let drag = { y: startY, beat: null, err: null };
      if (!rb) drag.err = 'rail bbox missing';
      else {
        const cy = rb.y + rb.height / 2, cx = rb.x + rb.width / 2;
        const dx = Math.max(42, Math.min(110, rb.width * 0.35));
        await g.p.mouse.move(cx, cy); await g.p.mouse.down();
        await g.p.mouse.move(cx - dx, cy, { steps: 8 }); await g.p.mouse.up();
        await g.p.waitForFunction((sy) => Math.abs(scrollY - sy) > 800, startY, { timeout: 8000 }).catch(() => {});
        // momentum keeps scrolling after the drag: wait for the scroll to stop (the scrubbed story
        // lags behind it), then for the chapter to catch up
        await g.p.waitForFunction(() => new Promise((res) => {
          let last = scrollY, still = 0;
          const id = setInterval(() => {
            if (Math.abs(scrollY - last) < 1) { if (++still >= 4) { clearInterval(id); res(true); } }
            else { last = scrollY; still = 0; }
          }, 120);
        }), null, { timeout: 9000 }).catch(() => {});
        await g.p.waitForFunction(() => !!document.querySelector('.view--showcase .chapter.is-active'), null, { timeout: 5000 }).catch(() => {});
        // the scrub can settle in the gap between two chapters: step forward until one is active
        for (let i = 0; i < 16 && !(await g.p.evaluate(() => !!document.querySelector('.view--showcase .chapter.is-active'))); i++) {
          await g.p.evaluate(() => window.scrollBy(0, 120)); await g.p.waitForTimeout(150);
        }
        await g.p.waitForTimeout(400);
        drag = await g.p.evaluate((sy) => ({ y: Math.round(scrollY), delta: Math.round(scrollY) - sy, beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null }), startY);
      }
      await g.c.close();
      emit({ vp, id: 'g2-rail', section: 'gate', gate: 2, tap, tapErr, drag });
      console.log(vp, 'g2-rail', JSON.stringify({ tap, tapErr, drag }));
    }

    /* 3 — mobile index jump */
    if (vp === 'p375') {
      const g = await openPage('/');
      await g.p.locator('[data-open-index]:visible').first().click();
      await g.p.waitForTimeout(350);
      const opened = await g.p.evaluate(() => document.documentElement.classList.contains('index-open') && !document.getElementById('index-overlay').hidden);
      let jumpErr = null;
      try { await g.p.locator('[data-model-jump="4"]').click({ timeout: 6000 }); } catch (e) { jumpErr = String(e.message || e).slice(0, 160); }
      await g.p.waitForFunction(() => !!document.querySelector('.view--showcase .chapter.is-active[data-chapter^="veil-"]'), null, { timeout: 8000 }).catch(() => {});
      await g.p.waitForTimeout(400);
      const res = await g.p.evaluate(() => ({
        open: document.documentElement.classList.contains('index-open'),
        ovHidden: document.getElementById('index-overlay').hidden,
        y: Math.round(scrollY),
        beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null,
      }));
      await g.c.close();
      emit({ vp, id: 'g3-index', section: 'gate', gate: 3, opened, jumpErr, ...res });
      console.log(vp, 'g3-index', JSON.stringify({ opened, ...res }));
      /* P3 — index overlay yields to tray, Esc closes only top modal */
      const t = await openPage('/');
      await t.p.locator('[data-open-index]:visible').first().click();
      await t.p.waitForTimeout(350);
      await t.p.locator('#index-overlay .index-tray').click();
      await t.p.waitForTimeout(600);
      const midState = await t.p.evaluate(() => ({
        indexOpen: document.documentElement.classList.contains('index-open'),
        trayOpen: document.documentElement.classList.contains('tray-open'),
        panel: !document.querySelector('.tray-panel')?.hidden && getComputedStyle(document.querySelector('.tray-panel')).visibility !== 'hidden',
      }));
      await t.p.keyboard.press('Escape');
      await t.p.waitForTimeout(500);
      const endState = await t.p.evaluate(() => ({
        indexOpen: document.documentElement.classList.contains('index-open'),
        trayOpen: document.documentElement.classList.contains('tray-open'),
        ovHidden: document.getElementById('index-overlay').hidden,
      }));
      await t.c.close();
      emit({ vp, id: 'g-p3-overlay-tray', section: 'gate', gate: 'p3-overlay-tray', ...midState, after: endState });
      console.log(vp, 'p3-overlay-tray', JSON.stringify({ ...midState, after: endState }));
    }

    /* 4 — Studio GL: drag, spots/card, keyboard, Esc, card in viewport */
    {
      const g = await openPage('/studio', { reduced: true });
      await g.p.waitForTimeout(1200);
      const env = await docW(g.p);
      const out = { hasGl: env.hasGl, glLost: env.glLost };
      if (env.hasGl && !env.glLost) {
        const rect = await clipOf(g.p, '[data-studio-drag]');
        if (rect) {
          const a = await clipShot(g.p, g.cdp, rect);
          const db = await g.p.locator('[data-studio-drag]').boundingBox();
          const pt = await g.p.evaluate(() => {
            const e = document.querySelector('[data-studio-drag]');
            if (!e) return null;
            const r = e.getBoundingClientRect();
            for (const [fx, fy] of [[0.18, 0.82], [0.82, 0.82], [0.18, 0.25], [0.82, 0.25], [0.5, 0.85]]) {
              const x = r.left + r.width * fx, y = r.top + r.height * fy;
              const el = document.elementFromPoint(x, y);
              if (el === e) return { x, y };
            }
            return null;
          });
          if (db && pt) {
            await g.p.mouse.move(pt.x, pt.y); await g.p.mouse.down();
            await g.p.mouse.move(pt.x + Math.min(110, db.width * 0.30), pt.y - 24, { steps: 8 }); await g.p.mouse.up();
            await g.p.waitForTimeout(900);
          } else out.dragPointMissing = true;
          const b = await clipShot(g.p, g.cdp, rect);
          out.dragDiff = await imgDiff(g.p, a, b);
        } else out.dragDiff = null;
        const spots = g.p.locator('.studio-spot:visible');
        const spotCount = await spots.count();
        out.spots = spotCount;
        const spotId = await g.p.evaluate(() => {
          for (const b of document.querySelectorAll('.studio-spot')) {
            if (getComputedStyle(b).visibility === 'hidden') continue;
            const r = b.getBoundingClientRect();
            const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
            if (el && (el === b || b.contains(el))) return b.dataset.spot;
          }
          return null;
        });
        out.spotId = spotId;
        if (spotId) {
          const sp = g.p.locator(`.studio-spot[data-spot="${spotId}"]`);
          await sp.click({ timeout: 6000 }).catch(() => {}); await g.p.waitForTimeout(250);
          const card = g.p.locator('[data-studio-card]');
          const open = await card.isVisible().catch(() => false);
          const cinfo = await g.p.evaluate(() => {
            const e = document.querySelector('[data-studio-card]'); if (!e) return null;
            const r = e.getBoundingClientRect();
            return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), text: (e.textContent || '').trim().length };
          });
          out.cardOpen = open; out.cardRect = cinfo; out.cardText = cinfo ? cinfo.text : 0;
          await sp.click({ timeout: 6000 }).catch(() => {}); await g.p.waitForTimeout(250);
          out.cardClose = !(await card.isVisible().catch(() => true));
          await sp.click({ timeout: 6000 }).catch(() => {}); await g.p.waitForTimeout(200);
          await g.p.keyboard.press('Escape'); await g.p.waitForTimeout(250);
          out.cardEsc = !(await card.isVisible().catch(() => true));
          await sp.focus().catch(() => {});
          await g.p.keyboard.press('Enter'); await g.p.waitForTimeout(250);
          out.cardKey = await card.isVisible().catch(() => false);
          if (cinfo) {
            /* P3.5: keep card at least 8px inside the viewport */
            const ok = cinfo.l >= 8 && cinfo.t >= 8 && cinfo.r <= w - 8 && cinfo.b <= h - 8;
            if (!ok) console.log(vp, 'STUDIO-CARD-CLIP', JSON.stringify(cinfo));
            out.cardInView = ok;
          }
        }
      }
      await g.c.close();
      emit({ vp, id: 'g4-studio-gl', section: 'gate', gate: 4, ...out });
      console.log(vp, 'g4-studio-gl', JSON.stringify(out));
    }

    /* 6 — Studio variant determinism (reduced) + non-reduced check */
    {
      const g = await openPage('/studio', { reduced: true });
      await g.p.waitForTimeout(800);
      const rect = await clipOf(g.p, '[data-studio-drag]');
      let o = { rect: !!rect };
      if (rect) {
        await g.p.locator('.studio-tab[data-model="depth"]').click(); await g.p.waitForTimeout(500);
        const base = await clipShot(g.p, g.cdp, rect);
        await g.p.locator('.studio-tab[data-model="origin"]').click(); await g.p.waitForTimeout(250);
        await g.p.locator('.studio-opt[data-group="case"][data-opt="gold"]').click(); await g.p.waitForTimeout(150);
        await g.p.locator('.studio-opt[data-group="dial"][data-opt="midnight"]').click(); await g.p.waitForTimeout(550);
        const originGM = await clipShot(g.p, g.cdp, rect);
        await g.p.locator('.studio-tab[data-model="depth"]').click(); await g.p.waitForTimeout(550);
        const depthAfter = await clipShot(g.p, g.cdp, rect);
        await g.p.locator('.studio-tab[data-model="origin"]').click(); await g.p.waitForTimeout(550);
        const originBack = await clipShot(g.p, g.cdp, rect);
        o.diffDepthBase = await imgDiff(g.p, base, depthAfter);
        o.diffOriginPersist = await imgDiff(g.p, originGM, originBack);
      }
      await g.c.close();
      /* non-reduced tab swap: aria-current, panel, price, canvas changes after dissolve */
      const n = await openPage('/studio');
      await n.p.waitForTimeout(1400);
      const rect2 = await clipOf(n.p, '[data-studio-drag]');
      let nr = { rect: !!rect2 };
      if (rect2) {
        const before = await clipShot(n.p, n.cdp, rect2);
        await n.p.locator('.studio-tab[data-model="depth"]').click();
        await n.p.waitForTimeout(850);
        const after = await clipShot(n.p, n.cdp, rect2);
        nr.diff = await imgDiff(n.p, before, after);
        nr.ariaCurrent = await n.p.locator('.studio-tab[data-model="depth"]').getAttribute('aria-current');
        nr.ariaPressed = await n.p.locator('.studio-tab[data-model="depth"]').getAttribute('aria-pressed');
        nr.panel = await n.p.locator('[data-studio-panel]').innerText().catch(() => '');
        nr.price = await n.p.locator('[data-studio-price]').innerText().catch(() => '');
      }
      await n.c.close();
      emit({ vp, id: 'g6-studio-variant', section: 'gate', gate: 6, ...o, nonReduced: nr });
      console.log(vp, 'g6-studio-variant', JSON.stringify({ ...o, nonReduced: { ...nr, panel: undefined } }));
    }

    /* 7 — selected-model round-trip */
    {
      const g = await openPage('/');
      await scrollStory(g.p, 0.45);
      await g.p.waitForFunction(() => (document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || '').startsWith('orbit-'), null, { timeout: 8000 }).catch(() => {});
      const pre = await g.p.evaluate(() => document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null);
      await navTo(g.p, 'studio'); await waitRoute(g.p, 'studio'); await g.p.waitForTimeout(1300);
      const inStudio = await g.p.evaluate(() => {
        const tab = document.querySelector('.studio-tab[data-model="orbit"]');
        return {
          route: document.documentElement.dataset.route,
          pressed: tab?.getAttribute('aria-pressed'), current: tab?.getAttribute('aria-current'),
          panel: document.querySelector('[data-studio-panel]')?.innerText || '',
          price: document.querySelector('[data-studio-price]')?.innerText || '',
        };
      });
      await navTo(g.p, 'showcase'); await waitRoute(g.p, 'showcase'); await g.p.waitForTimeout(1600);
      await anyChapter(g.p);
      const back = await g.p.evaluate(() => {
        const s = document.querySelector('.story'); const rg = Math.max(0, s.offsetHeight - innerHeight);
        const expected = s.offsetTop + 0.432 * rg;
        const cs = (sel) => { const e = document.querySelector(sel); return e ? +getComputedStyle(e).opacity : null; };
        return {
          route: document.documentElement.dataset.route,
          beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null,
          y: Math.round(scrollY), expected: Math.round(expected), dy: Math.round(Math.abs(scrollY - expected)),
          coda: document.documentElement.classList.contains('is-coda'),
          railOp: cs('.view--showcase .rail'), hudOp: cs('.view--showcase .hud'),
        };
      });
      /* pick Split in Studio → Showcase lands on split-1 */
      await navTo(g.p, 'studio'); await waitRoute(g.p, 'studio'); await g.p.waitForTimeout(1200);
      await g.p.locator('.studio-tab[data-model="split"]').click(); await g.p.waitForTimeout(500);
      await navTo(g.p, 'showcase'); await waitRoute(g.p, 'showcase'); await g.p.waitForTimeout(1600);
      await anyChapter(g.p);
      const split = await g.p.evaluate(() => ({ beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null, route: document.documentElement.dataset.route }));
      await g.c.close();
      /* fresh defaults */
      const d = await openPage('/studio');
      await d.p.waitForTimeout(900);
      const defStudio = await d.p.evaluate(() => document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model || null);
      await navTo(d.p, 'showcase'); await waitRoute(d.p, 'showcase'); await d.p.waitForTimeout(1600);
      await anyChapter(d.p);
      const defBack = await d.p.evaluate(() => document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null);
      await d.c.close();
      emit({ vp, id: 'g7-roundtrip', section: 'gate', gate: 7, pre, inStudio, back, split, defStudio, defBack });
      console.log(vp, 'g7-roundtrip', JSON.stringify({ pre, tab: inStudio.pressed, orbit: back.beat, dy: back.dy, split: split.beat, defStudio, defBack }));
    }

    /* 8 — Studio accent + contrast + hover + showcase return */
    {
      const g = await openPage('/studio');
      await g.p.waitForTimeout(1200);
      const items = [];
      for (const id of ['origin', 'depth', 'orbit', 'split', 'veil']) {
        await g.p.locator(`.studio-tab[data-model="${id}"]`).click();
        // accent crossfade is time-based: wait for it to move off the old value, then to settle
        // the accent crossfade is time-based (400ms): require ≥720ms elapsed before two
        // equal samples count as settled — a slow frame used to make two 80ms samples
        // identical while the fade was still climbing
        // the 400ms accent fade is rAF-driven: a starved frame leaves the old colour in place for
        // seconds (veil once sampled with split's ink), so wait for the tab's own accent instead
        const want = (THEMES[id] || THEMES.studio).accent;
        let hits = 0;
        for (let k = 0; k < 50 && hits < 2; k++) {
          const got = (await g.p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())).match(/[\d.]+/g) || [];
          // ≤1 per channel, twice in a row: the fade rounds through neighbouring values on the way
          if (got.length >= 3 && Math.abs(got[0] - want[0]) <= 1 && Math.abs(got[1] - want[1]) <= 1 && Math.abs(got[2] - want[2]) <= 1) hits++;
          else hits = 0;
          if (hits < 2) await g.p.waitForTimeout(150);
        }
        const info = await g.p.evaluate(() => {
          const num = (s) => {
            const c = (s || '').match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
            if (c) return [c[1] * 255, c[2] * 255, c[3] * 255];
            const m = (s || '').match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
          };
          const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
          const contrast = (a, b) => { const A = lum(a), B2 = lum(b); return +(((Math.max(A, B2) + 0.05) / (Math.min(A, B2) + 0.05))).toFixed(2); };
          const html = getComputedStyle(document.documentElement);
          const accent = num(html.getPropertyValue('--accent'));
          const field = num(html.getPropertyValue('--field'));
          const kicker = document.querySelector('.hero--studio .kicker');
          const kcol = num(kicker ? getComputedStyle(kicker).color : '');
          return { accent, field, kickerColor: kcol, kickerContrast: contrast(kcol, field) };
        });
        let nodeId = 0;
        try {
          await g.cdp.send('DOM.enable'); await g.cdp.send('CSS.enable');
          const doc = await g.cdp.send('DOM.getDocument', { depth: 0 });
          nodeId = (await g.cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '.view--studio .btn-primary' })).nodeId || 0;
          if (nodeId) await g.cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] });
        } catch {}
        await g.p.waitForTimeout(120);
        await g.p.waitForFunction(() => !(document.querySelector('.view--studio .btn-primary')?.getAnimations?.() || []).some((a) => a.playState === 'running'), null, { timeout: 2000 }).catch(() => {});
        await g.p.waitForTimeout(80);
        const hov = await g.p.evaluate(() => {
          const num = (s) => {
            const c = (s || '').match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
            if (c) return [c[1] * 255, c[2] * 255, c[3] * 255];
            const m = (s || '').match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
          };
          const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
          const e = document.querySelector('.btn-primary'); if (!e) return null;
          const cs = getComputedStyle(e); const a = num(cs.color), b = num(cs.backgroundColor);
          const A = lum(a), B2 = lum(b);
          return { color: cs.color, bg: cs.backgroundColor, contrast: +(((Math.max(A, B2) + 0.05) / (Math.min(A, B2) + 0.05))).toFixed(2) };
        });
        if (nodeId) await g.cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] }).catch(() => {});
        await g.p.waitForTimeout(120);
        items.push({ id, ...info, hover: hov });
      }
      await navTo(g.p, 'showcase'); await waitRoute(g.p, 'showcase'); await g.p.waitForTimeout(1600);
      await anyChapter(g.p);
      const show = await g.p.evaluate(() => {
        const num = (s) => { const m = (s || '').match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]]; };
        return { accent: num(getComputedStyle(document.documentElement).getPropertyValue('--accent')), theme: document.documentElement.dataset.theme || null, beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null };
      });
      await g.c.close();
      emit({ vp, id: 'g8-accent', section: 'gate', gate: 8, items, show });
      console.log(vp, 'g8-accent', JSON.stringify({ items: items.map((x) => [x.id, x.accent, x.kickerContrast, x.hover?.contrast]), show }));
    }

    }

    if (BASE2) {
    /* 9 — fly-through + reduced motion */
    {
      const g = await openPage('/');
      await scrollStory(g.p, 0.40); await g.p.waitForTimeout(900);
      await g.p.locator('.view--showcase .rail [data-model-go="2"]').click(); await g.p.waitForTimeout(1300);
      const f0 = await clipShot(g.p, g.cdp, centerClip);
      let t0 = Date.now();
      const visDirect = g.p.locator('.site-head a[data-nav="studio"]:visible');
      if (await visDirect.count()) await visDirect.first().click();
      else {
        await g.p.locator('[data-open-index]:visible').first().click(); await g.p.waitForTimeout(350);
        t0 = Date.now();
        await g.p.locator('#index-overlay a[data-nav="studio"]:visible').first().click();
      }
      await g.p.waitForTimeout(Math.max(0, 115 - (Date.now() - t0)));
      const f1 = await clipShot(g.p, g.cdp, centerClip);
      let flyFwd = await imgDiff(g.p, f0, f1);
      if (flyFwd < 1.5) {
        await g.p.waitForTimeout(30);
        const f1b = await clipShot(g.p, g.cdp, centerClip);
        flyFwd = Math.max(flyFwd, await imgDiff(g.p, f0, f1b));
      }
      await waitRoute(g.p, 'studio'); await g.p.waitForTimeout(900);
      const landed = await g.p.evaluate(() => ({ route: document.documentElement.dataset.route, tab: document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model || null }));
      /* back */
      const b0 = await clipShot(g.p, g.cdp, centerClip);
      let t1 = Date.now();
      const backDirect = g.p.locator('.site-head a[data-nav="showcase"]:visible');
      if (await backDirect.count()) await backDirect.first().click();
      else {
        await g.p.locator('[data-open-index]:visible').first().click(); await g.p.waitForTimeout(350);
        t1 = Date.now();
        await g.p.locator('#index-overlay a[data-nav="showcase"]:visible').first().click();
      }
      await g.p.waitForTimeout(Math.max(0, 115 - (Date.now() - t1)));
      const b1 = await clipShot(g.p, g.cdp, centerClip);
      let flyBack = await imgDiff(g.p, b0, b1);
      if (flyBack < 1.5) {
        await g.p.waitForTimeout(30);
        const b1b = await clipShot(g.p, g.cdp, centerClip);
        flyBack = Math.max(flyBack, await imgDiff(g.p, b0, b1b));
      }
      await waitRoute(g.p, 'showcase'); await g.p.waitForTimeout(1600);
      const backLand = await g.p.evaluate(() => ({ route: document.documentElement.dataset.route, beat: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null }));
      await g.c.close();
      /* reduced: no fly, <400ms, focus on destination h1 */
      const r = await openPage('/', { reduced: true });
      await scrollStory(r.p, 0.40); await r.p.waitForTimeout(700);
      const rd = r.p.locator('.site-head a[data-nav="studio"]:visible');
      if (!(await rd.count())) {
        await r.p.locator('[data-open-index]:visible').first().click();
        await r.p.waitForTimeout(350);
      }
      await r.p.evaluate(() => {
        window.__clickT = 0; window.__reducedMs = 0;
        document.addEventListener('click', () => { window.__clickT = performance.now(); }, { capture: true, once: true });
        document.addEventListener('focusin', (e) => {
          if (window.__clickT && e.target?.tagName === 'H1' && e.target.closest?.('.view--studio')) {
            window.__reducedMs = Math.round(performance.now() - window.__clickT);
          }
        }, true);
      });
      if (await rd.count()) await rd.first().click();
      else {
        const il = r.p.locator('#index-overlay a[data-nav="studio"]:visible').first();
        try { await il.click({ timeout: 8000 }); }
        catch { await il.evaluate((el) => el.click()); }
      }
      // §36 QA: poll from Node with r.p.evaluate, never with the page's own timer. The
      // reduced-motion page is a second tab and Chromium throttles a hidden tab's timers, so the
      // in-page waitForFunction (4500ms, polling 100) timed out although focusin had already
      // landed on the studio h1 14ms after the click (reducedMs). The assertion is unchanged:
      // route studio + focus on its h1. An evaluate that throws means the document is gone (a
      // real navigation, not the SPA swap) — record that instead of masking it.
      const fT0 = Date.now();
      let focusOk = false, focusAt = null, focusErr = null;
      while (Date.now() - fT0 < 6000) {
        let hit = false;
        try {
          hit = await r.p.evaluate(() => document.documentElement.dataset.route === 'studio' && document.activeElement?.tagName === 'H1');
        } catch (e) {
          focusErr = String(e?.message || e).slice(0, 160);
          break;
        }
        if (hit) { focusOk = true; focusAt = Date.now() - fT0; break; }
        await new Promise((res) => setTimeout(res, 100));
      }
      const reducedMs = await r.p.evaluate(() => window.__reducedMs || Math.round(performance.now() - (window.__clickT || performance.now())));
      const rFocus = await r.p.evaluate(() => ({
        tag: document.activeElement?.tagName || null,
        h1: !!document.querySelector('.view--studio h1') && document.activeElement === document.querySelector('.view--studio h1'),
        route: document.documentElement.dataset.route,
      }));
      await r.c.close();
      emit({ vp, id: 'g9-fly', section: 'gate', gate: 9, flyFwd, flyBack, landed, backLand, reducedMs, focusOk, focusAt, focusErr, rFocus });
      console.log(vp, 'g9-fly', JSON.stringify({ flyFwd, flyBack, landed, backLand, reducedMs, focusOk, focusAt, focusErr }));
    }

    /* 10 — coda-hud hidden outside Coda (P1-F) */
    {
      const hudState = async (page) => page.evaluate(() => {
        const hud = document.querySelector('.coda-hud');
        if (!hud) return { missing: true };
        const label = document.querySelector('.coda-label');
        const readout = document.querySelector('.coda-readout');
        const cta = document.querySelector('.coda-cta');
        const cs = (e) => e ? getComputedStyle(e) : null;
        const hs = cs(hud), ls = cs(label), rs = cs(readout), cts = cs(cta);
        const h = hud.getBoundingClientRect();
        const intro = document.querySelector('.chapter--intro h1') || document.querySelector('.chapter--intro .ch-text');
        let overlapPx = 0;
        if (intro) {
          const q = intro.getBoundingClientRect();
          const x = Math.max(0, Math.min(h.right, q.right) - Math.max(h.left, q.left));
          const y = Math.max(0, Math.min(h.bottom, q.bottom) - Math.max(h.top, q.top));
          overlapPx = x > 0 && y > 0 ? +y.toFixed(1) : 0;
        }
        const rendered = hud.getClientRects().length > 0;
        const visible = rendered && !!hs && hs.visibility !== 'hidden' && +hs.opacity > 0.05;
        const cr = cta ? cta.getBoundingClientRect() : null;
        const ctaInView = !!cr && cr.bottom > 0 && cr.top < innerHeight && cr.right > 0 && cr.left < innerWidth
          && !!cts && cts.visibility !== 'hidden' && +cts.opacity > 0.05;
        return {
          hidden: hud.classList.contains('is-hidden'),
          on: hud.classList.contains('is-on'),
          opacity: hs ? +hs.opacity : null,
          visibility: hs?.visibility || null,
          labelVisible: visible && !!ls && ls.visibility !== 'hidden' && +ls.opacity > 0.05,
          readoutOpacity: rs ? +rs.opacity : null,
          ctaOn: !!cta && cta.classList.contains('is-on'),
          ctaInView,
          codaClass: document.documentElement.classList.contains('is-coda'),
          overlapPx,
          visibleOverlapPx: visible ? overlapPx : 0,
          visible,
        };
      });
      const scrollCoda = async (page, f) => page.evaluate((f) => {
        const c = document.querySelector('.coda');
        const top = c.getBoundingClientRect().top + scrollY;
        const rg = Math.max(0, c.getBoundingClientRect().height - innerHeight);
        window.scrollTo(0, Math.round(top + rg * f));
      }, f);
      const waitHidden = (page) => page.waitForFunction(() => {
        const h = document.querySelector('.coda-hud');
        if (!h) return false;
        const s = getComputedStyle(h);
        return h.classList.contains('is-hidden') && (s.visibility === 'hidden' || +s.opacity < 0.05);
      }, null, { timeout: 8000 }).catch(() => {});
      const waitVisible = (page) => page.waitForFunction(() => {
        const h = document.querySelector('.coda-hud');
        if (!h) return false;
        const s = getComputedStyle(h);
        return !h.classList.contains('is-hidden') && s.visibility !== 'hidden' && +s.opacity > 0.5;
      }, null, { timeout: 8000 }).catch(() => {});

      const g = await openPage('/');
      const top = await hudState(g.p);
      await scrollStory(g.p, 0.96);
      await g.p.waitForFunction(() => !!document.querySelector('.view--showcase .chapter.is-active[data-chapter="finale"]'), null, { timeout: 8000 }).catch(() => {});
      await waitHidden(g.p);
      const finale = await hudState(g.p);
      await scrollCoda(g.p, 0.68);
      await waitVisible(g.p);
      await g.p.waitForFunction(() => { const q = document.querySelector('.coda-readout'); return q && +getComputedStyle(q).opacity > 0.5; }, null, { timeout: 8000 }).catch(() => {});
      const coda = await hudState(g.p);
      await scrollCoda(g.p, 1);
      await g.p.waitForFunction(() => document.querySelector('.coda-cta')?.classList.contains('is-on'), null, { timeout: 8000 }).catch(() => {});
      const bottom = await hudState(g.p);
      await g.p.evaluate(() => window.scrollTo(0, 0));
      await waitHidden(g.p);
      const back = await hudState(g.p);
      // beat transition probe: at no sampled coda progress may more than one beat be visible
      const beats = [];
      for (const f of [0.285, 0.305, 0.585, 0.605, 0.835, 0.855]) {
        await scrollCoda(g.p, f);
        // §36b ronde 2: the driver scrubs at 0.5s; a fixed 80/140ms read caught the beat mid-transition (n=0)
        await g.p.waitForFunction(() => [...document.querySelectorAll('.coda-beat')]
          .filter((b) => { const s = getComputedStyle(b); return s.visibility !== 'hidden' && +s.opacity > 0.5; }).length === 1,
          null, { timeout: 3000 }).catch(() => {});
        let worst = { n: 0, vis: [] };
        for (const wait of [80, 220]) {
          await g.p.waitForTimeout(wait === 80 ? 80 : 140);
          const vis = await g.p.evaluate(() => [...document.querySelectorAll('.coda-beat')].map((b, i) => {
            const s = getComputedStyle(b);
            return { i, op: +s.opacity, vis: s.visibility };
          }).filter((x) => x.vis !== 'hidden' && x.op > 0.05).map((x) => x.i));
          if (vis.length > worst.n) worst = { n: vis.length, vis };
        }
        beats.push({ f, n: worst.n, vis: worst.vis });
      }
      await g.c.close();

      const r = await openPage('/', { reduced: true });
      const rTop = await hudState(r.p);
      await scrollCoda(r.p, 0.68);
      await waitVisible(r.p);
      const rCoda = await hudState(r.p);
      await r.c.close();

      const o = await openPage('/');
      await navTo(o.p, 'studio'); await waitRoute(o.p, 'studio'); await o.p.waitForTimeout(800);
      const studio = await hudState(o.p);
      await navTo(o.p, 'atelier'); await waitRoute(o.p, 'atelier'); await o.p.waitForTimeout(800);
      const atelier = await hudState(o.p);
      await o.c.close();

      emit({ vp, id: 'g10-coda-hud', section: 'gate', gate: 10, normal: { top, finale, coda, bottom, back }, reduced: { top: rTop, coda: rCoda }, studio, atelier, beats });
      console.log(vp, 'g10-coda-hud', JSON.stringify({ top: top.opacity, finale: finale.opacity, coda: coda.opacity, bottomCta: bottom.ctaOn, back: back.opacity, rTop: rTop.opacity, rCoda: rCoda.opacity, studio: studio.visible, atelier: atelier.visible, beatsMax: Math.max(...beats.map((b) => b.n)) }));
    }

    /* 12 — §28b callout layer (Atelier / Coda / Showcase) + Studio hotspot focus */
    {
      const calloutState = async (page, sel, prefix = '') => page.evaluate(({ sel, prefix }) => {
        const layer = document.querySelector(sel);
        if (!layer) return { labels: [], lines: [], count: 0, pointer: null };
        const labels = [...layer.querySelectorAll('.callout')]
          .filter((el) => !prefix || (el.dataset.callout || '').startsWith(prefix))
          .map((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            const op = +cs.opacity;
            const on = cs.visibility !== 'hidden' && cs.display !== 'none' && op > 0.05 && r.width > 0 && r.height > 0;
            // §28b: is the label really the top-most paint at its own centre?
            let hit = false;
            if (on) {
              const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
              const prev = el.style.pointerEvents;
              el.style.pointerEvents = 'auto';
              const top = document.elementFromPoint(cx, cy);
              el.style.pointerEvents = prev;
              hit = !!top && (top === el || el.contains(top));
            }
            const inVp = r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5;
            const sil = layer.__sil && layer.__sil[el.dataset.callout] ? { ...layer.__sil[el.dataset.callout] } : null;
            return { id: el.dataset.callout, op, vis: cs.visibility, pe: cs.pointerEvents, on, hit, inVp, sil,
              rect: { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height } };
          });
        const lines = [...layer.querySelectorAll('.callout-line')]
          .filter((g) => !prefix || (g.dataset.calloutLine || '').startsWith(prefix))
          .map((g) => {
            const p = g.querySelector('.callout-path');
            const cs = p ? getComputedStyle(p) : null;
            let len = 0;
            try { len = p ? p.getTotalLength() : 0; } catch {}
            const segs = ((p && p.getAttribute('d')) || '').match(/[LQC]/g)?.length || 0;
            // §28b: sampled polyline for the leader-vs-leader / leader-vs-silhouette geometry checks
            const pts = [];
            try {
              if (p && len > 0) for (let i = 0; i <= 32; i++) { const q = p.getPointAtLength(len * i / 32); pts.push([+q.x.toFixed(1), +q.y.toFixed(1)]); }
            } catch {}
            const gs = getComputedStyle(g);
            return { id: g.dataset.calloutLine, active: g.classList.contains('is-active'), len: +len.toFixed(1), segs, op: cs ? +cs.opacity : 0,
              dash: cs ? cs.strokeDashoffset : null, vis: cs ? cs.visibility : null, disp: cs ? cs.display : null, gvis: gs.visibility, gdisp: gs.display, pts };
          });
        const pe = layer.querySelector('.callout') ? getComputedStyle(layer.querySelector('.callout')).pointerEvents : null;
        return { labels, lines, count: labels.filter((x) => x.on).length, pointer: pe, dbg: layer.__dbg || null, silAll: layer.__silAll || null };
      }, { sel, prefix });

      const safeRects = async (page, sels) => page.evaluate((sels) => sels.map((s) => {
        const el = document.querySelector(s);
        if (!el) return null;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05 || r.width < 2 || r.height < 2) return null;
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height };
      }).filter(Boolean), sels);

      const overlapPct = (a, b) => {
        const w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
        const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        if (w <= 0 || h <= 0 || a.w <= 0 || a.h <= 0) return 0;
        return +(100 * w * h / (a.w * a.h)).toFixed(2);
      };
      const rectGap = (a, b) => {
        const dx = Math.max(0, Math.max(a.l - b.r, b.l - a.r));
        const dy = Math.max(0, Math.max(a.t - b.b, b.t - a.b));
        return +Math.hypot(dx, dy).toFixed(1);
      };
      const maxOverlap = (st, safe) => {
        let m = 0;
        for (const l of st.labels.filter((x) => x.on)) for (const q of safe) m = Math.max(m, overlapPct(l.rect, q));
        return m;
      };
      const inside = (st) => st.labels.filter((x) => x.on).every((l) => l.rect.l >= 0 && l.rect.t >= 0 && l.rect.r <= w + 1 && l.rect.b <= h + 1);
      const labelContrast = async (page) => page.evaluate(() => {
        const el = document.querySelector('#showcase-callouts .callout, #atelier-callouts .callout');
        const probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;color:var(--field)';
        document.body.appendChild(probe);
        const field = getComputedStyle(probe).color;
        probe.remove();
        const rgb = (s) => {
          const c = (s || '').match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
          if (c) return [c[1] * 255, c[2] * 255, c[3] * 255];
          const m = (s || '').match(/[\d.]+/g) || [0, 0, 0]; return [+m[0], +m[1], +m[2]];
        };
        const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
        const a = lum(rgb(getComputedStyle(el || document.documentElement).color)), b = lum(rgb(field));
        return +(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05))).toFixed(2);
      });
      const allVisible = async (page) => page.evaluate(() => [...document.querySelectorAll('.callout')].filter((el) => {
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
      }).map((el) => el.dataset.callout));

      /* Atelier: callout in 02 and 04, inactive elsewhere, clean on /studio */
      const settleAt = async (page, id) => {
        await page.waitForFunction((id) => {
          const els = [...document.querySelectorAll('#atelier-callouts .callout')];
          const own = els.find((e) => e.dataset.callout === id);
          return !!own && +getComputedStyle(own).opacity > 0.95
            && els.every((e) => e === own || +getComputedStyle(e).opacity < 0.05);
        }, id, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(200);
      };
      const ga = await openPage('/atelier');
      await ga.p.waitForTimeout(600);
      const scrollAt = async (page, pt) => page.evaluate(({ pt, vh }) => {
        const s = document.querySelector('[data-atelier-story]');
        const top = s.getBoundingClientRect().top + scrollY;
        window.scrollTo(0, Math.round(top + Math.max(0, s.getBoundingClientRect().height - vh) * pt));
      }, { pt, vh: h });
      await scrollAt(ga.p, 0.26);
      await ga.p.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === '02', null, { timeout: 8000 }).catch(() => {});
      await settleAt(ga.p, '02');
      const at02 = await calloutState(ga.p, '#atelier-callouts');
      const at02Safe = await safeRects(ga.p, ['.view--atelier .chapter.is-active .ch-text', '.hud--atelier', '.rail']);
      await scrollAt(ga.p, 0.55);
      await ga.p.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === '04', null, { timeout: 8000 }).catch(() => {});
      await settleAt(ga.p, '04');
      const at04 = await calloutState(ga.p, '#atelier-callouts');
      const atContrast = await labelContrast(ga.p);
      const at04Safe = await safeRects(ga.p, ['.view--atelier .chapter.is-active .ch-text', '.hud--atelier', '.rail']);
      await scrollAt(ga.p, 0.40);
      await ga.p.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === '03', null, { timeout: 8000 }).catch(() => {});
      await settleAt(ga.p, '03');
      const at03 = await calloutState(ga.p, '#atelier-callouts');
      const at03Safe = await safeRects(ga.p, ['.view--atelier .chapter.is-active .ch-text', '.hud--atelier', '.rail']);
      await navTo(ga.p, 'studio'); await waitRoute(ga.p, 'studio'); await ga.p.waitForTimeout(700);
      const atStudioLeak = await allVisible(ga.p);
      await ga.c.close();

      /* Coda: exploded callouts at beat 0, gone everywhere else, reduced static */
      const gc = await openPage('/');
      const scrollCoda = async (page, f) => page.evaluate((f) => {
        const c = document.querySelector('.coda');
        const top = c.getBoundingClientRect().top + scrollY;
        const rg = Math.max(0, c.getBoundingClientRect().height - innerHeight);
        window.scrollTo(0, Math.round(top + rg * f));
      }, f);
      // §33 ronde 5c (g12-callouts flake at p375): beat 0's active window shifts a few percent with
      // the section height, so sweep the progress until the labels really are on instead of trusting 0.14.
      const codaB0Pred = () => {
        const labs = [...document.querySelectorAll('#showcase-callouts .callout')].filter((e) => e.dataset.callout.startsWith('coda-'));
        const need = matchMedia('(max-width: 1023px), (orientation: portrait)').matches ? 2 : 4;
        const on = labs.filter((e) => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.8; }).length;
        const ln = [...document.querySelectorAll('#showcase-callouts .callout-line')]
          .filter((g) => g.dataset.calloutLine.startsWith('coda-') && g.classList.contains('is-active')).length;
        return on >= need && ln >= need;
      };
      for (const f of [0.14, 0.12, 0.16, 0.10, 0.18, 0.08, 0.20, 0.06, 0.0]) {
        await scrollCoda(gc.p, f); // 0.14 matches the d1440/p375-coda-0-full.jpg screenshot
        const ok = await gc.p.waitForFunction(codaB0Pred, null, { timeout: 1200 }).then(() => true).catch(() => false);
        if (ok) break;
      }
      await gc.p.waitForTimeout(350);
      const coda0 = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      const coda0Safe = await safeRects(gc.p, ['.coda-beat.is-active .ch-text', '.coda-hud', '.coda-cta']);
      const waitNoCoda = (page) => page.waitForFunction(() => [...document.querySelectorAll('#showcase-callouts .callout')]
        .filter((e) => e.dataset.callout.startsWith('coda-'))
        .every((e) => +getComputedStyle(e).opacity < 0.05), null, { timeout: 6000 }).catch(() => {});
      await scrollCoda(gc.p, 0.42); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const coda1 = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await scrollCoda(gc.p, 0.72); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const coda2 = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await scrollCoda(gc.p, 0.93); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const coda3 = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await scrollCoda(gc.p, 1); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const codaBottom = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await gc.p.evaluate(() => window.scrollTo(0, 0)); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const codaTop = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await scrollStory(gc.p, 0.96); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const codaFinale = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await gc.p.evaluate(() => window.scrollTo(0, 0)); await waitNoCoda(gc.p); await gc.p.waitForTimeout(250);
      const codaBack = await calloutState(gc.p, '#showcase-callouts', 'coda-');
      await navTo(gc.p, 'studio'); await waitRoute(gc.p, 'studio'); await gc.p.waitForTimeout(700);
      const codaStudioLeak = await allVisible(gc.p);
      await navTo(gc.p, 'atelier'); await waitRoute(gc.p, 'atelier'); await gc.p.waitForTimeout(700);
      const codaAtelierLeak = await allVisible(gc.p);
      await gc.c.close();

      const gr = await openPage('/', { reduced: true });
      await gr.p.waitForTimeout(700);
      const rTop = await calloutState(gr.p, '#showcase-callouts', 'coda-');
      // deterministic coda progress (beat centring lands past beat 0 when the section is short)
      await scrollCoda(gr.p, 0.08);
      await gr.p.waitForFunction(() => {
        const labs = [...document.querySelectorAll('#showcase-callouts .callout')].filter((e) => e.dataset.callout.startsWith('coda-'));
        const need = matchMedia('(max-width: 1023px), (orientation: portrait)').matches ? 2 : 4;
        return labs.filter((e) => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.8; }).length >= need;
      }, null, { timeout: 4000 }).catch(() => {});
      await gr.p.waitForTimeout(300);
      const rB0 = await calloutState(gr.p, '#showcase-callouts', 'coda-');
      await scrollCoda(gr.p, 0.42);
      await gr.p.waitForFunction(() => [...document.querySelectorAll('#showcase-callouts .callout')]
        .filter((e) => e.dataset.callout.startsWith('coda-'))
        .every((e) => +getComputedStyle(e).opacity < 0.05), null, { timeout: 6000 }).catch(() => {});
      await gr.p.waitForTimeout(250);
      const rB1 = await calloutState(gr.p, '#showcase-callouts', 'coda-');
      await gr.c.close();

      /* Showcase: one spec callout in the five detail chapters, none elsewhere */
      const gs = await openPage('/');
      const SC_CALL = [['origin-3', 0.144], ['depth-2', 0.288], ['orbit-3', 0.514], ['split-3', 0.700], ['veil-3', 0.886]];
      const scShow = [];
      for (const [id, pt] of SC_CALL) {
        await scrollStory(gs.p, pt);
        await gs.p.waitForFunction((id) => document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter === id, id, { timeout: 8000 }).catch(() => {});
        await gs.p.waitForFunction((id) => {
          const el = document.querySelector(`#showcase-callouts .callout[data-callout="${id}"]`);
          const ln = document.querySelector(`#showcase-callouts .callout-line[data-callout-line="${id}"]`);
          if (!el || !ln) return false;
          const cs = getComputedStyle(el);
          const others = [...document.querySelectorAll('#showcase-callouts .callout')]
            .filter((e) => !e.dataset.callout.startsWith('coda-') && e.dataset.callout !== id);
          return ln.classList.contains('is-active') && cs.visibility !== 'hidden' && +cs.opacity > 0.8
            && others.every((e) => +getComputedStyle(e).opacity < 0.05);
        }, id, { timeout: 9000 }).catch(() => {});
        await gs.p.waitForTimeout(300);
        const st = await calloutState(gs.p, '#showcase-callouts', 'origin-');
        // prefix filtering is awkward across ids; fetch whole layer and filter in node
        const all = await calloutState(gs.p, '#showcase-callouts');
        const own = { ...all, labels: all.labels.filter((l) => !(l.id || '').startsWith('coda-') && (l.id === id || !l.on)), };
        const safe = await safeRects(gs.p, ['.view--showcase .chapter.is-active .ch-text', '.view--showcase .hud', '.view--showcase .rail']);
        const chText = await safeRects(gs.p, ['.view--showcase .chapter.is-active .ch-text', '.view--showcase .hud']);
        const actLab = all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-'));
        scShow.push({ id, labels: actLab, dbg: (all.dbg || {})[id] || null, silAll: all.silAll || null,
          gapCopy: chText.length && actLab.length ? Math.min(...actLab.flatMap((l) => chText.map((q) => rectGap(l.rect, q)))) : null, count: all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-')).length,
          active: all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-')).map((l) => l.id),
          opMin: Math.min(...all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-')).map((l) => l.op), 1),
          overlap: maxOverlap({ labels: all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-')) }, safe),
          lines: all.lines.filter((x) => x.active && !(x.id || '').startsWith('coda-')),
          pointer: all.pointer, inside: all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-')).every((l) => l.rect.l >= 0 && l.rect.t >= 0 && l.rect.r <= w + 1 && l.rect.b <= h + 1),
          ownCount: own.count });
      }
      const scZero = [];
      for (const [id, pt] of [['intro', 0.020], ['origin-1', 0.062], ['depth-3', 0.328], ['orbit-1', 0.434], ['split-2', 0.660], ['veil-1', 0.806], ['finale', 0.975]]) {
        await scrollStory(gs.p, pt);
        await gs.p.waitForFunction((id) => document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter === id, id, { timeout: 8000 }).catch(() => {});
        await gs.p.waitForFunction(() => [...document.querySelectorAll('#showcase-callouts .callout')]
          .filter((e) => !e.dataset.callout.startsWith('coda-'))
          .every((e) => +getComputedStyle(e).opacity < 0.05), null, { timeout: 6000 }).catch(() => {});
        await gs.p.waitForTimeout(250);
        const all = await calloutState(gs.p, '#showcase-callouts');
        scZero.push({ id, count: all.labels.filter((l) => l.on && !(l.id || '').startsWith('coda-')).length });
      }
      await gs.c.close();

      /* Studio: hotspot click focuses the camera + card, Esc/toggle restores, reduced instant */
      const gst = await openPage('/studio');
      await gst.p.waitForTimeout(2000);
      // §28 note: reset the idle turntable so the front hotspots are in their default pose
      await gst.p.evaluate(() => window.dispatchEvent(new Event('studio-reset')));
      await gst.p.waitForTimeout(350);
      const srect = await clipOf(gst.p, '[data-studio-drag]');
      const sBase = srect ? await clipShot(gst.p, gst.cdp, srect) : null;
      await gst.p.locator('.studio-spot[data-spot="dial"]').dispatchEvent('click');
      await gst.p.waitForTimeout(700);
      const sOn = await gst.p.evaluate(() => {
        const v = document.querySelector('.view--studio');
        return { focus: v?.dataset.focus || null, isFocus: !!v?.classList.contains('is-focus'), card: !document.querySelector('[data-studio-card]')?.hidden,
          dragFocus: !!document.querySelector('[data-studio-drag]')?.classList.contains('is-focus'),
          spots: [...document.querySelectorAll('.studio-spot')].map((b) => ({ id: b.dataset.spot, vis: b.style.visibility, tf: b.style.transform })) };
      });
      const sFocusShot = srect ? await clipShot(gst.p, gst.cdp, srect) : null;
      const sDiff = sBase && sFocusShot ? await imgDiff(gst.p, sBase, sFocusShot) : 0;
      await gst.p.keyboard.press('Escape'); await gst.p.waitForTimeout(600);
      const sEsc = await gst.p.evaluate(() => ({ focus: document.querySelector('.view--studio')?.dataset.focus || null,
        card: !document.querySelector('[data-studio-card]')?.hidden }));
      await gst.p.locator('.studio-spot[data-spot="dial"]').dispatchEvent('click'); await gst.p.waitForTimeout(650);
      await gst.p.locator('.studio-spot[data-spot="dial"]').dispatchEvent('click'); await gst.p.waitForTimeout(500);
      const sToggle = await gst.p.evaluate(() => ({ focus: document.querySelector('.view--studio')?.dataset.focus || null,
        card: !document.querySelector('[data-studio-card]')?.hidden }));
      await gst.c.close();

      const gsr = await openPage('/studio', { reduced: true });
      await gsr.p.waitForTimeout(900);
      const rrect = await clipOf(gsr.p, '[data-studio-drag]');
      const rBase = rrect ? await clipShot(gsr.p, gsr.cdp, rrect) : null;
      const t0 = Date.now();
      await gsr.p.locator('.studio-spot[data-spot="dial"]').dispatchEvent('click');
      await gsr.p.waitForTimeout(120);
      const srOn = await gsr.p.evaluate(() => ({ focus: document.querySelector('.view--studio')?.dataset.focus || null,
        card: !document.querySelector('[data-studio-card]')?.hidden }));
      const rFocusShot = rrect ? await clipShot(gsr.p, gsr.cdp, rrect) : null;
      const rDiff = rBase && rFocusShot ? await imgDiff(gsr.p, rBase, rFocusShot) : 0;
      await gsr.c.close();

      emit({
        vp, id: 'g12-callouts', section: 'gate', gate: 12, contrast: atContrast,
        atelier: { at02, at04, at03, atStudioLeak,
          at02Overlap: maxOverlap(at02, at02Safe), at04Overlap: maxOverlap(at04, at04Safe),
          at03Overlap: maxOverlap(at03, at03Safe),
          at02Inside: inside(at02), at04Inside: inside(at04), at03Inside: inside(at03),
          at02Paths: at02.lines.filter((x) => x.active).length, at04Paths: at04.lines.filter((x) => x.active).length,
          at03Paths: at03.lines.filter((x) => x.active).length },
        coda: { coda0, coda0Dbg: coda0.dbg || null, coda0Overlap: maxOverlap(coda0, coda0Safe), coda0Inside: inside(coda0),
          coda1, coda2, coda3, codaBottom, codaTop, codaFinale, codaBack, codaStudioLeak, codaAtelierLeak,
          rTop, rB0, rB1, paths: coda0.lines.filter((x) => x.active).length,
          mobile: w < 900 || h > w },
        showcase: { show: scShow, zero: scZero, leak: [] },
        studio: { srect: !!srect, focus: sOn, diff: sDiff, esc: sEsc, toggle: sToggle,
          reduced: { focus: srOn, diff: rDiff, ms: Date.now() - t0 } },
      });
      console.log(vp, 'g12-callouts', JSON.stringify({
        at02: at02.count, at04: at04.count, at03: at03.count, atLeak: atStudioLeak.length,
        coda0: coda0.count, coda1: coda1.count, codaLeak: codaStudioLeak.length + codaAtelierLeak.length,
        scCounts: scShow.map((x) => `${x.id}:${x.count}`), scZeroMax: Math.max(...scZero.map((x) => x.count)),
        studioFocus: sOn.focus, sDiff: +(+sDiff).toFixed(1), rFocus: srOn.focus,
      }));
    }

    }

    /* 13 — V2.21 (§29) live horology: local clock readout + Split chronograph */
    if (NEW && (vp === 'd1440' || vp === 'p375')) {
      const s = await openPage('/studio?model=split&clock=10:09:30');
      await s.p.waitForTimeout(1400);
      const live = await s.p.evaluate(() => {
        const el = document.querySelector('[data-live-time]');
        return {
          text: (el?.textContent || '').trim(),
          line: (el?.closest('.studio-live')?.textContent || '').replace(/\s+/g, ' ').trim(),
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
          t1: Date.now(),
        };
      });
      await s.p.waitForTimeout(1200);
      const t2 = await s.p.evaluate(() => ({
        text: (document.querySelector('[data-live-time]')?.textContent || '').trim(), t: Date.now(),
      }));
      live.text2 = t2.text;
      // the readout follows wall time, so the gap between the two reads is what it must match —
      // a busy runner can stretch that gap past 3 s
      live.ms = t2.t - live.t1;
      const readout = () => s.p.evaluate(() => (document.querySelector('[data-chrono-readout]')?.textContent || '').trim());
      const secs = (t) => {
        const m = /^(\d+):(\d+)\.(\d)$/.exec((t || '').trim());
        return m ? Number(m[1]) * 60 + Number(m[2]) + Number(m[3]) / 10 : NaN;
      };
      const ctrls = await s.p.evaluate(() => {
        const q = (k) => {
          const b = document.querySelector(`[data-chrono="${k}"]`);
          if (!b) return null;
          const r = b.getBoundingClientRect();
          const cs = getComputedStyle(b);
          return { w: Math.round(r.width), h: Math.round(r.height), vis: cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 };
        };
        const box = document.querySelector('[data-chrono-controls]');
        return {
          start: q('start'), stop: q('stop'), reset: q('reset'),
          shown: !!box && !box.hidden && getComputedStyle(box).display !== 'none',
          readout: document.querySelector('[data-chrono-readout]')?.textContent?.trim() || '',
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        };
      });
      await s.p.locator('[data-chrono="start"]').click();
      await s.p.waitForTimeout(650);
      const run1 = await readout();
      await s.p.locator('[data-chrono="stop"]').click();
      await s.p.waitForTimeout(400);
      const stop1 = await readout();
      await s.p.waitForTimeout(400);
      const stop2 = await readout();
      const frozen = Math.abs(secs(stop1) - secs(stop2)) < 0.05;
      await s.p.locator('[data-chrono="reset"]').click();
      await s.p.waitForTimeout(200);
      const reset = await readout();
      // keyboard: Enter starts, Space on Reset clears
      await s.p.locator('[data-chrono="start"]').focus();
      await s.p.keyboard.press('Enter');
      await s.p.waitForFunction(() => /^\d\d:\d\d\.[1-9]$/.test((document.querySelector('[data-chrono-readout]')?.textContent || '').trim()), null, { timeout: 2000 }).catch(() => {});
      const kbRun = await readout();
      await s.p.locator('[data-chrono="reset"]').focus();
      await s.p.keyboard.press('Space');
      await s.p.waitForFunction(() => (document.querySelector('[data-chrono-readout]')?.textContent || '').trim() === '00:00.0', null, { timeout: 1500 }).catch(() => {});
      const kbReset = await readout();
      if (vp === 'd1440') await s.p.screenshot({ path: path.join(OUT, `${vp}-studio-split-full.jpg`), type: 'jpeg', quality: 82 });
      // switch tab in place (no second page load): the chronograph controls must hide on non-Split
      await s.p.locator('.studio-tab[data-model="origin"]').click();
      await s.p.waitForTimeout(400);
      const origin = await s.p.evaluate(() => {
        const box = document.querySelector('[data-chrono-controls]');
        const b = document.querySelector('[data-chrono="start"]');
        const cs = b ? getComputedStyle(b) : null;
        const r = b ? b.getBoundingClientRect() : null;
        return { hidden: !box || box.hidden || getComputedStyle(box).display === 'none', visibleBtn: !!b && cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0 && r.height > 0 };
      });
      // §30 ronde 2 (P0-1): the live HUD line printed on top of the hero kicker at desktop
      const hudBox = await s.p.evaluate(() => {
        const R = (sel) => {
          const e = document.querySelector(sel);
          if (!e) return null;
          const b = e.getBoundingClientRect();
          return b.width ? { l: +b.left.toFixed(1), t: +b.top.toFixed(1), r: +b.right.toFixed(1), b: +b.bottom.toFixed(1) } : null;
        };
        return {
          live: R('.studio-live'), tool: R('[data-loupe-toggle]'),
          kicker: R('.view--studio .hero .kicker'), title: R('.view--studio .page-title'), sub: R('.view--studio .hero .sub'),
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        };
      });
      // §30 ronde 2 (P0-3): Orbit paints a night dome over the whole viewport — the page must
      // switch to the Orbit theme so every text keeps its contrast
      await s.p.locator('.studio-tab[data-model="orbit"]').click();
      // §36 fix: the night theme is a tween — wait until the tab and every probed colour hold still
      // (a fixed 1100ms budget caught the loupe tool mid-swap: contrast 1.02)
      {
        const snap = () => s.p.evaluate(() => {
          const C = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).color : null; };
          const fld = getComputedStyle(document.documentElement).getPropertyValue('--field').trim();
          const n = (fld.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
          const dk = n.length === 3 && (n[0] + n[1] + n[2]) * (/color\(srgb/.test(fld) ? 255 : 1) < 60; // night field, not a mid-tween grey
          return {
            m: document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model || null,
            f: fld, dk,
            b: getComputedStyle(document.body).backgroundColor,
            c: ['.view--studio .page-title', '.view--studio .hero .kicker', '.view--studio .hero .sub', '.studio-live', '[data-loupe-toggle]', '.studio-panel .studio-opt', '.studio-price'].map(C).join('|'),
          };
        });
        let prev = await snap();
        let stable = 0;
        for (let k = 0; k < 80; k++) {
          await s.p.waitForTimeout(150);
          const next = await snap();
          const held = next.m === 'orbit' && next.dk && next.m === prev.m && next.f === prev.f && next.b === prev.b && next.c === prev.c;
          stable = held ? stable + 1 : 0;
          prev = next;
          // 600ms of no change: a stalled rAF cannot end the wait on a mid-tween colour
          if (stable >= 4) break;
        }
      }
      const theme = await s.p.evaluate(() => {
        const C = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).color : null; };
        const root = getComputedStyle(document.documentElement);
        const bg = getComputedStyle(document.body).backgroundColor;
        const rgb = (s) => {
          // Chrome hands back color-mix() results as color(srgb 0..1 …), legacy vars as rgb(a)
          let m = /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/.exec(s || '');
          if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255, m[4] === undefined ? 1 : +m[4]];
          m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)/.exec(s || '');
          return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
        };
        const lum = (c) => {
          const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
          return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
        };
        const cr = (fg, back) => {
          const f = rgb(fg), b = rgb(back);
          if (!f || !b) return 0;
          const F = [0, 1, 2].map((i) => f[3] * f[i] + (1 - f[3]) * b[i]); // alpha fg over the field
          const A = lum(F), B = lum(b);
          return +((Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05)).toFixed(2);
        };
        const el = {
          title: C('.view--studio .page-title'), kicker: C('.view--studio .hero .kicker'),
          sub: C('.view--studio .hero .sub'), live: C('.studio-live'), tool: C('[data-loupe-toggle]'),
          opt: C('.studio-panel .studio-opt'), price: C('.studio-price'),
        };
        const tab = document.querySelector('.studio-tab[aria-pressed="true"]');
        if (tab) el.tab = getComputedStyle(tab).color;
        return {
          model: tab?.dataset.model || null,
          field: root.getPropertyValue('--field').trim(),
          bodyBg: bg, bgLum: +(lum(rgb(bg) || [255, 255, 255])).toFixed(3),
          ...el,
          cr: Object.fromEntries(Object.entries(el).map(([k, v]) => [k, cr(v, bg)])),
        };
      });
      if (vp === 'd1440') await s.p.screenshot({ path: path.join(OUT, `${vp}-studio-orbit-full.jpg`), type: 'jpeg', quality: 82 });
      await s.c.close();

      emit({ vp, id: 'g13-living', section: 'gate', gate: 13, live, split: { ctrls, run1, stop1, stop2, frozen, reset, kbRun, kbReset }, origin, hud: hudBox, theme });
      console.log(vp, 'g13-living', JSON.stringify({ live: live.text + '>' + live.text2, run1, stop1, frozen, reset, kbRun, kbReset, originHidden: origin.hidden }));
    }

    /* 14 — V2.21 (§29) Watchmaker's Loupe */
    if (NEW && (vp === 'd1440' || vp === 'p375')) {
      const l = await openPage('/studio');
      await l.p.waitForTimeout(1600);
      await l.p.evaluate(() => window.dispatchEvent(new Event('studio-reset')));
      await l.p.waitForTimeout(200);
      const spots = () => l.p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.studio-spot')].map((b) => {
        const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(b.style.transform || '');
        return [b.dataset.spot, m ? [Number(m[1]), Number(m[2])] : [0, 0]];
      })));
      const moved = (a, b) => Object.keys(a).filter((k) => b[k] && Math.hypot(a[k][0] - b[k][0], a[k][1] - b[k][1]) > 1).length;
      const lensState = () => l.p.evaluate(() => {
        const view = document.querySelector('.view--studio');
        const box = document.querySelector('.loupe');
        const r = box?.getBoundingClientRect();
        const vr = document.querySelector('[data-studio-drag]')?.getBoundingClientRect();
        const btn = document.querySelector('[data-loupe-toggle]');
        const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(box?.style.transform || '');
        return {
          attr: view?.dataset.loupe || null,
          pressed: btn?.getAttribute('aria-pressed'),
          hidden: box ? box.hidden || getComputedStyle(box).display === 'none' : true,
          rect: r ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) } : null,
          vrect: vr ? { l: Math.round(vr.left), t: Math.round(vr.top), r: Math.round(vr.right), b: Math.round(vr.bottom) } : null,
          pos: m ? [Number(m[1]), Number(m[2])] : null,
          hint: (document.querySelector('.studio-viewer-hint')?.textContent || '').trim(),
          part: (document.querySelector('[data-loupe-part]')?.textContent || '').trim(),
          dragging: document.querySelector('[data-studio-drag]')?.classList.contains('is-dragging'),
        };
      });
      const lensPix = () => l.p.evaluate(() => {
        const cv = document.querySelector('.loupe-lens');
        if (!cv) return null;
        const g = cv.getContext('2d');
        const d = g.getImageData(0, 0, cv.width, cv.height).data;
        // §30 ronde 2 (P0-2): the lens must hold the magnified watch on the page field — not a
        // flat fill. opq = circle painted, dom = share of the single commonest colour, edge =
        // share of pixels that jump >45 from their left neighbour (the watch's own detail).
        const N = cv.width * cv.height;
        let lit = 0, sum = 0, opq = 0, edge = 0, prev = -1;
        const hist = new Map();
        for (let i = 0; i < d.length; i += 4) {
          const v = d[i] + d[i + 1] + d[i + 2];
          sum += v;
          if (v > 36) lit++;
          if (d[i + 3] > 200) {
            opq++;
            const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
            hist.set(k, (hist.get(k) || 0) + 1);
            if (prev >= 0 && Math.abs(v - prev) > 45 && (i / 4) % cv.width !== 0) edge++;
            prev = v;
          } else prev = -1;
        }
        let dom = 0;
        for (const n of hist.values()) dom = Math.max(dom, n);
        return { lit, sum, N, opq, dom: +(dom / (opq || 1)).toFixed(3), edge: +(edge / (opq || 1)).toFixed(3) };
      });
      const vr = await l.p.evaluate(() => { const r = document.querySelector('[data-studio-drag]').getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), l: r.left, t: r.top, w: r.width, h: r.height }; });
      const s0 = await spots();
      await l.p.locator('[data-loupe-toggle]').click();
      await l.p.waitForTimeout(800);
      const on = await lensState();
      // settle: the lens redraws on the next frame — poll briefly before judging its detail
      let pix1 = await lensPix();
      for (let i = 0; i < 6 && (pix1?.edge ?? 0) < 0.02; i++) { await l.p.waitForTimeout(400); pix1 = await lensPix(); }
      // §30 ronde 2: evidence shot while the lens sits on the watch (its opening focus) — after the
      // drag it can land on the empty page and the shot read as a blank lens
      if (w === 1440 || w === 375) await l.p.screenshot({ path: path.join(OUT, `${vp}-studio-loupe-full.jpg`), type: 'jpeg', quality: 82 });
      await l.p.mouse.move(vr.x - 40, vr.y - 20);
      await l.p.waitForTimeout(400);
      const pix2 = await lensPix();
      const movedLens = await lensState();
      // drag while open: the lens travels, the watch does not
      const sBefore = await spots();
      await l.p.mouse.move(vr.x, vr.y);
      await l.p.mouse.down();
      const midDrag = await lensState();
      await l.p.mouse.move(vr.x + 120, vr.y + 40, { steps: 8 });
      await l.p.waitForTimeout(200);
      await l.p.mouse.up();
      await l.p.waitForTimeout(200);
      const afterDrag = await lensState();
      const spotsAfterDrag = await spots();
      // keyboard pan
      const beforeKey = afterDrag.pos;
      await l.p.keyboard.press('ArrowLeft');
      await l.p.keyboard.press('ArrowLeft');
      await l.p.waitForTimeout(150);
      const afterKey = (await lensState()).pos;
      // Esc closes and gives rotation back
      await l.p.keyboard.press('Escape');
      await l.p.waitForTimeout(300);
      const off = await lensState();
      const clear = await l.p.evaluate(() => {
        const r = document.querySelector('[data-studio-drag]').getBoundingClientRect();
        for (let y = r.top + 24; y < r.bottom - 24; y += 24) {
          for (let x = r.left + 24; x < r.right - 24; x += 24) {
            const e = document.elementFromPoint(x, y);
            if (e && e.closest('[data-studio-drag]') && !e.closest('button')) return { x: Math.round(x), y: Math.round(y) };
          }
        }
        return { x: vr.x, y: vr.y };
      });
      await l.p.mouse.move(clear.x, clear.y);
      await l.p.mouse.down();
      await l.p.mouse.move(clear.x + 120, clear.y + 40, { steps: 8 });
      await l.p.waitForTimeout(150);
      await l.p.mouse.up();
      await l.p.waitForTimeout(250);
      const spotsAfterClose = await spots();
      // tab change closes the loupe
      await l.p.locator('[data-loupe-toggle]').click();
      await l.p.waitForTimeout(300);
      await l.p.locator('.studio-tab[data-model="depth"]').click();
      await l.p.waitForTimeout(500);
      const afterTab = await lensState();
      // route change closes the loupe
      await l.p.locator('[data-loupe-toggle]').click();
      await l.p.waitForTimeout(250);
      await navTo(l.p, 'atelier');
      await waitRoute(l.p, 'atelier');
      await l.p.waitForTimeout(900);
      const afterRoute = await l.p.evaluate(() => ({ attr: document.querySelector('.view--studio')?.dataset.loupe || null, hidden: document.querySelector('.loupe')?.hidden ?? true }));
      await l.c.close();

      const lr = await openPage('/studio', { reduced: true });
      await lr.p.waitForTimeout(1400);
      await lr.p.locator('[data-loupe-toggle]').click();
      await lr.p.waitForTimeout(400);
      const reduced = await lr.p.evaluate(() => {
        const box = document.querySelector('.loupe');
        const cs = getComputedStyle(box);
        return { attr: document.querySelector('.view--studio')?.dataset.loupe || null, hidden: box.hidden, transition: cs.transitionDuration, anim: cs.animationName };
      });
      await lr.c.close();

      emit({
        vp, id: 'g14-loupe', section: 'gate', gate: 14,
        on, pix1, pix2, movedLens: movedLens.pos, midDragging: midDrag.dragging, afterDrag: afterDrag.pos,
        dragSpots: moved(sBefore, spotsAfterDrag), dragLensStart: movedLens.pos,
        beforeKey, afterKey, off, closeSpots: moved(spotsAfterDrag, spotsAfterClose),
        afterTab, afterRoute, reduced,
      });
      console.log(vp, 'g14-loupe', JSON.stringify({ attr: on.attr, lit: pix1?.lit, sum1: pix1?.sum, sum2: pix2?.sum, dragSpots: moved(sBefore, spotsAfterDrag), closeSpots: moved(spotsAfterDrag, spotsAfterClose), key: [beforeKey, afterKey], off: off.attr, tab: afterTab.attr, route: afterRoute.attr, reduced: reduced.attr }));
    }

    /* 15 — V2.21 (§29) deep-linkable Studio state + Showcase deep links */
    if (NEW && (vp === 'd1440' || vp === 'p375')) {
      const q0 = 'model=orbit&case=rose&dial=green&strap=cognac';
      const d = await openPage('/studio?' + q0);
      await d.c.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
      await d.p.waitForTimeout(1600);
      const orbitAccent = '#' + THEMES.orbit.accent.map((v) => v.toString(16).padStart(2, '0')).join('');
      const state = () => d.p.evaluate(() => ({
        tab: document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model || null,
        pressed: [...document.querySelectorAll('.studio-opt[data-group][aria-pressed="true"]')].map((b) => `${b.dataset.group}=${b.dataset.opt}`).sort(),
        price: (document.querySelector('[data-studio-price]')?.textContent || '').trim(),
        accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toLowerCase(),
        search: location.search,
        sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
      }));
      const deep = await state();
      await d.p.evaluate(() => { window.__noReload = 1; });
      await d.p.locator('.studio-opt[data-group="dial"][data-opt="midnight"]').click();
      await d.p.waitForTimeout(400);
      const changed = await d.p.evaluate(() => ({ search: location.search, kept: window.__noReload === 1 }));
      await d.p.reload({ waitUntil: 'load' });
      await waitGl(d.p);
      await d.p.waitForTimeout(1400);
      const reloaded = await state();
      // Copy link
      await d.p.locator('[data-copy-link]').click();
      await d.p.waitForTimeout(350);
      const copy = await d.p.evaluate(async () => {
        let clip = null;
        try { clip = await navigator.clipboard.readText(); } catch { clip = null; }
        const btn = document.querySelector('[data-copy-link]');
        const r = btn?.getBoundingClientRect();
        return { status: (document.querySelector('[data-copy-status]')?.textContent || '').trim(), clip, btnH: Math.round(r?.height || 0), btnW: Math.round(r?.width || 0) };
      });
      await d.p.waitForTimeout(1800);
      const copyReset = await d.p.evaluate(() => (document.querySelector('[data-copy-status]')?.textContent || '').trim());
      // internal link from / to /studio?model=veil → not lost, back/forward restore
      await navTo(d.p, 'showcase');
      await waitRoute(d.p, 'showcase');
      await d.p.waitForTimeout(900);
      const deepClick = () => d.p.evaluate(() => { const a = document.createElement('a'); a.id = '__deep'; a.href = '/studio?model=veil'; a.textContent = 'deep'; a.style.cssText = 'position:fixed;left:2px;top:2px;z-index:99'; document.body.appendChild(a); a.click(); });
      await deepClick();
      await waitRoute(d.p, 'studio', 4000);
      if ((await d.p.evaluate(() => document.documentElement.dataset.route)) !== 'studio') {
        // a click arriving while the previous transition still holds the router is dropped
        // (product behaviour); re-click once the router is idle again.
        await d.p.waitForTimeout(700);
        await deepClick();
        await waitRoute(d.p, 'studio', 4000);
      }
      await d.p.waitForTimeout(1500);
      const arrived = await state();
      const routeKey = await d.p.evaluate(() => document.documentElement.dataset.route);
      await d.p.goBack();
      await waitRoute(d.p, 'showcase');
      await d.p.waitForTimeout(700);
      const back = await d.p.evaluate(() => document.documentElement.dataset.route);
      await d.p.goForward();
      await waitRoute(d.p, 'studio');
      await d.p.waitForTimeout(1200);
      const forward = await state();

      // deep showcase links reload the page, but reuse the open context (no cold context each time)
      const deepShow = async (path) => {
        await d.p.goto(URL + path, { waitUntil: 'load', timeout: 90000 });
        await waitGl(d.p);
        await d.p.waitForTimeout(1200);
        // §30 ronde 2: on a cold reload the story can still be without an active chapter at 1.2s
        // (the probe read active=[] while the route was right) — give the chapter a chance to land
        await d.p.waitForFunction(() => document.documentElement.dataset.route !== 'showcase'
          || !!document.querySelector('.view--showcase .chapter.is-active'), null, { timeout: 5000 }).catch(() => {});
        await d.p.waitForTimeout(300);
        const info = await d.p.evaluate(() => ({
          route: document.documentElement.dataset.route,
          active: [...document.querySelectorAll('.view--showcase .chapter.is-active')].map((c) => c.dataset.chapter),
          hud: (() => { const el = document.querySelector('.coda-hud'); return !!el && el.classList.contains('is-hidden') && el.getAttribute('aria-hidden') === 'true' && getComputedStyle(el).opacity === '0'; })(),
          ch: [...document.querySelectorAll('.view--showcase .chapter')].map((c) => c.dataset.chapter).slice(0, 14),
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        }));
        return { g: { p: d.p }, info };
      };
      const s3 = await deepShow('/?model=split&ch=3');
      if (vp === 'd1440') await s3.g.p.screenshot({ path: path.join(OUT, `${vp}-showcase-split-3-full.jpg`), type: 'jpeg', quality: 82 });
      const veil = await deepShow('/?model=veil');
      const bad = await deepShow('/?model=nope&ch=9');
      await d.c.close();

      emit({
        vp, id: 'g15-deeplinks', section: 'gate', gate: 15, deep, changed, reloaded, copy, copyReset,
        arrived, routeKey, back, forward, split3: s3.info, veil: veil.info, bad: bad.info, orbitAccent,
      });
      console.log(vp, 'g15-deeplinks', JSON.stringify({ tab: deep.tab, pressed: deep.pressed, price: deep.price, accent: deep.accent, search: deep.search, changed: changed.search, reloaded: reloaded.pressed, copy: copy.status, clip: (copy.clip || '').slice(0, 90), split3: s3.info.active, veil: veil.info.active, badRoute: bad.info.route }));
    }

    /* 16 — §30 craft & material fidelity: quality tier, live scene stats, macro shots (DSF 2) */
    if (NEW && (vp === 'd1440' || vp === 'p375')) {
      const ids = vp === 'd1440' ? ['origin', 'depth', 'orbit', 'split', 'veil'] : ['origin'];
      const out = { quality: null, gl: false, overflow: null, models: [], shots: [] };
      const hi = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 2 });
      const hp = await hi.newPage();
      watch(hp);
      const hcdp = await hi.newCDPSession(hp);
      const litOf = async (page, rect) => {
        const b64 = await clipShot(page, hcdp, rect);
        return page.evaluate(async (s) => {
          const img = new Image(); img.src = 'data:image/png;base64,' + s; await img.decode();
          const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
          const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
          const d = g.getImageData(0, 0, cv.width, cv.height).data;
          let lit = 0, sum = 0;
          for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; if (v > 40) lit++; sum += v; }
          return { lit, sum };
        }, b64);
      };
      const macro = async (page, sel, file) => {
        const clip = await clipOf(page, sel);
        if (!clip) return null;
        await page.screenshot({ path: path.join(OUT, file), clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height }, type: 'jpeg', quality: 88 });
        out.shots.push(file);
        return clip;
      };
      for (const id of ids) {
        await hp.goto(URL + '/studio?model=' + id, { waitUntil: 'load', timeout: 90000 });
        await waitGl(hp);
        await hp.waitForTimeout(1500);
        const st = await hp.evaluate(() => (window.__meridianStats ? window.__meridianStats() : null));
        const clip = await macro(hp, '[data-studio-drag]', `${vp}-craft-${id}.jpg`);
        const lit = clip ? await litOf(hp, clip) : { lit: 0, sum: 0 };
        out.models.push({ id, ...(st || {}), lit });
        if (id === 'origin') {
          out.quality = await hp.evaluate(() => document.documentElement.dataset.quality || null);
          out.gl = await hp.evaluate(() => { const c = document.getElementById('gl'); return !!c && document.documentElement.classList.contains('has-gl') && c.width > 0 && c.height > 0; });
          out.overflow = await hp.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        }
      }
      if (vp === 'd1440') {
        await hp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
        await waitGl(hp);
        await hp.waitForTimeout(1200);
        // §30 ronde 2: a fresh load needs one warm jump — a direct 0 -> 0.16 jump landed in the
        // Origin chapter (its 3 labels), so the "coda" macro shot was not the Coda at all. Jump to
        // the section start, let the pins lay out, then to beat 0 and wait for its 4 callouts.
        const jumpCoda = (f) => hp.evaluate((f) => {
          const el = document.querySelector('.coda');
          const r = el.getBoundingClientRect();
          const rg = Math.max(0, r.height - innerHeight);
          window.scrollTo(0, Math.round(r.top + scrollY + rg * f));
        }, f);
        const codaOn = () => hp.waitForFunction(() => {
          const labs = [...document.querySelectorAll('#showcase-callouts .callout')].filter((e) => e.dataset.callout.startsWith('coda-'));
          const on = labs.filter((e) => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.9; }).length;
          return !!document.querySelector('.coda-beat.is-active') && on >= 4;
        }, null, { timeout: 6000 }).then(() => true).catch(() => false);
        await jumpCoda(0.02);
        await hp.waitForTimeout(900);
        await jumpCoda(0.16);
        let codaOk = await codaOn();
        if (!codaOk) { await jumpCoda(0.16); codaOk = await codaOn(); }
        await hp.waitForTimeout(1400);
        out.coda = await hp.evaluate(() => {
          const labs = [...document.querySelectorAll('#showcase-callouts .callout')].filter((e) => e.dataset.callout.startsWith('coda-'));
          const lines = [...document.querySelectorAll('#showcase-callouts .callout-line')].filter((g) => g.dataset.calloutLine.startsWith('coda-') && g.classList.contains('is-active'));
          return {
            beat: document.querySelector('.coda-beat.is-active')?.dataset.beat ?? null,
            count: labs.filter((e) => { const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > 0.5 && e.getBoundingClientRect().width > 0; }).length,
            ids: labs.filter((e) => e.classList.contains('is-active')).map((e) => e.dataset.callout).sort(),
            lines: lines.length,
            dbg: document.querySelector('#showcase-callouts')?.__dbg || null,
          };
        });
        out.coda.ok = codaOk;
        await macro(hp, '#gl', 'd1440-craft-coda.jpg');
        await hp.goto(URL + '/atelier', { waitUntil: 'load', timeout: 90000 });
        await waitGl(hp);
        await hp.waitForTimeout(800);
        await hp.evaluate(() => {
          const s = document.querySelector('[data-atelier-story]');
          const top = s.getBoundingClientRect().top + scrollY;
          window.scrollTo(0, Math.round(top + Math.max(0, s.getBoundingClientRect().height - innerHeight) * 0.26));
        });
        await hp.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === '02', null, { timeout: 8000 }).catch(() => {});
        await hp.waitForTimeout(1800);
        await macro(hp, '#gl', 'd1440-craft-at02.jpg');
      }
      await hi.close();
      emit({ vp, id: 'g16-craft', section: 'gate', gate: 16, ...out });
      console.log(vp, 'g16-craft', JSON.stringify({
        quality: out.quality, gl: out.gl, coda: out.coda ? { ok: out.coda.ok, count: out.coda.count, lines: out.coda.lines, beat: out.coda.beat } : null,
        models: out.models.map((m) => `${m.id}:${m.meshes}/${m.tris}/${m.textures}/${m.lit?.lit}`),
        shots: out.shots,
      }));
    }

    if (BASE) {
    /* P3 — tray localStorage sanitisation (desktop once) */
    if (vp === 'd1440') {
      const g = await openPage('/');
      await g.p.evaluate(() => {
        localStorage.setItem('meridian.tray.v1', JSON.stringify([
          { junk: true },
          { modelId: 'nope', variant: {}, price: 1, qty: 1 },
          { modelId: 'origin', variant: { case: 'gold', dial: 'midnight', strap: 'honey' }, price: 2850, qty: 99, thumb: 'javascript:alert(1)' },
        ]));
      });
      await g.p.reload({ waitUntil: 'load' }); await waitGl(g.p);
      await g.p.locator('.site-head [data-open-tray]:visible').first().click();
      await g.p.waitForTimeout(700);
      const tray = await g.p.evaluate(() => {
        let arr = [];
        try { arr = JSON.parse(localStorage.getItem('meridian.tray.v1') || '[]'); } catch {}
        const panel = document.querySelector('.tray-panel');
        return {
          count: arr.length,
          qty: arr[0]?.qty ?? null,
          thumb: arr[0]?.thumb ?? null,
          modelId: arr[0]?.modelId ?? null,
          panelOpen: document.documentElement.classList.contains('tray-open'),
          panelText: (panel?.innerText || '').slice(0, 80),
        };
      });
      await g.p.keyboard.press('Escape'); await g.p.waitForTimeout(300);
      await g.c.close();
      emit({ vp, id: 'g-p3-tray', section: 'gate', gate: 'p3-tray', ...tray });
      console.log(vp, 'p3-tray', JSON.stringify({ count: tray.count, qty: tray.qty, thumb: tray.thumb }));
    }

    /* 11 — Maison Archive identity, fonts, palette */
    {
      const g = await openPage('/');
      await g.p.evaluate(() => document.fonts.ready);
      const info = await g.p.evaluate(async () => {
        const h1 = document.querySelector('h1');
        const wm = document.querySelector('.site-head .wordmark');
        const headerTxt = document.querySelector('.site-head')?.innerText || '';
        const posterTxt = document.querySelector('.poster')?.textContent || '';
        const fav = await fetch('/favicon.svg').then((r) => r.text()).catch(() => '');
        return {
          bodoni: document.fonts.check('16px "Bodoni Moda"'),
          h1Font: h1 ? getComputedStyle(h1).fontFamily : '',
          wordmarkSvg: !!wm?.querySelector('svg'),
          wordmarkText: (wm?.innerText || '').replace(/\s+/g, ' ').trim(),
          badHeader: /MERIDIAN\s+(FIVE|01)/.test(headerTxt),
          badPoster: /MERIDIAN\s+(FIVE|01)/.test(posterTxt),
          faviconLen: fav.length,
          faviconMonogram: /<svg[\s\S]*<(circle|path)/i.test(fav),
        };
      });
      const lum = (c) => {
        const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
      };
      const cr = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); };
      const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      const themes = Object.entries(THEMES).map(([name, t]) => ({
        name,
        fgField: +cr(t.fg, t.field).toFixed(2),
        accentOn: +cr(hex(accentOn(t.accent)), t.accent).toFixed(2),
        accentTextField: +cr(t.accent.map((v, i) => Math.round((v + t.fg[i]) / 2)), t.field).toFixed(2),
      }));
      const orange = [];
      const walk = (d) => {
        if (!fs.existsSync(d)) return;
        for (const f of fs.readdirSync(d)) {
          const p = path.join(d, f);
          if (fs.statSync(p).isDirectory()) walk(p);
          else if (/\.(js|css|html|svg)$/.test(f) && /#ff4a1c|0xff4a1c/i.test(fs.readFileSync(p, 'utf8'))) orange.push(p);
        }
      };
      walk('dist'); walk('src');
      const themesOk = themes.length >= 10 && themes.every((t) => t.fgField >= 4.5 && t.accentOn >= 4.5 && t.accentTextField >= 4.5);
      await g.c.close();
      emit({ vp, id: 'g11-identity', section: 'gate', gate: 11, ...info, h1Bodoni: info.h1Font.includes('Bodoni Moda'), themes, themesOk, orange });
      console.log(vp, 'g11-identity', JSON.stringify({ bodoni: info.bodoni, h1Bodoni: info.h1Font.includes('Bodoni Moda'), wordmarkSvg: info.wordmarkSvg, wordmarkText: info.wordmarkText, badHeader: info.badHeader, badPoster: info.badPoster, faviconMonogram: info.faviconMonogram, themesOk, orange }));
    }

    /* 17 — §31 sellable pack: Compare dialog, Fit guide, printable Dossier */
    {
      const out = { compare: {}, fit: {}, dossier: {}, shots: [] };
      const g = await openPage('/studio');
      await g.p.waitForTimeout(700);
      const btn = g.p.locator('[data-compare-open]:visible').first();
      const box = await btn.boundingBox();
      out.compare.btn = box ? { w: Math.round(box.width), h: Math.round(box.height) } : null;
      out.compare.haspopup = await btn.getAttribute('aria-haspopup');
      await btn.click();
      await g.p.waitForFunction(() => !!document.activeElement?.closest('.modal-box'), null, { timeout: 2500 }).catch(() => {});
      await g.p.waitForTimeout(250);
      out.compare.open = await g.p.evaluate(() => {
        const d = document.querySelector('#compare');
        const cs = d ? getComputedStyle(d) : null;
        return {
          hidden: d?.hidden, role: d?.getAttribute('role'), modal: d?.getAttribute('aria-modal'),
          hasModal: document.documentElement.classList.contains('has-modal'),
          focused: !!document.activeElement?.closest('.modal-box'),
          z: +cs?.zIndex || 0,
          layer: getComputedStyle(document.querySelector('.callout-layer') || document.body).visibility,
        };
      });
      await g.p.locator('#compare [data-compare-clear]').click();
      for (const id of ['depth', 'orbit', 'split']) {
        await g.p.locator(`[data-compare-pick="${id}"]`).click();
        await g.p.waitForTimeout(120);
      }
      out.compare.filled = await g.p.evaluate(() => {
        const box = document.querySelector('#compare .modal-box');
        return {
          on: document.querySelectorAll('[data-compare-pick].is-on').length,
          cards: document.querySelectorAll('#compare .compare-card').length,
          rows: document.querySelectorAll('#compare .compare-card:first-child .compare-table tr').length,
          links: document.querySelectorAll('#compare [data-compare-studio]').length,
          fourthDisabled: !!document.querySelector('[data-compare-pick="origin"]')?.disabled,
          hint: document.querySelector('[data-compare-hint]')?.textContent || '',
          docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          boxOverflow: box ? box.scrollWidth - box.clientWidth : null,
          cardNameFont: getComputedStyle(document.querySelector('#compare .compare-card-name') || document.body).fontFamily,
        };
      });
      await g.p.screenshot({ path: path.join(OUT, `${vp}-compare-full.jpg`), type: 'jpeg', quality: 82 });
      out.shots.push(`${vp}-compare-full.jpg`);
      await g.p.keyboard.press('Escape');
      await g.p.waitForTimeout(350);
      out.compare.closed = await g.p.evaluate(() => ({
        hidden: document.querySelector('#compare').hidden,
        hasModal: document.documentElement.classList.contains('has-modal'),
      }));

      // Fit guide: opens, reads out, survives a model change, never leaves the panel box
      const fit = g.p.locator('[data-studio-fit]').first();
      await fit.scrollIntoViewIfNeeded();
      await fit.locator('[data-fit-toggle]').click();
      await g.p.waitForTimeout(250);
      await fit.locator('[data-fit-range]').evaluate((el) => { el.value = '20'; el.dispatchEvent(new Event('input', { bubbles: true })); });
      await g.p.waitForTimeout(150);
      out.fit = await fit.evaluate((el) => {
        const rd = el.querySelector('[data-fit-readout]')?.getBoundingClientRect();
        const b = el.getBoundingClientRect();
        return {
          expanded: el.querySelector('[data-fit-toggle]')?.getAttribute('aria-expanded'),
          bodyHidden: el.querySelector('#fit-body')?.hidden,
          readout: el.querySelector('[data-fit-readout]')?.textContent || '',
          note: el.querySelector('[data-fit-note]')?.textContent || '',
          category: el.dataset.fitCategory || null,
          value: el.querySelector('[data-fit-range]')?.value,
          barW: el.querySelector('[data-fit-bar]')?.style.width,
          range: el.querySelector('[data-fit-range]') ? { min: el.querySelector('[data-fit-range]').min, max: el.querySelector('[data-fit-range]').max } : null,
          inside: rd ? rd.left >= b.left - 1 && rd.right <= b.right + 1 : false,
          tap: el.querySelector('[data-fit-toggle]')?.getBoundingClientRect().height || 0,
        };
      });
      await g.p.locator('.studio-tab[data-model="depth"]:visible').first().click();
      await g.p.waitForTimeout(500);
      out.fit.afterModel = await fit.evaluate((el) => el.querySelector('[data-fit-readout]')?.textContent || '');
      if (vp === 'd1440') {
        await g.p.screenshot({ path: path.join(OUT, `${vp}-studio-fit-full.jpg`), type: 'jpeg', quality: 82 });
        out.shots.push(`${vp}-studio-fit-full.jpg`);
      }

      // Dossier: add to tray, open the tray, print dossier, print call stubbed
      await g.p.locator('[data-reserve]:visible').first().click();
      await g.p.waitForTimeout(900);
      out.dossier.trayOpen = await g.p.evaluate(() => document.documentElement.classList.contains('tray-open'));
      await g.p.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
      await g.p.locator('.tray-panel [data-print]:visible').first().click();
      await g.p.waitForTimeout(500);
      out.dossier.open = await g.p.evaluate(() => {
        const d = document.querySelector('#dossier');
        const sheet = document.querySelector('[data-dossier-sheet]');
        return {
          hidden: d?.hidden,
          role: d?.getAttribute('role'),
          hasModal: document.documentElement.classList.contains('has-modal'),
          trayOpen: document.documentElement.classList.contains('tray-open'),
          text: (sheet?.innerText || '').replace(/\s+/g, ' ').slice(0, 1600),
          ref: (sheet?.innerText || '').match(/MER-[0-9A-Z]{4}/)?.[0] || null,
          printBtn: !!document.querySelector('[data-dossier-print]'),
          printTap: document.querySelector('[data-dossier-print]')?.getBoundingClientRect().height || 0,
        };
      });
      await g.p.locator('[data-dossier-print]').click();
      await g.p.waitForTimeout(150);
      out.dossier.printed = await g.p.evaluate(() => window.__printed);
      await g.p.emulateMedia({ media: 'print' });
      await g.p.waitForTimeout(200);
      out.dossier.paper = await g.p.evaluate(() => {
        const vis = (sel) => { const e = document.querySelector(sel); if (!e) return 'missing'; const s = getComputedStyle(e); return s.display === 'none' || s.visibility === 'hidden' || e.getClientRects().length === 0 ? 'hidden' : 'shown'; };
        const rect = document.querySelector('[data-dossier-sheet]')?.getBoundingClientRect();
        return {
          head: vis('.site-head'), canvas: vis('canvas'), tray: vis('.tray-root'), side: vis('.studio-side'),
          dossier: vis('#dossier .modal-box'), sheet: vis('[data-dossier-sheet]'),
          chrome: Object.fromEntries(['.hero--studio', '.studio-hud', '.studio-hotspots', '.studio-viewer-hint', '.loupe', '.studio-fit', '.studio-card', '.studio-chrono', '.route-wipe']
            .map((s) => [s, vis(s)])),
          sheetTop: rect ? rect.top : null, sheetH: rect ? rect.height : 0, innerH: window.innerHeight,
        };
      });
      if (vp === 'd1440') {
        await g.p.screenshot({ path: path.join(OUT, `${vp}-dossier-print.jpg`), type: 'jpeg', quality: 82 });
        out.shots.push(`${vp}-dossier-print.jpg`);
      }
      await g.p.emulateMedia({ media: 'screen' });
      await g.p.keyboard.press('Escape');
      await g.c.close();
      emit({ vp, id: 'g17-sell', section: 'gate', gate: 17, ...out });
      console.log(vp, 'g17-sell', JSON.stringify({ cards: out.compare.filled.cards, fit: out.fit.readout, ref: out.dossier.open.ref, paper: out.dossier.paper }));
    }

    /* 18 — §31 Maison page & launch metadata */
    {
      const out = { page: {}, meta: {}, themeColors: [] };
      const g = await openPage('/maison');
      await g.p.waitForTimeout(600);
      out.page = await g.p.evaluate(() => {
        const view = document.querySelector('.view--maison');
        const cards = [...document.querySelectorAll('[data-maison-calibres] .maison-card')];
        const foot = document.querySelector('.foot-links a[data-nav="maison"]');
        return {
          title: document.title,
          theme: document.documentElement.dataset.theme || '',
          viewShown: !!view && getComputedStyle(view).display !== 'none',
          h1: (view?.querySelector('h1')?.textContent || '').replace(/\s+/g, ' ').trim(),
          cards: cards.length,
          cardIds: cards.map((c) => c.querySelector('a[data-nav="showcase"]')?.getAttribute('href') || ''),
          cardText: cards.map((c) => c.innerText.replace(/\s+/g, ' ')).join(' | ').slice(0, 2400),
          steps: document.querySelectorAll('.maison-steps li').length,
          colophon: (document.querySelector('.maison-colophon')?.innerText || '').replace(/\s+/g, ' '),
          current: foot?.getAttribute('aria-current') || null,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          trayPanel: (() => { const p = document.querySelector('.tray-panel'); if (!p) return 'missing'; return getComputedStyle(p).display === 'none' || p.getClientRects().length === 0 ? 'hidden' : 'shown'; })(),
        };
      });
      out.meta = await g.p.evaluate(async () => {
        const attr = (sel, name) => document.querySelector(sel)?.getAttribute(name) || null;
        const ld = document.querySelector('script[type="application/ld+json"]');
        let ldOk = null;
        try {
          const j = JSON.parse(ld.textContent);
          const graph = j['@graph'] || [j];
          const org = graph.find((x) => x['@type'] === 'Organization');
          const list = graph.find((x) => x['@type'] === 'ItemList');
          ldOk = {
            org: !!org && org.name === 'MERIDIAN',
            items: list?.itemListElement?.length || 0,
            products: (list?.itemListElement || []).filter((x) => x['@type'] === 'Product' && x.offers?.price && x.url).length,
            skus: (list?.itemListElement || []).map((x) => x.sku),
          };
        } catch (e) { ldOk = { error: String(e) }; }
        const dims = async (url) => {
          try {
            const r = await fetch(url);
            if (!r.ok) return { ok: false, status: r.status };
            const b = await r.blob();
            const bmp = await createImageBitmap(b);
            return { ok: true, w: bmp.width, h: bmp.height, bytes: b.size };
          } catch (e) { return { ok: false, err: String(e) }; }
        };
        const txt = async (url) => { try { const r = await fetch(url); return { ok: r.ok, text: (await r.text()).slice(0, 2000) }; } catch (e) { return { ok: false }; } };
        return {
          canonical: attr('link[rel="canonical"]', 'href'),
          ogUrl: attr('meta[property="og:url"]', 'content'),
          ogImage: attr('meta[property="og:image"]', 'content'),
          ogType: attr('meta[property="og:type"]', 'content'),
          ogTitle: attr('meta[property="og:title"]', 'content'),
          twitter: attr('meta[name="twitter:card"]', 'content'),
          manifestHref: attr('link[rel="manifest"]', 'href'),
          touchHref: attr('link[rel="apple-touch-icon"]', 'href'),
          og: await dims('/og.jpg'),
          touch: await dims('/apple-touch-icon.png'),
          icon192: await dims('/icon-192.png'),
          icon512: await dims('/icon-512.png'),
          manifest: await fetch('/site.webmanifest').then((r) => r.json()).catch((e) => ({ err: String(e) })),
          robots: await txt('/robots.txt'),
          sitemap: await txt('/sitemap.xml'),
          ld: ldOk,
        };
      });
      await g.p.screenshot({ path: path.join(OUT, `${vp}-maison-full.jpg`), type: 'jpeg', quality: 82, fullPage: true });
      out.shots = [`${vp}-maison-full.jpg`];
      for (const path2 of ['/', '/studio', '/atelier', '/maison']) {
        await g.p.goto(URL + path2, { waitUntil: 'load', timeout: 90000 });
        await g.p.waitForTimeout(900);
        out.themeColors.push({ path: path2, color: await g.p.locator('meta[name="theme-color"]').getAttribute('content'), title: await g.p.title() });
      }
      await g.c.close();
      emit({ vp, id: 'g18-story', section: 'gate', gate: 18, ...out });
      console.log(vp, 'g18-story', JSON.stringify({ cards: out.page.cards, og: out.meta.og, items: out.meta.ld?.items, colors: out.themeColors.map((t) => t.color) }));
    }

    /* 19 — §31 resilience: adaptive tier, keyboard shortcuts, live region, contrast, 200% zoom */
    {
      const out = {};
      const g = await openPage('/studio');
      await g.p.waitForTimeout(700);
      out.tier = await g.p.evaluate(() => {
        const s = window.__meridianStats ? window.__meridianStats() : {};
        const cv = document.querySelector('canvas');
        return {
          attr: document.documentElement.dataset.quality,
          quality: s.quality, pixelRatio: s.pixelRatio,
          canvas: cv ? { w: cv.width, h: cv.height, cw: cv.clientWidth, ch: cv.clientHeight } : null,
        };
      });
      await g.p.locator('.studio-tab[data-model="origin"]:visible').first().click();
      await g.p.waitForTimeout(400);
      const seen = [];
      for (const k of ['3', 'ArrowRight']) {
        await g.p.keyboard.press(k);
        await g.p.waitForTimeout(500);
        seen.push(await g.p.evaluate(() => ({
          model: document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model || null,
          live: document.getElementById('sr-live')?.textContent || '',
        })));
      }
      out.keys = seen;
      await g.p.keyboard.press('?');
      await g.p.waitForTimeout(400);
      out.keysSheet = await g.p.evaluate(() => {
        const d = document.querySelector('#keys');
        return { exists: !!d, hidden: d?.hidden, role: d?.getAttribute('role'), modal: d?.getAttribute('aria-modal'), items: d ? d.querySelectorAll('dt').length : 0 };
      });
      await g.p.keyboard.press('Escape');
      await g.p.waitForTimeout(250);
      out.keysSheet.closed = await g.p.evaluate(() => document.querySelector('#keys')?.hidden);

      // contrast / forced colours: the sheet must still compute readable borders and visible CTAs
      await g.p.locator('[data-compare-open]:visible').first().scrollIntoViewIfNeeded();
      try { await g.p.emulateMedia({ forcedColors: 'active' }); } catch {}
      out.forced = await g.p.evaluate(() => {
        const btn = document.querySelector('[data-compare-open]');
        const b = btn?.getBoundingClientRect();
        return {
          mq: matchMedia('(forced-colors: active)').matches,
          btnVisible: !!b && b.width > 40 && b.height >= 44,
          scrim: getComputedStyle(document.querySelector('.modal-scrim') || document.body).backgroundColor,
        };
      });
      await g.p.emulateMedia({ forcedColors: 'none' });
      try { await g.p.emulateMedia({ contrast: 'more' }); } catch {}
      out.contrast = await g.p.evaluate(() => ({
        mq: matchMedia('(prefers-contrast: more)').matches,
        bodyOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      try { await g.p.emulateMedia({ contrast: 'no-preference' }); } catch {}

      // 200% zoom of d1440 is a 720px layout viewport (media queries included) — the honest check
      if (vp === 'd1440') {
        await g.p.setViewportSize({ width: Math.round(w / 2), height: Math.round(h / 2) });
        await g.p.waitForTimeout(600);
        out.zoom200 = await g.p.evaluate(() => ({
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
          inner: innerWidth, btn: document.querySelector('[data-compare-open]')?.getBoundingClientRect().width || 0,
        }));
        await g.p.setViewportSize({ width: w, height: h });
      }
      await g.c.close();
      emit({ vp, id: 'g19-resilience', section: 'gate', gate: 19, ...out });
      console.log(vp, 'g19-resilience', JSON.stringify({ tier: out.tier.attr, keys: out.keys.map((k) => k.model), sheet: out.keysSheet, forced: out.forced.mq, zoom: out.zoom200 || null }));
    }

  }

    /* 20 — §32 vitrine: mech scrub, exploded, Collection Index, finale lineup, meta, reduced */
    if (NEW && (vp === 'd1440' || vp === 'p375')) {
      const out = { mech: {}, hud: {}, explode: {}, index: {}, finale: {}, meta: {}, reduced: {}, shots: [] };
      const g = await openPage('/');
      const dbg = () => g.p.evaluate(() => {
        const s = window.__meridianStats ? window.__meridianStats() : {};
        return {
          dbg: s.dbg || null,
          active: [...document.querySelectorAll('.view--showcase .chapter.is-active')].map((c) => c.dataset.chapter),
          readout: document.querySelector('[data-hud-readout]')?.textContent || '',
          ch: document.querySelector('[data-hud-ch]')?.textContent || '',
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        };
      });
      const cP = (id, ch, q) => {
        const i = SHOW_MODELS.findIndex((m) => m.id === id);
        const [a, b] = chapterRange(i, ch - 1);
        return a + (b - a) * q;
      };
      // go(): the chapter can already be active while the scroll is still easing, so wait for
      // the scrub value itself (q) to reach the probe point before sampling.
      const go = async (p, expect, qExp = null) => {
        let s = null;
        const tryAt = async (pp) => {
          await scrollStory(g.p, pp);
          for (let i = 0; i < 4; i++) {
            await g.p.waitForTimeout(i === 0 ? 500 : 300);
            s = await dbg();
            const q = s.dbg?.q;
            const qok = qExp == null || (typeof q === 'number' && Math.abs(q - qExp) < 0.06);
            // active[0] is the first chapter in DOM order: during a transition the outgoing
            // neighbour is still is-active ahead of the incoming one, so wait for it to lead.
            if (s.active[0] === expect && qok) return true;
          }
          return false;
        };
        for (const d of [0, 0, 0.004, -0.004, 0.01, -0.01]) {
          if (await tryAt(p + d)) return s;
        }
        // a dropped scroll can park the story on the previous chapter: reset to the top and
        // replay the scroll before giving up
        await scrollStory(g.p, 0);
        await g.p.waitForTimeout(400);
        for (const d of [0, 0.004, -0.004]) if (await tryAt(p + d)) return s;
        return s;
      };
      const mAt = async (id, ch, q) => {
        const s = await go(cP(id, ch, q), `${id}-${ch}`, q);
        return { active: s.active[0] || null, q: s.dbg?.q ?? null, mech: s.dbg?.mech || null, ambient: s.dbg?.ambient ?? null, readout: s.readout, ch: s.ch, sw: s.sw, cw: s.cw };
      };

      // §32.1 mechanical scrub, in story order
      out.mech.depth2lo = await mAt('depth', 2, 0.21);
      out.mech.depth2hi = await mAt('depth', 2, 0.8375);
      out.mech.depth3lo = await mAt('depth', 3, 0.15);
      out.mech.depth3hi = await mAt('depth', 3, 0.8);
      if (vp === 'd1440') {
        await g.p.screenshot({ path: path.join(OUT, `${vp}-depth-3-lume-full.jpg`), type: 'jpeg', quality: 82 });
        out.shots.push(`${vp}-depth-3-lume-full.jpg`);
      }
      out.mech.orbit3lo = await mAt('orbit', 3, 0.15);
      out.mech.orbit3hi = await mAt('orbit', 3, 0.85);
      out.mech.split3lo = await mAt('split', 3, 0.15);
      out.mech.split3hi = await mAt('split', 3, 0.85);
      out.mech.veil3lo = await mAt('veil', 3, 0.15);
      out.mech.veil3hi = await mAt('veil', 3, 0.85);
      out.hud.orbit2 = null;
      out.ambient = out.mech.depth2lo.ambient;

      // §32.3 exploded origin-3 + callout that stays attached
      const exMid = await go(cP('origin', 3, 0.45), 'origin-3');
      out.explode.mid = { active: exMid.active[0] || null, q: exMid.dbg?.q ?? null, mech: exMid.dbg?.mech || null };
      const calloutRead = () => g.p.evaluate(() => {
        const el = document.querySelector('#showcase-callouts .callout[data-callout="origin-3"]');
        if (!el) return { exists: false };
        const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
        return {
          exists: true, text: el.textContent.trim(), hidden: el.classList.contains('is-hidden'),
          vis: cs.visibility, op: +(+cs.opacity).toFixed(2), w: Math.round(r.width), h: Math.round(r.height),
          inVp: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
        };
      });
      out.explode.callout = { exists: false };
      for (let i = 0; i < 20; i++) {
        out.explode.callout = await calloutRead();
        if (out.explode.callout.op > 0.5) break;
        await g.p.waitForTimeout(250);
      }
      if (vp === 'd1440') {
        await g.p.screenshot({ path: path.join(OUT, `${vp}-origin-3-exploded-full.jpg`), type: 'jpeg', quality: 82 });
        out.shots.push(`${vp}-origin-3-exploded-full.jpg`);
      }
      const exEnd = await go(cP('origin', 3, 0.985), 'origin-3');
      out.explode.end = { active: exEnd.active[0] || null, q: exEnd.dbg?.q ?? null, mech: exEnd.dbg?.mech || null, sw: exEnd.sw, cw: exEnd.cw };

      // §32.5 finale lineup + CTA
      await scrollStory(g.p, 0.975);
      await g.p.waitForTimeout(900);
      // §31b P2: the finale shot is only clean once every non-active story chapter has faded to 0
      // (scoped to .story — the coda beats also carry `.chapter` but never fade)
      // predicate must return a boolean: returning mx (= 0) made waitForFunction poll to timeout
      await g.p.waitForFunction(() => {
        const rest = [...document.querySelectorAll('.view--showcase .story .chapter:not(.is-active)')];
        return rest.every((c) => (+getComputedStyle(c).opacity || 0) < 0.02);
      }, null, { timeout: 5000 }).catch(() => {});
      const fOp = await g.p.evaluate(() => {
        const rest = [...document.querySelectorAll('.view--showcase .story .chapter:not(.is-active)')];
        return rest.reduce((a, c) => Math.max(a, +getComputedStyle(c).opacity || 0), 0);
      });
      await g.p.waitForTimeout(200);
      out.finale = await g.p.evaluate((labels) => {
        const act = [...document.querySelectorAll('.view--showcase .story .chapter.is-active')].map((c) => c.dataset.chapter);
        const ch = document.querySelector('[data-chapter="finale"]');
        const lab = [...document.querySelectorAll('[data-finale-lineup] li')].map((l) => l.textContent.trim());
        const cmp = document.querySelector('[data-finale-compare]');
        const stu = document.querySelector('[data-finale-studio]');
        const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), inVp: r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 }; };
        return {
          active: act, h2: ch?.querySelector('.ch-h')?.textContent.trim() || '',
          labels: lab, labelsOk: JSON.stringify(lab) === JSON.stringify(labels),
          compare: { text: cmp?.textContent.trim() || '', rect: box(cmp) },
          studio: { text: stu?.textContent.trim() || '', href: stu?.getAttribute('href') || '', rect: box(stu) },
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        };
      }, FINALE_EXPECT);
      out.finale.inactiveOp = fOp;
      await g.p.screenshot({ path: path.join(OUT, `${vp}-finale-collection-full.jpg`), type: 'jpeg', quality: 82 });
      out.shots.push(`${vp}-finale-collection-full.jpg`);
      await g.p.locator('[data-finale-compare]:visible').first().click();
      await g.p.waitForFunction(() => document.getElementById('compare')?.hidden === false, null, { timeout: 2500 }).catch(() => {});
      await g.p.waitForTimeout(300);
      out.finale.compareOpen = await g.p.evaluate(() => ({ hidden: document.getElementById('compare')?.hidden ?? null, cards: document.querySelectorAll('#compare [data-compare-card]').length }));
      await g.p.keyboard.press('Escape');
      await g.p.waitForFunction(() => document.getElementById('compare')?.hidden === true, null, { timeout: 2500 }).catch(() => {});
      out.finale.compareClosed = await g.p.evaluate(() => document.getElementById('compare')?.hidden ?? null);

      // §32.4 Collection Index (scroll-spy on orbit-2) + HUD CH
      const idxAt = await go(cP('orbit', 2, 0.5), 'orbit-2');
      out.hud.orbit2 = { active: idxAt.active[0] || null, ch: idxAt.ch, readout: idxAt.readout, sw: idxAt.sw, cw: idxAt.cw };
      // the overlay can slip shut if a late scroll/refresh lands right after the click: poll the
      // open state and re-click once instead of trusting a fixed delay (a closed overlay leaves
      // the tick buttons 0px wide, so the next .click() would hang until its 30s timeout)
      const openIndex = async () => {
        await g.p.locator('[data-open-index]:visible').first().click();
        for (let k = 0; k < 12; k++) {
          await g.p.waitForTimeout(200);
          const ok = await g.p.evaluate(() => {
            const ov = document.querySelector('#index-overlay');
            return !!ov && ov.hidden === false && ov.classList.contains('is-open');
          });
          if (ok) return true;
          if (k === 4) await g.p.locator('[data-open-index]:visible').first().click().catch(() => {});
        }
        return false;
      };
      await openIndex();
      out.index = await g.p.evaluate((exp) => {
        const ov = document.querySelector('#index-overlay');
        const items = [...ov.querySelectorAll('[data-index-item]')];
        const ticks = [...ov.querySelectorAll('[data-index-tick]')];
        return {
          open: ov.hidden === false && ov.classList.contains('is-open'),
          items: items.length,
          ticks: ticks.length,
          perItem: items.map((it) => it.querySelectorAll('[data-index-tick]').length),
          activeTicks: ticks.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => `${b.dataset.model}-${b.dataset.ch}`),
          current: items.filter((it) => it.classList.contains('is-current')).map((it) => it.dataset.indexItem),
          ariaCurrent: ov.querySelectorAll('[data-model-jump][aria-current="true"]').length,
          rows: items.map((it) => ({
            id: it.dataset.indexItem,
            name: it.querySelector('[data-model-jump]')?.textContent.trim(),
            jump: it.querySelector('[data-model-jump]')?.dataset.modelJump,
            price: it.querySelector('.index-price')?.textContent.trim(),
            specs: it.querySelector('.index-specs')?.textContent.trim(),
            studio: it.querySelector('[data-index-studio]')?.textContent.trim(),
            compare: it.querySelector('[data-index-compare]')?.textContent.trim(),
          })),
          expected: exp,
          sw: ov.scrollWidth, cw: ov.clientWidth,
          docSw: document.documentElement.scrollWidth, docCw: document.documentElement.clientWidth,
        };
      }, INDEX_EXPECT);
      await g.p.screenshot({ path: path.join(OUT, `${vp}-showcase-index-full.jpg`), type: 'jpeg', quality: 82 });
      out.shots.push(`${vp}-showcase-index-full.jpg`);
      await g.p.keyboard.press('Escape');
      await g.p.waitForFunction(() => document.querySelector('#index-overlay').hidden === true, null, { timeout: 2500 }).catch(() => {});
      out.index.afterEsc = await g.p.evaluate(() => ({ hidden: document.querySelector('#index-overlay').hidden, open: document.documentElement.classList.contains('index-open') }));
      // tick jump: split-3
      await openIndex();
      await g.p.locator('[data-index-tick][data-model="split"][data-ch="3"]').click();
      await g.p.waitForTimeout(1200);
      const tj = await dbg();
      out.index.tickJump = { active: tj.active[0] || null, hud: tj.ch };
      // Compare from index (one modal at a time), then close
      await openIndex();
      await g.p.locator('[data-index-compare="split"]').click();
      await g.p.waitForFunction(() => document.getElementById('compare')?.hidden === false && document.querySelector('#index-overlay').hidden === true, null, { timeout: 2500 }).catch(() => {});
      await g.p.waitForTimeout(150);
      out.index.compare = await g.p.evaluate(() => ({
        cmpOpen: document.getElementById('compare')?.hidden === false,
        indexHidden: document.querySelector('#index-overlay').hidden,
        picked: [...document.querySelectorAll('#compare [data-compare-pick][aria-pressed="true"]')].map((b) => b.dataset.comparePick),
      }));
      await g.p.keyboard.press('Escape');
      await g.p.waitForTimeout(450);
      // Open in Studio from index
      await openIndex();
      await g.p.locator('[data-index-studio="orbit"]').click();
      await g.p.waitForFunction(() => document.documentElement.dataset.route === 'studio', null, { timeout: 5000 }).catch(() => {});
      await g.p.waitForFunction(() => document.querySelector('#index-overlay')?.hidden === true, null, { timeout: 2500 }).catch(() => {});
      await g.p.waitForTimeout(600);
      out.index.studio = await g.p.evaluate(() => ({
        route: document.documentElement.dataset.route || null,
        tab: document.querySelector('.studio-tab[aria-pressed="true"]')?.dataset.model || null,
        indexHidden: document.querySelector('#index-overlay').hidden,
      }));
      await g.c.close();

      // §32.6 per-model meta + og card
      const mp = await openPage('/?model=orbit');
      await mp.p.waitForTimeout(500);
      out.meta.orbit = await mp.p.evaluate(async () => {
        const q = (s) => document.querySelector(s)?.getAttribute('content') || '';
        const img = new Image(); img.src = '/og-orbit.jpg'; await img.decode().catch(() => {});
        return {
          title: document.title, desc: q('meta[name="description"]'),
          ogTitle: q('meta[property="og:title"]'), ogDesc: q('meta[property="og:description"]'),
          ogImage: q('meta[property="og:image"]'), twImage: q('meta[name="twitter:image"]'),
          imgW: img.naturalWidth, imgH: img.naturalHeight,
        };
      });
      await mp.c.close();
      const dp = await openPage('/');
      await dp.p.waitForTimeout(400);
      out.meta.def = await dp.p.evaluate(async () => {
        const q = (s) => document.querySelector(s)?.getAttribute('content') || '';
        const img = new Image(); img.src = '/og.jpg'; await img.decode().catch(() => {});
        return { title: document.title, desc: q('meta[name="description"]'), ogImage: q('meta[property="og:image"]'), imgW: img.naturalWidth, imgH: img.naturalHeight };
      });
      await dp.c.close();

      // §32.0 reduced motion: representative pose, no explode, ambient off, callout + index still work
      const rd = await openPage('/', { reduced: true });
      const rAt = async (p, expect) => {
        let s = null;
        for (const d of [0, 0, 0.004, -0.004, 0.01, -0.01]) {
          await scrollStory(rd.p, p + d);
          for (let i = 0; i < 4; i++) {
            await rd.p.waitForTimeout(i === 0 ? 600 : 350);
            s = await rd.p.evaluate(() => {
              const st = window.__meridianStats ? window.__meridianStats() : {};
              const el = document.querySelector('#showcase-callouts .callout[data-callout="origin-3"]');
              return {
                dbg: st.dbg || null,
                active: [...document.querySelectorAll('.view--showcase .chapter.is-active')].map((c) => c.dataset.chapter),
                mq: matchMedia('(prefers-reduced-motion: reduce)').matches,
                callout: el ? { hidden: el.classList.contains('is-hidden'), op: +(+getComputedStyle(el).opacity).toFixed(2), w: Math.round(el.getBoundingClientRect().width), text: el.textContent.trim() } : null,
              };
            });
            if (s.active[0] === expect) return s;
          }
        }
        return s;
      };
      const ro = await rAt(cP('origin', 3, 0.45), 'origin-3');
      const r2lo = await rAt(cP('depth', 2, 0.2), 'depth-2');
      const r2hi = await rAt(cP('depth', 2, 0.8), 'depth-2');
      const r3 = await rAt(cP('depth', 3, 0.8), 'depth-3');
      out.reduced = {
        mq: ro.mq,
        origin3: { active: ro.active[0] || null, mech: ro.dbg?.mech || null, ambient: ro.dbg?.ambient ?? null, callout: ro.callout },
        depth2lo: { active: r2lo.active[0] || null, mech: r2lo.dbg?.mech || null },
        depth2hi: { active: r2hi.active[0] || null, mech: r2hi.dbg?.mech || null },
        depth3: { active: r3.active[0] || null, mech: r3.dbg?.mech || null },
      };
      await rd.c.close();

      emit({ vp, id: 'g20-vitrine', section: 'gate', gate: 20, ...out });
      console.log(vp, 'g20-vitrine', JSON.stringify({
        shots: out.shots.length,
        depth2: [out.mech.depth2lo.mech?.bezelClicks, out.mech.depth2hi.mech?.bezelClicks, out.mech.depth2hi.readout],
        explode: [out.explode.mid.mech?.explode, out.explode.end.mech?.explode],
        callout: out.explode.callout?.text,
        index: [out.index.items, out.index.ticks, out.index.activeTicks],
        finale: [out.finale.labelsOk, out.finale.compare?.text, out.finale.studio?.href],
        meta: [out.meta.orbit?.ogImage, out.meta.def?.ogImage],
        reduced: [out.reduced.depth2lo.mech?.bezelClicks, out.reduced.depth2hi.mech?.bezelClicks, out.reduced.origin3.mech?.explode, out.reduced.origin3.ambient],
      }));
    }

    /* 20b — §31b horology: five calibres, closed casebacks, per-model exploded signature */
    if (NEW && (vp === 'd1440' || vp === 'p375')) {
      const out = { models: {}, shots: [] };
      const g = await openPage('/');
      const dbg = () => g.p.evaluate(() => {
        const s = window.__meridianStats ? window.__meridianStats() : {};
        const d = s.dbg || {};
        return {
          active: [...document.querySelectorAll('.view--showcase .chapter.is-active')].map((c) => c.dataset.chapter),
          q: d.q ?? null, watch: d.watch || null, sil: d.silhouette || null, box: d.box || null, mech: d.mech || null,
          ground: d.ground || null,
          fr: s.frames ?? null, hidden: !!s.hidden,
          sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        };
      });
      const cP = (id, ch, q) => { const i = SHOW_MODELS.findIndex((m) => m.id === id); const [a, b] = chapterRange(i, ch - 1); return a + (b - a) * q; };
      const go = async (p, expect, qExp = null) => {
        let s = null;
        const ok = (x) => !!x && x.active[0] === expect
          && (qExp == null || (typeof x.q === 'number' && Math.abs(x.q - qExp) < 0.06));
        // §31b: a scroll event landing while SwiftShader is mid-frame can be dropped, leaving the
        // story parked on the previous chapter — nudge the scroll every attempt so it re-fires
        for (let a = 0; a < 10; a++) {
          await scrollStory(g.p, p + (a % 2 ? 0.0005 : 0));
          const t0 = Date.now();
          while (Date.now() - t0 < 1400) {
            await g.p.waitForTimeout(150);
            s = await dbg();
            if (ok(s)) break;
          }
          if (ok(s)) {
            // wait for two real frames past the scroll: SwiftShader draws slowly, so the
            // canvas still shows the previous state while the DOM has already moved on
            const f0 = s.fr;
            for (let k = 0; k < 24 && f0 != null; k++) {
              await g.p.waitForTimeout(250);
              s = await dbg();
              if ((s.fr ?? 0) - f0 >= 2) break;
            }
            return s;
          }
        }
        return s;
      };
      const snap = async (id, ch, q) => {
        const s = await go(cP(id, ch, q), `${id}-${ch}`, q);
        return { active: s.active[0] || null, q: s.q, watch: s.watch, sil: s.sil, box: s.box, mech: s.mech, ground: s.ground, sw: s.sw, cw: s.cw, fr: s.fr, hidden: s.hidden };
      };
      // §31b pixel proof: clip to the watch's own screen box (union of intact + exploded), not
      // the viewport centre — at d1440 the watch sits right of the copy column
      const unionBox = (a, b) => {
        const bs = [a, b].filter((x) => x && x.w > 0 && x.h > 0);
        if (!bs.length) return null;
        const pad = 16;
        const x0 = Math.max(0, Math.min(...bs.map((x) => x.x)) - pad);
        const y0 = Math.max(0, Math.min(...bs.map((x) => x.y)) - pad);
        const x1 = Math.min(w, Math.max(...bs.map((x) => x.x + x.w)) + pad);
        const y1 = Math.min(h, Math.max(...bs.map((x) => x.y + x.h)) + pad);
        return x1 - x0 > 20 && y1 - y0 > 20 ? { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } : null;
      };
      // crop in the page: a CDP `clip` returned the same static pixels twice, so capture the whole
      // viewport (the path the watch crops already use) and slice the watch box out of it here
      // ds > 1 box-downsamples both crops first: kills thin moving edges (hands, balance) so a slow
      // probe like the crystal haze is not drowned by hand-motion noise between two captures
      const pxDiff = async (page, a, b, r, ds = 1) => page.evaluate(async ({ a, b, r, ds }) => {
        const load = async (s) => {
          const img = new Image(); img.src = 'data:image/png;base64,' + s; await img.decode();
          const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(r.width / ds)); cv.height = Math.max(1, Math.round(r.height / ds));
          const g2 = cv.getContext('2d', { willReadFrequently: true }); g2.imageSmoothingQuality = 'high';
          g2.scale(1 / ds, 1 / ds); g2.drawImage(img, -r.x, -r.y);
          return { d: g2.getImageData(0, 0, cv.width, cv.height).data, j: cv.toDataURL('image/jpeg', 0.6) };
        };
        const A = await load(a), B = await load(b);
        let n = 0, sum = 0;
        for (let i = 0; i < A.d.length; i += 4) {
          const dd = Math.abs(A.d[i] - B.d[i]) + Math.abs(A.d[i + 1] - B.d[i + 1]) + Math.abs(A.d[i + 2] - B.d[i + 2]);
          sum += dd; if (dd > 24) n++;
        }
        return { changed: n, mean: +(sum / (A.d.length / 4)).toFixed(2), j0: A.j, j1: B.j };
      }, { a, b, r, ds });
      for (const id of ['origin', 'depth', 'orbit', 'split', 'veil']) {
        const m = { dial: await snap(id, 1, 0.6), detail: await snap(id, 2, 0.5) };
        m.ex0 = await snap(id, 3, 0.16);
        m.exMid = await snap(id, 3, 0.45);
        const clip = unionBox(m.ex0.box, m.exMid.box);
        m.clip = clip;
        if (clip) {
          const full = async () => (await g.cdp.send('Page.captureScreenshot', { format: 'png' })).data;
          await snap(id, 3, 0.16);
          const b0 = await full();
          await snap(id, 3, 0.45);
          const bMid = await full();
          const { j0, j1, ...px } = await pxDiff(g.p, b0, bMid, clip);
          m.px = px;
          if (vp === 'd1440' && !(px.changed >= 40 || px.mean > 1.5)) {
            for (const [k, j] of [['px0', j0], ['pxMid', j1]]) fs.writeFileSync(path.join(OUT, `${vp}-${id}-${k}.jpg`), Buffer.from(j.split(',')[1], 'base64'));
          }
        }
        if ((vp === 'd1440' && id !== 'origin') || (vp === 'p375' && id === 'orbit')) {
          await g.p.screenshot({ path: path.join(OUT, `${vp}-${id}-3-exploded-full.jpg`), type: 'jpeg', quality: 82, timeout: 120000 });
          out.shots.push(`${vp}-${id}-3-exploded-full.jpg`);
        }
        m.exEnd = await snap(id, 3, 0.94);
        // §7a rotor inertia: a later scroll sample must have moved an automatic rotor (hand-wound stays 0)
        m.later = await snap(id, 1, 0.85);
        // §7b grounding: the contact shadow under the watch must really darken the field behind it
        if (vp === 'd1440' || id === 'origin') {
          const s1 = await snap(id, 1, 0.6);
          const gr = s1.ground;
          if (gr && gr.op > 0.05) {
            const r = { x: Math.max(0, gr.x - gr.r), y: Math.max(0, gr.y - gr.r), width: 0, height: 0 };
            r.width = Math.min(w, gr.x + gr.r) - r.x;
            r.height = Math.min(h, gr.y + gr.r) - r.y;
            if (r.width > 40 && r.height > 40) {
              const full2 = async () => (await g.cdp.send('Page.captureScreenshot', { format: 'png' })).data;
              const ga = await full2();
              await g.p.evaluate(() => window.__meridianDebug.ground(false));
              const f0 = (await dbg()).fr;
              for (let k = 0; k < 20; k++) {
                await g.p.waitForTimeout(200);
                if (((await dbg()).fr ?? 0) - (f0 ?? 0) >= 2) break;
              }
              const gb = await full2();
              await g.p.evaluate(() => window.__meridianDebug.ground(true));
              const { j0: _g0, j1: _g1, ...gd } = await pxDiff(g.p, ga, gb, r);
              m.ground = { ...gd, op: gr.op };
              if (vp === 'd1440' && id === 'origin') {
                await g.p.screenshot({ path: path.join(OUT, 'd1440-grounding-origin.jpg'), type: 'jpeg', quality: 82, timeout: 120000 });
                out.shots.push('d1440-grounding-origin.jpg');
              }
            }
          }
        }
        out.models[id] = m;
      }
      // §7b grounding at the finale lineup: the five watches share one soft shadow
      if (vp === 'd1440') {
        await scrollStory(g.p, 0.97);
        await g.p.waitForTimeout(900);
        const sf = await dbg();
        const grf = sf.ground;
        if (grf && grf.op > 0.05) {
          const r = { x: Math.max(0, grf.x - grf.r), y: Math.max(0, grf.y - grf.r), width: 0, height: 0 };
          r.width = Math.min(w, grf.x + grf.r) - r.x;
          r.height = Math.min(h, grf.y + grf.r) - r.y;
          if (r.width > 40 && r.height > 40) {
            const full3 = async () => (await g.cdp.send('Page.captureScreenshot', { format: 'png' })).data;
            const fa = await full3();
            await g.p.evaluate(() => window.__meridianDebug.ground(false));
            await g.p.waitForTimeout(900);
            const fb = await full3();
            await g.p.evaluate(() => window.__meridianDebug.ground(true));
            await g.p.waitForTimeout(600);
            const { j0: _f0, j1: _f1, ...gf } = await pxDiff(g.p, fa, fb, r);
            out.groundFinale = { ...gf, op: grf.op };
          }
        }
        await g.p.screenshot({ path: path.join(OUT, 'd1440-grounding-finale.jpg'), type: 'jpeg', quality: 82, timeout: 120000 });
        out.shots.push('d1440-grounding-finale.jpg');
      }
      await g.c.close();

      // §31b macro shots: Studio 360° — dial at rest, then 20 × ArrowRight nudge (15° × 0.6) = π → the back
      const hi = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 2 });
      const hp = await hi.newPage(); watch(hp);
      for (const id of (vp === 'd1440' ? ['origin', 'depth', 'orbit', 'split', 'veil'] : ['origin', 'veil'])) {
        await hp.goto(URL + '/studio?model=' + id, { waitUntil: 'load', timeout: 90000 });
        await waitGl(hp);
        await hp.waitForTimeout(1400);
        const clip = await clipOf(hp, '[data-studio-drag]');
        if (!clip) continue;
        const shot = async (file) => {
          await hp.screenshot({ path: path.join(OUT, file), clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height }, type: 'jpeg', quality: 88 });
          out.shots.push(file);
        };
        await shot(`${vp}-horo-${id}-dial.jpg`);
        // §7b smudge: the crystal haze must show — same crop, haze on vs off (deviceScaleFactor 2)
        {
          const rc = { x: Math.round((clip.x + clip.width * 0.25) * 2), y: Math.round((clip.y + clip.height * 0.25) * 2), width: Math.round(clip.width), height: Math.round(clip.height) };
          const fullS = async () => (await hp.screenshot({ type: 'png', timeout: 120000 })).toString('base64');
          // the studio turntable starts drifting after 4s idle: park it before each capture
          const park = async () => { await hp.evaluate(() => window.dispatchEvent(new Event('studio-reset'))); await hp.waitForTimeout(400); };
          // §33: the living hands keep moving between the two captures, so a single pair drifts
          // around the 4/255 ceiling (depth/split hit 4.76 on a busy runner). Keep the quietest of
          // up to 3 pairs; a real haze reads the same every time.
          let sOn = null, sOff = null, sm = null;
          for (let k = 0; k < 3; k++) {
            await park();
            const a = await fullS();
            await hp.evaluate(() => window.__meridianDebug.smudge(false));
            await park();
            const b = await fullS();
            await hp.evaluate(() => window.__meridianDebug.smudge(true));
            await park();
            const { j0: _s0, j1: _s1, ...d } = await pxDiff(hp, a, b, rc, 6);
            if (!sm || d.mean < sm.mean) { sm = d; sOn = a; sOff = b; }
            if (sm.mean <= 3) break;
          }
          out.models[id].smudge = sm;
          if (vp === 'd1440' && id === 'origin') {
            fs.writeFileSync(path.join(OUT, 'd1440-smudge-on.png'), Buffer.from(sOn, 'base64'));
            fs.writeFileSync(path.join(OUT, 'd1440-smudge-off.png'), Buffer.from(sOff, 'base64'));
            out.shots.push('d1440-smudge-on.png', 'd1440-smudge-off.png');
          }
        }
        await hp.evaluate(() => document.querySelector('[data-studio-drag]').focus());
        for (let k = 0; k < 20; k++) await hp.keyboard.press('ArrowRight');
        await hp.waitForTimeout(140);
        out.models[id].backYaw = await hp.evaluate(() => {
          const c = document.querySelector('[data-studio-drag]');
          return c ? { focused: document.activeElement === c } : null;
        });
        await shot(`${vp}-horo-${id}-back.jpg`);
        // §7b edge wear / micro-scratches: the caseback macro must carry surface grain, not a flat fill
        if (vp === 'd1440') {
          const rb = { x: Math.round((clip.x + clip.width * 0.25) * 2), y: Math.round((clip.y + clip.height * 0.25) * 2), width: Math.round(clip.width), height: Math.round(clip.height) };
          const bs = (await hp.screenshot({ type: 'png', timeout: 120000 })).toString('base64');
          out.models[id].grain = await hp.evaluate(async ({ s, r }) => {
            const img = new Image(); img.src = 'data:image/png;base64,' + s; await img.decode();
            const cv = document.createElement('canvas'); cv.width = r.width; cv.height = r.height;
            const c2 = cv.getContext('2d', { willReadFrequently: true }); c2.drawImage(img, -r.x, -r.y);
            const d = c2.getImageData(0, 0, cv.width, cv.height).data;
            let sum = 0, sq = 0, n = 0;
            for (let i = 0; i < d.length; i += 4) {
              const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
              sum += l; sq += l * l; n++;
            }
            const mean = sum / n;
            return { mean: +mean.toFixed(2), std: +Math.sqrt(Math.max(0, sq / n - mean * mean)).toFixed(2) };
          }, { s: bs, r: rb });
        }
      }
      await hi.close();

      emit({ vp, id: 'g20b-horology', section: 'gate', gate: 20.5, ...out });
      console.log(vp, 'g20b-horology', JSON.stringify({
        models: Object.keys(out.models).map((k) => `${k}:${out.models[k].dial.watch?.tris}/${out.models[k].dial.watch?.casebackType}/${out.models[k].exMid.watch?.explode?.parts?.length}`),
        shots: out.shots.length,
      }));
    }

  }

  /* gate 10 beat-overlap probe at d1920 (wide desktop) */
  if (BASE && vp === 'd1920') {
    const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    const p = await c.newPage(); watch(p);
    await p.goto(URL + '/', { waitUntil: 'load', timeout: 90000 }); await waitGl(p);
    await p.waitForTimeout(800);
    const beats = [];
    for (const f of [0.285, 0.305, 0.585, 0.605, 0.835, 0.855]) {
      await p.evaluate((f) => {
        const c = document.querySelector('.coda');
        const top = c.getBoundingClientRect().top + scrollY;
        const rg = Math.max(0, c.getBoundingClientRect().height - innerHeight);
        window.scrollTo(0, Math.round(top + rg * f));
      }, f);
      await p.waitForFunction(() => [...document.querySelectorAll('.coda-beat')]
        .filter((b) => { const s = getComputedStyle(b); return s.visibility !== 'hidden' && +s.opacity > 0.5; }).length === 1,
        null, { timeout: 3000 }).catch(() => {});
      let worst = { n: 0, vis: [] };
      for (const wait of [80, 220]) {
        await p.waitForTimeout(wait === 80 ? 80 : 140);
        const vis = await p.evaluate(() => [...document.querySelectorAll('.coda-beat')].map((b, i) => {
          const s = getComputedStyle(b);
          return { i, op: +s.opacity, vis: s.visibility };
        }).filter((x) => x.vis !== 'hidden' && x.op > 0.05).map((x) => x.i));
        if (vis.length > worst.n) worst = { n: vis.length, vis };
      }
      beats.push({ f, n: worst.n, vis: worst.vis });
    }
    await c.close();
    emit({ vp, id: 'g10-coda-hud', section: 'gate', gate: 10, beatsOnly: true, beats });
    console.log(vp, 'g10-coda-beats', JSON.stringify({ beatsMax: Math.max(...beats.map((b) => b.n)), beats }));
  }

  /* 21 — §33 studio craft: caseback, save card, strap length, hotspot keyboard */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const out = { cb: {}, kb: {}, card: {}, size: {}, shots: [] };
    const c2 = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, acceptDownloads: true });
    await c2.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    const p = await c2.newPage(); watch(p);
    const cdp = await c2.newCDPSession(p);
    const clipOf = (sel) => p.evaluate((sel) => {
      const e = document.querySelector(sel); if (!e) return null;
      const r = e.getBoundingClientRect(); const l = Math.max(0, r.left), t = Math.max(0, r.top), rr = Math.min(innerWidth, r.right), bb = Math.min(innerHeight, r.bottom);
      if (rr - l < 20 || bb - t < 20) return null;
      return { x: Math.round(l), y: Math.round(t), width: Math.round(rr - l), height: Math.round(bb - t), scale: 1 };
    }, sel);
    const clipShot = async (rect) => (await cdp.send('Page.captureScreenshot', { format: 'png', clip: rect })).data;
    const pdiff = (a, b) => p.evaluate(async ({ a, b }) => {
      const load = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); return i; };
      const A = await load(a), B = await load(b);
      const iw = Math.min(A.width, B.width), ih = Math.min(A.height, B.height);
      const cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, iw, ih).data;
      g.clearRect(0, 0, iw, ih); g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, iw, ih).data;
      let s = 0, n = 0;
      for (let i = 0; i < da.length; i += 16) { s += Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]); n += 3; }
      return +(s / n).toFixed(3);
    }, { a, b });
    const openSt = async (path) => {
      await p.goto(URL + path, { waitUntil: 'load', timeout: 90000 });
      await waitGl(p);
      await p.waitForTimeout(1400);
    };
    const stState = () => p.evaluate(() => ({
      view: document.querySelector('.view--studio')?.dataset.studioView || null,
      back: document.querySelector('[data-view-btn="back"]')?.getAttribute('aria-pressed'),
      front: document.querySelector('[data-view-btn="front"]')?.getAttribute('aria-pressed'),
      size: [...document.querySelectorAll('[data-size]')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.size),
      search: location.search,
      price: document.querySelector('[data-studio-price]')?.textContent.trim() || null,
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    }));

    // S1 — caseback: 44px targets, canvas changes, hotspots still open their card, Esc closes
    await openSt('/studio?model=origin');
    const vc = await clipOf('.view--studio .studio-viewer');
    const f0 = vc ? await clipShot(vc) : null;
    const bBtn = p.locator('[data-view-btn="back"]');
    out.cb.btn = await bBtn.evaluate((b) => { const r = b.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), pressed: b.getAttribute('aria-pressed') }; }).catch(() => null);
    await bBtn.click();
    await p.waitForTimeout(820);
    const f1 = vc ? await clipShot(vc) : null;
    out.cb.diff = f0 && f1 ? await pdiff(f0, f1) : -1;
    out.cb.state = await stState();
    const visSpot = () => p.evaluate(() => [...document.querySelectorAll('[data-studio-hotspots] [data-spot]')].find((b) => getComputedStyle(b).visibility === 'visible')?.dataset.spot || null);
    out.cb.spots = await p.locator('[data-studio-hotspots] [data-spot]').count();
    const sp0 = await visSpot();
    out.cb.spot = sp0;
    if (sp0) await p.locator(`[data-studio-hotspots] [data-spot="${sp0}"]`).click().catch(() => {});
    await p.waitForTimeout(340);
    out.cb.cardOpen = await p.evaluate(() => ({
      open: document.querySelector('#studio-card')?.hidden === false,
      expanded: [...document.querySelectorAll('[data-spot]')].filter((b) => b.getAttribute('aria-expanded') === 'true').length,
    }));
    // §33 ronde 2 (P1-A): the open hotspot drives the camera in on the caseback — the close-up
    await p.waitForTimeout(620);
    // §33 ronde 4 (P1-A): the evidence shot is the caseback itself — the open hotspot card sits
    // dead centre over the plate, so the UI overlays are hidden for this clip only
    const vc2 = await clipOf('.view--studio .studio-viewer');
    if (vc2) {
      await p.evaluate((css) => { let s = document.getElementById('__aud_cb'); if (!s) { s = document.createElement('style'); s.id = '__aud_cb'; document.head.appendChild(s); } s.textContent = css; }, HIDE_ST);
      await p.waitForTimeout(200);
      fs.writeFileSync(path.join(OUT, `${vp}-studio-caseback-close.jpg`), Buffer.from(await clipShot(vc2), 'base64'));
      await p.evaluate(() => { const s = document.getElementById('__aud_cb'); if (s) s.textContent = ''; });
      out.shots.push(`${vp}-studio-caseback-close.jpg`);
    }
    await p.keyboard.press('Escape');
    await p.waitForTimeout(220);
    out.cb.esc = await p.evaluate(() => ({
      closed: document.querySelector('#studio-card')?.hidden === true,
      expanded: [...document.querySelectorAll('[data-spot]')].filter((b) => b.getAttribute('aria-expanded') === 'true').length,
    }));
    await p.screenshot({ path: path.join(OUT, `${vp}-studio-caseback-full.jpg`), type: 'jpeg', quality: 82 });
    out.shots.push(`${vp}-studio-caseback-full.jpg`);

    // S1 deep link + Copy link carries view=back and size=l
    await openSt('/studio?model=origin&view=back&size=l');
    out.cb.deep = await stState();
    await p.click('[data-copy-link]');
    await p.waitForTimeout(320);
    out.cb.copy = {
      text: await p.evaluate(() => navigator.clipboard.readText().catch(() => '')),
      status: (await p.locator('[data-copy-status]').textContent()) || '',
    };

    // S2 — Save card: a real PNG download, status, no state change
    const ls0 = await p.evaluate(() => JSON.stringify(localStorage));
    const dlp = p.waitForEvent('download', { timeout: 25000 });
    await p.click('[data-save-card]');
    const dl = await dlp;
    // read the status before saveAs: writing a 1200x1500 PNG to disk on a slow runner can
    // outlive the 2.5s status timeout and clear the text
    const cardStatus = (await p.locator('[data-copy-status]').textContent()) || '';
    const cardPath = path.join(OUT, `${vp}-studio-card.png`);
    await dl.saveAs(cardPath);
    out.card = {
      fn: dl.suggestedFilename(), size: fs.statSync(cardPath).size,
      status: cardStatus,
      stateSame: await p.evaluate((s0) => JSON.stringify(localStorage) === s0, ls0),
      search: await p.evaluate(() => location.search),
    };

    // S3 — strap length: query, spec sheet, price unchanged, Reset back to M
    await openSt('/studio?model=origin');
    out.size.base = await stState();
    // S4 — hotspot keyboard: Tab-order buttons, arrows move focus, Enter opens, Esc closes
    const visSpot0 = () => p.evaluate(() => [...document.querySelectorAll('[data-studio-hotspots] [data-spot]')].find((b) => getComputedStyle(b).visibility === 'visible')?.dataset.spot || null);
    await p.waitForFunction(() => [...document.querySelectorAll('[data-studio-hotspots] [data-spot]')].some((b) => getComputedStyle(b).visibility === 'visible'), null, { timeout: 9000 }).catch(() => {});
    const spk = await visSpot0();
    await p.evaluate((id) => document.querySelector(`[data-studio-hotspots] [data-spot="${id}"]`)?.focus(), spk);
    out.kb.f0 = await p.evaluate(() => document.activeElement?.dataset?.spot || null);
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(120);
    out.kb.f1 = await p.evaluate(() => document.activeElement?.dataset?.spot || null);
    await p.keyboard.press('ArrowLeft');
    await p.waitForTimeout(120);
    out.kb.f2 = await p.evaluate(() => document.activeElement?.dataset?.spot || null);
    await p.keyboard.press('Enter');
    await p.waitForTimeout(280);
    out.kb.enter = await p.evaluate(() => ({
      open: document.querySelector('#studio-card')?.hidden === false,
      expanded: document.activeElement?.getAttribute('aria-expanded') || null,
      focus: document.activeElement?.dataset?.spot || null,
    }));
    await p.keyboard.press('Escape');
    await p.waitForTimeout(220);
    out.kb.esc = await p.evaluate(() => ({
      closed: document.querySelector('#studio-card')?.hidden === true,
      expanded: document.activeElement?.getAttribute('aria-expanded') || null,
      focus: document.activeElement?.dataset?.spot || null,
    }));
    out.kb.tabbable = await p.evaluate(() => [...document.querySelectorAll('[data-studio-hotspots] [data-spot]')].every((b) => b.tagName === 'BUTTON' && b.tabIndex >= 0));

    await p.click('[data-size="l"]');
    await p.waitForTimeout(220);
    out.size.afterL = await stState();
    const dl2p = p.waitForEvent('download', { timeout: 25000 });
    await p.click('[data-dossier]');
    const dl2 = await dl2p;
    const specPath = path.join(OUT, `${vp}-spec-l.txt`);
    await dl2.saveAs(specPath);
    out.size.spec = { fn: dl2.suggestedFilename(), has170: fs.readFileSync(specPath, 'utf8').includes('170 mm') };
    await p.click('[data-reset]');
    await p.waitForTimeout(280);
    out.size.afterReset = await stState();

    // S5 — §33 ronde 2 (P1-C): on a phone the two control rows own a strip, the piece keeps its
    // own band; measure the rendered subject against every control rect
    if (mobile) {
      await openSt('/studio?model=origin&view=wrist');
      await p.waitForTimeout(900);
      const vw = await clipOf('.view--studio .studio-viewer');
      const vb = vw ? await clipShot(vw) : null;
      const bb = vb ? await p.evaluate(async (s) => {
        const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode();
        const cv = document.createElement('canvas'); cv.width = i.width; cv.height = i.height;
        const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0);
        const d = g.getImageData(0, 0, i.width, i.height).data;
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
        for (let y = 0; y < i.height; y += 2) for (let x = 0; x < i.width; x += 2) {
          const k = (y * i.width + x) * 4;
          if (Math.abs(d[k] - 239) + Math.abs(d[k + 1] - 234) + Math.abs(d[k + 2] - 224) > 45) {
            n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
        }
        return n > 40 ? { x0, y0, x1, y1, n, w: i.width, h: i.height } : null;
      }, vb) : null;
      out.band = {
        viewer: vw, bb,
        rects: await p.evaluate(() => {
          const R = (s) => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) }; };
          return { hud: R('.studio-hud'), modes: R('.studio-modes'), panel: R('.studio-panel') };
        }),
      };
    }
    await c2.close();
    emit({ vp, id: 'g21-studio-craft', section: 'gate', gate: 21, ...out });
    console.log(vp, 'g21-studio-craft', JSON.stringify({ diff: out.cb.diff, state: out.cb.state, deep: out.cb.deep, copy: out.cb.copy.status, card: out.card, size: [out.size.afterL, out.size.spec, out.size.afterReset], kb: out.kb }));
  }

  /* 22 — §33 atelier craft: bench rail, ?ch deep link, firing readout, timegrapher trace, CTA */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const out = { rail: {}, ch: {}, fire: {}, trace: {}, cta: {}, overlap: {}, reduced: {}, shots: [] };
    const mk = async (reduced) => {
      const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference' });
      const p = await c.newPage(); watch(p);
      return { c, p };
    };
    const at = async (p, path_) => {
      await p.goto(URL + path_, { waitUntil: 'load', timeout: 90000 });
      await waitGl(p);
      await p.waitForTimeout(2100);
    };
    const geoOf = (p) => p.evaluate(() => {
      const s = document.querySelector('[data-atelier-story]');
      const r = s.getBoundingClientRect();
      return { h: r.height + r.top + scrollY, vh: innerHeight };
    });
    const to = async (p, geo, pt, ms = 900) => {
      await p.evaluate(({ pt, gh, vh }) => window.scrollTo(0, Math.round(pt * Math.max(0, gh - vh))), { pt, gh: geo.h, vh: geo.vh });
      await atSettle(p, pt);
      await p.waitForTimeout(ms);
    };
    const st = (p) => p.evaluate(() => ({
      active: document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter || null,
      bench: [...document.querySelectorAll('.bench-rail [data-bench]')].filter((b) => b.classList.contains('is-active')).map((b) => b.dataset.bench),
      current: [...document.querySelectorAll('.bench-rail [aria-current]')].map((b) => b.dataset.bench),
      railN: document.querySelectorAll('.bench-rail [data-bench]').length,
      firing: (document.querySelector('[data-firing]')?.textContent || '').trim() || null,
      amp: document.querySelector('[data-trace-amp]')?.getAttribute('d') || '',
      be: document.querySelector('[data-trace-be]')?.getAttribute('d') || '',
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    }));
    const g = await mk(false);
    const p = g.p;
    const geo = (await at(p, '/atelier?ch=4'), await geoOf(p));
    out.ch.ch4 = await st(p);
    out.rail = await p.evaluate(() => {
      const btns = [...document.querySelectorAll('.bench-rail [data-bench]')];
      const r = document.querySelector('.bench-rail')?.getBoundingClientRect();
      return {
        n: btns.length,
        minH: Math.round(Math.min(...btns.map((b) => b.getBoundingClientRect().height))),
        minW: Math.round(Math.min(...btns.map((b) => b.getBoundingClientRect().width))),
        rect: r && r.width > 1 ? { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) } : null,
        labels: btns.map((b) => b.textContent.replace(/\s+/g, ' ').trim()),
      };
    });
    await p.locator('.bench-rail [data-bench="06"]').click();
    // §33 ronde 5d: chapter 06 is a full-page Lenis glide — a fixed 1.7s read 05 mid-flight
    await p.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === '06', null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(500);
    out.ch.click06 = await st(p);
    await p.keyboard.press('7');
    await p.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === 'e', null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    out.ch.key7 = await st(p);
    await p.keyboard.press('1');
    // §33: key 1 from the epilogue is a full-page Lenis glide; a fixed wait read chapter 03 mid-flight
    await p.waitForFunction(() => document.querySelector('.view--atelier .chapter.is-active')?.dataset.chapter === '01', null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(300);
    out.ch.key1 = await st(p);
    await at(p, '/atelier?ch=99');
    out.ch.ch99 = await st(p);

    // A2 — firing readout climbs 1/3 → 3/3 across chapter 03
    const fires = [];
    for (let pt = 0.365; pt <= 0.4601; pt += 0.005) {
      await to(p, geo, +pt.toFixed(4), 320);
      const s = await st(p);
      fires.push({ pt: +pt.toFixed(4), f: s.firing, ch: s.active });
    }
    out.fire.steps = fires;
    out.fire.seen = [...new Set(fires.map((x) => x.f).filter(Boolean))];

    // A2 — timegrapher trace changes with scroll, deterministic shape
    const tr = [];
    for (let pt = 0.655; pt <= 0.7401; pt += 0.0085) {
      await to(p, geo, +pt.toFixed(4), 340);
      const s = await st(p);
      tr.push({ pt: +pt.toFixed(4), amp: s.amp, be: s.be });
    }
    out.trace.steps = tr.map((x) => ({ pt: x.pt, la: x.amp.length, lb: x.be.length, h: x.amp.length > 60 ? x.amp.slice(0, 60) : x.amp }));
    out.trace.distinctAmp = new Set(tr.map((x) => x.amp)).size;
    out.trace.distinctBe = new Set(tr.map((x) => x.be)).size;
    out.trace.minLen = Math.min(...tr.map((x) => Math.min(x.amp.length, x.be.length)));
    await to(p, geo, 0.70, 1100);
    await p.screenshot({ path: path.join(OUT, `${vp}-atelier-trace-full.jpg`), type: 'jpeg', quality: 82 });
    out.shots.push(`${vp}-atelier-trace-full.jpg`);

    // A3 — callouts at chapter 04 clear the rail, the trace panel and the copy
    await to(p, geo, 0.55, 1100);
    out.overlap = await p.evaluate(() => {
      const hit = (a, b) => !!a && !!b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      const R = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width < 2 || r.height < 2 ? null : r; };
      const rail = R(document.querySelector('.bench-rail'));
      const copy = R(document.querySelector('.view--atelier .chapter.is-active .ch-text'));
      const items = [...document.querySelectorAll('#atelier-callouts .callout')].filter((c) => !c.classList.contains('is-hidden') && getComputedStyle(c).opacity > 0.05).map((c) => ({ t: c.textContent.trim(), r: R(c) }));
      const tb = R(document.querySelector('.view--atelier .tg-card, .view--atelier [data-trace-amp]')?.closest('figure, div'));
      return {
        rail: rail ? { l: Math.round(rail.left), r: Math.round(rail.right) } : null,
        copy: copy ? { l: Math.round(copy.left), r: Math.round(copy.right) } : null,
        n: items.length,
        hitsRail: items.filter((i) => hit(i.r, rail)).map((i) => i.t),
        hitsCopy: items.filter((i) => hit(i.r, copy)).map((i) => i.t),
        hitsTrace: items.filter((i) => hit(i.r, tb)).map((i) => i.t),
      };
    });

    // A2 — CTA at 06 lands in the Studio with Origin chosen
    await to(p, geo, 0.82, 1200);
    const ctaHref = await p.evaluate(() => document.querySelector('.view--atelier .chapter[data-chapter="06"] a[href^="/studio"]')?.getAttribute('href') || '');
    await p.locator('.view--atelier .chapter[data-chapter="06"] a[href^="/studio"]').click({ timeout: 8000 }).catch(() => {});
    await p.waitForFunction(() => document.documentElement.dataset.route === 'studio', { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1400);
    out.cta = {
      href: ctaHref,
      route: await p.evaluate(() => document.documentElement.dataset.route || null),
      search: await p.evaluate(() => location.search),
      model: await p.evaluate(() => document.querySelector('[data-studio-models] [aria-selected="true"], [data-studio-models] [aria-pressed="true"]')?.dataset.model || null),
    };
    await g.c.close();

    // reduced motion — the trace is still a valid path and does not move with scroll
    if (vp === 'd1440') {
      const r = await mk(true);
      await at(r.p, '/atelier?ch=5');
      const rg = await geoOf(r.p);
      await to(r.p, rg, 0.67, 800);
      const a0 = await st(r.p);
      await to(r.p, rg, 0.72, 800);
      const a1 = await st(r.p);
      out.reduced = { len: a0.amp.length, same: a0.amp === a1.amp, beLen: a0.be.length, firing: (await to(r.p, rg, 0.41, 700), (await st(r.p)).firing) };
      await r.c.close();
    }
    emit({ vp, id: 'g22-atelier-craft', section: 'gate', gate: 22, ...out });
    console.log(vp, 'g22-atelier-craft', JSON.stringify({ rail: out.rail.n, ch4: out.ch.ch4, click06: out.ch.click06, key7: out.ch.key7, key1: out.ch.key1, ch99: out.ch.ch99, fire: out.fire.seen, tr: [out.trace.distinctAmp, out.trace.distinctBe, out.trace.minLen], ov: out.overlap, cta: out.cta, red: out.reduced }));
  }

  /* 23 — §33 maison living, share cards and the lost page */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const out = { stills: [], sys: {}, stats: {}, visits: {}, lost: {}, og: {}, reduced: {}, shots: [] };
    const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    await c.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    const p = await c.newPage(); watch(p);
    const meta = (p_) => p_.evaluate(() => {
      const g = (s) => document.querySelector(s)?.getAttribute('content') || null;
      return {
        og: g('meta[property="og:image"]'), ogW: g('meta[property="og:image:width"]'), ogH: g('meta[property="og:image:height"]'),
        tw: g('meta[name="twitter:image"]'), card: g('meta[name="twitter:card"]'), url: g('meta[property="og:url"]'),
        canon: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || null,
      };
    });
    await p.goto(URL + '/maison', { waitUntil: 'load', timeout: 90000 });
    await waitGl(p);
    await p.waitForTimeout(900);
    out.og.maison = await meta(p);
    out.stills = await p.evaluate(async () => {
      const figs = [...document.querySelectorAll('.maison-figure')];
      for (const f of figs) { f.scrollIntoView({ block: 'center' }); await new Promise((r) => setTimeout(r, 260)); }
      await new Promise((r) => setTimeout(r, 900));
      return figs.map((f) => {
        const i = f.querySelector('img');
        return {
          src: i?.getAttribute('src') || '', nw: i?.naturalWidth || 0, nh: i?.naturalHeight || 0,
          alt: i?.getAttribute('alt') || '', lazy: i?.getAttribute('loading') || '',
          cap: (f.querySelector('figcaption')?.textContent || '').replace(/\s+/g, ' ').trim(),
          abs: i?.src || '',
        };
      });
    });
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(400);
    // M2 — swatch copies its hex, grid toggles, type specimen present
    await p.locator('[data-maison-swatches] [data-swatch]').first().scrollIntoViewIfNeeded();
    await p.locator('[data-maison-swatches] [data-swatch]').first().click();
    await p.waitForTimeout(320);
    out.sys.swatch = {
      n: await p.locator('[data-maison-swatches] [data-swatch]').count(),
      hex: await p.locator('[data-maison-swatches] [data-swatch]').first().getAttribute('data-hex'),
      status: (await p.locator('[data-maison-status]').textContent()) || '',
      clip: await p.evaluate(() => navigator.clipboard.readText().catch(() => '')),
    };
    const gBtn = p.locator('[data-mark-grid]');
    out.sys.grid0 = await gBtn.getAttribute('aria-pressed');
    await gBtn.click();
    await p.waitForTimeout(200);
    out.sys.grid1 = { pressed: await gBtn.getAttribute('aria-pressed'), cls: await p.locator('[data-mark]').getAttribute('class') };
    await gBtn.click();
    await p.waitForTimeout(200);
    out.sys.grid2 = { pressed: await gBtn.getAttribute('aria-pressed'), cls: await p.locator('[data-mark]').getAttribute('class') };
    out.sys.specimen = await p.evaluate(() => [...document.querySelectorAll('.maison-specimen dt')].map((d) => d.textContent.trim()));
    out.stats = await p.evaluate(() => ({
      n: document.querySelectorAll('[data-maison-stats] dt').length,
      rows: [...document.querySelectorAll('[data-maison-stats] dt')].map((d, i) => `${d.textContent.trim()}=${document.querySelectorAll('[data-maison-stats] dd')[i]?.textContent.trim() || ''}`),
      text: (document.querySelector('[data-maison-stats]')?.textContent || '').replace(/\s+/g, ' ').trim(),
    }));
    out.visits = await p.evaluate(() => [...document.querySelectorAll('.maison-visit')].map((v) => ({
      h: (v.querySelector('h3, h2')?.textContent || '').trim(),
      links: [...v.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
    })));
    await p.screenshot({ path: path.join(OUT, `${vp}-maison-living-full.jpg`), type: 'jpeg', quality: 80, fullPage: true });
    out.shots.push(`${vp}-maison-living-full.jpg`);
    await p.goto(URL + '/studio', { waitUntil: 'load', timeout: 90000 }); await waitGl(p); await p.waitForTimeout(700);
    out.og.studio = await meta(p);
    await p.goto(URL + '/atelier', { waitUntil: 'load', timeout: 90000 }); await waitGl(p); await p.waitForTimeout(700);
    out.og.atelier = await meta(p);
    await p.goto(URL + '/', { waitUntil: 'load', timeout: 90000 }); await waitGl(p); await p.waitForTimeout(700);
    out.og.home = await meta(p);
    await p.goto(URL + '/?model=orbit', { waitUntil: 'load', timeout: 90000 }); await waitGl(p); await p.waitForTimeout(900);
    out.og.model = await meta(p);

    // Lost page — live local clock, wind button, links back, route still recognised
    await p.goto(URL + '/this-page-is-not-a-watch', { waitUntil: 'load', timeout: 90000 });
    await p.waitForTimeout(900);
    out.lost = await p.evaluate(() => ({
      route: document.documentElement.dataset.route || null,
      clock: (document.querySelector('[data-lost-time]')?.textContent || '').trim(),
      btnH: Math.round(document.querySelector('[data-lost-wind]')?.getBoundingClientRect().height || 0),
      links: [...document.querySelectorAll('.view--lost a[href]')].map((a) => a.getAttribute('href')),
      h: (document.querySelector('#lost-title')?.textContent || '').trim(),
      sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    }));
    await p.click('[data-lost-wind]');
    await p.waitForTimeout(1400);
    out.lost.status = (await p.locator('[data-lost-wind-status]').textContent()) || '';
    out.lost.clock2 = (await p.locator('[data-lost-time]').textContent()) || '';
    await p.screenshot({ path: path.join(OUT, `${vp}-lost-full.jpg`), type: 'jpeg', quality: 82 });
    out.shots.push(`${vp}-lost-full.jpg`);
    await c.close();

    if (vp === 'd1440') {
      const rc = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const rp = await rc.newPage(); watch(rp);
      await rp.goto(URL + '/nowhere-at-all', { waitUntil: 'load', timeout: 90000 });
      await rp.waitForTimeout(900);
      const c0 = await rp.evaluate(() => (document.querySelector('[data-lost-time]')?.textContent || '').trim());
      await rp.waitForTimeout(1500);
      const c1 = await rp.evaluate(() => (document.querySelector('[data-lost-time]')?.textContent || '').trim());
      await rp.click('[data-lost-wind]');
      await rp.waitForTimeout(400);
      out.reduced = {
        clock: c0, frozen: c0 === c1,
        status: (await rp.locator('[data-lost-wind-status]').textContent()) || '',
        route: await rp.evaluate(() => document.documentElement.dataset.route || null),
      };
      await rc.close();
    }
    emit({ vp, id: 'g23-maison-living', section: 'gate', gate: 23, ...out });
    console.log(vp, 'g23-maison-living', JSON.stringify({ stills: out.stills.map((s) => [s.nw, s.nh, s.lazy]), sys: out.sys, stats: out.stats.n, visits: out.visits, lost: out.lost, og: out.og, red: out.reduced }));
  }

  /* ---------------- fonts + requests ---------------- */
  {
    const page = await ctx.newPage();
    await page.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(1200);
    const fonts = await page.evaluate(() => [...document.fonts].map((f) => `${f.family}|${f.style}|${f.weight}|${f.status}`));
    const ext = [...new Set(reqs.filter((u) => !u.startsWith(URL) && !u.startsWith('data:') && !u.startsWith('blob:')))];
    const woff = [...new Set(reqs.filter((u) => /\.woff2(\?|$)/.test(u)).map((u) => decodeURIComponent(u.split('/').pop().split('?')[0])))];
    emit({ vp, id: '__env', section: 'env', fonts, woff, ext, errs: [...new Set(errs)] });
    console.log(vp, 'ENV', JSON.stringify({ errs: errs.length, ext: ext.length, woff }));
    await page.close();
  }
  /* ---------------- §35 2a: route transition conductor (g25) ---------------- */
  {
    const page = await ctx.newPage();
    // a background tab gets its rAF throttled: the 700ms conductor then finishes before the
    // probe can seek into it, and the timeline promise resolves hundreds of ms late
    await page.bringToFront();
    watch(page);
    const nav = (key) => page.evaluate((k) => document.querySelector(`[data-nav="${k}"]`)?.click(), key);
    const read = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__meridianMotion || null)));
    // the runner's frame rate is unknown: the gate steps the conductor (motion.seek) instead
    // of hoping a tick lands inside the mid window
    // the conductor's timeline is created a frame or two after the route starts, so a seek
    // that lands too early returns 0: retry instead of dropping the mid sample
    const diag = [];
    const seek = async (p, to) => {
      // fly builds its timeline only after the destination world is ready, so waiting a fixed
      // 500ms then giving up jumped straight to p=1 in finish() and lost the mid sample
      for (let i = 0; i < 150; i++) {
        const st = await page.evaluate((q) => {
          const m = window.__meridianMotion || {};
          const r = m.seek?.(q) ?? 0;
          return { r, act: m.active ?? -1, rel: m.lastRoute?.wipeReleaseAt ?? null, to: m.lastRoute?.to ?? null, n: m.lastRoute?.samples?.length ?? -1 };
        }, p);
        if (st.r) return 1;
        if (diag.length < 6) diag.push({ p, to, i, act: st.act, rel: st.rel, route: st.to, n: st.n });
        // give up only once the route we are stepping has released; a queued nav still counts
        if (to ? st.to === to && st.rel != null : !(st.act > 0 && st.rel == null)) return 0;
        await page.waitForTimeout(100);
      }
      return 0;
    };
    const started = (to) => page.waitForFunction((t) => window.__meridianMotion?.lastRoute?.to === t && window.__meridianMotion.lastRoute.wipeReleaseAt == null, to, { timeout: 25000, polling: 100 }).catch(() => {});
    const finish = async (view, to) => {
      for (let i = 0; i < 80; i++) {
        const done = await page.evaluate(([v, t]) => document.body.dataset.view === v && window.__meridianMotion?.lastRoute?.to === t && window.__meridianMotion.lastRoute.wipeReleaseAt != null && (window.__meridianMotion.active ?? 0) === 0, [view, to]);
        if (done) return true;
        await seek(1, to);
        await page.waitForTimeout(100);
      }
      return false;
    };
    await page.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(page);
    await page.waitForTimeout(900);
    const mid = (rec) => (rec?.samples || []).some((s) => s.p >= 0.35 && s.p <= 0.45);
    const flyOnce = async () => {
      await nav('studio');
      await seek(0.45, 'studio');
      await seek(1, 'studio');
      await finish('studio', 'studio');
      return read();
    };
    let fly = await flyOnce();
    for (let k = 0; k < 2 && !mid(fly?.lastRoute); k++) {
      // a throttled frame can run the whole fly before the seek lands: go back and retry
      await nav('showcase');
      await started('showcase');
      await seek(1, 'showcase');
      await finish('showcase', 'showcase');
      fly = await flyOnce();
    }
    // click + seek in one round trip: on a janky mobile frame a separate evaluate can arrive
    // after the whole 448ms wipe has already released
    const navSeek = (key, q) => page.evaluate(([k, p]) => new Promise((res) => {
      document.querySelector(`[data-nav="${k}"]`)?.click();
      const m = window.__meridianMotion || {};
      let i = 0;
      const t = setInterval(() => {
        const r = m.seek?.(p) ?? 0;
        if (r || ++i > 40) { clearInterval(t); res(r); }
      }, 16);
    }), [key, q]);
    const wipeOnce = async () => {
      await navSeek('atelier', 0.45);
      await seek(1, 'atelier');
      await finish('atelier', 'atelier');
      return read();
    };
    let wipe = await wipeOnce();
    for (let k = 0; k < 2 && !mid(wipe?.lastRoute); k++) {
      await nav('studio');
      await seek(1, 'studio');
      await finish('studio', 'studio');
      wipe = await wipeOnce();
    }
    // second navigation during a transition must queue, never stack (peak stays 1)
    await nav('maison');
    await started('maison');
    await page.waitForTimeout(120);
    await nav('atelier');
    await seek(1, 'atelier');
    await page.waitForFunction(() => window.__meridianMotion?.lastRoute?.to === 'atelier', null, { timeout: 25000 }).catch(() => {});
    await finish('atelier', 'atelier');
    const queued = await read();
    // route transitions only ever target .view-anim; fixed overlays never inherit them
    const scope = await page.evaluate(() => {
      const bad = [];
      for (const sheet of document.styleSheets) {
        let rules = [];
        try { rules = [...sheet.cssRules]; } catch { continue; }
        for (const r of rules) if (r.selectorText && /\.view-inner\s*>\s*\*/.test(r.selectorText)) bad.push(r.selectorText.slice(0, 120));
      }
      const tp = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return `${cs.transitionProperty}|${cs.transitionDuration}`; };
      return { bad, loupe: tp('.loupe'), hud: tp('.studio-hud'), viewer: tp('.studio-viewer'), card: tp('.studio-card') };
    });
    emit({ vp, id: 'g25-route', section: 'gate', gate: 25, probe: 'route', fly: fly?.lastRoute || null, wipe: wipe?.lastRoute || null, queuedTo: queued?.lastRoute?.to || null, peak: Math.max(fly?.peak || 0, wipe?.peak || 0, queued?.peak || 0), active: queued?.active ?? null, diag, scope });
    console.log(vp, 'g25-route', JSON.stringify({ fly: fly?.lastRoute?.mode, flyDur: fly?.lastRoute?.dur, wipeEnd: wipe?.lastRoute?.wipeEndAt, wipeRel: wipe?.lastRoute?.wipeReleaseAt, queuedTo: queued?.lastRoute?.to, peak: queued?.peak, bad: scope.bad, loupe: scope.loupe }));
    await page.close();
  }
  /* ---------------- §35 2b: theme crossfade, chapter handoff, dissolve, variants, coda ---------------- */
  // §35 probes are heavy and the same probe id must not be published by three shards at once:
  // the gate viewports run them in the `new` shard only, the other five keep them in `base`.
  if (NEW || (vp !== 'd1440' && vp !== 'p375')) {
    const page = await ctx.newPage();
    // its rAF drives the theme crossfade: a background tab would jump 0 → 1 with no mix
    await page.bringToFront();
    watch(page);
    await page.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(page);
    await page.waitForTimeout(900);
    // §35 2b.1 theme crossfade: step across the origin→depth Turn and watch themeMix climb 0 → 1
    const stepTo = (p) => seekQ(page, p);
    const mix = [];
    // walk across the origin→depth Turn and watch themeMix climb 0 → 1. Under a throttled rAF
    // the scrub can move >0.12 in one update, which snaps the theme instead of fading it, so
    // retry from before the Turn until one crossing fades.
    const themeOf = () => page.evaluate(() => document.documentElement.dataset.theme || null);
    const sawMid = () => mix.some((v) => typeof v === 'number' && v > 0.05 && v < 0.95);
    const sawEnd = () => mix.some((v) => typeof v === 'number' && v >= 0.99);
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt) { await stepTo(0.28); await page.waitForTimeout(400); }
      await stepTo(0.185);
      await page.waitForTimeout(400);
      const t0 = await themeOf();
      for (let q = 0.195; q <= 0.32; q += 0.01) {
        await stepTo(q);
        if ((await themeOf()) !== t0) break; // the crossfade just started
      }
      // §35 2e.4: inside a Turn the crossfade is scrubbed from progress, not from a clock, so
      // walk the scroll through the Turn and read the mix the story publishes there
      for (let q = 0.19; q <= 0.34; q += 0.004) {
        await stepTo(q);
        const v = await page.evaluate(() => {
          const m = window.__meridianMotion;
          m?.themeStep?.();
          return m?.themeMix ?? null;
        });
        mix.push(v);
        // only stop past the turn: the first samples can still carry the previous fade's 1
        if (q > 0.24 && typeof v === 'number' && v >= 0.99) break;
      }
      // the first sample must catch the fade near its start, not only its tail
      if (sawMid() && sawEnd() && mix.some((v) => typeof v === 'number' && v <= 0.9)) break;
    }
    // §35 2b.2 chapter handoff: land inside a real chapter — a Turn is a gap in the
    // chapter model, so reading there reports no active chapter and no handoff target
    const stateNow = () => page.evaluate(() => {
      const a = [...document.querySelectorAll('.view--showcase .chapters .chapter.is-active')];
      return { n: a.length, beat: a[0]?.dataset.chapter ?? null };
    });
    for (const q of [0.248, 0.251, 0.245, 0.254]) {
      await stepTo(q);
      await page.waitForTimeout(600);
      const s = await stateNow();
      if (s.n === 1 && s.beat) break;
    }
    const chapter = await page.evaluate(() => {
      const chs = [...document.querySelectorAll('.view--showcase .chapters .chapter')];
      const active = chs.filter((c) => c.classList.contains('is-active'));
      const dur = (el) => (el ? getComputedStyle(el).transitionDuration.split(',')[0].trim() : null);
      const prop = (el) => (el ? getComputedStyle(el).transitionProperty.split(',')[0].trim() : null);
      return {
        n: chs.length, active: active.length, dir: document.querySelector('.chapters')?.dataset.dir || null,
        outDur: dur(chs.find((c) => !c.classList.contains('is-active'))), outProp: prop(chs.find((c) => !c.classList.contains('is-active'))),
        inDur: dur(active[0] || null), inProp: prop(active[0] || null),
        chapter: JSON.parse(JSON.stringify(window.__meridianMotion?.chapter || null)),
      };
    });
    // §35 2b.3 dissolve table + §35 2b.4 variant table are data, not markup: read them off the page
    const tables = await page.evaluate(() => {
      const m = window.__meridianMotion || {};
      const ov = document.querySelector('#index-overlay');
      return { dissolve: JSON.parse(JSON.stringify(m.dissolve || null)), variants: JSON.parse(JSON.stringify(m.variants || null)), hasOverlay: !!ov };
    });
    // §35 2b.6 overlay grows from its trigger (on phones the Index lives inside the tray)
    const hasIndexBtn = await page.evaluate(() => [...document.querySelectorAll('[data-open-index]')].some((b) => b.offsetParent !== null));
    if (hasIndexBtn) await page.locator('[data-open-index]:visible').first().click().catch(() => {});
    await page.waitForTimeout(120);
    const origin = await page.evaluate(() => {
      const ov = document.querySelector('#index-overlay');
      if (!ov) return null;
      return { inline: ov.style.transformOrigin || '', entering: ov.classList.contains('is-entering'), open: !ov.hidden };
    });
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(200);
    // §35 2b.5 coda end card: scrub-linked, so scroll to the very end
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1400);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
    const codaEnd = await page.evaluate(() => {
      const el = document.querySelector('[data-coda-end]');
      if (!el) return null;
      const cs = getComputedStyle(el);
      const rule = el.querySelector('.coda-end-rule');
      return {
        opacity: +(cs.opacity || 0), visibility: cs.visibility,
        rule: rule ? getComputedStyle(rule).transform : null,
        end: window.__meridianMotion?.coda?.end ?? null,
        link: el.querySelector('a[href="/reserve"]') ? true : false,
        text: (el.querySelector('.coda-end-mark')?.textContent || '').trim(),
      };
    });
    if (vp === 'd1440') await page.screenshot({ path: path.join(OUT, `${vp}-coda-endcard-full.jpg`), type: 'jpeg', quality: 82 });
    const deep = await page.evaluate(() => window.__meridianMotion?.lastRoute?.mode ?? null);
    const seen = mix.filter((v) => typeof v === 'number');
    emit({
      vp, id: 'g25-refine', section: 'gate', gate: 25, probe: 'refine',
      mix: { n: seen.length, lo: seen.length ? Math.min(...seen) : null, hi: seen.length ? Math.max(...seen) : null, partial: seen.some((v) => v > 0.05 && v < 0.95) },
      chapter, dissolve: tables.dissolve, variants: tables.variants, hasIndexBtn, origin, codaEnd, deep,
    });
    console.log(vp, 'g25-refine', JSON.stringify({ mix: [seen.length ? Math.min(...seen) : null, seen.length ? Math.max(...seen) : null], ch: [chapter.active, chapter.inDur, chapter.outDur, chapter.dir], dis: (tables.dissolve || []).length, org: origin?.inline, coda: codaEnd?.end, deep }));
    await page.close();
  }
  /* ---------------- §35 2c: boot loader (g25) ---------------- */
  if (NEW || (vp !== 'd1440' && vp !== 'p375')) {
    const mk = async (extra = {}) => {
      const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, ...extra });
      const p = await c.newPage(); watch(p);
      return { c, p };
    };
    const snap = (p) => p.evaluate(() => {
      const b = window.__meridianStats?.()?.boot || null;
      const ov = document.getElementById('boot');
      const h1 = document.querySelector('.hero h1') || document.querySelector('h1');
      const cs = h1 ? getComputedStyle(h1) : null;
      const arc = ov?.querySelector('.boot-arc-fill');
      return {
        boot: b ? JSON.parse(JSON.stringify(b)) : null,
        overlay: !!ov,
        hidden: ov ? ov.getAttribute('aria-hidden') === 'true' : null,
        pointer: ov ? getComputedStyle(ov).pointerEvents : null,
        arc: arc ? arc.style.strokeDashoffset : null,
        label: ov ? (ov.querySelector('.boot-label')?.textContent || '').trim() : null,
        mark: ov ? (ov.querySelector('.boot-mark')?.textContent || '') : null,
        sceneHidden: ov ? getComputedStyle(ov).display === 'none' : null,
        h1: h1 ? { op: +cs.opacity, vis: cs.visibility } : null,
      };
    });
    // cold: brand new context, nothing cached
    const cc = await mk();
    await cc.p.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    const atLoad = await snap(cc.p);
    await cc.p.waitForTimeout(3600); // the hard failsafe is 3500ms from install
    const cold = await snap(cc.p);
    // warm reload in the same context
    await cc.p.reload({ waitUntil: 'load', timeout: 90000 });
    await cc.p.waitForTimeout(1300);
    const warm = await snap(cc.p);
    // a client route change must never bring the loader back
    await cc.p.evaluate(() => document.querySelector('[data-nav="studio"]')?.click());
    await cc.p.waitForTimeout(1300);
    const clientRoute = await snap(cc.p);
    await cc.c.close();

    const rc = await mk({ reducedMotion: 'reduce' });
    await rc.p.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await rc.p.waitForTimeout(400);
    const reduced = await snap(rc.p);
    await rc.c.close();

    // ?boot=hold: deterministic mid frame, then Esc / click dismiss it
    const hc = await mk();
    await hc.p.goto(URL + '/?boot=hold', { waitUntil: 'load', timeout: 90000 });
    await hc.p.waitForTimeout(700);
    const hold = await snap(hc.p);
    if (vp === 'd1440') await hc.p.screenshot({ path: path.join(OUT, `${vp}-boot-mid.jpg`), type: 'jpeg', quality: 82 });
    await hc.p.keyboard.press('Escape');
    await hc.p.waitForTimeout(250);
    const afterEsc = await snap(hc.p);
    await hc.p.goto(URL + '/?boot=hold', { waitUntil: 'load', timeout: 90000 });
    await hc.p.waitForTimeout(700);
    await hc.p.evaluate(() => document.body.click());
    await hc.p.waitForTimeout(250);
    const afterClick = await snap(hc.p);
    await hc.c.close();

    emit({ vp, id: 'g25-boot', section: 'gate', gate: 25, probe: 'boot', atLoad, cold, warm, clientRoute, reduced, hold, afterEsc, afterClick });
    console.log(vp, 'g25-boot', JSON.stringify({ load: atLoad.boot, cold: cold.boot && { shown: cold.boot.shown, ms: cold.boot.ms, failsafe: cold.boot.failsafe, m: cold.boot.milestones }, ov: cold.overlay, h1: cold.h1?.op, warm: warm.boot && { shown: warm.boot.shown, ms: warm.boot.ms }, red: reduced.boot?.shown, hold: [hold.boot?.progress, hold.label, hold.overlay], esc: afterEsc.overlay, click: afterClick.overlay, nav: clientRoute.overlay }));
  }
  /* ---------------- §35 2d: universal state transitions (g25) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const sp = await ctx.newPage();
    await sp.bringToFront();
    // the probe page must be on the app before it can click the nav — coverage is read from it
    await sp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await sp.waitForTimeout(900);
    watch(sp);
    // a route transition is queued while one is running (router busy/pending): wait for the
    // route to actually commit instead of trusting a fixed delay, or the next route's
    // controls are still hidden when they get read
    const go = async (key) => {
      await sp.evaluate((k) => document.querySelector(`[data-nav="${k}"]`)?.click(), key);
      for (let i = 0; i < 45; i++) {
        await sp.waitForTimeout(100);
        if (await sp.evaluate((k) => document.body.dataset.view === k && !document.documentElement.classList.contains('is-transitioning'), key)) break;
      }
      await sp.waitForTimeout(250);
    };
    const cov = {};
    for (const key of ['showcase', 'studio', 'atelier', 'maison']) {
      await go(key);
      await sp.waitForTimeout(700);
      cov[key] = await sp.evaluate(() => {
        const c = window.__meridianMotion?.coverage || null;
        return c ? { total: c.total, nMissing: c.missing.length, missing: c.missing.slice(0, 8),
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth } : null;
      });
    }

    const read = (sel) => sp.locator(sel).first().evaluate((el) => {
      const cs = getComputedStyle(el);
      return { color: cs.color, bg: cs.backgroundColor, bc: cs.borderColor, tr: cs.transform, op: cs.opacity,
        sh: cs.boxShadow, pre: getComputedStyle(el, '::before').transform, post: getComputedStyle(el, '::after').transform };
    });
    const diff = (a, b) => Object.keys(a).filter((k) => a[k] !== b[k]);

    // §35 2d: drive the real :hover state through CDP. A mouse hover races the route scroll (the
    // control slides out from under the pointer) and reported 7/11 controls as inert.
    const cssS = await ctx.newCDPSession(sp).catch(() => null);
    await cssS?.send('DOM.enable').catch(() => {});
    await cssS?.send('CSS.enable').catch(() => {});
    const forceHover = async (loc, on) => {
      if (!cssS) return false;
      try {
        await loc.evaluate((el) => el.setAttribute('data-aud-hover', ''));
        const doc = await cssS.send('DOM.getDocument', { depth: 0 });
        const n = await cssS.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '[data-aud-hover]' });
        await loc.evaluate((el) => el.removeAttribute('data-aud-hover'));
        if (!n.nodeId) return false;
        await cssS.send('CSS.forcePseudoState', { nodeId: n.nodeId, forcedPseudoClasses: on ? ['hover'] : [] });
        return true;
      } catch { return false; }
    };

    const hov = {}, press = {}, focus = {};
    let reduced = null, shot = null;
    if (vp === 'd1440') {
      const plan = {
        showcase: ['.head-nav a[data-nav="studio"]', '.tray-btn', '.foot-links a', '.arrow-link', '.index-btn'],
        studio: ['.studio-tool:not([aria-pressed="true"])', '.studio-tab:not([aria-pressed="true"])', '.studio-opt', '.btn-primary'],
        atelier: ['.bench-rail button'],
        maison: ['.maison-swatch'],
      };
      for (const key of Object.keys(plan)) {
        await go(key);
        await sp.waitForTimeout(700);
        for (const sel of plan[key]) {
          const loc = sp.locator(sel).first();
          if (!(await loc.count()) || !(await loc.isVisible())) { hov[sel] = { absent: true }; continue; }
          await sp.mouse.move(2, 2);
          await sp.waitForTimeout(120);
          const before = await read(sel);
          let after = before, chg = [], on = false;
          if (await forceHover(loc, true)) {
            await sp.waitForTimeout(320);
            after = await read(sel);
            chg = diff(before, after);
            on = await loc.evaluate((el) => el.matches(':hover'));
            await forceHover(loc, false).catch(() => {});
          }
          if (!chg.length) {
            // mouse may have been swallowed on the way in: park, then come straight to the centre
            await sp.mouse.move(2, 2);
            await sp.waitForTimeout(100);
            const bb = await loc.boundingBox();
            if (bb) {
              await sp.mouse.move(Math.round(bb.x + bb.width / 2), Math.round(bb.y + bb.height / 2));
              await sp.waitForTimeout(320);
              const a2 = await read(sel);
              const c2 = diff(before, a2);
              if (c2.length) { after = a2; chg = c2; }
              on = on || (await loc.evaluate((el) => el.matches(':hover')));
            }
            await sp.mouse.move(2, 2);
          }
          hov[sel] = { changed: chg, on, ov: (await sp.evaluate((x) => document.documentElement.scrollWidth - document.documentElement.clientWidth)), b: [before.color, before.bg, before.bc], a: [after.color, after.bg, after.bc] };
          if (sel === '.btn-primary') {
            shot = `${vp}-hover-states.jpg`;
            await sp.screenshot({ path: path.join(OUT, shot), type: 'jpeg', quality: 82 });
          }
          await sp.mouse.move(2, 2);
          await sp.waitForTimeout(200);
        }
      }
      // press: mouse down, read, leave before the up so nothing gets clicked
      await go('studio');
      await sp.waitForTimeout(700);
      for (const sel of ['.studio-tool', '.studio-tab', '.btn-primary']) {
        const loc = sp.locator(sel).first();
        if (!(await loc.count()) || !(await loc.isVisible())) { press[sel] = { absent: true }; continue; }
        const box = await loc.boundingBox();
        await sp.mouse.move(2, 2);
        await sp.waitForTimeout(120);
        const before = await read(sel);
        await sp.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await sp.mouse.down();
        await sp.waitForTimeout(160);
        const after = await read(sel);
        await sp.mouse.move(1, 1);
        await sp.mouse.up();
        press[sel] = { changed: diff(before, after) };
        await sp.waitForTimeout(150);
      }
      // keyboard focus must draw an outline or a box-shadow
      await go('showcase');
      await sp.waitForTimeout(700);
      for (let i = 0; i < 8 && !focus.ok; i++) {
        await sp.keyboard.press('Tab');
        await sp.waitForTimeout(80);
        const f = await sp.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const cs = getComputedStyle(el);
          return { tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 40),
            outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0,
            shadow: cs.boxShadow !== 'none', fv: el.matches(':focus-visible') };
        });
        if (f) { focus.n = (focus.n || 0) + 1; focus.last = f; if (f.outline || f.shadow) focus.ok = true; }
      }

      const rc = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const rp = await rc.newPage();
      await rp.goto(URL + '/studio', { waitUntil: 'load', timeout: 90000 });
      await rp.waitForTimeout(900);
      const dec = await rp.evaluate(() => {
        const d = document.querySelector('.route-wipe i') || document.querySelector('.hero .cue') || document.querySelector('.wordmark-line');
        if (!d) return null;
        const cs = getComputedStyle(d);
        return { dur: Math.max(...cs.transitionDuration.split(',').map((x) => parseFloat(x))), tr: cs.transform };
      });
      const rl = rp.locator('.studio-tool:not([aria-pressed="true"])').first();
      await rp.mouse.move(2, 2);
      await rp.waitForTimeout(120);
      const rb = (await rl.count()) ? await rl.evaluate((el) => getComputedStyle(el).borderColor) : null;
      if (await rl.count()) await rl.hover();
      await rp.waitForTimeout(240);
      let ra = (await rl.count()) ? await rl.evaluate((el) => getComputedStyle(el).borderColor) : null;
      let ron = (await rl.count()) ? await rl.evaluate((el) => el.matches(':hover')) : null;
      if (rb === ra || !ron) {
        await rp.mouse.move(2, 2);
        await rp.waitForTimeout(100);
        const rbb = await rl.boundingBox();
        if (rbb) {
          await rp.mouse.move(Math.round(rbb.x + rbb.width / 2), Math.round(rbb.y + rbb.height / 2));
          await rp.waitForTimeout(260);
          ra = await rl.evaluate((el) => getComputedStyle(el).borderColor);
          ron = await rl.evaluate((el) => el.matches(':hover'));
        }
      }
      reduced = { dec, hover: rb !== null && rb !== ra, b: rb, a: ra, on: ron };
      await rc.close();
    }

    emit({ vp, id: 'g25-states', section: 'gate', gate: 25, probe: 'states', cov, hov, press, focus, reduced, shot });
    console.log(vp, 'g25-states', JSON.stringify({ cov, hov: Object.fromEntries(Object.entries(hov).map(([k, v]) => [k, v.absent ? 'x' : v.changed.length])), press: Object.fromEntries(Object.entries(press).map(([k, v]) => [k, v.absent ? 'x' : v.changed.length])), focus: { ok: focus.ok, n: focus.n }, reduced }));
    await sp.close();
  }
  const hms3 = (x) => (x ? [x.h, x.m, x.s].map((n) => String(n).padStart(2, '0')).join(':') : null);
  /* ---------------- §35 2f: living time + inline feedback (g25, additive) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const lp = await ctx.newPage();
    await lp.bringToFront();
    const live = () => lp.evaluate(() => {
      const w = window.__meridianStats?.().watch || {};
      const d = new Date();
      return { st: w.liveTime || null, sec: typeof w.seconds === 'number' ? w.seconds : null,
        txt: (document.querySelector('[data-live-time]')?.textContent || '').trim(),
        now: d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() };
    });
    await lp.goto(URL + '/studio', { waitUntil: 'load', timeout: 90000 });
    await lp.waitForTimeout(900);
    const la = await live();
    await lp.waitForTimeout(1300);
    const lb = await live();
    // inline micro-moment on Save card (live region + drawn tick, no layout shift)
    const btnBox = await lp.locator('[data-save-card]').boundingBox();
    await lp.click('[data-save-card]');
    await lp.waitForTimeout(260);
    const fb = await lp.evaluate(() => {
      const st = document.querySelector('[data-copy-status]');
      const path = st?.querySelector('.studio-check path');
      const cs = path ? getComputedStyle(path) : null;
      const btn = document.querySelector('[data-save-card]');
      const r = st?.getBoundingClientRect();
      return { txt: (st?.textContent || '').trim(), state: st?.dataset?.state || null,
        live: st?.getAttribute('aria-live') || null, icon: !!path,
        anim: cs?.animationName || null,
        dur: cs ? Math.max(...cs.animationDuration.split(',').map((x) => parseFloat(x))) : null,
        api: !!window.__meridianStats, h: r ? Math.round(r.height) : 0, bw: btn ? Math.round(btn.getBoundingClientRect().width) : 0 };
    });
    await lp.waitForTimeout(2500);
    const fbAfter = await lp.evaluate(() => (document.querySelector('[data-copy-status]')?.textContent || '').trim());
    const tg = await lp.evaluate(() => {
      const t = document.querySelector('[data-live-toggle]');
      const r = t?.getBoundingClientRect();
      return { present: !!t, pressed: t?.getAttribute('aria-pressed') || null, h: r ? Math.round(r.height) : 0,
        label: (t?.textContent || '').trim() };
    });
    await lp.click('[data-live-toggle]');
    await lp.waitForTimeout(360);
    const lc = await live();
    await lp.goto(URL + '/studio?time=10:09:36', { waitUntil: 'load', timeout: 90000 });
    await lp.waitForTimeout(900);
    const lf = await live();
    await lp.close();
    // reduced: seconds quantise (no sweeping hand) while the readout still steps each second
    const rctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const rp2 = await rctx.newPage();
    await rp2.goto(URL + '/studio', { waitUntil: 'load', timeout: 90000 });
    await rp2.waitForTimeout(800);
    const rSamples = [];
    for (let n = 0; n < 4; n++) {
      rSamples.push(await rp2.evaluate(() => {
        const w = window.__meridianStats?.().watch || {};
        return { st: w.liveTime || null, sec: typeof w.seconds === 'number' ? w.seconds : null };
      }));
      await rp2.waitForTimeout(100);
    }
    await rp2.click('[data-save-card]');
    await rp2.waitForTimeout(240);
    const rFb = await rp2.evaluate(() => {
      const st = document.querySelector('[data-copy-status]');
      const path = st?.querySelector('.studio-check path');
      const cs = path ? getComputedStyle(path) : null;
      return { txt: (st?.textContent || '').trim(), state: st?.dataset?.state || null, icon: !!path,
        anim: cs?.animationName || null,
        dur: cs ? Math.max(...cs.animationDuration.split(',').map((x) => parseFloat(x))) : null,
        dash: cs?.strokeDashoffset || null };
    });
    await rctx.close();
    emit({ vp, id: 'g25-live', section: 'gate', gate: 25, probe: 'live',
      local: { a: la, b: lb }, toggle: tg, campaign: lc, frozen: lf, fb, fbAfter, btnW: btnBox ? Math.round(btnBox.width) : 0, rSamples, rFb });
    console.log(vp, 'g25-live', JSON.stringify({ local: [la.st?.mode, hms3(la.st)], campaign: [lc.st?.mode, hms3(lc.st)], frozen: [lf.st?.mode, hms3(lf.st)], fb: [fb.txt, fb.anim, fb.dur], rFb: [rFb.txt, rFb.anim, rFb.dur], rS: rSamples.map((x) => x.sec) }));
  }
  /* ---------------- §35 2g: scrollytelling depth (g25, additive) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const gp = await ctx.newPage();
    await gp.bringToFront();
    watch(gp);
    await gp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(gp);
    await gp.waitForTimeout(900);
    const warm = await gp.evaluate(() => window.__meridianStats?.()?.boot?.warm || null);
    const depth = () => gp.evaluate(() => {
      const s = window.__meridianStats?.() || {};
      const m = window.__meridianMotion || {};
      const b = document.querySelector('[data-xray]');
      const r = b?.getBoundingClientRect();
      const t = document.querySelector('.view--showcase .chapter.is-active .ch-text');
      const tr = t?.getBoundingClientRect();
      const hit = r && tr ? Math.max(0, Math.min(r.right, tr.right) - Math.max(r.left, tr.left)) * Math.max(0, Math.min(r.bottom, tr.bottom) - Math.max(r.top, tr.top)) : 0;
      return {
        url: location.search, hist: history.length, deep: m.deepLink ? { ...m.deepLink } : null,
        ch: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null,
        freeLook: m.freeLook ? { ...m.freeLook } : null,
        xray: (s.dbg && s.dbg.watch && s.dbg.watch.xray) || null, box: (s.dbg && s.dbg.box) || null,
        btn: b ? { hidden: b.hidden, pressed: b.getAttribute('aria-pressed'), h: Math.round(r.height), label: (b.textContent || '').trim() } : null,
        btnTextOverlap: Math.round(hit),
      };
    });
    // 1) URL sync: orbit chapter 2 → replaceState (no new history entry) → reload opens it
    const h0 = await gp.evaluate(() => history.length);
    const [oa, ob] = chapterRange(2, 1);
    await seekQ(gp, (oa + ob) / 2);
    await gp.waitForFunction(() => /model=orbit/.test(location.search) && /ch=2/.test(location.search), null, { timeout: 1500 }).catch(() => {});
    const link = await depth();
    await gp.goto(URL + '/' + link.url, { waitUntil: 'load', timeout: 90000 });
    await waitGl(gp);
    // a reloaded link restores its chapter through the boot route + trigger refresh; poll for the
    // landing instead of guessing a delay (a starved CI runner hands out frames a second apart)
    let reopened = await depth();
    for (let k = 0; k < 40 && reopened.ch !== 'orbit-2'; k++) {
      await gp.waitForTimeout(150);
      reopened = await depth();
    }
    await seekQ(gp, 0.01);
    await gp.waitForTimeout(500);
    const intro = await depth();
    await seekQ(gp, 0.99);
    await gp.waitForTimeout(500);
    const finale = await depth();
    // 2) free-look (desktop fine pointer only)
    let flTest = null;
    if (vp === 'd1440') {
      const [a1, b1] = chapterRange(0, 0);
      await seekQ(gp, (a1 + b1) / 2);
      await gp.waitForTimeout(400);
      const c = await gp.evaluate(() => ({ x: Math.round(innerWidth * 0.5), y: Math.round(innerHeight * 0.5) }));
      await gp.mouse.move(c.x, c.y);
      await gp.mouse.down();
      let peak = 0;
      for (let i = 1; i <= 8; i++) {
        await gp.mouse.move(c.x + i * 10, c.y);
        await gp.waitForTimeout(30);
        const f = (await depth()).freeLook || {};
        if (Math.abs(f.yaw || 0) > Math.abs(peak)) peak = f.yaw || 0;
      }
      const held = (await depth()).freeLook || {};
      await gp.mouse.up();
      await gp.waitForTimeout(950);
      let back = (await depth()).freeLook || {};
      for (let k = 0; k < 6 && back.returning; k++) {
        await gp.waitForTimeout(100);
        back = (await depth()).freeLook || {};
      }
      await gp.mouse.move(c.x, c.y);
      await gp.mouse.down();
      await gp.mouse.move(c.x + 80, c.y);
      await gp.waitForTimeout(60);
      await gp.mouse.up();
      await gp.mouse.wheel(0, 120);
      await gp.waitForTimeout(140);
      const afterScroll = (await depth()).freeLook || {};
      flTest = { peak, held, back, afterScroll };
      await gp.locator('.rail [data-model-go="1"]').click();
      // the rail jump animates the whole chapter gap: poll for the landing, don't guess a delay
      for (let k = 0; k < 40; k++) {
        await gp.waitForTimeout(150);
        flTest.railCh = (await depth()).ch;
        if (String(flTest.railCh || '').startsWith('depth')) break;
      }
    }
    // 3) x-ray in the exploded chapter
    const [x3a, x3b] = chapterRange(0, 2);
    await seekQ(gp, x3a + (x3b - x3a) * 0.45);
    await gp.waitForTimeout(500);
    // §36 QA: themeMix alone is not "settled" — the crossfade snaps the field var at half-way and
    // the header keeps its own 240ms colour transition after themeMix already reads 1. A shot
    // taken then had a navy header on a cream field and read 41.4/255 against the x-ray frame.
    // Poll until the chapter, the theme mix, the painted header colour, the camera and the model
    // box all hold still for three samples (the ambient drift moves the camera ~0.005 per 120ms).
    const xraySettle = async () => {
      let prev = null, held = 0;
      for (let k = 0; k < 60 && held < 3; k++) {
        const s = await gp.evaluate(() => {
          const d = window.__meridianStats?.()?.dbg || {};
          const m = window.__meridianMotion || {};
          const head = document.querySelector('.site-head');
          return {
            ch: document.querySelector('.view--showcase .chapter.is-active')?.dataset.chapter || null,
            mix: m.themeMix ?? 1,
            head: head ? getComputedStyle(head).backgroundColor : '',
            box: d.box ? [d.box.x, d.box.y, d.box.w, d.box.h].join() : '',
            cam: d.cam ? [d.cam.x, d.cam.y, d.cam.z] : null,
          };
        });
        const dc = prev && s.cam && prev.cam ? Math.max(...s.cam.map((v, i) => Math.abs(v - prev.cam[i]))) : 1;
        const still = !!prev && s.ch === 'origin-3' && s.ch === prev.ch && s.mix >= 1 && s.head === prev.head && s.box === prev.box && dc <= 0.02;
        held = still ? held + 1 : 0;
        prev = s;
        await gp.waitForTimeout(120);
      }
    };
    await xraySettle();
    const before = await depth();
    if (vp === 'd1440') await gp.screenshot({ path: path.join(OUT, `${vp}-xray-before.jpg`), type: 'jpeg', quality: 82 });
    if (await gp.locator('[data-xray]').isVisible()) await gp.locator('[data-xray]').click();
    await gp.waitForTimeout(420);
    let on = await depth();
    // the ghost swap lands on the next world frame; poll instead of assuming a frame fits in 420ms
    for (let k = 0; k < 40 && !(on.xray && on.xray.on && on.xray.ghosted > 0); k++) {
      await gp.waitForTimeout(100);
      on = await depth();
    }
    await xraySettle(); // the ghost swap moves the model box — freeze it before the after shot
    const shot = `${vp}-xray-origin-exploded-full.jpg`;
    await gp.screenshot({ path: path.join(OUT, shot), type: 'jpeg', quality: 82 });
    if (await gp.locator('[data-xray]').isVisible()) await gp.locator('[data-xray]').click();
    await gp.waitForTimeout(320);
    const off = await depth();
    if (await gp.locator('[data-xray]').isVisible()) await gp.locator('[data-xray]').click();
    await gp.waitForTimeout(240);
    const [a2, b2] = chapterRange(0, 3);
    await seekQ(gp, (a2 + b2) / 2);
    await gp.waitForTimeout(500);
    const moved = await depth();
    // 4) reduced: no free-look, x-ray still toggles statically
    const rctx2 = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const rp3 = await rctx2.newPage();
    await rp3.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(rp3);
    await rp3.waitForTimeout(800);
    const [ra, rb] = chapterRange(0, 0);
    await seekQ(rp3, (ra + rb) / 2);
    await rp3.waitForTimeout(300);
    const rc = await rp3.evaluate(() => ({ x: Math.round(innerWidth * 0.5), y: Math.round(innerHeight * 0.5) }));
    await rp3.mouse.move(rc.x, rc.y); await rp3.mouse.down();
    await rp3.mouse.move(rc.x + 80, rc.y); await rp3.waitForTimeout(90);
    const rfl = await rp3.evaluate(() => (window.__meridianMotion || {}).freeLook || null);
    await rp3.mouse.up();
    await seekQ(rp3, x3a + (x3b - x3a) * 0.45);
    await rp3.waitForTimeout(400);
    if (await rp3.locator('[data-xray]').isVisible()) await rp3.locator('[data-xray]').click();
    await rp3.waitForTimeout(320);
    const rx = await rp3.evaluate(() => (window.__meridianStats?.()?.dbg?.watch?.xray) || null);
    await rctx2.close();
    await gp.close();
    emit({ vp, id: 'g25-depth', section: 'gate', gate: 25, probe: 'depth', warm, link, h0, h1: link.hist, reopened, intro, finale, flTest, before, on, off, moved, shot, rfl, rx });
    console.log(vp, 'g25-depth', JSON.stringify({ warm, url: link.url, deep: link.deep, ch: link.ch, h: [h0, link.hist], re: [reopened.url, reopened.ch], intro: intro.url, fin: finale.url, fl: flTest && [flTest.peak, flTest.held?.active, flTest.back?.yaw, flTest.afterScroll?.yaw, flTest.railCh], x: [before.xray, on.xray, off.xray, moved.xray], btn: before.btn, ov: before.btnTextOverlap, rx }));
  }
  /* ---------------- §35 2h: scroll-linked macro zoom (g25, additive) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const zp = await ctx.newPage();
    await zp.bringToFront();
    watch(zp);
    await zp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(zp);
    await zp.waitForTimeout(900);
    const zoomP = async (page, p) => {
      await seekQ(page, p);
      return page.evaluate(() => {
        const z = (window.__meridianMotion || {}).zoom || null;
        return z ? { ...z } : null;
      });
    };
    const zoomAt = (page, i, ch, q) => {
      const [a, b] = chapterRange(i, ch - 1);
      return zoomP(page, a + (b - a) * q);
    };
    const shots = [];
    const originEntry = await zoomAt(zp, 0, 3, 0.02);
    const originMid = await zoomAt(zp, 0, 3, 0.45);
    if (vp === 'd1440') { shots.push('d1440-zoom-origin-3-mid.jpg'); await zp.screenshot({ path: path.join(OUT, 'd1440-zoom-origin-3-mid.jpg'), type: 'jpeg', quality: 82 }); }
    const veilEntry = await zoomAt(zp, 4, 1, 0.02);
    const veilMid = await zoomAt(zp, 4, 1, 0.45);
    if (vp === 'd1440') { shots.push('d1440-zoom-veil-1-mid.jpg'); await zp.screenshot({ path: path.join(OUT, 'd1440-zoom-veil-1-mid.jpg'), type: 'jpeg', quality: 82 }); }
    const orbit2Mid = await zoomAt(zp, 2, 2, 0.5);
    if (vp === 'p375') { shots.push('p375-zoom-orbit-2-mid.jpg'); await zp.screenshot({ path: path.join(OUT, 'p375-zoom-orbit-2-mid.jpg'), type: 'jpeg', quality: 82 }); }
    const ends = [];
    for (let i = 0; i < SHOW_MODELS.length; i++) {
      for (let c = 1; c <= 4; c++) {
        const z = await zoomAt(zp, i, c, 0.98);
        ends.push({ id: `${SHOW_MODELS[i].id}-${c}`, scale: z ? z.scale : null });
      }
    }
    const finMid = await zoomP(zp, FINALE_START + (1 - FINALE_START) * 0.5);
    const dims = await docW(zp);
    await zp.close();
    // reduced: the zoom is off at entry, mid and exit
    const zctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const zr = await zctx.newPage();
    await zr.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(zr);
    await zr.waitForTimeout(800);
    const red = [await zoomAt(zr, 0, 3, 0.02), await zoomAt(zr, 0, 3, 0.45), await zoomAt(zr, 0, 3, 0.98)];
    await zctx.close();
    emit({ vp, id: 'g25-zoom', section: 'gate', gate: 25, probe: 'zoom', originEntry, originMid, veilEntry, veilMid, orbit2Mid, ends, finMid, red, shots, docW: dims.docW, cliW: dims.cliW });
    console.log(vp, 'g25-zoom', JSON.stringify({ o: [originEntry?.dist, originEntry?.scale, originMid?.dist, originMid?.scale, originMid?.push], v: [veilMid?.scale], o2: orbit2Mid?.scale, ends: ends.filter((e) => Math.abs((e.scale ?? 9) - 1) > 0.02).length, fin: finMid && [finMid.scale, finMid.push], red: red.map((x) => x?.scale), shots }));
  }
  /* ---------------- §35 2e: "The Turn" (g25) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const T0 = TURNS[0];
    const pAt = (k) => T0.start + (T0.end - T0.start) * k;
    const cAt = (i, ch, q) => { const [a, b] = chapterRange(i, ch - 1); return a + (b - a) * q; };
    const rdTurn = (page) => page.evaluate(() => {
      const s = window.__meridianStats ? window.__meridianStats() : {};
      const d = s.dbg || {};
      const m = window.__meridianMotion || {};
      const it = document.querySelector('.intertitle');
      const op = (sel) => { const e = document.querySelector(sel); return e ? +(+getComputedStyle(e).opacity).toFixed(3) : null; };
      const cs = getComputedStyle(document.documentElement);
      return {
        turn: m.turn ? { ...m.turn } : null, themeMix: m.themeMix ?? null, cam: d.cam || null, cloud: d.cloud || null,
        it: it ? +(it.style.getPropertyValue('--it') || 0) : null,
        kicker: op('.intertitle .it-kicker'), name: op('.intertitle .it-name'), line: op('.intertitle .it-line'),
        field: cs.getPropertyValue('--field').trim(), accent: cs.getPropertyValue('--accent-text').trim(),
        active: [...document.querySelectorAll('.view--showcase .chapter.is-active')].map((c) => c.dataset.chapter),
        fr: s.frames ?? null,
      };
    });
    // every sample has to land on its own progress, not on the frame before it
    const scrollTurn = (page, p) => seekQ(page, p);
    const tp = await ctx.newPage();
    await tp.bringToFront();
    watch(tp);
    await tp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await tp.waitForTimeout(1200);
    const samples = [];
    for (const k of [0.02, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.98]) {
      await scrollTurn(tp, pAt(k));
      samples.push({ k, ...(await rdTurn(tp)) });
    }
    await scrollTurn(tp, cAt(0, 4, 0.97)); const antic = await rdTurn(tp);
    await scrollTurn(tp, cAt(0, 4, 0.999)); const preA = await rdTurn(tp);
    await scrollTurn(tp, cAt(1, 1, 0.002)); const postB = await rdTurn(tp);
    await scrollTurn(tp, cAt(1, 1, 0.03)); const settle = await rdTurn(tp);
    await tp.close().catch(() => {});

    // reduced motion: no cloud, one solid silhouette, no orbit arc, intertitle shown at once
    const rctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const rtp = await rctx.newPage();
    await rtp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await rtp.waitForTimeout(1000);
    const rSamples = [];
    for (const k of [0.3, 0.5, 0.7]) {
      await scrollTurn(rtp, pAt(k));
      rSamples.push({ k, ...(await rdTurn(rtp)) });
    }
    await scrollTurn(rtp, cAt(0, 4, 0.97)); const rAntic = await rdTurn(rtp);
    await rctx.close().catch(() => {});

    emit({ vp, id: 'g25-turn', section: 'gate', gate: 25, probe: 'turn', samples, antic, preA, postB, settle, rSamples, rAntic });
    console.log(vp, 'g25-turn', JSON.stringify({ mid: samples[4] && { t: samples[4].turn?.t, cloud: samples[4].turn?.cloud, sa: samples[4].turn?.solidA, sb: samples[4].turn?.solidB, mix: samples[4].themeMix, it: samples[4].it, name: samples[4].name },
      antic: antic.turn?.cloud, settle: settle.turn?.cloud, cloudN: samples[4].cloud, red: rSamples[1] && { cloud: rSamples[1].turn?.cloud, sa: rSamples[1].turn?.solidA, sb: rSamples[1].turn?.solidB } }));
  }

  /* ---------------- §36 The Film: sticky scrub section (g26, additive) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    // the film keeps its captions in the shot (they are the point); only the site chrome is hidden
    const FILM_HIDE = '.site-head,.hud,.rail,.intertitle > *,.skip-link,.site-foot,.index-overlay,.tray-panel,.tray-scrim,.callout-layer,.callout-layer *{visibility:hidden !important}';
    const rdFilm = (page) => page.evaluate(() => {
      const r = document.getElementById('film');
      if (!r) return { exists: false };
      const f = window.__film || {};
      const cs = (e) => getComputedStyle(e);
      const box = (e) => { if (!e) return null; const q = e.getBoundingClientRect(); return { l: Math.round(q.left), t: Math.round(q.top), r: Math.round(q.right), b: Math.round(q.bottom) }; };
      const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      const Lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      const rgb = (s) => (s.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const ratio = (a, b) => +((Math.max(Lum(a), Lum(b)) + 0.05) / (Math.min(Lum(a), Lum(b)) + 0.05)).toFixed(2);
      const c = r.querySelector('[data-film-canvas]'), poster = r.querySelector('[data-film-poster]');
      const stage = r.querySelector('.film-stage');
      const cr = c ? c.getBoundingClientRect() : null;
      const cg = c && c.width > 2 ? c.getContext('2d') : null;
      let ink = null, sd = null, mean = null, white = null, inkBox = null, sig = null;
      if (cg) {
        const W = c.width, H = c.height;
        const d = cg.getImageData(0, 0, W, H).data;
        const bgc = [d[0], d[1], d[2]];
        const acc = new Float64Array(32 * 3), cnt = new Float64Array(32);
        let n = 0, hit = 0, w = 0, sum = 0, sum2 = 0, minx = W, maxx = -1, miny = H, maxy = -1;
        for (let y = 0; y < H; y += 4) for (let x = 0; x < W; x += 4) {
          const i = (y * W + x) * 4;
          const R = d[i], G = d[i + 1], B = d[i + 2];
          const k = Math.min(3, Math.floor((x / W) * 4)) + 4 * Math.min(7, Math.floor((y / H) * 8));
          acc[k * 3] += R; acc[k * 3 + 1] += G; acc[k * 3 + 2] += B; cnt[k] += 1;
          n += 1;
          const lum = 0.299 * R + 0.587 * G + 0.114 * B;
          sum += lum; sum2 += lum * lum;
          if (Math.abs(R - bgc[0]) + Math.abs(G - bgc[1]) + Math.abs(B - bgc[2]) > 36) {
            hit += 1;
            if (x < minx) minx = x; if (x > maxx) maxx = x;
            if (y < miny) miny = y; if (y > maxy) maxy = y;
          }
          if (R > 250 && G > 250 && B > 250) w += 1;
        }
        ink = +(hit / n).toFixed(3);
        white = +(w / n).toFixed(3);
        mean = Math.round(sum / n);
        sd = +Math.sqrt(Math.max(0, sum2 / n - (sum / n) ** 2)).toFixed(1);
        sig = [];
        for (let k = 0; k < 32; k++) for (let j = 0; j < 3; j++) sig.push(cnt[k] ? Math.round(acc[k * 3 + j] / cnt[k]) : 0);
        if (hit) {
          const sx = cr.width / W, sy = cr.height / H;
          inkBox = { l: Math.round(cr.left + minx * sx), t: Math.round(cr.top + miny * sy), r: Math.round(cr.left + maxx * sx), b: Math.round(cr.top + maxy * sy) };
        }
      }
      const back = (q) => { // median canvas colour behind a viewport rect
        if (!cg || !q) return null;
        const sx = c.width / cr.width, sy = c.height / cr.height;
        const x0 = Math.max(0, Math.floor((q.l - cr.left) * sx)), x1 = Math.min(c.width, Math.ceil((q.r - cr.left) * sx));
        const y0 = Math.max(0, Math.floor((q.t - cr.top) * sy)), y1 = Math.min(c.height, Math.ceil((q.b - cr.top) * sy));
        if (x1 - x0 < 2 || y1 - y0 < 2) return null;
        const d = cg.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        const ch = [[], [], []];
        for (let i = 0; i < d.length; i += 16) { ch[0].push(d[i]); ch[1].push(d[i + 1]); ch[2].push(d[i + 2]); }
        return ch.map((a) => a.sort((p, q2) => p - q2)[a.length >> 1]);
      };
      const beats = [...r.querySelectorAll('[data-film-beat]')];
      const bInfo = beats.map((b) => { const s = cs(b); const on = s.visibility === 'visible' && +s.opacity > 0.5; return { on, r: box(b), text: (b.textContent || '').trim() }; });
      const shownBeats = bInfo.filter((b) => b.on);
      const head = r.querySelector('.film-title');
      const plate = box(r.querySelector('.film-plate')), headRect = box(head), beatRect = shownBeats.length ? shownBeats[0].r : null;
      const hit = (a, b) => (a && b ? Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)) : 0);
      const field = rgb(cs(r).backgroundColor); // phone layout puts captions below the media, over the field
      const contrast = (rect, el) => {
        const q = (rect ? back(rect) : null) || field;
        return el ? ratio(rgb(cs(el).color), q) : null;
      };
      const pr = poster ? box(poster) : null;
      return {
        exists: true, state: f.state, static: !!f.static, active: !!f.active, set: f.set, total: f.total, ready: f.ready, frame: f.frame, shown: f.shown, p: f.p,
        poster: poster ? { nw: poster.naturalWidth, nh: poster.naturalHeight, src: (poster.getAttribute('src') || '').split('/').pop(), vis: cs(poster).visibility !== 'hidden' && cs(poster).display !== 'none' && poster.getBoundingClientRect().width > 1 } : null,
        posterBox: pr, stage: box(stage), media: box(r.querySelector('.film-media')), stagePos: stage ? cs(stage).position : null, secH: Math.round(r.getBoundingClientRect().height),
        canvas: cr ? { l: Math.round(cr.left), t: Math.round(cr.top), w: Math.round(cr.width), h: Math.round(cr.height), cw: c.width, ch: c.height } : null,
        ink, sd, mean, white, inkBox, sig,
        beatsVisible: shownBeats.length, beatsOn: beats.filter((b) => b.classList.contains('is-on')).length,
        beatText: shownBeats.length ? shownBeats[0].text : null, beatsAll: bInfo.map((b) => ({ on: b.on, r: b.r })),
        plate, headRect, beatRect,
        overlap: { plate: hit(plate, inkBox), beat: hit(beatRect, inkBox) },
        contrast: { head: contrast(headRect, head), beat: contrast(beatRect, shownBeats.length ? beats.find((b) => cs(b).visibility === 'visible' && +cs(b).opacity > 0.5) : null) },
        docW: document.documentElement.scrollWidth, cliW: document.documentElement.clientWidth, vh: innerHeight,
      };
    });
    const filmPerf = (page) => page.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/film/') && !e.name.includes('/film/suit/')).map((e) => ({ n: e.name.split('/').pop(), s: e.encodedBodySize })));
    const filmSeek = async (page, p) => {
      await page.evaluate((q) => { const s = document.getElementById('film'); const top = s.getBoundingClientRect().top + scrollY; const rg = Math.max(0, s.getBoundingClientRect().height - innerHeight); window.scrollTo(0, Math.round(top + rg * q)); }, p);
      await page.waitForFunction((q) => { const f = window.__film; return !!f && Math.abs(f.p - q) < 0.01 && f.shown === f.frame && f.shown >= 0; }, p, { timeout: 10000, polling: 100 }).catch(() => {});
      await page.waitForTimeout(450);
    };
    const g26e0 = errs.length; // env row was already emitted: report this block's console errors on its own row
    const readyWait = (page) => page.waitForFunction(() => { const f = window.__film; return !!f && f.total > 0 && f.ready >= f.total; }, null, { timeout: 150000, polling: 300 }).catch(() => {});

    // A — home: poster first, lazy preload, two scrub samples, sticky, following section
    const fp = await ctx.newPage();
    await fp.bringToFront();
    watch(fp);
    const fcdp = await ctx.newCDPSession(fp);
    await fp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(fp);
    const before = await rdFilm(fp);
    const lazyReqs = await filmPerf(fp);
    await fp.evaluate(() => { const s = document.getElementById('film'); window.scrollTo(0, Math.round(s.getBoundingClientRect().top + scrollY + innerHeight * 0.25)); });
    await readyWait(fp);
    await fp.waitForTimeout(400);
    await filmSeek(fp, 0.15);
    const s15 = await rdFilm(fp);
    const shots = [];
    await shot(fp, fcdp, vp, 'film-start', FILM_HIDE, true, null, null); shots.push(`${vp}-film-start-full.jpg`);
    await filmSeek(fp, 0.65);
    const s65 = await rdFilm(fp);
    await shot(fp, fcdp, vp, 'film-mid', FILM_HIDE, true, null, null); shots.push(`${vp}-film-mid-full.jpg`);
    // sticky: pinned at the viewport top mid-section, released after, next section never covered
    await fp.evaluate(() => { const r = document.getElementById('film'); const top = r.getBoundingClientRect().top + scrollY; window.scrollTo(0, Math.round(top + r.getBoundingClientRect().height - innerHeight)); });
    await fp.waitForTimeout(700);
    const atEnd = await fp.evaluate(() => { const r = document.getElementById('film'), st = r.querySelector('.film-stage').getBoundingClientRect(), coda = document.querySelector('.coda').getBoundingClientRect(); return { p: window.__film.p, stageTop: Math.round(st.top), stageBottom: Math.round(st.bottom), codaTop: Math.round(coda.top), vh: innerHeight }; });
    await fp.evaluate(() => { const r = document.getElementById('film'); const top = r.getBoundingClientRect().top + scrollY; window.scrollTo(0, Math.round(top + r.getBoundingClientRect().height + innerHeight * 0.25)); });
    await fp.waitForTimeout(700);
    const afterEnd = await fp.evaluate(() => { const r = document.getElementById('film'), st = r.querySelector('.film-stage').getBoundingClientRect(), coda = document.querySelector('.coda').getBoundingClientRect(); return { p: window.__film.p, stageTop: Math.round(st.top), stageBottom: Math.round(st.bottom), codaTop: Math.round(coda.top), vh: innerHeight, docW: document.documentElement.scrollWidth, cliW: document.documentElement.clientWidth }; });
    const filmFiles = await filmPerf(fp);
    const suitLeak = await fp.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/film/suit/')).map((e) => e.name.split('/').pop()));
    await fp.close();

    // B — reduced motion: no pin/scrub, poster + every caption in flow, no frame set
    const rc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const rp = await rc.newPage();
    await rp.bringToFront();
    watch(rp);
    await rp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(rp);
    await rp.waitForTimeout(700);
    const red = await rdFilm(rp);
    const redFiles = await filmPerf(rp);
    if (vp === 'd1440') {
      const el = await rp.$('#film');
      if (el) await el.screenshot({ path: path.join(OUT, `${vp}-film-reduced-full.jpg`), type: 'jpeg', quality: 82 });
    }
    await rc.close();

    // C — reduced data (saveData stub): poster + captions, zero frame requests
    const sc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    await sc.addInitScript(() => { try { Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }); } catch {} });
    const sp = await sc.newPage();
    await sp.bringToFront();
    watch(sp);
    await sp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(sp);
    await sp.waitForTimeout(700);
    const save = await rdFilm(sp);
    const saveFiles = await filmPerf(sp);
    await sc.close();

    // D — other routes load no film asset and keep the film inactive; back on / it works again
    const xc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    const xp = await xc.newPage();
    await xp.bringToFront();
    watch(xp);
    const routeFilm = {};
    for (const key of ['studio', 'atelier']) {
      await xp.goto(URL + '/' + key + '/', { waitUntil: 'load', timeout: 90000 });
      await waitGl(xp);
      await xp.waitForTimeout(700);
      routeFilm[key] = await xp.evaluate(() => ({ files: performance.getEntriesByType('resource').filter((e) => e.name.includes('/film/') && !e.name.includes('/film/suit/')).map((e) => e.name.split('/').pop()), active: !!(window.__film && window.__film.active), state: (window.__film && window.__film.state) || null }));
    }
    await xp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(xp);
    await xp.evaluate(() => { const s = document.getElementById('film'); window.scrollTo(0, Math.round(s.getBoundingClientRect().top + scrollY + innerHeight * 0.25)); });
    await readyWait(xp);
    routeFilm.back = await rdFilm(xp);
    await xc.close();

    emit({ vp, id: 'g26-film', section: 'gate', gate: 26, probe: 'film', before, lazyReqs, s15, s65, shots, atEnd, afterEnd, filmFiles, suitLeak, errs: [...new Set(errs.slice(g26e0))] });
    emit({ vp, id: 'g26-film-reduced', section: 'gate', gate: 26, probe: 'reduced', red, redFiles });
    emit({ vp, id: 'g26-film-save', section: 'gate', gate: 26, probe: 'save', save, saveFiles });
    emit({ vp, id: 'g26-film-route', section: 'gate', gate: 26, probe: 'route', routeFilm });
    console.log(vp, 'g26-film', JSON.stringify({ before: { st: before.state, ready: before.ready, poster: before.poster && before.poster.src, lazy: lazyReqs.length }, s15: s15.frame, s65: s65.frame, ready: s65.ready, total: s65.total, ink: [s15.ink, s65.ink], ov: [s15.overlap, s65.overlap], con: [s15.contrast, s65.contrast], beats: [s15.beatsVisible, s65.beatsVisible], end: atEnd, after: afterEnd, files: filmFiles.length, bytes: filmFiles.reduce((a, e) => a + e.s, 0), red: { st: red.state, pos: red.stagePos, ready: red.ready, files: redFiles.length, beats: red.beatsVisible }, save: { st: save.state, files: saveFiles.length, poster: save.poster && save.poster.src, beats: save.beatsVisible }, routes: { studio: routeFilm.studio, atelier: routeFilm.atelier, back: { active: routeFilm.back.active, ready: routeFilm.back.ready } } }));
  }

  /* ---------------- §36b Coda beat 4 "The Suit" (g28, additive) ---------------- */
  if (NEW && (vp === 'd1440' || vp === 'p375')) {
    const B4 = 0.6909, D4 = 1 - B4;
    // keep the captured frame in the shot (it is the point); hide the copy so the plate under it is measured
    const SUIT_HIDE = HIDE_SHOW.replace('.coda,', '') + ',.coda-beat{visibility:hidden !important}';
    const suitPerf = (page) => page.evaluate(() => performance.getEntriesByType('resource')
      .filter((e) => e.name.includes('/film/suit/')).map((e) => ({ n: e.name.split('/').pop(), s: e.encodedBodySize })));
    const rdSuit = (page) => page.evaluate(() => {
      const c = document.querySelector('.coda'), cv = document.querySelector('[data-suit-canvas]'), still = document.querySelector('[data-suit-still]');
      const gl = document.getElementById('gl');
      const s = window.__suit || {}, st = s.state || {};
      const cs = (e) => getComputedStyle(e);
      const beat = document.querySelector('.coda-beat.is-active');
      const tx = beat?.querySelector('.ch-text'), tr = tx?.getBoundingClientRect();
      const v = (k) => (c ? cs(c).getPropertyValue(k).trim() : '');
      const cp = beat?.querySelector('.ch-caption'), cpr = cp?.getBoundingClientRect();
      return {
        phase: c?.dataset.codaPhase || null, frame: c?.dataset.suitFrame || null, beat: beat?.dataset.beat ?? null,
        suitA: v('--suit-a'), grade: v('--suit-grade'), wipe: v('--suit-wipe-o'),
        paused: !!st.paused3d, glVis: gl ? cs(gl).visibility : null,
        set: st.set || null, n: st.n || 0, want: st.want ?? null, shown: st.shown ?? null, drawn: st.drawn ?? null,
        loaded: st.loaded ?? 0, held: st.held ?? 0, near: !!st.near, active: !!st.active, staticMode: st.static ?? null,
        canvas: cv ? { w: cv.width, h: cv.height, vis: cs(cv).visibility, op: +cs(cv).opacity, disp: cs(cv).display } : null,
        still: still ? { src: (still.getAttribute('src') || '').split('/').pop(), vis: cs(still).visibility !== 'hidden' && cs(still).display !== 'none', op: +cs(still).opacity, nw: still.naturalWidth } : null,
        ctaOn: !!document.querySelector('.coda-cta.is-on'),
        beatsOn: [...document.querySelectorAll('.coda-beat')].filter((b) => { const k = cs(b); return k.visibility !== 'hidden' && +k.opacity > 0.5; }).length,
        beatN: document.querySelectorAll('.coda-beat').length,
        rect: tr && tr.width ? { l: Math.max(0, Math.ceil(tr.left) + 1), t: Math.max(0, Math.ceil(tr.top) + 1), r: Math.min(innerWidth, Math.floor(tr.right) - 1), b: Math.min(innerHeight, Math.floor(tr.bottom) - 1) } : null,
        color: tx?.querySelector('.ch-h') ? cs(tx.querySelector('.ch-h')).color : null,
        cap: cp ? { text: (cp.textContent || '').trim(), w: Math.round(cpr.width), h: Math.round(cpr.height), lh: cs(cp).lineHeight, fs: cs(cp).fontSize } : null,
        docW: document.documentElement.scrollWidth, cliW: document.documentElement.clientWidth,
      };
    });
    const suitSeek = async (page, q4, phase) => {
      await page.evaluate(({ q4, B4, D4 }) => {
        const el = document.querySelector('.coda');
        const top = el.getBoundingClientRect().top + scrollY;
        const rg = Math.max(0, el.getBoundingClientRect().height - innerHeight);
        window.scrollTo(0, Math.round(top + rg * (B4 + q4 * D4)));
      }, { q4, B4, D4 });
      await page.waitForFunction((p) => { const c = document.querySelector('.coda'); return !!c && c.dataset.codaPhase === p; }, phase, { timeout: 9000, polling: 100 }).catch(() => {});
      await page.waitForFunction(() => { const s = window.__suit; return !s || s.static || s.shown === s.state.want; }, null, { timeout: 9000, polling: 100 }).catch(() => {});
      await page.waitForTimeout(600);
    };
    const g28e0 = errs.length;
    const sp = await ctx.newPage();
    await sp.bringToFront();
    watch(sp);
    const scdp = await ctx.newCDPSession(sp);
    await sp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(sp);
    await sp.waitForTimeout(500);
    const before = await rdSuit(sp);
    const lazyReqs = await suitPerf(sp);            // nothing from /film/suit/ on page load
    // A — Phase A live 3D at the end of beat 4 (the wrist at SWAP_POSE, film grade fading in)
    await suitSeek(sp, 0.085, '3d');
    await sp.waitForFunction(() => window.__suit && window.__suit.paused3d === false, null, { timeout: 5000 }).catch(() => {});
    await sp.waitForTimeout(500);
    const s3d = await rdSuit(sp);
    await shot(sp, scdp, vp, 'coda-suit-3d', SUIT_HIDE, true, null, null);
    // B — crossfade window
    await suitSeek(sp, 0.13, 'swap');
    const sSwap = await rdSuit(sp);
    await shot(sp, scdp, vp, 'coda-suit-swap', SUIT_HIDE, true, null, null);
    // C — sequence frame 0: the match-cut partner of the 3D frame above
    await sp.evaluate(({ B4, D4 }) => {
      const el = document.querySelector('.coda');
      const top = el.getBoundingClientRect().top + scrollY;
      const rg = Math.max(0, el.getBoundingClientRect().height - innerHeight);
      window.scrollTo(0, Math.round(top + rg * (B4 + 0.168 * D4)));
    }, { B4, D4 });
    await sp.waitForFunction(() => { const s = window.__suit, c = document.querySelector('.coda'); return !!s && c.dataset.codaPhase === 'film' && c.dataset.suitFrame === '0' && s.shown === 0; }, null, { timeout: 12000, polling: 100 }).catch(() => {});
    await sp.waitForTimeout(400);
    const s0 = await rdSuit(sp);
    await shot(sp, scdp, vp, 'suit-cut0', SUIT_HIDE, false, null, null);
    // D — scrub walk (frames must never go backwards), tie frame, hero hold
    const walk = [];
    for (const q4 of [0.22, 0.36, 0.5, 0.64, 0.78, 0.84]) {
      await suitSeek(sp, q4, 'film');
      const x = await rdSuit(sp);
      walk.push({ q4, frame: x.frame === null ? null : +x.frame, shown: x.shown, want: x.want, loaded: x.loaded, held: x.held });
    }
    await suitSeek(sp, 0.5, 'film');
    const sTie = await rdSuit(sp);
    await shot(sp, scdp, vp, 'coda-suit-tie', SUIT_HIDE, true, sTie.rect, sTie.color);
    await suitSeek(sp, 0.95, 'film-hold');
    const sHero = await rdSuit(sp);
    await shot(sp, scdp, vp, 'coda-suit-hero', SUIT_HIDE, true, sHero.rect, sHero.color);
    const suitFiles = await suitPerf(sp);
    // E — one direction forward, reversible back: hero → 3d resumes
    await suitSeek(sp, 0.05, '3d');
    await sp.waitForFunction(() => window.__suit && window.__suit.paused3d === false, null, { timeout: 6000 }).catch(() => {});
    await sp.waitForTimeout(400);
    const sBack = await rdSuit(sp);
    await suitSeek(sp, 0.95, 'film-hold');
    const sAgain = await rdSuit(sp);
    await sp.close();

    // F — reduced motion: poster + every caption in flow, no frame set
    const rc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const rp = await rc.newPage();
    await rp.bringToFront();
    watch(rp);
    await rp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(rp);
    await rp.evaluate(() => { const el = document.querySelector('.coda-beat[data-beat="4"]'); if (el) el.scrollIntoView(); });
    await rp.waitForFunction(() => { const i = document.querySelector('[data-suit-still]'); return !!i && i.naturalWidth > 0; }, null, { timeout: 12000, polling: 100 }).catch(() => {});
    await rp.waitForTimeout(500);
    const red = await rdSuit(rp);
    const redReqs = (await suitPerf(rp)).map((f) => f.n);
    if (vp === 'd1440') {
      const el = await rp.$('.coda');
      if (el) await el.screenshot({ path: path.join(OUT, `${vp}-coda-suit-reduced-full.jpg`), type: 'jpeg', quality: 82 });
    }
    await rc.close();

    // G — saveData: poster only, zero frames
    const sc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    await sc.addInitScript(() => { try { Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true }); } catch {} });
    const svp = await sc.newPage();
    await svp.bringToFront();
    watch(svp);
    await svp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(svp);
    // same beat-4 seek as the normal pass: scrollIntoView parks on the beat's top edge, which is
    // still the 3d phase (poster opacity 0) on a phone
    await svp.evaluate(({ B4, D4 }) => {
      const el = document.querySelector('.coda');
      const top = el.getBoundingClientRect().top + scrollY;
      const rg = Math.max(0, el.getBoundingClientRect().height - innerHeight);
      window.scrollTo(0, Math.round(top + rg * (B4 + 0.5 * D4)));
    }, { B4, D4 });
    await svp.waitForFunction(() => { const i = document.querySelector('[data-suit-still]'); return !!i && i.naturalWidth > 0; }, null, { timeout: 12000, polling: 100 }).catch(() => {});
    await svp.waitForTimeout(500);
    const save = await rdSuit(svp);
    const saveReqs = (await suitPerf(svp)).map((f) => f.n);
    await sc.close();

    // H — other routes request no suit frame; back on / beat 4 still loads
    const xc = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
    const xp = await xc.newPage();
    await xp.bringToFront();
    watch(xp);
    const routeSuit = {};
    for (const key of ['studio', 'atelier', 'maison', 'lost-time']) {
      await xp.goto(URL + '/' + key + '/', { waitUntil: 'load', timeout: 90000 });
      await waitGl(xp);
      await xp.waitForTimeout(600);
      routeSuit[key] = { files: (await suitPerf(xp)).map((f) => f.n), active: await xp.evaluate(() => !!(window.__suit && window.__suit.active)) };
    }
    await xp.goto(URL + '/', { waitUntil: 'load', timeout: 90000 });
    await waitGl(xp);
    await xp.evaluate(({ B4, D4 }) => {
      const el = document.querySelector('.coda');
      const top = el.getBoundingClientRect().top + scrollY;
      const rg = Math.max(0, el.getBoundingClientRect().height - innerHeight);
      window.scrollTo(0, Math.round(top + rg * (B4 + 0.5 * D4)));
    }, { B4, D4 });
    await xp.waitForFunction(() => { const s = window.__suit; return !!s && s.shown >= 0 && s.shown === s.state.want; }, null, { timeout: 12000, polling: 100 }).catch(() => {});
    await xp.waitForTimeout(500);
    routeSuit.back = await rdSuit(xp);
    await xc.close();

    const base28 = { vp, section: 'gate', gate: 28 };
    emit({ ...base28, id: 'g28-suit', probe: 'phases', before, lazyReqs, s3d, sSwap, s0, walk, sTie, sHero, suitFiles, sBack, sAgain, errs: [...new Set(errs.slice(g28e0))] });
    emit({ ...base28, id: 'g28-suit-reduced', probe: 'reduced', red, redReqs });
    emit({ ...base28, id: 'g28-suit-save', probe: 'save', save, saveReqs });
    emit({ ...base28, id: 'g28-suit-route', probe: 'route', routeSuit });
    // frame evidence, not a copy shot: the rect is zeroed so analyze() skips overlap/contrast —
    // beat 4's copy is measured by coda-2, these two only prove the sequence canvas advanced
    const NO_RECT = { l: 0, t: 0, r: 0, b: 0 };
    emit({ ...base28, ...sTie, rect: NO_RECT, id: 'coda-suit-tie', section: 'coda', file: `${vp}-coda-suit-tie-watch.jpg`, c: null });
    emit({ ...base28, ...sHero, rect: NO_RECT, id: 'coda-suit-hero', section: 'coda', file: `${vp}-coda-suit-hero-watch.jpg`, c: null });
    console.log(vp, 'g28-suit', JSON.stringify({
      lazy: lazyReqs.length, ph: [s3d.phase, sSwap.phase, s0.phase, sTie.phase, sHero.phase, sBack.phase, sAgain.phase],
      paused: [s3d.paused, sSwap.paused, s0.paused, sHero.paused, sBack.paused], gl: [s3d.glVis, s0.glVis],
      a: [s3d.suitA, sSwap.suitA, s0.suitA], fr: [s0.frame, walk.map((x) => x.frame), sHero.frame], files: suitFiles.length,
      hero: { cta: sHero.ctaOn, beats: sHero.beatsOn, cap: sHero.cap && sHero.cap.text.slice(0, 40) },
      red: { ph: red.phase, still: red.still, beats: red.beatsOn, reqs: redReqs }, save: { still: save.still && save.still.src, reqs: saveReqs },
      route: { studio: routeSuit.studio, atelier: routeSuit.atelier, back: routeSuit.back.shown },
    }));
  }
  await ctx.close();
}

await browser.close().catch(() => {});
console.log('AUDIT RUN DONE');