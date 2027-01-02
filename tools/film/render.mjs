#!/usr/bin/env node
// §36 film:render — deterministic frame capture: Playwright (Chromium) + Pillow (WebP).
// Needs a CI Linux runner with Chromium + a preview server on :4173. On Android/Termux
// (no Chromium) it skips gracefully with exit 0 so the build never breaks.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILM, filmFrameName } from '../../src/config/film.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = resolve(root, 'public/film');
const tmpDir = resolve(root, 'node_modules/.cache/film-tmp');
const BASE = process.env.FILM_URL || 'http://127.0.0.1:4173';
const SETS = ['desktop', 'mobile'];
// §36 r1: with the dial in every frame the set costs 5.22 MB at q70/q68 (budget 4.5 MB, spec q≈68–74).
// A 0.5 px Gaussian pre-filter before WebP is the encoder's loop filter in Pillow's hands: ~22% off the
// bytes, invisible at 720p. ponytail: one constant; drop it if the spec's WebP options ever expose cwebp -f.
const PREFILTER = 0.5;

const PILLOW = `
import json, os, sys
from PIL import Image, ImageFilter
spec = json.loads(sys.argv[1])
out = []
for s in spec['sets']:
    total = 0
    for i in range(s['count']):
        src = os.path.join(spec['tmp'], '%s%03d.png' % (s['prefix'], i))
        dst = os.path.join(spec['out'], '%s%03d.webp' % (s['prefix'], i))
        im = Image.open(src).convert('RGB')
        if spec['prefilter']:
            im = im.filter(ImageFilter.GaussianBlur(spec['prefilter']))
        im.save(dst, 'WEBP', quality=s['quality'], method=6)
        total += os.path.getsize(dst)
        if i == 0:
            poster = os.path.join(spec['out'], s['poster'])
            q = min(88, s['quality'] + 12)
            while True:
                im.save(poster, 'WEBP', quality=q, method=6)
                if os.path.getsize(poster) <= s['posterMaxBytes'] or q <= 40:
                    break
                q -= 6
            out.append({'set': s['name'], 'total': 0, 'poster': os.path.getsize(poster), 'posterQuality': q,
                        'width': im.width, 'height': im.height})
    for o in out:
        if o['set'] == s['name']:
            o['total'] = total
print(json.dumps(out))
`;

async function main() {
  if (process.platform === 'android') {
    console.log('film:render skipped — no Chromium on Android/Termux; frames are rendered in CI');
    return;
  }

  rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  // a re-render replaces the whole set: no stale frame, poster or 1x1 placeholder survives
  for (const f of readdirSync(outDir)) {
    if (/^(d|m)-\d+\.webp$/.test(f) || /^poster(-m)?\.webp$/.test(f) || /^[dm]\d+\.png$/.test(f)) rmSync(resolve(outDir, f));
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
      const cfg = FILM[name];
      const page = await browser.newPage({ viewport: { width: cfg.width, height: cfg.height }, deviceScaleFactor: 1 });
      const errs = [];
      page.on('pageerror', (e) => errs.push(String(e)));
      await page.goto(`${BASE}/?capture=film`, { waitUntil: 'load', timeout: 120000 });
      await page.waitForFunction(() => window.__filmReady === true, null, { timeout: 180000 });
      for (let i = 0; i < cfg.count; i++) {
        const p = cfg.count > 1 ? i / (cfg.count - 1) : 0;
        await page.evaluate((v) => window.__filmFrame(v), p);
        await page.screenshot({ path: resolve(tmpDir, `${cfg.prefix}${String(i).padStart(3, '0')}.png`), type: 'png' });
      }
      if (errs.length) throw new Error(`${name}: page errors — ${errs.slice(0, 3).join(' | ')}`);
      await page.close();
      console.log(`captured ${name}: ${cfg.count} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  } finally {
    await browser.close();
  }

  const spec = {
    tmp: tmpDir, out: outDir, prefilter: PREFILTER,
    sets: SETS.map((name) => ({
      name, prefix: FILM[name].prefix, count: FILM[name].count, quality: FILM[name].quality,
      poster: FILM[name].poster, posterMaxBytes: FILM[name].posterMaxBytes,
    })),
  };
  const conv = JSON.parse(execFileSync('python3', ['-c', PILLOW, JSON.stringify(spec)], { encoding: 'utf8' }).trim().split('\n').pop());
  rmSync(tmpDir, { recursive: true, force: true });

  // budget check — fail loudly instead of committing an over-budget set
  const over = conv.filter((c) => c.total > FILM[c.set].maxBytes);
  for (const c of conv) {
    const cfg = FILM[c.set];
    console.log(`${c.set}: ${cfg.count}× ${cfg.width}×${cfg.height} webp q${cfg.quality} = ${(c.total / 1048576).toFixed(2)} MB (budget ${(cfg.maxBytes / 1048576).toFixed(2)} MB), ${cfg.poster} ${(c.poster / 1024).toFixed(0)} KB (q${c.posterQuality}, max ${(cfg.posterMaxBytes / 1024).toFixed(0)} KB)`);
  }
  if (over.length) throw new Error(`film budget exceeded: ${over.map((c) => `${c.set} ${(c.total / 1048576).toFixed(2)} MB`).join(', ')}`);

  const entry = (set) => {
    const cfg = FILM[set];
    const c = conv.find((x) => x.set === set);
    return {
      count: cfg.count, width: cfg.width, height: cfg.height, prefix: cfg.prefix, quality: cfg.quality,
      first: filmFrameName(set, 0), last: filmFrameName(set, cfg.count - 1),
      poster: cfg.poster, posterBytes: c.poster, totalBytes: c.total,
    };
  };
  const manifest = {
    version: FILM.version, ext: FILM.ext, // no timestamp: the manifest must be byte-stable between renders
    desktop: entry('desktop'), mobile: entry('mobile'),
  };
  writeFileSync(resolve(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  for (const name of SETS) {
    const cfg = FILM[name];
    const n = readdirSync(outDir).filter((f) => f.startsWith(cfg.prefix) && f.endsWith('.webp')).length;
    if (n !== cfg.count) throw new Error(`${name}: ${n} frames on disk, expected ${cfg.count}`);
    if (!existsSync(resolve(outDir, cfg.poster))) throw new Error(`${name}: poster missing`);
  }
  console.log(`film:render complete in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

main().catch((e) => { console.error(e); process.exit(1); });
