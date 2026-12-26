// Audit V2 #4 lab runner (GitHub Actions): Showcase / Coda / Atelier / Studio × 7 viewports.
// Writes audit-out/shots.jsonl + watch-only JPEGs (+ full-UI JPEGs for a few ids).
// env: AUDIT_URL (default http://127.0.0.1:4173), AUDIT_OUT (default audit-out), AUDIT_VPS (subset), AUDIT_CDP (attach instead of launch).
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const URL = (process.env.AUDIT_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const OUT = process.env.AUDIT_OUT || 'audit-out';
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
const CODA = [[0.14, 'coda-0'], [0.44, 'coda-1'], [0.72, 'coda-2'], [0.93, 'coda-3']];
const ATELIER = [
  [0.02, 'at-hero'], [0.12, 'at-01'], [0.26, 'at-02'], [0.41, 'at-03'], [0.55, 'at-04'], [0.70, 'at-05'], [0.82, 'at-06'],
  [0.8925, 'at-e0'], [0.9079, 'at-e1'], [0.9238, 'at-e2'], [0.9396, 'at-e3'], [0.9554, 'at-e4'], [0.9692, 'at-e5'], [0.985, 'at-e6'],
];
const FULL_UI = new Set(['intro', 'finale', 'coda-3', 'studio', 'at-02', 'at-e5']);
const RAIL_VPS = new Set(['p375', 'p412']);

const HIDE_SHOW = '.site-head,.hud,.rail,.intertitle > *,.skip-link,.chapter,.ghost,.site-foot,.coda,.coda-hud,.coda-cta,.coda-poster,.tray-panel,.tray-scrim,.index-overlay,.hero,.hero--studio,.studio-side,.studio-viewer,.studio-hotspots,.studio-card,.studio-fallback,.view--atelier,.view--lost{visibility:hidden !important}';
// the atelier copy goes but its .ch-text plate (background + halo) stays: that plate IS the real
// backdrop of the text, hiding it would photograph the bench/shadow scenery behind it.
const HIDE_AT = '.site-head,.hud,.rail,.intertitle > *,.skip-link,.ghost,.at-ghost,.site-foot,.tray-panel,.tray-scrim,.index-overlay,.view--atelier .chapter .ch-text > *,.view--atelier .chapter .ch-num,.view--atelier .chapter .ch-text::before,.view--atelier .chapter .kicker::after,.hud--atelier,.at-readout,.at-labels,.story--other{visibility:hidden !important}';
const HIDE_ST = '.site-head,.hud,.rail,.skip-link,.site-foot,.tray-panel,.tray-scrim,.index-overlay,.studio-hotspots,.studio-card,.studio-side,.hero--studio,.studio-viewer-hint{visibility:hidden !important}';

const browser = process.env.AUDIT_CDP
  ? await chromium.connectOverCDP(process.env.AUDIT_CDP, { timeout: 20000 })
  : await chromium.launch({
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'],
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
    const leaks = () => sel.flatMap((q) => { try { return [...document.querySelectorAll(q)]; } catch { return []; } })
      .filter((e) => { const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && e.getClientRects().length > 0; }).length;
    let tries = 0;
    const step = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!leaks()) return res(true);
      if (++tries >= 5) return res(false);
      step();
    }));
    step();
  }), hideCss);
  const grab = async () => (await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data;
  let hideOk = await applyHide();
  let b64 = await grab();
  const out = { hideOk, retried: false };
  if (rect && color) {
    let p = await probe(page, b64, rect, color);
    if (p && (p.ov > 0.5 || p.mc < 4.5)) {
      hideOk = await applyHide();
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
          await page.evaluate((p) => {
            const s = document.querySelector('.story');
            const top = s.getBoundingClientRect().top + scrollY;
            const rg = Math.max(0, s.getBoundingClientRect().height - innerHeight);
            window.scrollTo(0, Math.round(top + rg * p));
          }, p);
          await page.waitForTimeout(700);
          if (good(await stateNow())) { okState = true; break; }
        }
        if (!okState) return { lost: false, hideOk: true, badState: true, attempts };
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
        emit({ ...base, ...d, ...info, id, section: 'showcase', pt, expChap, expTurn, file, reloaded, attempts, hideOk: cap.hideOk, retried: cap.retried });
        return { lost: d.glLost, hideOk: cap.hideOk, attempts };
      };
      let r = await run(false);
      if (!r.badState && (r.lost || !r.hideOk)) { await page.reload({ waitUntil: 'load' }); await waitGl(page); r = await run(true); }
      console.log(vp, id, 'done', r.lost ? 'GL-LOST' : '', r.hideOk ? '' : 'HIDE-FAIL', r.badState ? 'SKIP-BAD-STATE' : '', 'attempts=' + r.attempts);
    }

    const runCoda = async (c, id, reloaded) => {
      await page.evaluate(({ top, ch, vh, c }) => window.scrollTo(0, Math.round(top + c * Math.max(0, ch - vh))), { top: geo.codaTop, ch: geo.codaH, vh: h, c });
      await page.waitForTimeout(1000);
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
      const cap = await shot(page, cdp, vp, id, HIDE_SHOW, FULL_UI.has(id) && !reloaded, info.rect, info.color);
      emit({ ...base, ...d, ...info, id, section: 'coda', c, file, reloaded, hideOk: cap.hideOk, retried: cap.retried });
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
        await page.waitForTimeout(1000);
        const info = await page.evaluate(() => {
          const root = document.querySelector('.view--atelier');
          const ch = root?.querySelector('.chapter.is-active');
          const tx = ch?.querySelector('.ch-text');
          const r = tx?.getBoundingClientRect();
          const hr = document.querySelector('.hud--atelier')?.getBoundingClientRect();
          return {
            hud: hr && hr.width > 1 ? { l: Math.round(hr.left), t: Math.round(hr.top), r: Math.round(hr.right), b: Math.round(hr.bottom) } : null,
            rect: r && r.width ? { l: Math.max(0, Math.ceil(r.left) + 1), t: Math.max(0, Math.ceil(r.top) + 1), r: Math.min(innerWidth, Math.floor(r.right) - 1), b: Math.min(innerHeight, Math.floor(r.bottom) - 1) } : null,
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
          modelBtns: btns.length, smallTap, sw, cw,
          sh: document.documentElement.scrollHeight, ih: innerHeight,
          fallbackShown: fb ? getComputedStyle(fb).display !== 'none' && getComputedStyle(fb).visibility !== 'hidden' : false,
        };
      });
      const d = await docW(page);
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
  await ctx.close();
}

await browser.close().catch(() => {});
console.log('AUDIT RUN DONE');
