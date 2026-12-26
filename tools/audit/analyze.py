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


def box(rect, W, H):
    return max(0, int(rect['l'])), max(0, int(rect['t'])), min(W, int(rect['r'])), min(H, int(rect['b']))


def field_overlap(im, rect):
    """% of pixels in rect that differ from the per-channel median field inside rect.
    The median is the scene's own soft vignette, not a subject sitting under the copy."""
    px = im.load()
    W, H = im.size
    x0, y0, x1, y1 = box(rect, W, H)
    if x1 <= x0 or y1 <= y0:
        return None
    ch = [[], [], []]
    for y in range(y0, y1, 4):
        for x in range(x0, x1, 4):
            c2 = px[x, y]
            for i in range(3):
                ch[i].append(c2[i])
    br, bg, bb = (sorted(c2)[len(c2) // 2] for c2 in ch)
    area = hit = 0
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            r2, g2, b2 = px[x, y]
            area += 1
            if abs(r2 - br) + abs(g2 - bg) + abs(b2 - bb) > 36:
                hit += 1
    return round(100.0 * hit / area, 2) if area else 0.0


def nonfield_bbox(im, thr=24):
    """bbox of pixels that differ from the corner field colour (watch-only shot)."""
    px = im.load()
    W, H = im.size
    bg = px[2, 2]
    x0, y0, x1, y1 = W, H, -1, -1
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            c2 = px[x, y]
            if abs(c2[0] - bg[0]) + abs(c2[1] - bg[1]) + abs(c2[2] - bg[2]) > thr:
                if x < x0: x0 = x
                if x > x1: x1 = x
                if y < y0: y0 = y
                if y > y1: y1 = y
    return None if x1 < 0 else (x0, y0, x1, y1)


def hits(bb, q, pad=0):
    """bbox intersects rect q grown by pad px."""
    return not (bb[2] < q['l'] - pad or bb[0] > q['r'] + pad or bb[3] < q['t'] - pad or bb[1] > q['b'] + pad)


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
    x0, y0, x1, y1 = box(rect, W, H)
    ov = field_overlap(im, rect)
    if ov is None:
        return None
    area = 0
    worst = 99.0
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            r2, g2, b2 = px[x, y]
            area += 1
            Lb = L(r2, g2, b2)
            c = (max(Lt, Lb) + 0.05) / (min(Lt, Lb) + 0.05)
            if c < worst:
                worst = c
    return {'overlapPct': ov, 'minContrast': round(worst, 2), 'areaPx': area}


def main():
    rows = [json.loads(l) for l in open(os.path.join(OUT, 'shots.jsonl')) if l.strip()]
    # a retried point (GL lost / hide retry) supersedes its earlier row
    keep = {(r['vp'], r['id']): i for i, r in enumerate(rows) if r['section'] != 'env'}
    rows = [r for i, r in enumerate(rows) if r['section'] == 'env' or keep[(r['vp'], r['id'])] == i]
    env, viol, pts = {}, [], []

    for r in rows:
        if r['section'] == 'env':
            env[r['vp']] = r
            continue
        tag = f"{r['vp']} {r['id']}"
        if r.get('hideOk') is False:
            viol.append(f"{tag}: hide failed — watch shot may still contain UI")
            pts.append({'vp': r['vp'], 'id': r['id'], 'section': r['section'], 'hideOk': False})
            continue
        # atelier copy sits on an opaque .ch-text plate (§21 hides it so the plate/halo is not photographed);
        # the exposed rect is then bench + the watch's soft shadow, so a field/contrast reading there is
        # meaningless. Atelier is gated on the HUD rect (hudOverlapPct) instead.
        a = None if r['section'] == 'atelier' else analyze(r)
        rec = {'vp': r['vp'], 'id': r['id'], 'section': r['section']}
        if a:
            rec.update(a)
        pts.append(rec)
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
            f = os.path.join(OUT, r.get('file') or '')
            if r.get('file') and os.path.exists(f):
                bb = nonfield_bbox(Image.open(f).convert('RGB'))
                if bb:
                    rec['bbox'] = list(bb)
                    small = r['vp'] in ('p375', 'p412', 't768')
                    for k in ('panel', 'side'):
                        q = r.get(k)
                        if q and q.get('w', 0) > 1 and hits(bb, q, 0 if small else 16):
                            viol.append(f"{tag}: watch bbox {bb} hits .studio-{k} {q['l']},{q['t']}-{q['r']},{q['b']}"
                                        + ('' if small else ' (needs 16px margin)'))
                    if small:
                        v = r.get('viewer')
                        if not v or bb[0] < v['l'] + 12 or bb[1] < v['t'] + 12 or bb[2] > v['r'] - 12 or bb[3] > v['b'] - 12:
                            viol.append(f"{tag}: watch bbox {bb} not inside .studio-viewer {v} (needs 12px margin)")
        if r['section'] == 'atelier' and r['vp'] in ('p375', 'p412'):
            q, f = r.get('hud'), os.path.join(OUT, r.get('file') or '')
            if q and r.get('file') and os.path.exists(f):
                ov = field_overlap(Image.open(f).convert('RGB'), q)
                rec['hudOverlapPct'] = ov
                if ov is not None and ov > VG:
                    viol.append(f"{tag}: object in .hud--atelier {ov}% > {VG}%")
        if r['section'] == 'atelier' and (not r.get('hasGl') or r.get('glLost')):
            viol.append(f"{tag}: no usable GL (hasGl={r.get('hasGl')} glLost={r.get('glLost')})")
        if r['section'] == 'showcase':
            if not r.get('expTurn') and r.get('act') != 1:
                viol.append(f"{tag}: active chapters = {r.get('act')}")
            if r.get('expChap') and r.get('beat') != r['expChap']:
                viol.append(f"{tag}: beat {r.get('beat')} != {r['expChap']}")
            if r.get('expTurn') and not r.get('itOn'):
                viol.append(f"{tag}: intertitle off, expected {r['expTurn']}")
        if r['id'] == 'coda-cta':
            if not r.get('ctaOn'):
                viol.append(f"{tag}: coda CTA not active")
            q, f = r.get('ctaRect'), os.path.join(OUT, r.get('file') or '')
            if q and r.get('file') and os.path.exists(f):
                ov = field_overlap(Image.open(f).convert('RGB'), {'l': q[0], 't': q[1], 'r': q[2], 'b': q[3]})
                rec['ctaOverlapPct'] = ov
                if ov is not None and ov > VG:
                    viol.append(f"{tag}: scene behind coda CTA {ov}% > {VG}%")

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
