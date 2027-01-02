#!/usr/bin/env node
// §36b suit:render — Coda beat 4 image sequence: Playwright (Chromium) + Pillow (WebP).
// Writes only into public/film/suit so the §36 film set in public/film is never touched.
// On Android/Termux (no Chromium) it skips with exit 0; frames are rendered in CI.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUIT, suitFrameName } from '../../src/config/suit.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = resolve(root, 'public/film/suit');
const tmpDir = resolve(root, 'node_modules/.cache/suit-tmp');
const BASE = process.env.FILM_URL || 'http://127.0.0.1:4173';
const SETS = ['desktop', 'mobile'];
const PREFILTER = 0.5; // same encoder pre-filter as tools/film/render.mjs

const PILLOW = `
import json, os, sys
from PIL import Image, ImageFilter
spec = json.loads(sys.argv[1])
def save_poster(im, path, q0, maxb):
    q = min(88, q0 + 12)
    while True:
        im.save(path, 'WEBP', quality=q, method=6)
        if os.path.getsize(path) <= maxb or q <= 40:
            return q
        q -= 6
out = []
for s in spec['sets']:
    total = 0
    poster = poster_first = 0
    pq = pqf = 0
    for i in range(s['count']):
        src = os.path.join(spec['tmp'], '%s%03d.png' % (s['prefix'], i))
        dst = os.path.join(spec['out'], '%s%03d.webp' % (s['prefix'], i))
        im = Image.open(src).convert('RGB')
        if spec['prefilter']:
            im = im.filter(ImageFilter.GaussianBlur(spec['prefilter']))
        im.save(dst, 'WEBP', quality=s['quality'], method=6)
        total += os.path.getsize(dst)
        if i == 0:
            p = os.path.join(spec['out'], s['posterFirst'])
            pqf = save_poster(im, p, s['quality'], s['posterMaxBytes'])
            poster_first = os.path.getsize(p)
        if i == s['count'] - 1:
            p = os.path.join(spec['out'], s['poster'])
            pq = save_poster(im, p, s['quality'], s['posterMaxBytes'])
            poster = os.path.getsize(p)
    out.append({'set': s['name'], 'total': total, 'poster': poster, 'posterQuality': pq,
                'posterFirst': poster_first, 'posterFirstQuality': pqf})
print(json.dumps(out))
`;

async function main() {
  if (process.platform === 'android') {
    console.log('suit:render skipped — no Chromium on Android/Termux; frames are rendered in CI');
    return;
  }

  rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(outDir)) {
    if (/^(d|m)-\d+\.webp$/.test(f) || /^poster(-first)?(-m)?\.webp$/.test(f) || /^[dm]\d+\.png$/.test(f)) rmSync(resolve(outDir, f));
  }

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage',
      '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding',
      '--disable-features=CalculateNativeWinOcclusion,IntensiveWakeUpThrottling',
    ],
  });
  const t0 = Date.now();
  try {
    for (const name of SETS) {
      const cfg = SUIT[name];
      const page = await browser.newPage({ viewport: { width: cfg.width, height: cfg.height }, deviceScaleFactor: 1 });
      const errs = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await page.goto(`${BASE}/?capture=suit`, { waitUntil: 'load', timeout: 120000 });
      await page.waitForFunction(() => window.__suitReady === true, null, { timeout: 180000 });
      for (let i = 0; i < cfg.count; i++) {
        const p = cfg.count > 1 ? i / (cfg.count - 1) : 0;
        await page.evaluate((v) => window.__suitPose(v), p);
        await page.screenshot({ path: resolve(tmpDir, `${cfg.prefix}${String(i).padStart(3, '0')}.png`), type: 'png' });
      }
      if (errs.length) throw new Error(`${name}: page errors — ${errs.slice(0, 3).join(' | ')}`);
      await page.close();
      console.log(`captured suit ${name}: ${cfg.count} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  } finally {
    await browser.close();
  }

  const spec = {
    tmp: tmpDir, out: outDir, prefilter: PREFILTER,
    sets: SETS.map((name) => ({
      name, prefix: SUIT[name].prefix, count: SUIT[name].count, quality: SUIT[name].quality,
      poster: SUIT[name].poster, posterFirst: SUIT[name].posterFirst, posterMaxBytes: SUIT[name].posterMaxBytes,
    })),
  };
  const conv = JSON.parse(execFileSync('python3', ['-c', PILLOW, JSON.stringify(spec)], { encoding: 'utf8' }).trim().split('\n').pop());
  rmSync(tmpDir, { recursive: true, force: true });

  const over = conv.filter((c) => c.total > SUIT[c.set].maxBytes);
  for (const c of conv) {
    const cfg = SUIT[c.set];
    console.log(`${c.set}: ${cfg.count}× ${cfg.width}×${cfg.height} webp q${cfg.quality} = ${(c.total / 1048576).toFixed(2)} MB (budget ${(cfg.maxBytes / 1048576).toFixed(2)} MB), ${cfg.poster} ${(c.poster / 1024).toFixed(0)} KB q${c.posterQuality}, ${cfg.posterFirst} ${(c.posterFirst / 1024).toFixed(0)} KB q${c.posterFirstQuality}`);
  }
  if (over.length) throw new Error(`suit budget exceeded: ${over.map((c) => `${c.set} ${(c.total / 1048576).toFixed(2)} MB`).join(', ')}`);

  const entry = (set) => {
    const cfg = SUIT[set];
    const c = conv.find((x) => x.set === set);
    return {
      count: cfg.count, width: cfg.width, height: cfg.height, prefix: cfg.prefix, quality: cfg.quality,
      first: suitFrameName(set, 0), last: suitFrameName(set, cfg.count - 1),
      poster: cfg.poster, posterBytes: c.poster, posterQuality: c.posterQuality,
      posterFirst: cfg.posterFirst, posterFirstBytes: c.posterFirst, posterFirstQuality: c.posterFirstQuality,
      totalBytes: c.total,
    };
  };
  const manifest = {
    version: SUIT.version, ext: SUIT.ext, swapIndex: 0, // no timestamp: byte-stable between renders
    desktop: entry('desktop'), mobile: entry('mobile'),
  };
  writeFileSync(resolve(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  for (const name of SETS) {
    const cfg = SUIT[name];
    const n = readdirSync(outDir).filter((f) => f.startsWith(cfg.prefix) && f.endsWith('.webp')).length;
    if (n !== cfg.count) throw new Error(`${name}: ${n} frames on disk, expected ${cfg.count}`);
    for (const p of [cfg.poster, cfg.posterFirst]) if (!existsSync(resolve(outDir, p))) throw new Error(`${name}: ${p} missing`);
  }
  console.log(`suit:render complete in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

main().catch((e) => { console.error(e); process.exit(1); });
