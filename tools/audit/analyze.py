#!/usr/bin/env python3
"""Audit V2 #4 analyzer: reads audit-out/shots.jsonl + watch-only JPEGs, writes report.json,
prints a per-viewport table and exits 1 on any gate violation."""
import json, os, re, sys, glob
from PIL import Image

OUT = os.environ.get('AUDIT_OUT', 'audit-out')
VG = 0.5          # max overlap %
MC = 4.5          # min contrast
RAIL_GAP = 16     # px
VPS = ['p375', 'p412', 't768', 'l1024', 'l1280', 'd1440', 'd1920']


def nums(s):
    return [float(x) for x in re.findall(r'-?[\d.]+', s or '')][:3] or [0.0, 0.0, 0.0]


def lin(v):
    v /= 255.0
    return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4


def L(r, g, b):
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def analyze(row):
    """overlapPct + minContrast for one row (rect in the watch-only JPEG)."""
    rect = row.get('rect')
    f = os.path.join(OUT, row.get('file') or '')
    if not rect or not row.get('file') or not os.path.exists(f):
        return None
    im = Image.open(f).convert('RGB')
    px = im.load()
    W, H = im.size
    tr, tg, tb = nums(row.get('color'))
    Lt = L(tr, tg, tb)
    x0, y0 = max(0, int(rect['l'])), max(0, int(rect['t']))
    x1, y1 = min(W, int(rect['r'])), min(H, int(rect['b']))
    # reference field = per-channel median inside the copy box: the scene's own
    # soft vignette (a few units of gradient) is not a subject sitting under text
    ch = [[], [], []]
    for y in range(y0, y1, 4):
        for x in range(x0, x1, 4):
            c2 = px[x, y]
            for i in range(3):
                ch[i].append(c2[i])
    if not ch[0]:
        return None
    br, bg, bb = (sorted(c2)[len(c2) // 2] for c2 in ch)
    area = hit = 0
    worst = 99.0
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            r2, g2, b2 = px[x, y]
            area += 1
            Lb = L(r2, g2, b2)
            c = (max(Lt, Lb) + 0.05) / (min(Lt, Lb) + 0.05)
            if c < worst:
                worst = c
            if abs(r2 - br) + abs(g2 - bg) + abs(b2 - bb) > 36:
                hit += 1
    return {'overlapPct': round(100.0 * hit / area, 2) if area else 0.0, 'minContrast': round(worst, 2), 'areaPx': area}


def main():
    rows = [json.loads(l) for l in open(os.path.join(OUT, 'shots.jsonl')) if l.strip()]
    env, viol, pts = {}, [], []

    for r in rows:
        if r['section'] == 'env':
            env[r['vp']] = r
            continue
        a = analyze(r)
        rec = {'vp': r['vp'], 'id': r['id'], 'section': r['section']}
        if a:
            rec.update(a)
        pts.append(rec)
        tag = f"{r['vp']} {r['id']}"
        if a:
            if a['overlapPct'] > VG:
                viol.append(f"{tag}: overlap {a['overlapPct']}% > {VG}%")
            if a['minContrast'] < MC:
                viol.append(f"{tag}: minContrast {a['minContrast']} < {MC}")
        if r.get('docW', 0) > r.get('cliW', 0) + 1:
            viol.append(f"{tag}: horizontal overflow {r['docW']} > {r['cliW']}")
        if r['vp'] in ('p375', 'p412'):
            if r.get('railHit'):
                viol.append(f"{tag}: rail overlaps text")
            if r.get('railGap') is not None and r['railGap'] < RAIL_GAP:
                viol.append(f"{tag}: rail gap {r['railGap']} < {RAIL_GAP}")
        if r['section'] == 'studio':
            if r.get('smallTap'):
                viol.append(f"{tag}: smallTap {r['smallTap']} < 44px")
            if not r.get('hasGl') or r.get('glLost'):
                viol.append(f"{tag}: no usable GL (hasGl={r.get('hasGl')} glLost={r.get('glLost')})")
            if r.get('fallbackShown'):
                viol.append(f"{tag}: studio fallback shown")
        if r['section'] == 'atelier' and (not r.get('hasGl') or r.get('glLost')):
            viol.append(f"{tag}: no usable GL (hasGl={r.get('hasGl')} glLost={r.get('glLost')})")
        if r['section'] == 'showcase':
            if not r.get('expTurn') and r.get('act') != 1:
                viol.append(f"{tag}: active chapters = {r.get('act')}")
            if r.get('expChap') and r.get('beat') != r['expChap']:
                viol.append(f"{tag}: beat {r.get('beat')} != {r['expChap']}")
            if r.get('expTurn') and not r.get('itOn'):
                viol.append(f"{tag}: intertitle off, expected {r['expTurn']}")
        if r['id'] == 'coda-cta' and not r.get('ctaOn'):
            viol.append(f"{tag}: coda CTA not active")

    for vp, e in env.items():
        for err in e.get('errs', []):
            viol.append(f"{vp}: console error: {err}")
        if e.get('ext'):
            viol.append(f"{vp}: external requests: {e['ext'][:5]}")
        fonts = e.get('fonts', [])
        fams = {f.split('|')[0].strip('"\'') for f in fonts}
        if not any('Archivo' in f for f in fams) or not any('IBM Plex Mono' in f for f in fams):
            viol.append(f"{vp}: fonts missing, declared={sorted(fams)}")
        if any(f.endswith('|error') for f in fonts):
            viol.append(f"{vp}: font face error: {[f for f in fonts if f.endswith('|error')]}")
        if len(e.get('woff', [])) < 2:
            viol.append(f"{vp}: woff2 requests {e.get('woff')}")

    for vp in sorted({p['vp'] for p in pts}):
        rows_v = [p for p in pts if p['vp'] == vp and 'overlapPct' in p]
        if not rows_v:
            continue
        print(f"{vp:6s} pts={len([p for p in pts if p['vp'] == vp]):2d} overlapMax={max(p['overlapPct'] for p in rows_v):5.2f}% "
              f"minContrast={min(p['minContrast'] for p in rows_v):5.2f} errs={len(env.get(vp, {}).get('errs', []))} "
              f"ext={len(env.get(vp, {}).get('ext', []))}")

    report = {
        'points': pts,
        'env': env,
        'summary': {
            'points': len(pts),
            'overlapMax': max((p['overlapPct'] for p in pts if 'overlapPct' in p), default=None),
            'minContrast': min((p['minContrast'] for p in pts if 'minContrast' in p), default=None),
            'consoleErrors': sum(len(e.get('errs', [])) for e in env.values()),
            'external': sum(len(e.get('ext', [])) for e in env.values()),
            'violations': viol,
        },
    }
    json.dump(report, open(os.path.join(OUT, 'report.json'), 'w'), indent=1)
    print('\nVIOLATIONS', len(viol))
    for v_ in viol[:80]:
        print(' -', v_)
    print('\nRESULT', 'PASS' if not viol else 'FAIL')
    sys.exit(1 if viol else 0)


if __name__ == '__main__':
    main()
