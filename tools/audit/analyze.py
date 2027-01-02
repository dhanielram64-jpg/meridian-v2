#!/usr/bin/env python3
"""Audit V2 #4 analyzer: reads audit-out/shots.jsonl + watch-only JPEGs, writes report.json,
prints a per-viewport table and exits 1 on any gate violation."""
import json, os, re, sys, glob
from PIL import Image, ImageStat

OUT = os.environ.get('AUDIT_OUT', 'audit-out')
VG = 0.5          # max overlap %
MC = 4.5          # min contrast
RAIL_GAP = 16     # px
MOBILE_VPS = ('p375', 'p412', 't768')


def rect_area(a, b):
    w = min(a['r'], b['r']) - max(a['l'], b['l'])
    h = min(a['b'], b['b']) - max(a['t'], b['t'])
    return w * h if w > 0 and h > 0 else 0.0


def rect_ov(a, b):
    """% of a covered by b"""
    inter = rect_area(a, b)
    if inter <= 0:
        return 0.0
    own = max(1.0, (a['r'] - a['l']) * (a['b'] - a['t']))
    return round(100.0 * inter / own, 2)


def rect_gap(a, b):
    dx = max(0.0, max(a['l'] - b['r'], b['l'] - a['r']))
    dy = max(0.0, max(a['t'] - b['b'], b['t'] - a['b']))
    return round((dx * dx + dy * dy) ** 0.5, 1)


def check_callout_geometry(need, tag, st, min_len, gap_copy=None):
    """§28b Director: a label must be the top-most paint at its own centre, sit outside the
    subject silhouette, clear its siblings, and carry a real elbow leader (>=2 segments, >=min_len)."""
    labs = [l for l in (st.get('labels') or []) if l.get('on')]
    for l in labs:
        L = l.get('rect') or {}
        cid = l.get('id')
        need(L.get('w', 0) > 1 and L.get('h', 0) > 1, f"{tag}: callout {cid} box {L.get('w')}x{L.get('h')}")
        need(l.get('hit') is True, f"{tag}: callout {cid} not top-most at its centre (elementFromPoint)")
        sil = l.get('sil')
        need(bool(sil), f"{tag}: callout {cid} silhouette rect missing")
        if sil:
            o = rect_ov(L, sil)
            need(o == 0, f"{tag}: callout {cid} overlaps the watch silhouette {o}%")
        if gap_copy is not None:
            g = rect_gap(L, gap_copy)
            need(g >= 24, f"{tag}: callout {cid} only {g}px from the copy block (<24)")
    for i in range(len(labs)):
        for j in range(i + 1, len(labs)):
            o = rect_ov(labs[i]['rect'], labs[j]['rect'])
            need(o == 0, f"{tag}: callouts {labs[i].get('id')} / {labs[j].get('id')} overlap {o}%")
    lines = {x.get('id'): x for x in (st.get('lines') or [])}
    for l in labs:
        cid = l.get('id')
        ln = lines.get(cid) or {}
        need(ln.get('active') is True, f"{tag}: leader for {cid} inactive")
        need(ln.get('len', 0) >= min_len, f"{tag}: leader for {cid} is a stub: {ln.get('len')}px < {min_len}px")
        need(ln.get('segs', 0) >= 2, f"{tag}: leader for {cid} has {ln.get('segs')} segments (<2)")
    return labs
def _o(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def poly_cross(a, b):
    """True when two leader polylines cross each other."""
    for i in range(len(a) - 1):
        for j in range(len(b) - 1):
            d1, d2 = _o(b[j], b[j + 1], a[i]), _o(b[j], b[j + 1], a[i + 1])
            d3, d4 = _o(a[i], a[i + 1], b[j]), _o(a[i], a[i + 1], b[j + 1])
            if d1 * d2 < 0 and d3 * d4 < 0:
                return True
    return False


def check_coda_leaders(need, st, dbg, mobile, tag='coda beat0'):
    """§28b ronde 3: the dot is the part's own projected anchor (inside its part box), the
    label sits on that anchor's side of the anchor cloud, the leader stays within the cap,
    crosses at most ONE neighbour part by <=120px, never cuts the watch's far interior, and
    no two leaders cross."""
    labs = [l for l in (st.get('labels') or []) if l.get('on')]
    lines = {x.get('id'): x for x in (st.get('lines') or [])}
    ids = [l['id'] for l in labs]
    rect = {l['id']: l.get('rect') or {} for l in labs}
    Sb = next(((dbg.get(i) or {}).get('S') for i in ids if (dbg.get(i) or {}).get('S')), None)
    if not mobile:
        # desktop sides are the parts' own sides of the exploded stack (approved picture)
        for i in ids:
            want = {'coda-case': 'right', 'coda-cal': 'right', 'coda-dial': 'left', 'coda-crystal': 'left'}.get(i)
            if want:
                need((dbg.get(i) or {}).get('side') == want, f"{tag}: {i} side {(dbg.get(i) or {}).get('side')} != {want}")
    for i in ids:
        ln = lines.get(i) or {}
        lim = 140 if mobile else 340
        need(ln.get('len', 1e9) <= lim, f"{tag}: leader for {i} {ln.get('len')}px > {lim}px")
        pts = ln.get('pts') or []
        need(len(pts) >= 3, f"{tag}: leader for {i} has no sampled path")
        if mobile or Sb is None:
            continue
        d = dbg.get(i) or {}
        p, ax_, ay_ = d.get('part'), d.get('ax'), d.get('ay')
        need(ax_ is not None and bool(p), f"{tag}: screen box for {i} missing")
        if not p or ax_ is None:
            continue
        # 1) dot = the named part's own projected anchor, inside that part's screen box (+-8px)
        need(p['l'] - 8 <= ax_ <= p['r'] + 8 and p['t'] - 8 <= ay_ <= p['b'] + 8,
             f"{tag}: dot for {i} at ({ax_:.0f},{ay_:.0f}) is outside its part box ({p['l']:.0f},{p['t']:.0f})-({p['r']:.0f},{p['b']:.0f})")
        px = ln.get('len', 0) / max(1, len(pts) - 1)
        own = lambda x, y: p['l'] - 2 <= x <= p['r'] + 2 and p['t'] - 2 <= y <= p['b'] + 2
        # 2) it may cross at most ONE neighbour part, by <=120px. The exploded stack projects
        #    overlapping part boxes, so a run that starts at the dot (the anchor sits behind a
        #    neighbour by design) and runs <=24px grazes do not count as crossings.
        hits = {}
        for j in ids:
            if j == i:
                continue
            q = (dbg.get(j) or {}).get('part')
            if not q:
                continue
            # a neighbour whose box already holds the dot sits behind the anchor in the
            # exploded stack: the leader leaving it is not a crossing
            if q['l'] + 2 < ax_ < q['r'] - 2 and q['t'] + 2 < ay_ < q['b'] - 2:
                continue
            run, at_dot = 0.0, False
            for k, (x, y) in enumerate(pts):
                inside = (not own(x, y)) and q['l'] + 2 < x < q['r'] - 2 and q['t'] + 2 < y < q['b'] - 2
                if inside:
                    run += px
                    if k == 0:
                        at_dot = True
                else:
                    if run > 24 and not at_dot:
                        hits[j] = hits.get(j, 0) + run
                    run, at_dot = 0.0, False
            if run > 24 and not at_dot:
                hits[j] = hits.get(j, 0) + run
        if hits:
            need(len(hits) <= 1, f"{tag}: leader for {i} crosses {len(hits)} neighbour parts {sorted(hits)}")
            j, run = max(hits.items(), key=lambda kv: kv[1])
            need(run <= 120, f"{tag}: leader for {i} runs {run:.0f}px through part {j} (>120)")
        # 3) it leaves its part outward and never doubles back across the watch interior
        if (dbg.get(i) or {}).get('side') == 'right':
            need(all(x >= ax_ - 1 for x, y in pts), f"{tag}: leader for {i} doubles back into the watch interior")
        else:
            need(all(x <= ax_ + 1 for x, y in pts), f"{tag}: leader for {i} doubles back into the watch interior")
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            a, b = lines.get(ids[i]) or {}, lines.get(ids[j]) or {}
            need(not poly_cross(a.get('pts') or [], b.get('pts') or []),
                 f"{tag}: leaders {ids[i]} / {ids[j]} cross")


def check_no_orphan_dots(need, tag, st):
    """§28b ronde 3: a dot/leader is drawn only while its own label is on."""
    on = {l.get('id') for l in (st.get('labels') or []) if l.get('on')}
    for x in (st.get('lines') or []):
        shown = not (x.get('vis') == 'hidden' or x.get('disp') == 'none' or x.get('gvis') == 'hidden' or x.get('gdisp') == 'none')
        dot_on = (x.get('dotVis') not in ('hidden', 'none', None)) and (x.get('dotOp') or 0) > 0.05
        if x.get('active') or (shown and dot_on):
            need(x.get('id') in on and x.get('active') is True,
                 f"{tag}: leader/dot {x.get('id')} is drawn while its label is off")


def check_idle_lines_hidden(need, tag, st):
    """§28b ronde 2: an inactive leader is hidden instantly (visibility/display none), not just opacity 0."""
    lines = [x for x in (st.get('lines') or [])]
    need(bool(lines), f"{tag}: no leader elements in the layer")
    for x in lines:
        if x.get('active'):
            continue
        need(x.get('vis') == 'hidden' or x.get('disp') == 'none' or x.get('gvis') == 'hidden' or x.get('gdisp') == 'none',
             f"{tag}: leader {x.get('id')} still visible while idle (vis={x.get('vis')} disp={x.get('disp')})")


VPS = ['p375', 'p412', 't768', 'l1024', 'l1280', 'd1440', 'd1920']


def secs(t):
    m = re.fullmatch(r'(\d+):(\d+)\.(\d)', (t or '').strip())
    return int(m.group(1)) * 60 + int(m.group(2)) + int(m.group(3)) / 10 if m else -1.0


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


# §36b ronde 1: the phone wash covers the bottom 60% of the coda stage, so a whole-shot diff was
# diluted to 1.94 by identical field. Both g28 pixel checks measure the frame band instead.
FRAME_BAND = (0.0, 0.40)


def mean_abs_diff(fa, fb, size=(96, 54), band=None):
    """mean |ΔRGB| (0..255) between two shots, downscaled — match-cut check."""
    rs = getattr(Image, 'Resampling', Image).BILINEAR
    a, c = Image.open(fa).convert('RGB'), Image.open(fb).convert('RGB')
    if band:
        ba = (0, int(a.size[1] * band[0]), a.size[0], max(1, int(a.size[1] * band[1])))
        bc = (0, int(c.size[1] * band[0]), c.size[0], max(1, int(c.size[1] * band[1])))
        a, c = a.crop(ba), c.crop(bc)
    a, c = a.resize(size, rs), c.resize(size, rs)
    pa, pc = a.load(), c.load()
    tot = 0
    for y in range(size[1]):
        for x in range(size[0]):
            q, w = pa[x, y], pc[x, y]
            tot += abs(q[0] - w[0]) + abs(q[1] - w[1]) + abs(q[2] - w[2])
    return round(tot / (size[0] * size[1] * 3), 2)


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
            # a second shard's env row adds to the first one, never replaces it
            e = env.get(r['vp'])
            if e:
                e['errs'] = sorted(set(e.get('errs', []) + r.get('errs', [])))
                e['ext'] = sorted(set(e.get('ext', []) + r.get('ext', [])))
                e['woff'] = sorted(set(e.get('woff', []) + r.get('woff', [])))
                e['fonts'] = e.get('fonts') or r.get('fonts', [])
            else:
                env[r['vp']] = r
            continue
        tag = f"{r['vp']} {r['id']}"
        if r['section'] == 'gate':
            g = r.get('gate')

            def need(cond, msg):
                if not cond:
                    viol.append(f"{tag}: {msg}")

            if g == 1:
                for k in ('normal', 'reduced'):
                    x = r.get(k) or {}
                    top, mid, bot, back = x.get('top') or {}, x.get('mid') or {}, x.get('bottom') or {}, x.get('back') or {}
                    need(top.get('coda') is False, f"{k}: is-coda stuck at top")
                    need(bool(mid.get('beat')), f"{k}: no active chapter at mid story")
                    need((mid.get('rail') or {}).get('o', 0) > 0.5 and (mid.get('rail') or {}).get('pe') != 'none',
                         f"{k}: rail hidden or inert in chapter {mid.get('rail')}")
                    need((mid.get('hud') or {}).get('o', 0) > 0.5, f"{k}: hud hidden in chapter {mid.get('hud')}")
                    need(bot.get('coda') is True and bot.get('cta') is True, f"{k}: coda/cta not active at bottom {bot}")
                    need(back.get('coda') is False, f"{k}: is-coda not cleared on scroll back {back}")
            elif g == 2:
                tap, drag = r.get('tap') or {}, r.get('drag') or {}
                need(not r.get('tapErr'), f"rail tap error {r.get('tapErr')}")
                need(tap.get('y', 0) > 1000 and (tap.get('beat') or '').startswith('depth-'), f"rail tap failed {tap}")
                need(abs(drag.get('delta', 0)) > 800 and drag.get('beat'), f"rail drag failed {drag}")
            elif g == 3:
                need(r.get('opened') is True, "index overlay did not open")
                need(not r.get('jumpErr'), f"index jump error {r.get('jumpErr')}")
                need(r.get('open') is False and r.get('ovHidden') is True, "index overlay did not close after jump")
                need(r.get('y', 0) > 5000, f"index jump scrollY {r.get('y')} <= 5000")
                need((r.get('beat') or '').startswith('veil-'), f"index jump beat {r.get('beat')}")
            elif g == 4:
                need(r.get('hasGl') and not r.get('glLost'), f"no usable GL (hasGl={r.get('hasGl')} glLost={r.get('glLost')})")
                need(r.get('dragDiff') is not None and r.get('dragDiff', 0) > 0.5, f"studio drag did not change canvas {r.get('dragDiff')}")
                need((r.get('spots') or 0) >= 1, "no visible studio spots")
                need(r.get('cardOpen') is True and r.get('cardText', 0) > 5, "studio card did not open with text")
                need(r.get('cardClose') is True, "studio card did not close on second click")
                need(r.get('cardEsc') is True, "studio card did not close on Escape")
                need(r.get('cardKey') is True, "studio card did not open on keyboard Enter")
                q = r.get('cardRect') or {}
                vp_w, vp_h = (375, 812) if r['vp'] == 'p375' else (1440, 900)
                need(r.get('cardInView') is True and q.get('l', 0) >= 8 and q.get('t', 0) >= 8
                     and q.get('r', 9999) <= vp_w - 8 and q.get('b', 9999) <= vp_h - 8,
                     f"studio card outside viewport / margin <8px {q}")
            elif g == 6:
                need(r.get('diffDepthBase') is not None and r.get('diffDepthBase', 99) <= 2.0,
                     f"depth canvas changed after origin variant (stale material) diff={r.get('diffDepthBase')}")
                need(r.get('diffOriginPersist') is not None and r.get('diffOriginPersist', 99) <= 2.0,
                     f"origin variant did not persist diff={r.get('diffOriginPersist')}")
                nr = r.get('nonReduced') or {}
                need(nr.get('ariaCurrent') == 'true' and nr.get('ariaPressed') == 'true', f"depth tab aria {nr.get('ariaCurrent')}/{nr.get('ariaPressed')}")
                need('02 — DEPTH' in (nr.get('panel') or ''), "depth panel heading mismatch")
                need('$3,400' in (nr.get('price') or ''), f"depth price {nr.get('price')}")
                need(nr.get('diff') is not None and nr.get('diff', 0) > 0.5, f"non-reduced tab canvas did not change diff={nr.get('diff')}")
            elif g == 7:
                need((r.get('pre') or '').startswith('orbit-'), f"precondition chapter {r.get('pre')}")
                s = r.get('inStudio') or {}
                need(s.get('route') == 'studio' and s.get('pressed') == 'true' and s.get('current') == 'true', f"studio orbit tab not active {s}")
                need('03 — ORBIT' in (s.get('panel') or ''), "studio panel does not show 03 — ORBIT")
                need('$3,600' in (s.get('price') or ''), f"studio orbit price {s.get('price')}")
                b = r.get('back') or {}
                need(b.get('route') == 'showcase' and (b.get('beat') or '').startswith('orbit-'), f"return chapter {b}")
                need(b.get('dy', 9999) <= 300, f"return scroll not at orbit-1 target dy={b.get('dy')}")
                need(b.get('coda') is False, "is-coda stuck after return from studio")
                need(b.get('railOp', 0) > 0.5 and b.get('hudOp', 0) > 0.5, "rail/hud hidden after return")
                need((r.get('split') or {}).get('beat', '').startswith('split-'), f"split round-trip beat {r.get('split')}")
                need(r.get('defStudio') == 'origin', f"fresh studio default {r.get('defStudio')}")
                need((r.get('defBack') or '').startswith('origin-'), f"fresh showcase default {r.get('defBack')}")
            elif g == 8:
                EXP = {'origin': [166, 124, 59], 'depth': [88, 166, 255], 'orbit': [210, 174, 107], 'split': [178, 58, 34], 'veil': [47, 107, 102]}
                items = r.get('items') or []
                need(len(items) == 5, f"accent items {len(items)}")
                for it in items:
                    exp = EXP.get(it.get('id'))
                    got = it.get('accent') or []
                    need(exp is not None and len(got) == 3 and all(abs(got[i] - exp[i]) <= 1 for i in range(3)),
                         f"accent {it.get('id')} = {got}, expected {exp}")
                    need(it.get('kickerContrast', 0) >= MC, f"kicker contrast {it.get('kickerContrast')} < {MC} ({it.get('id')})")
                    hov = it.get('hover') or {}
                    need(hov.get('contrast', 0) >= MC, f"hover primary contrast {hov.get('contrast')} < {MC} ({it.get('id')})")
                sh = r.get('show') or {}
                need(sh.get('theme') == 'veil', f"showcase theme after return {sh.get('theme')}")
                need(sh.get('accent') == EXP['veil'], f"showcase accent {sh.get('accent')} != veil accent")
            elif g == 9:
                need(r.get('flyFwd', 0) >= 1.5, f"fly forward canvas diff {r.get('flyFwd')} < 1.5")
                need(r.get('flyBack', 0) >= 1.5, f"fly back canvas diff {r.get('flyBack')} < 1.5")
                need((r.get('landed') or {}).get('route') == 'studio', f"fly forward landed {r.get('landed')}")
                need((r.get('backLand') or {}).get('route') == 'showcase', f"fly back landed {r.get('backLand')}")
                need(r.get('reducedMs', 9999) < 400, f"reduced transition {r.get('reducedMs')}ms >= 400ms")
                need(r.get('focusOk') is True and (r.get('rFocus') or {}).get('h1') is True, f"reduced focus on destination h1 failed {r.get('rFocus')}")
            elif g == 10:
                if r.get('beatsOnly'):
                    beats = r.get('beats') or []
                    need(len(beats) == 6, f"coda beat probe missing at {r.get('vp')}")
                    bad = [b for b in beats if b.get('n', 9) > 1]
                    need(not bad, f"coda beat text overlap (multiple beats visible): {bad}")
                    need(any(b.get('n') == 1 for b in beats), f"coda beat probe saw no visible beat: {beats}")
                    continue
                n = r.get('normal') or {}
                top, fin, coda, bot, back = n.get('top') or {}, n.get('finale') or {}, n.get('coda') or {}, n.get('bottom') or {}, n.get('back') or {}
                need(top.get('visible') is False and (top.get('opacity', 9) < 0.05 or top.get('visibility') == 'hidden'),
                     f"coda-hud visible at top {top}")
                need(top.get('labelVisible') is False, f"coda-label visible at top {top}")
                need(top.get('visibleOverlapPx', 0) == 0, f"coda-hud overlaps intro at top {top}")
                need(fin.get('visible') is False and (fin.get('opacity', 9) < 0.05 or fin.get('visibility') == 'hidden'),
                     f"coda-hud visible at finale {fin}")
                need(coda.get('visible') is True and coda.get('opacity', 0) > 0.5, f"coda-hud not visible at coda {coda}")
                need(coda.get('readoutOpacity', 0) > 0.5, f"coda-readout not visible at coda {coda}")
                need(bot.get('ctaOn') is True, f"coda-cta not on at bottom {bot}")
                need(bot.get('visible') is True, f"coda-hud not visible at bottom {bot}")
                need(back.get('visible') is False and (back.get('opacity', 9) < 0.05 or back.get('visibility') == 'hidden'),
                     f"coda-hud not hidden after back top {back}")
                red = r.get('reduced') or {}
                rt, rc = red.get('top') or {}, red.get('coda') or {}
                need(rt.get('visible') is False and rt.get('opacity', 9) < 0.05, f"reduced coda-hud visible at top {rt}")
                need(rt.get('ctaInView') is False, f"reduced coda-cta in viewport at top {rt}")
                need(rc.get('visible') is True and rc.get('opacity', 0) > 0.5, f"reduced coda-hud not visible at coda {rc}")
                need((r.get('studio') or {}).get('visible') is False, f"coda-hud visible on /studio {r.get('studio')}")
                need((r.get('atelier') or {}).get('visible') is False, f"coda-hud visible on /atelier {r.get('atelier')}")
                beats = r.get('beats') or []
                need(len(beats) > 0, "coda beat transition probe missing")
                bad = [b for b in beats if b.get('n', 9) > 1]
                need(not bad, f"coda beat text overlap (multiple beats visible): {bad}")
                need(any(b.get('n') == 1 for b in beats), f"coda beat probe saw no visible beat: {beats}")
            elif g == 11:
                need(r.get('bodoni') is True, "Bodoni Moda font not loaded")
                need(r.get('h1Bodoni') is True, f"h1 font-family lacks Bodoni Moda: {r.get('h1Font')}")
                need(r.get('wordmarkSvg') is True and 'MERIDIAN' in (r.get('wordmarkText') or ''),
                     f"wordmark missing monogram/text: svg={r.get('wordmarkSvg')} text={r.get('wordmarkText')}")
                need(not r.get('badHeader') and not r.get('badPoster'),
                     f"old identity text visible header={r.get('badHeader')} poster={r.get('badPoster')}")
                need(r.get('faviconMonogram') is True and r.get('faviconLen', 0) > 60,
                     f"favicon monogram missing len={r.get('faviconLen')}")
                need(len(r.get('themes') or []) >= 10, f"themes audited = {len(r.get('themes') or [])}")
                for t in r.get('themes') or []:
                    need(t.get('fgField', 0) >= MC, f"{t.get('name')}: fg/field contrast {t.get('fgField')} < {MC}")
                    need(t.get('accentOn', 0) >= MC, f"{t.get('name')}: accentOn/accent contrast {t.get('accentOn')} < {MC}")
                    need(t.get('accentTextField', 0) >= MC, f"{t.get('name')}: accent-text/field contrast {t.get('accentTextField')} < {MC}")
                need(not r.get('orange'), f"old neon orange remains in shipped/source: {r.get('orange')[:6]}")
            elif g == 12:
                need_len = 32 if r['vp'] in MOBILE_VPS else 48
                at = r.get('atelier') or {}
                for key in ('at02', 'at04'):
                    st = at.get(key) or {}
                    need(1 <= st.get('count', 0) <= 2, f"{key}: active callout count {st.get('count')}")
                    need(at.get(key + 'Overlap', 0) <= VG, f"{key}: callout overlaps copy/HUD {at.get(key + 'Overlap')}% > {VG}%")
                    need(at.get(key + 'Inside') is True, f"{key}: callout outside viewport")
                    for l in (st.get('labels') or []):
                        if l.get('on'):
                            need(l.get('op', 0) > 0.8, f"{key}: callout opacity {l.get('op')}")
                            need(l.get('pe') == 'none', f"{key}: callout captures pointer {l.get('pe')}")
                need(at.get('at02Paths', 0) >= 1 and at.get('at04Paths', 0) >= 1,
                     f"atelier leader path missing 02={at.get('at02Paths')} 04={at.get('at04Paths')}")
                need((at.get('at03') or {}).get('count') == 1, f"atelier chapter 03 callout count {(at.get('at03') or {}).get('count')}")
                a3on = [l for l in ((at.get('at03') or {}).get('labels') or []) if l.get('on')]
                need(bool(a3on) and a3on[0].get('id') == '03', f"atelier chapter 03 label {[l.get('id') for l in a3on]}")
                need(all(l.get('op', 0) > 0.8 and l.get('pe') == 'none' for l in a3on), "atelier chapter 03 callout opacity/pointer")
                need(at.get('at03Overlap', 0) <= VG, f"atelier chapter 03 callout overlaps copy/HUD {at.get('at03Overlap')}% > {VG}%")
                need(at.get('at03Inside') is True, "atelier chapter 03 callout outside viewport")
                need(at.get('at03Paths', 0) >= 1, f"atelier chapter 03 leader path missing: {at.get('at03Paths')}")
                for key in ('at02', 'at03', 'at04'):
                    check_callout_geometry(need, f"atelier {key}", at.get(key) or {}, need_len)
                need(not at.get('atStudioLeak'), f"atelier callout leaked on /studio: {at.get('atStudioLeak')}")
                need((r.get('contrast') or 0) >= MC, f"callout label contrast {r.get('contrast')} < {MC}")
                c = r.get('coda') or {}
                c0 = c.get('coda0') or {}
                need(c0.get('count', 0) >= 1, f"coda beat0 callouts missing: {c0.get('count')}")
                if c.get('mobile'):
                    need(c0.get('count', 0) <= 2, f"coda mobile callouts {c0.get('count')} > 2")
                else:
                    need(c0.get('count', 0) == 4, f"coda desktop callouts {c0.get('count')} != 4")
                need(c.get('paths', 0) >= 1, f"coda leader path missing: {c.get('paths')}")
                need(c.get('coda0Overlap', 0) <= VG, f"coda callout overlaps copy/HUD/CTA {c.get('coda0Overlap')}% > {VG}%")
                labs0 = check_callout_geometry(need, 'coda beat0', c0, need_len)
                check_coda_leaders(need, c0, c.get('coda0Dbg') or {}, bool(c.get('mobile')))
                check_idle_lines_hidden(need, 'coda beat0', c0)
                check_no_orphan_dots(need, 'coda beat0', c0)
                vis0 = [l for l in labs0 if l.get('op', 0) > 0.8 and l.get('inVp') and l.get('hit')]
                need_vis0 = 2 if c.get('mobile') else 4
                need(len(vis0) == need_vis0,
                     f"coda beat0 visible labels {len(vis0)} != {need_vis0} (opacity+in-viewport+elementFromPoint)")
                for key in ('coda1', 'codaBottom', 'codaTop', 'codaFinale', 'codaBack', 'rTop', 'rB1'):
                    need((c.get(key) or {}).get('count') == 0, f"coda callout visible at {key}: {(c.get(key) or {}).get('count')}")
                need(not c.get('codaStudioLeak'), f"coda callout leaked on /studio: {c.get('codaStudioLeak')}")
                need(not c.get('codaAtelierLeak'), f"coda callout leaked on /atelier: {c.get('codaAtelierLeak')}")
                for key in ('coda1', 'coda2', 'coda3', 'codaBottom', 'codaTop', 'codaFinale', 'codaBack', 'rTop', 'rB1'):
                    check_idle_lines_hidden(need, f"coda {key}", c.get(key) or {})
                rb0 = c.get('rB0') or {}
                need(rb0.get('count', 0) >= 1, f"reduced coda beat0 callout missing: {rb0.get('count')}")
                need(all(l.get('op', 0) > 0.8 for l in (rb0.get('labels') or []) if l.get('on')), "reduced coda callout opacity")
                rlines = [l for l in (rb0.get('lines') or []) if l.get('active')]
                need(any(l.get('len', 0) > 0 for l in rlines), "reduced coda leader path missing")
                check_callout_geometry(need, 'coda reduced', rb0, need_len)
                need(all(str(l.get('dash')).strip() in ('0px', '0') for l in rlines), "reduced coda leader still animating")
                sc = r.get('showcase') or {}
                for x in (sc.get('show') or []):
                    need(x.get('count', 9) <= 1, f"showcase {x.get('id')}: callout count {x.get('count')} > 1")
                    if x.get('count') == 1:
                        need(x.get('overlap', 0) <= VG, f"showcase {x.get('id')}: callout overlaps copy/HUD/rail {x.get('overlap')}%")
                        need(x.get('inside') is True, f"showcase {x.get('id')}: callout outside viewport")
                        need(any(l.get('len', 0) > 0 for l in (x.get('lines') or [])), f"showcase {x.get('id')}: leader path missing")
                        need(x.get('pointer') == 'none', f"showcase {x.get('id')}: callout captures pointer {x.get('pointer')}")
                        need(x.get('opMin', 0) > 0.8, f"showcase {x.get('id')}: callout opacity {x.get('opMin')}")
                        if x.get('id') == 'origin-3' and r['vp'] == 'd1440':
                            need(x.get('gapCopy') is not None, "showcase origin-3: heading box missing")
                            need((x.get('gapCopy') or 0) >= 24,
                                 f"showcase origin-3: label only {x.get('gapCopy')}px from the heading block (<24)")
                        check_callout_geometry(need, f"showcase {x.get('id')}", x, need_len)
                    elif r['vp'] == 'd1440':
                        need(False, f"showcase {x.get('id')}: no callout on desktop")
                for z in (sc.get('zero') or []):
                    need(z.get('count') == 0, f"showcase callout visible at {z.get('id')}: {z.get('count')}")
                st = r.get('studio') or {}
                fo = st.get('focus') or {}
                need(fo.get('focus') == 'dial' and fo.get('isFocus') and fo.get('card') and fo.get('dragFocus'),
                     f"studio focus state missing: {fo}")
                need(st.get('diff', 0) > 0.5, f"studio focus canvas diff {st.get('diff')} <= 0.5")
                esc = st.get('esc') or {}
                need(esc.get('focus') is None and esc.get('card') is False, f"studio focus not cleared by Esc: {esc}")
                tog = st.get('toggle') or {}
                need(tog.get('focus') is None and tog.get('card') is False, f"studio focus not cleared by re-click: {tog}")
                red = st.get('reduced') or {}
                need((red.get('focus') or {}).get('focus') == 'dial', f"studio reduced focus state missing: {red.get('focus')}")
                need(red.get('diff', 0) > 0.5, f"studio reduced focus canvas diff {red.get('diff')} <= 0.5")
            elif g == 13:
                live = r.get('live') or {}
                txt = (live.get('text') or '').strip()
                need(re.fullmatch(r'\d\d:\d\d:\d\d', txt) is not None, f"live clock text {txt!r}")

                def hms(t):
                    m = re.fullmatch(r'(\d\d):(\d\d):(\d\d)', (t or '').strip())
                    return int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]) if m else -10 ** 9
                base, v0 = 10 * 3600 + 9 * 60 + 30, hms(txt)
                need(0 <= v0 - base <= 20, f"live clock did not start from ?clock=10:09:30 (got {txt!r})")
                d = hms(live.get('text2')) - v0
                el = (live.get('ms') or 0) / 1000
                need(d >= 1 and abs(d - el) <= 1.5,
                     f"live clock not ticking: {txt!r} -> {live.get('text2')!r} over {el:.1f}s")
                line = live.get('line') or ''
                need('LOCAL TIME' in line and '6 BEATS/S' in line, f"live readout copy {line!r}")
                need(live.get('sw', 0) <= live.get('cw', 1), f"live readout overflows {live.get('sw')}>{live.get('cw')}")
                s = r.get('split') or {}
                c = s.get('ctrls') or {}
                need(c.get('shown') is True, "chronograph controls hidden on Split")
                for k in ('start', 'stop', 'reset'):
                    b = c.get(k) or {}
                    need(b.get('vis') is True, f"chrono {k} not visible {b}")
                    need(b.get('w', 0) >= 44 and b.get('h', 0) >= 44, f"chrono {k} target below 44px {b}")
                need(c.get('sw', 0) <= c.get('cw', 1), f"split view overflows {c.get('sw')}>{c.get('cw')}")
                need(secs(s.get('run1')) > 0.1, f"chrono readout did not advance: {s.get('run1')!r}")
                need(s.get('frozen') is True, f"chrono kept running after Stop: {s.get('stop1')!r} -> {s.get('stop2')!r}")
                need(s.get('reset') == '00:00.0', f"chrono Reset readout {s.get('reset')!r}")
                need(secs(s.get('kbRun')) > 0.05, f"Enter did not start the chronograph {s.get('kbRun')!r}")
                need(s.get('kbReset') == '00:00.0', f"Space did not reset the chronograph {s.get('kbReset')!r}")
                o = r.get('origin') or {}
                need(o.get('hidden') is True and o.get('visibleBtn') is False, f"chrono controls leaked onto Origin {o}")
                # §30 ronde 2 (P0-1): the live HUD line must not print on top of the hero copy
                hb = r.get('hud') or {}
                need(hb.get('live') and hb.get('tool'), f"studio HUD not measured {hb}")
                need(hb.get('sw', 0) <= hb.get('cw', 1), f"studio HUD overflows {hb.get('sw')}>{hb.get('cw')}")
                for k in ('kicker', 'title', 'sub'):
                    q = hb.get(k)
                    if not q and k == 'sub':
                        continue  # hidden on phones (display:none below the mobile breakpoint)
                    need(bool(q), f"studio hero {k} missing")
                    if q and hb.get('live') and hb.get('tool'):
                        need(rect_ov(hb['live'], q) == 0,
                             f"studio live time overlaps the hero {k} {rect_ov(hb['live'], q)}%")
                        need(rect_ov(hb['tool'], q) == 0,
                             f"studio loupe button overlaps the hero {k} {rect_ov(hb['tool'], q)}%")
                # §30 ronde 2 (P0-3): Orbit's dome covers the viewport — the page takes its night theme
                th = r.get('theme') or {}
                need(th.get('model') == 'orbit', f"orbit tab not active for the theme probe {th.get('model')}")
                bg_l = th.get('bgLum')
                need(bg_l is not None and bg_l < 0.08,
                     f"Orbit studio kept the paper field ({th.get('bodyBg')})")
                crs = th.get('cr') or {}
                for k in ('title', 'kicker', 'sub', 'live', 'tool', 'opt', 'price'):
                    need((crs.get(k) or 0) >= MC, f"Orbit studio contrast {k} {crs.get(k)} < {MC}")
            elif g == 14:
                on = r.get('on') or {}
                need(on.get('attr') == 'on', f"data-loupe not 'on' after toggle ({on.get('attr')})")
                need(on.get('pressed') == 'true', f"loupe toggle aria-pressed {on.get('pressed')}")
                need(on.get('hidden') is False, "loupe lens stayed hidden")
                rr, vr = on.get('rect') or {}, on.get('vrect') or {}
                need(rr.get('w', 0) >= 140 and rr.get('h', 0) >= 140, f"loupe lens size {rr}")
                need(vr and rr.get('l', 0) >= vr.get('l', 0) - 1 and rr.get('r', 0) <= vr.get('r', 0) + 1
                     and rr.get('t', 0) >= vr.get('t', 0) - 1 and rr.get('b', 0) <= vr.get('b', 0) + 1,
                     f"loupe lens outside the viewer {rr} vs {vr}")
                need(on.get('hint') == 'MOVE LOUPE \u00b7 ESC TO CLOSE', f"loupe hint {on.get('hint')!r}")
                p1, p2 = r.get('pix1') or {}, r.get('pix2') or {}
                need(p1.get('lit', 0) > 500, f"loupe canvas is blank (lit={p1.get('lit')})")
                # §30 ronde 2 (P0-2): the lens must show the magnified watch on the page field
                npx = p1.get('N') or 0
                need(npx > 0 and p1.get('opq', 0) >= 0.6 * npx,
                     f"loupe lens circle not painted (opq={p1.get('opq')}/{npx})")
                dm = p1.get('dom')
                need(dm is not None and dm <= 0.85, f"loupe lens is a flat fill (dominant {dm})")
                need(p1.get('edge', 0) >= 0.02, f"loupe lens shows no watch detail (edge {p1.get('edge')})")
                need(p1.get('sum') != p2.get('sum'), "loupe canvas did not follow the pointer")
                need(r.get('midDragging') is False, "viewer flagged is-dragging while the loupe was open")
                need(r.get('dragSpots') == 0, f"watch rotated during a loupe drag ({r.get('dragSpots')} spots moved)")
                need(r.get('afterDrag') != r.get('movedLens'), f"loupe lens did not follow the drag {r.get('movedLens')} -> {r.get('afterDrag')}")
                bk, ak = r.get('beforeKey') or [0, 0], r.get('afterKey') or [0, 0]
                need(abs(ak[0] - bk[0]) >= 30, f"arrow keys did not pan the lens {bk} -> {ak}")
                off = r.get('off') or {}
                need(off.get('attr') == 'off' and off.get('hidden') is True and off.get('pressed') == 'false',
                     f"Esc did not close the loupe {off}")
                need(off.get('hint') == 'DRAG TO TURN \u00b7 ARROW KEYS TO NUDGE', f"hint not restored {off.get('hint')!r}")
                need(r.get('closeSpots', 0) > 0, "watch did not rotate again after closing the loupe")
                need((r.get('afterTab') or {}).get('attr') == 'off', f"model tab change left the loupe open {r.get('afterTab')}")
                ar = r.get('afterRoute') or {}
                need(ar.get('attr') in (None, 'off') and ar.get('hidden') is True, f"route change left the loupe open {ar}")
                rd = r.get('reduced') or {}
                need(rd.get('attr') == 'on' and rd.get('hidden') is False, f"reduced-motion loupe did not open {rd}")
                td = (rd.get('transition') or '0s').split(',')[0].strip()
                need(td.endswith('s') and float(td[:-1]) <= 0.02, f"reduced-motion loupe still transitions ({rd.get('transition')})")
            elif g == 15:
                deep = r.get('deep') or {}
                need(deep.get('tab') == 'orbit', f"deep link active tab {deep.get('tab')}")
                need(set(deep.get('pressed') or []) == {'case=rose', 'dial=green', 'strap=cognac'},
                     f"deep link option state {deep.get('pressed')}")
                need('$4,050' in (deep.get('price') or ''), f"deep link price {deep.get('price')!r}")
                def rgbof(c):
                    c = (c or '').strip().lower()
                    m = re.fullmatch(r'#([0-9a-f]{6})', c)
                    if m:
                        h = m[1]
                        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
                    m = re.match(r'rgba?\(([^)]+)\)', c)
                    if m:
                        return tuple(int(float(x)) for x in re.split(r'[,\s/]+', m[1].strip()) if x)[:3]
                    return None
                need(rgbof(deep.get('accent')) is not None and rgbof(deep.get('accent')) == rgbof(r.get('orbitAccent')),
                     f"Studio accent {deep.get('accent')} != orbit {r.get('orbitAccent')}")
                need(deep.get('search') == '?model=orbit&case=rose&dial=green&strap=cognac',
                     f"deep link query became {deep.get('search')!r}")
                need(deep.get('sw', 0) <= deep.get('cw', 1), f"studio deep link overflows {deep.get('sw')}>{deep.get('cw')}")
                chd = r.get('changed') or {}
                need(chd.get('kept') is True and 'dial=midnight' in (chd.get('search') or ''),
                     f"option change did not replaceState in place {chd}")
                need('clock=' not in (chd.get('search') or ''), f"share URL leaked clock: {chd.get('search')!r}")
                need('dial=midnight' in ((r.get('reloaded') or {}).get('pressed') or []),
                     f"reload lost the Studio state {(r.get('reloaded') or {}).get('pressed')}")
                cp = r.get('copy') or {}
                need(cp.get('status') == 'Link copied', f"copy status {cp.get('status')!r}")
                need(cp.get('btnH', 0) >= 44, f"copy button height {cp.get('btnH')} < 44")
                clip = cp.get('clip') or ''
                need('/studio?' in clip and 'model=orbit' in clip and 'dial=midnight' in clip and 'clock=' not in clip,
                     f"clipboard url {clip!r}")
                need(r.get('copyReset') == '', f"copy status did not reset: {r.get('copyReset')!r}")
                need(r.get('routeKey') != 'lost', f"internal /studio link fell to {r.get('routeKey')}")
                need((r.get('arrived') or {}).get('tab') == 'veil', f"internal deep link state {r.get('arrived')}")
                need(r.get('back') == 'showcase', f"back landed on {r.get('back')}")
                fw = r.get('forward') or {}
                need(fw.get('tab') == 'veil' and fw.get('search') == '?model=veil', f"forward did not restore Studio {fw}")
                s3 = r.get('split3') or {}
                need('split-3' in (s3.get('active') or []), f"showcase deep link active={s3.get('active')}")
                need(s3.get('hud') is True, f"coda hud leaked on showcase deep link ({s3.get('hud')})")
                need(s3.get('sw', 0) <= s3.get('cw', 1), f"showcase deep link overflows {s3.get('sw')}>{s3.get('cw')}")
                need('veil-1' in ((r.get('veil') or {}).get('active') or []), f"showcase veil deep link active={(r.get('veil') or {}).get('active')}")
                bd = r.get('bad') or {}
                need(bd.get('route') == 'showcase' and bd.get('sw', 0) <= bd.get('cw', 1),
                     f"invalid showcase query broke the page {bd}")
            elif g == 16:
                # §30 craft: quality tier, non-empty WebGL, scene budgets, macro shots
                need(r.get('quality') in ('high', 'medium', 'low'), f"quality tier attr {r.get('quality')!r}")
                need(r.get('gl') is True, "Studio WebGL canvas missing")
                ov = r.get('overflow') or {}
                need(ov.get('sw', 0) <= ov.get('cw', 1), f"Studio overflows {ov}")
                mods = r.get('models') or []
                got = {m.get('id') for m in mods}
                want = {'origin', 'depth', 'orbit', 'split', 'veil'} if r.get('vp') == 'd1440' else {'origin'}
                need(want <= got, f"craft models missing {sorted(want - got)}")
                for m in mods:
                    need(0 < m.get('meshes', 0) < 220, f"{m.get('id')} mesh budget {m.get('meshes')}")
                    need(0 < m.get('tris', 0) < 180000, f"{m.get('id')} triangle budget {m.get('tris')}")
                    need(m.get('textures', 0) >= 8, f"{m.get('id')} textures {m.get('textures')}")
                    need((m.get('lit') or {}).get('lit', 0) > 2000, f"{m.get('id')} canvas blank {m.get('lit')}")
                want_shots = ({'d1440-craft-origin.jpg', 'd1440-craft-depth.jpg', 'd1440-craft-orbit.jpg',
                               'd1440-craft-split.jpg', 'd1440-craft-veil.jpg', 'd1440-craft-coda.jpg',
                               'd1440-craft-at02.jpg'} if r.get('vp') == 'd1440' else {'p375-craft-origin.jpg'})
                need(want_shots <= set(r.get('shots') or []),
                     f"craft macro shots missing {sorted(want_shots - set(r.get('shots') or []))}")
                if r.get('vp') == 'd1440':
                    # §30 ronde 2: the craft "coda" shot must show Coda beat 0 with its four callouts
                    # (a plain jump from page top landed in the Origin chapter and shot its labels)
                    cd = r.get('coda') or {}
                    need(cd.get('ok') is True, f"craft coda shot never reached beat 0 with 4 labels {cd.get('ids')}")
                    need(cd.get('count') == 4, f"craft coda shot shows {cd.get('count')} coda labels")
                    need(cd.get('lines') == 4, f"craft coda shot shows {cd.get('lines')} active coda leaders")
                    need(set(cd.get('ids') or []) == {'coda-case', 'coda-cal', 'coda-dial', 'coda-crystal'},
                         f"craft coda shot label ids {cd.get('ids')}")
            elif g == 17:
                # §31 Pod A: Compare dialog, Fit guide, printable Dossier
                c = r.get('compare') or {}
                btn = c.get('btn') or {}
                need(btn.get('w', 0) >= 44 and btn.get('h', 0) >= 44, f"compare trigger too small {btn}")
                need(c.get('haspopup') == 'dialog', f"compare trigger aria-haspopup {c.get('haspopup')!r}")
                op = c.get('open') or {}
                need(op.get('hidden') is False, "compare dialog stayed hidden")
                need(op.get('role') == 'dialog' and op.get('modal') == 'true', f"compare dialog a11y {op.get('role')}/{op.get('modal')}")
                need(op.get('hasModal') is True, "html.has-modal not set while compare is open")
                need(op.get('z', 0) >= 7, f"compare dialog z-index {op.get('z')} not above the callout layer")
                need(op.get('focused') is True, "focus did not move into the compare dialog")
                f = c.get('filled') or {}
                need(f.get('on') == 3 and f.get('cards') == 3, f"compare picks/cards {f.get('on')}/{f.get('cards')}, expected 3/3")
                need(f.get('rows') == 11, f"compare table rows {f.get('rows')}, expected 11 (all but price)")
                need(f.get('links') == 3, f"compare Open-in-Studio links {f.get('links')}")
                need(f.get('fourthDisabled') is True, "a fourth pick was still allowed")
                need('3 of 3' in (f.get('hint') or ''), f"compare hint {f.get('hint')!r}")
                need(f.get('docOverflow', 1) <= 0, f"compare page overflow {f.get('docOverflow')}")
                need('Bodoni Moda' in (f.get('cardNameFont') or ''), f"compare card name font {f.get('cardNameFont')!r}")
                cl = c.get('closed') or {}
                need(cl.get('hidden') is True and cl.get('hasModal') is False, f"Esc did not close compare cleanly {cl}")
                ft = r.get('fit') or {}
                need(ft.get('expanded') == 'true' and ft.get('bodyHidden') is False, "fit guide did not expand")
                need(ft.get('value') == '20', f"fit slider value {ft.get('value')}")
                need(re.match(r'^WRIST 20 CM \u00b7 \d+ MM CASE \u00b7 (BALANCED|OVERSIZED|PETITE)$', ft.get('readout') or '') is not None,
                     f"fit readout {ft.get('readout')!r}")
                need(ft.get('range') == {'min': '13', 'max': '21'}, f"fit slider range {ft.get('range')}")
                need(ft.get('category') in ('balanced', 'oversized', 'petite'), f"fit category {ft.get('category')!r}")
                need(ft.get('inside') is True, "fit readout spills out of the studio panel")
                need(ft.get('tap', 0) >= 44, f"fit toggle tap target {ft.get('tap')}")
                need(bool(ft.get('note')), "fit verdict note is empty")
                need(ft.get('afterModel') and ft.get('afterModel') != ft.get('readout') and '44 MM CASE' in ft.get('afterModel', ''),
                     f"fit readout did not follow the model change: {ft.get('afterModel')!r}")
                d = r.get('dossier') or {}
                need(d.get('trayOpen') is True, "Adding to tray did not open the tray")
                od = d.get('open') or {}
                need(od.get('hidden') is False and od.get('role') == 'dialog', "dossier dialog did not open")
                need(od.get('hasModal') is True and od.get('trayOpen') is False, f"dossier/tray state {od.get('hasModal')}/{od.get('trayOpen')}")
                need(re.match(r'MER-[0-9A-HJ-NP-Z]{4}', od.get('ref') or '') is not None, f"dossier reference {od.get('ref')!r}")
                txt = od.get('text') or ''
                need(any(n in txt for n in ('Origin', 'Depth', 'Orbit', 'Split', 'Veil')) and 'Subtotal' in txt and 'fictional' in txt.lower(),
                     f"dossier sheet content incomplete: {txt[:140]!r}")
                need(od.get('printBtn') is True and od.get('printTap', 0) >= 44, f"dossier print button {od.get('printBtn')}/{od.get('printTap')}")
                need((d.get('printed') or 0) >= 1, f"Print dossier did not call window.print (calls={d.get('printed')})")
                pp = d.get('paper') or {}
                need(pp.get('head') == 'hidden' and pp.get('canvas') == 'hidden' and pp.get('tray') == 'hidden',
                     f"print media still shows chrome {pp}")
                need(pp.get('sheet') == 'shown', f"dossier sheet hidden in print media {pp}")
                chr_ = pp.get('chrome') or {}
                need(all(v == 'hidden' for v in chr_.values()) and len(chr_) >= 9,
                     f"print media still paints studio chrome: { {k: v for k, v in chr_.items() if v != 'hidden'} }")
                need(pp.get('sheetTop') is not None and pp.get('sheetTop') < (pp.get('innerH') or 0) and (pp.get('sheetH') or 0) > 0,
                     f"dossier sheet not on print page 1: top={pp.get('sheetTop')} h={pp.get('sheetH')} vh={pp.get('innerH')}")
                shots = set(r.get('shots') or [])
                want = {'d1440-compare-full.jpg', 'd1440-studio-fit-full.jpg', 'd1440-dossier-print.jpg'} if r.get('vp') == 'd1440' else {'p375-compare-full.jpg'}
                need(want <= shots, f"sell shots missing {sorted(want - shots)}")
            elif g == 18:
                # §31 Pod B: /maison route + launch metadata
                p = r.get('page') or {}
                need('Maison' in (p.get('title') or ''), f"maison title {p.get('title')!r}")
                need(p.get('viewShown') is True, "the maison view is not shown at /maison")
                need(len(p.get('h1') or '') > 5, f"maison h1 {p.get('h1')!r}")
                need(p.get('cards') == 5, f"maison calibre cards {p.get('cards')}, expected 5")
                ids = p.get('cardIds') or []
                need(all(re.match(r'^/\?model=(origin|depth|orbit|split|veil)$', x or '') for x in ids) and len(set(ids)) == 5,
                     f"maison card links {ids}")
                ct = p.get('cardText') or ''
                for name, price in (('Origin', '$2,850'), ('Depth', '$3,400'), ('Orbit', '$3,600'), ('Split', '$4,950'), ('Veil', '$5,800')):
                    need(name in ct and price in ct, f"maison card missing {name} {price}")
                need('M-01' in ct and 'M-05' in ct, f"maison cards missing calibres: {ct[:160]!r}")
                need(p.get('steps') == 4, f"maison steps {p.get('steps')}, expected 4")
                col = (p.get('colophon') or '').upper()
                need('BODONI' in col and 'IBM PLEX MONO' in col, f"maison colophon {col[:120]!r}")
                need(p.get('current') == 'page', f"footer Maison aria-current {p.get('current')!r}")
                need(p.get('overflow', 1) <= 0, f"maison horizontal overflow {p.get('overflow')}")
                need(p.get('trayPanel') == 'hidden', f"tray panel paints on /maison: {p.get('trayPanel')!r}")
                m = r.get('meta') or {}
                need(m.get('canonical') == 'https://meridian.example/maison', f"canonical {m.get('canonical')!r}")
                need(m.get('ogUrl') == 'https://meridian.example/maison', f"og:url {m.get('ogUrl')!r}")
                need((m.get('ogImage') or '').endswith('/og-maison.jpg'), f"og:image {m.get('ogImage')!r}")
                need(m.get('ogType') == 'website', f"og:type {m.get('ogType')!r}")
                need(m.get('twitter') == 'summary_large_image', f"twitter:card {m.get('twitter')!r}")
                need(m.get('manifestHref') == '/site.webmanifest' and m.get('touchHref') == '/apple-touch-icon.png',
                     f"icon links {m.get('manifestHref')}/{m.get('touchHref')}")
                og, touch = m.get('og') or {}, m.get('touch') or {}
                need(og.get('ok') is True and og.get('w') == 1200 and og.get('h') == 630, f"og.jpg {og}")
                need(touch.get('ok') is True and touch.get('w') == 180 and touch.get('h') == 180, f"apple-touch-icon {touch}")
                i192, i512 = m.get('icon192') or {}, m.get('icon512') or {}
                need(i192.get('w') == 192 and i512.get('w') == 512, f"manifest icons {i192}/{i512}")
                mf = m.get('manifest') or {}
                need(mf.get('theme_color') == '#EFEAE0' and len(mf.get('icons') or []) >= 2, f"manifest {mf}")
                ro, sm = m.get('robots') or {}, m.get('sitemap') or {}
                need(ro.get('ok') is True and 'Sitemap: https://meridian.example/sitemap.xml' in (ro.get('text') or ''), f"robots.txt {ro}")
                need(sm.get('ok') is True and all(x in (sm.get('text') or '') for x in ('https://meridian.example/', '/studio', '/atelier', '/maison')),
                     f"sitemap.xml {sm}")
                ld = m.get('ld') or {}
                need(ld.get('org') is True, f"JSON-LD Organization {ld}")
                need(ld.get('items') == 5 and ld.get('products') == 5, f"JSON-LD ItemList {ld}")
                need(sorted(ld.get('skus') or []) == ['M-01', 'M-02', 'M-03', 'M-04', 'M-05'], f"JSON-LD skus {ld.get('skus')}")
                tc = r.get('themeColors') or []
                need(len(tc) == 4, f"theme-color samples {len(tc)}")
                by_path = {x.get('path'): (x.get('color') or '').upper() for x in tc}
                need(by_path.get('/') == '#EFEAE0' and by_path.get('/atelier') == '#E9E2D2' and by_path.get('/maison') == '#EFEAE0',
                     f"per-route theme-color {by_path}")
                need(any('Maison' in (x.get('title') or '') for x in tc if x.get('path') == '/maison'), "maison route title not set")
                need(f"{r.get('vp')}-maison-full.jpg" in set(r.get('shots') or []), "maison full screenshot missing")
            elif g == 19:
                # §31 Pod C: adaptive tier, shortcuts, live region, contrast, zoom
                t = r.get('tier') or {}
                need(t.get('attr') in ('high', 'medium', 'low'), f"quality tier attr {t.get('attr')!r}")
                need(t.get('quality') == t.get('attr'), f"quality tier mismatch attr={t.get('attr')} stats={t.get('quality')}")
                pr = t.get('pixelRatio') or 0
                need(pr in (1, 1.5, 2), f"pixel ratio {pr}")
                cv = t.get('canvas') or {}
                if cv:
                    need(abs(cv.get('cw', 0) * pr - cv.get('w', 0)) <= 2, f"canvas backing store {cv.get('w')} != {cv.get('cw')} * {pr}")
                keys = r.get('keys') or []
                need(len(keys) == 2, f"shortcut samples {len(keys)}")
                need(keys[0].get('model') == 'orbit', f"'3' selected {keys[0].get('model')}, expected orbit")
                need('Orbit' in (keys[0].get('live') or ''), f"live region after '3': {keys[0].get('live')!r}")
                need(keys[1].get('model') == 'split', f"ArrowRight selected {keys[1].get('model')}, expected split")
                need('Split' in (keys[1].get('live') or ''), f"live region after ArrowRight: {keys[1].get('live')!r}")
                ks = r.get('keysSheet') or {}
                need(ks.get('exists') is True and ks.get('hidden') is False, "? did not open the shortcuts sheet")
                need(ks.get('role') == 'dialog' and ks.get('modal') == 'true' and ks.get('items', 0) >= 4, f"shortcuts sheet {ks}")
                need(ks.get('closed') is True, "Esc did not close the shortcuts sheet")
                fo = r.get('forced') or {}
                need(fo.get('mq') is True and fo.get('btnVisible') is True, f"forced-colors state {fo}")
                co = r.get('contrast') or {}
                need(co.get('bodyOverflow', 1) <= 0, f"prefers-contrast overflow {co}")
                if r.get('vp') == 'd1440':
                    z = r.get('zoom200') or {}
                    need(z.get('sw', 0) <= z.get('cw', 1) + 1, f"200% zoom horizontal overflow {z}")
            elif g == 20:
                # §32 vitrine: mechanical scrub, exploded, Collection Index, finale, meta, reduced
                mech = r.get('mech') or {}
                d2l, d2h = mech.get('depth2lo') or {}, mech.get('depth2hi') or {}
                need(d2l.get('active') == 'depth-2' and d2h.get('active') == 'depth-2',
                     f"depth-2 active {d2l.get('active')}/{d2h.get('active')}")
                ml, mh = d2l.get('mech') or {}, d2h.get('mech') or {}
                cl, chh = ml.get('bezelClicks'), mh.get('bezelClicks')
                need(isinstance(cl, int) and isinstance(chh, int) and 0 <= cl < chh <= 60,
                     f"Depth bezel clicks {cl}→{chh}")
                ro = d2h.get('readout') or ''
                mm = re.fullmatch(r'BEZEL (\d{3})°', ro)
                need(mm is not None, f"BEZEL readout {ro!r}")
                if mm:
                    need(abs(int(mm.group(1)) - chh * 2) <= 2, f"BEZEL readout {ro!r} != clicks {chh}×2°")
                need(d2h.get('ch') == 'CH 02 / 04', f"HUD chapter {d2h.get('ch')!r}")
                need(d2h.get('sw', 1) <= d2h.get('cw', 0) + 1, f"showcase overflow {d2h.get('sw')}>{d2h.get('cw')}")
                d3l, d3h = mech.get('depth3lo') or {}, mech.get('depth3hi') or {}
                need(d3l.get('active') == 'depth-3' and d3h.get('active') == 'depth-3',
                     f"depth-3 active {d3l.get('active')}/{d3h.get('active')}")
                m3l, m3h = d3l.get('mech') or {}, d3h.get('mech') or {}
                need((m3l.get('lume') or 0) < (m3h.get('lume') or 0), f"Depth lume {m3l.get('lume')}→{m3h.get('lume')}")
                need((m3h.get('dark') or 0) > (m3l.get('dark') or 0), f"Depth dark {m3l.get('dark')}→{m3h.get('dark')}")
                o3l, o3h = mech.get('orbit3lo') or {}, mech.get('orbit3hi') or {}
                need(o3l.get('active') == 'orbit-3' and o3h.get('active') == 'orbit-3',
                     f"orbit-3 active {o3l.get('active')}/{o3h.get('active')}")
                mol, moh = o3l.get('mech') or {}, o3h.get('mech') or {}
                ct = moh.get('camTurns') or 0
                need(ct > (mol.get('camTurns') or 0), f"Orbit cam {mol.get('camTurns')}→{ct}")
                need(abs(ct * 59 - round(ct * 59)) < 1e-6, f"Orbit cam {ct} not a 59-tooth step")
                need((moh.get('moonT') or 0) > (mol.get('moonT') or 0), f"Orbit moon {mol.get('moonT')}→{moh.get('moonT')}")
                s3l, s3h = mech.get('split3lo') or {}, mech.get('split3hi') or {}
                need(s3l.get('active') == 'split-3' and s3h.get('active') == 'split-3',
                     f"split-3 active {s3l.get('active')}/{s3h.get('active')}")
                msl, msh = s3l.get('mech') or {}, s3h.get('mech') or {}
                need((msh.get('chrono') or 0) > (msl.get('chrono') or 0), f"Split chrono {msl.get('chrono')}→{msh.get('chrono')}")
                need((msh.get('chrono') or 0) <= 30, f"Split chrono {msh.get('chrono')} past 30 min")
                v3l, v3h = mech.get('veil3lo') or {}, mech.get('veil3hi') or {}
                need(v3l.get('active') == 'veil-3' and v3h.get('active') == 'veil-3',
                     f"veil-3 active {v3l.get('active')}/{v3h.get('active')}")
                mvl, mvh = v3l.get('mech') or {}, v3h.get('mech') or {}
                need((mvh.get('skeleton') or 0) > (mvl.get('skeleton') or 0), f"Veil skeleton {mvl.get('skeleton')}→{mvh.get('skeleton')}")
                need((mvh.get('balanceAmp') or 0) > (mvl.get('balanceAmp') or 0), f"Veil balance {mvl.get('balanceAmp')}→{mvh.get('balanceAmp')}")
                if r.get('vp') == 'd1440':
                    need(r.get('ambient') is True, f"desktop ambient flag {r.get('ambient')!r}")
                # §32.3 exploded origin-3 + callout
                ex = r.get('explode') or {}
                em, ee = ex.get('mid') or {}, ex.get('end') or {}
                need(em.get('active') == 'origin-3' and ee.get('active') == 'origin-3',
                     f"origin-3 active {em.get('active')}/{ee.get('active')}")
                exm, exe = (em.get('mech') or {}).get('explode'), (ee.get('mech') or {}).get('explode')
                need(isinstance(exm, (int, float)) and 0.05 < exm <= 1, f"origin-3 explode mid {exm}")
                need(exe == 0, f"origin-3 explode not re-assembled at end: {exe}")
                co = ex.get('callout') or {}
                need(co.get('exists') is True and co.get('hidden') is False, f"origin-3 callout {co}")
                need('CAL. M-01' in (co.get('text') or '') and '21,600 VPH' in (co.get('text') or ''),
                     f"origin-3 callout text {co.get('text')!r}")
                need(co.get('op', 0) > 0.5 and co.get('w', 0) > 0, f"origin-3 callout not visible {co}")
                need(co.get('inVp') is True, "origin-3 callout outside the viewport")
                need(ee.get('sw', 1) <= ee.get('cw', 0) + 1, f"exploded overflow {ee.get('sw')}>{ee.get('cw')}")
                # §32.5 finale lineup + CTA
                fi = r.get('finale') or {}
                need('finale' in (fi.get('active') or []), f"finale not active: {fi.get('active')}")
                need(fi.get('h2') == 'One house. Five ways to keep time.', f"finale h2 {fi.get('h2')!r}")
                need(fi.get('labelsOk') is True and len(fi.get('labels') or []) == 5,
                     f"finale lineup {fi.get('labels')}")
                for lab in fi.get('labels') or []:
                    need(lab.startswith(tuple(f"{i:02d} " for i in range(1, 6))) and ' — from $' in lab,
                         f"finale label shape {lab!r}")
                cmp_ = fi.get('compare') or {}
                need(cmp_.get('text') == 'Compare the collection', f"finale compare text {cmp_.get('text')!r}")
                need((cmp_.get('rect') or {}).get('h', 0) >= 44, f"finale compare tap {cmp_.get('rect')}")
                need((cmp_.get('rect') or {}).get('inVp') is True, "finale compare outside the viewport")
                stu = fi.get('studio') or {}
                need(stu.get('text') == 'Make it yours' and stu.get('href') == '/studio',
                     f"finale studio CTA {stu.get('text')!r} {stu.get('href')!r}")
                need((stu.get('rect') or {}).get('h', 0) >= 44, f"finale studio tap {stu.get('rect')}")
                need((stu.get('rect') or {}).get('inVp') is True, "finale studio CTA outside the viewport")
                need(fi.get('sw', 1) <= fi.get('cw', 0) + 1, f"finale overflow {fi.get('sw')}>{fi.get('cw')}")
                need((fi.get('compareOpen') or {}).get('hidden') is False, f"finale Compare did not open {fi.get('compareOpen')}")
                need(fi.get('compareClosed') is True, f"finale Compare did not close on Esc {fi.get('compareClosed')}")
                need((fi.get('inactiveOp') or 0) < 0.02,
                     f"finale probe sampled before ghost chapters faded: {fi.get('inactiveOp')}")
                # §32.4 Collection Index + HUD CH
                hud2 = (r.get('hud') or {}).get('orbit2') or {}
                need(hud2.get('active') == 'orbit-2' and hud2.get('ch') == 'CH 02 / 04',
                     f"HUD chapter at orbit-2 {hud2.get('ch')!r}")
                ix = r.get('index') or {}
                need(ix.get('open') is True, "index overlay did not open")
                need(ix.get('items') == 5 and ix.get('ticks') == 20, f"index items/ticks {ix.get('items')}/{ix.get('ticks')}")
                need(ix.get('perItem') == [4, 4, 4, 4, 4], f"index ticks per model {ix.get('perItem')}")
                need(ix.get('activeTicks') == ['orbit-2'], f"index active tick {ix.get('activeTicks')}")
                need(ix.get('current') == ['orbit'] and ix.get('ariaCurrent') == 1,
                     f"index current {ix.get('current')} aria-current {ix.get('ariaCurrent')}")
                rows, exp = ix.get('rows') or [], ix.get('expected') or []
                need(len(rows) == 5 and len(exp) == 5, f"index rows {len(rows)} expected {len(exp)}")
                for i, (rw, ex_) in enumerate(zip(rows, exp)):
                    need(rw.get('id') == ex_.get('id') and rw.get('jump') == str(i),
                         f"index row {i} id/jump {rw.get('id')}/{rw.get('jump')}")
                    need(rw.get('name') == ex_.get('name'), f"index row {rw.get('id')} name {rw.get('name')!r}")
                    need(rw.get('price') == ex_.get('price'), f"index row {rw.get('id')} price {rw.get('price')!r} != {ex_.get('price')!r}")
                    need(rw.get('specs') == ex_.get('specs'), f"index row {rw.get('id')} specs {rw.get('specs')!r}")
                    need(rw.get('studio') == 'Open in Studio' and rw.get('compare') == 'Compare',
                         f"index row {rw.get('id')} CTAs {rw.get('studio')!r}/{rw.get('compare')!r}")
                need(ix.get('sw', 1) <= ix.get('cw', 0) + 1, f"index overflow {ix.get('sw')}>{ix.get('cw')}")
                need(ix.get('docSw', 1) <= ix.get('docCw', 0) + 1, f"index doc overflow {ix.get('docSw')}>{ix.get('docCw')}")
                ae = ix.get('afterEsc') or {}
                need(ae.get('hidden') is True and ae.get('open') is False, f"index Esc {ae}")
                tj = ix.get('tickJump') or {}
                need(tj.get('active') == 'split-3' and tj.get('hud') == 'CH 03 / 04', f"index tick jump {tj}")
                ic = ix.get('compare') or {}
                need(ic.get('cmpOpen') is True and ic.get('indexHidden') is True, f"index Compare {ic}")
                need('split' in (ic.get('picked') or []), f"index Compare picked {ic.get('picked')}")
                ist = ix.get('studio') or {}
                need(ist.get('route') == 'studio' and ist.get('tab') == 'orbit' and ist.get('indexHidden') is True,
                     f"index Open in Studio {ist}")
                # §32.6 per-model meta + og card
                mt = r.get('meta') or {}
                mo, md = mt.get('orbit') or {}, mt.get('def') or {}
                need('Orbit' in (mo.get('title') or '') and 'Orbit' in (mo.get('ogTitle') or ''),
                     f"orbit title {mo.get('title')!r} / {mo.get('ogTitle')!r}")
                need('Orbit' in (mo.get('desc') or '') and (mo.get('ogDesc') or '') == (mo.get('desc') or ''),
                     "orbit description not model-specific")
                need((mo.get('ogImage') or '').endswith('/og-orbit.jpg') and (mo.get('twImage') or '') == (mo.get('ogImage') or ''),
                     f"orbit og:image {mo.get('ogImage')!r} tw {mo.get('twImage')!r}")
                need(mo.get('imgW') == 1200 and mo.get('imgH') == 630, f"og-orbit.jpg {mo.get('imgW')}x{mo.get('imgH')}")
                need('Orbit' not in (md.get('title') or ''), f"default title still model-specific {md.get('title')!r}")
                need((md.get('ogImage') or '').endswith('/og.jpg'), f"default og:image {md.get('ogImage')!r}")
                need(md.get('imgW') == 1200 and md.get('imgH') == 630, f"og.jpg {md.get('imgW')}x{md.get('imgH')}")
                need(md.get('title') != mo.get('title'), "default title equals orbit title")
                # §32.0 reduced motion
                rd = r.get('reduced') or {}
                need(rd.get('mq') is True, "reduced context not detected")
                ro3 = rd.get('origin3') or {}
                need(ro3.get('active') == 'origin-3', f"reduced origin-3 active {ro3.get('active')}")
                need((ro3.get('mech') or {}).get('explode') == 0, f"reduced explode {(ro3.get('mech') or {}).get('explode')}")
                need(ro3.get('ambient') is False, f"reduced ambient {ro3.get('ambient')!r}")
                rc = ro3.get('callout') or {}
                need(rc.get('hidden') is False and rc.get('w', 0) > 0 and rc.get('op', 0) > 0.5,
                     f"reduced origin-3 callout {rc}")
                r2l, r2h = rd.get('depth2lo') or {}, rd.get('depth2hi') or {}
                bl, bh = (r2l.get('mech') or {}).get('bezelClicks'), (r2h.get('mech') or {}).get('bezelClicks')
                need(r2l.get('active') == 'depth-2' and r2h.get('active') == 'depth-2' and bl == bh == 30,
                     f"reduced bezel not static {bl}/{bh}")
                r3_ = rd.get('depth3') or {}
                need(r3_.get('active') == 'depth-3' and (r3_.get('mech') or {}).get('q') == 1,
                     f"reduced depth-3 pose {r3_.get('active')} {(r3_.get('mech') or {}).get('q')}")
                shots = set(r.get('shots') or [])
                if r.get('vp') == 'd1440':
                    for sh in ('d1440-origin-3-exploded-full.jpg', 'd1440-depth-3-lume-full.jpg',
                               'd1440-finale-collection-full.jpg', 'd1440-showcase-index-full.jpg'):
                        need(sh in shots, f"g20 screenshot missing: {sh}")
                else:
                    for sh in ('p375-finale-collection-full.jpg', 'p375-showcase-index-full.jpg'):
                        need(sh in shots, f"g20 screenshot missing: {sh}")
            elif g == 20.5:
                # §31b horology: closed casebacks, real calibres, per-model exploded signature
                vp = r.get('vp')
                tag = f"g20b {vp}"
                mods = r.get('models') or {}
                cal = {
                    'origin': ('solid', False, 'hand-wound', 'back', 'hand-wound-gilt'),
                    'depth': ('solid', True, 'automatic', 'back', 'auto-rotor-300m'),
                    'orbit': ('exhibition', True, 'automatic', 'front', 'moonphase'),
                    'split': ('exhibition', True, 'automatic', 'front', 'column-wheel'),
                    'veil': ('exhibition', True, 'automatic', 'front', 'openworked'),
                }
                must = {
                    'origin': ('explode-cover', 'explode-cover-screws', 'explode-gasket'),
                    'depth': ('explode-cover', 'explode-gasket', 'explode-rotor'),
                    'orbit': ('explode-moonphase',),
                    'split': ('explode-columnwheel', 'explode-pushers'),
                    'veil': ('explode-skeleton', 'explode-balance', 'explode-escapement'),
                }
                texcap = {'origin': 16, 'depth': 19, 'orbit': 19, 'split': 18, 'veil': 17}
                need(set(mods) == set(cal), f"{tag}: models {sorted(mods)}")
                sigs, sils = [], []
                for mid in cal:
                    cbt, rot, rt, kind, sig = cal[mid]
                    mm = mods.get(mid) or {}
                    dw = (mm.get('dial') or {}).get('watch') or {}
                    need(dw != {}, f"{tag} {mid}: no watch stats")
                    need(dw.get('model') == mid, f"{tag} {mid}: model {dw.get('model')}")
                    need(dw.get('caseback') == 'closed', f"{tag} {mid}: caseback not closed at rest {dw.get('caseback')}")
                    need(dw.get('casebackType') == cbt, f"{tag} {mid}: casebackType {dw.get('casebackType')!r}")
                    need(dw.get('rotor') is rot, f"{tag} {mid}: rotor {dw.get('rotor')}")
                    need(dw.get('screws', 0) >= 8, f"{tag} {mid}: screws {dw.get('screws')}")
                    need(dw.get('gears', 0) >= 6, f"{tag} {mid}: gears {dw.get('gears')}")
                    need(dw.get('bridges', 0) >= 2, f"{tag} {mid}: bridges {dw.get('bridges')}")
                    need(dw.get('jewels', 0) >= 10, f"{tag} {mid}: jewels {dw.get('jewels')}")
                    need(dw.get('tris', 10 ** 9) <= 90000, f"{tag} {mid}: tris {dw.get('tris')}")
                    lv = dw.get('living') or {}
                    need(0 < (lv.get('balanceAmp') or 0) <= 1, f"{tag} {mid}: balanceAmp {lv.get('balanceAmp')}")
                    need(lv.get('screwSlotsAligned') is True, f"{tag} {mid}: screw slots not aligned")
                    need(lv.get('crystalAR') is True, f"{tag} {mid}: crystalAR {lv.get('crystalAR')}")
                    need(lv.get('gasket') is True, f"{tag} {mid}: gasket {lv.get('gasket')}")
                    need(lv.get('rotorType') == rt, f"{tag} {mid}: rotorType {lv.get('rotorType')!r}")
                    need(lv.get('signature') == sig, f"{tag} {mid}: signature {lv.get('signature')!r}")
                    sigs.append(lv.get('signature'))
                    dt = ((mm.get('detail') or {}).get('watch') or {})
                    need(dt.get('caseback') == 'closed', f"{tag} {mid}: detail caseback {dt.get('caseback')}")
                    e0 = ((mm.get('ex0') or {}).get('watch') or {}).get('explode') or {}
                    em = ((mm.get('exMid') or {}).get('watch') or {}).get('explode') or {}
                    ee = ((mm.get('exEnd') or {}).get('watch') or {}).get('explode') or {}
                    need((mm.get('ex0') or {}).get('active') == f"{mid}-3", f"{tag} {mid}: ex0 chapter {(mm.get('ex0') or {}).get('active')}")
                    need(e0.get('active') is False, f"{tag} {mid}: explode(0.10) active {e0.get('active')}")
                    need(em.get('active') is True and (em.get('q') or 0) > 0.05, f"{tag} {mid}: explode(0.45) {em}")
                    need(em.get('kind') == kind, f"{tag} {mid}: explode kind {em.get('kind')!r}")
                    need(em.get('caseback') == ('open' if cbt == 'solid' else 'closed'),
                         f"{tag} {mid}: caseback during explode {em.get('caseback')!r}")
                    names = [p.get('name') for p in (em.get('parts') or [])]
                    for nm in must[mid]:
                        need(nm in names, f"{tag} {mid}: exploded signature missing {nm} in {names}")
                    offs = [p.get('offset') or [] for p in (em.get('parts') or [])]
                    need(all(len(o) == 3 and all(isinstance(v, (int, float)) for v in o) for o in offs),
                         f"{tag} {mid}: exploded offsets malformed")
                    need(any(abs(v) > 0.05 for o in offs for v in o), f"{tag} {mid}: exploded parts carry no offset")
                    need(ee.get('active') is False, f"{tag} {mid}: explode(0.98) active {ee.get('active')}")
                    need(((mm.get('exEnd') or {}).get('mech') or {}).get('explode') == 0,
                         f"{tag} {mid}: explode(0.98) mech {((mm.get('exEnd') or {}).get('mech') or {}).get('explode')}")
                    lat = ((mm.get('later') or {}).get('watch') or {}).get('living') or {}
                    ra, rb = lv.get('rotorAngle') or 0, lat.get('rotorAngle') or 0
                    if rot:
                        need(abs(rb - ra) > 0.01, f"{tag} {mid}: rotor does not turn with scroll {ra}/{rb}")
                    else:
                        need(ra == 0 and rb == 0, f"{tag} {mid}: hand-wound rotor {ra}/{rb}")
                    a0 = ((mm.get('ex0') or {}).get('watch') or {}).get('living') or {}
                    a1 = ((mm.get('exEnd') or {}).get('watch') or {}).get('living') or {}
                    need((a1.get('balanceAmp') or 0) > (a0.get('balanceAmp') or 0) + 0.005,
                         f"{tag} {mid}: balanceAmp ignores reserve {a0.get('balanceAmp')}/{a1.get('balanceAmp')}")
                    px = mm.get('px') or {}
                    need(px.get('changed', 0) >= 40 or px.get('mean', 0) > 1.5, f"{tag} {mid}: centre pixels unchanged on explode {px}")
                    # §7b surface imperfection & grounding
                    fin = dw.get('finish') or {}
                    for k in ('smudge', 'edgeWear', 'scratches', 'grounding'):
                        need(fin.get(k) is True, f"{tag} {mid}: finish.{k} {fin.get(k)}")
                    need(texcap[mid] - 1 <= dw.get('textures', 0) <= texcap[mid],
                         f"{tag} {mid}: textures {dw.get('textures')} not base+1 (cap {texcap[mid]})")
                    sm = mm.get('smudge') or {}
                    if vp == 'd1440':  # p375 is noise-limited (moving hands ~4.5/255); haze is proven per model at d1440
                        need(0.3 <= (sm.get('mean') or 0) <= 4, f"{tag} {mid}: crystal haze mean abs diff {sm.get('mean')} (want 0.3-4)")
                    gr = mm.get('ground') or {}
                    if gr or vp == 'd1440' or mid == 'origin':
                        need(gr.get('mean', 0) >= 0.15, f"{tag} {mid}: contact shadow not measured {gr}")
                        need(0 < (gr.get('op') or 0) <= 0.28, f"{tag} {mid}: contact shadow opacity {gr.get('op')}")
                    if vp == 'd1440':
                        gg = mm.get('grain') or {}
                        need(6 <= (gg.get('std') or 0) <= 90, f"{tag} {mid}: caseback macro flat {gg}")
                    sil = (mm.get('dial') or {}).get('sil') or {}
                    cells = sil.get('cells') or []
                    need(len(cells) == 64 and max(cells) - min(cells) >= 6, f"{tag} {mid}: silhouette map {sil}")
                    sils.append(sil.get('sig'))
                    need((mm.get('dial') or {}).get('sw', 1) <= (mm.get('dial') or {}).get('cw', 0) + 1,
                         f"{tag} {mid}: overflow {(mm.get('dial') or {}).get('sw')}/{(mm.get('dial') or {}).get('cw')}")
                need(len(set(sigs)) == 5, f"{tag}: living.signature not unique {sigs}")
                need(len(set(sils)) == 5, f"{tag}: silhouette not unique across the five")
                amp = {m: ((mods[m].get('dial') or {}).get('watch') or {}).get('living', {}).get('balanceAmp') or 0 for m in cal}
                need(amp['veil'] > amp['origin'] + 0.15, f"{tag}: balanceAmp does not follow reserve {amp}")
                shots = set(r.get('shots') or [])
                if vp == 'd1440':
                    want = [f"d1440-horo-{m}-{s}.jpg" for m in cal for s in ('dial', 'back')]
                    want += [f"d1440-{m}-3-exploded-full.jpg" for m in ('depth', 'orbit', 'split', 'veil')]
                else:
                    want = ['p375-horo-origin-dial.jpg', 'p375-horo-veil-back.jpg', 'p375-orbit-3-exploded-full.jpg']
                for sh in want:
                    need(sh in shots, f"g20b screenshot missing: {sh}")
                if vp == 'd1440':
                    for sh in ('d1440-grounding-origin.jpg', 'd1440-grounding-finale.jpg'):
                        need(sh in shots, f"g20b screenshot missing: {sh}")
                    gfin = r.get('groundFinale') or {}
                    need(gfin.get('mean', 0) >= 0.15, f"g20b finale contact shadow not measured {gfin}")
                    need(0 < (gfin.get('op') or 0) <= 0.28, f"g20b finale shadow opacity {gfin.get('op')}")
            elif g == 'coda-beat0':
                # §28b ronde 3: the beat-0 Coda probe runs on EVERY viewport (>=1024px = 4 labels)
                mob = bool(r.get('mobile'))
                labs0 = [l for l in (r.get('labels') or []) if l.get('on')]
                tag = f"coda beat0 probe {r.get('vp')}"
                need(r.get('count') == (2 if mob else 4), f"{tag}: {r.get('count')} labels visible, expected {2 if mob else 4}")
                if not mob:
                    need({l['id'] for l in labs0} == {'coda-case', 'coda-cal', 'coda-dial', 'coda-crystal'},
                         f"{tag}: label ids {sorted(l['id'] for l in labs0)}")
                for l in labs0:
                    need(l.get('inVp') is True, f"{tag}: {l.get('id')} outside the viewport")
                    sil = l.get('sil')
                    need(bool(sil), f"{tag}: {l.get('id')} silhouette rect missing")
                    if sil:
                        o = rect_ov(l['rect'], sil)
                        need(o == 0, f"{tag}: {l.get('id')} overlaps the silhouette {o}%")
                check_coda_leaders(need, r, r.get('dbg') or {}, mob, tag)
                check_no_orphan_dots(need, tag, r)
                check_idle_lines_hidden(need, tag, r)
            elif g == 'coda-beat0-samples':
                # §30 ronde 2 (P0-4): beat 0 spans ~0.015..0.245 while the watch sways — every
                # sampled progress must keep the beat-0 callouts up with the same leader rules
                samples = r.get('samples') or []
                need(len(samples) >= 3, f"coda beat0 samples {len(samples)} < 3")
                for s in samples:
                    mob = bool(s.get('mobile'))
                    labs0 = [l for l in (s.get('labels') or []) if l.get('on')]
                    tag = f"coda beat0 c={s.get('c')} probe {r.get('vp')}"
                    need(s.get('count') == (2 if mob else 4),
                         f"{tag}: {s.get('count')} labels visible, expected {2 if mob else 4}")
                    if not mob:
                        need({l['id'] for l in labs0} == {'coda-case', 'coda-cal', 'coda-dial', 'coda-crystal'},
                             f"{tag}: label ids {sorted(l['id'] for l in labs0)}")
                        active = [x for x in (s.get('lines') or []) if x.get('active')]
                        need(len(active) == 4, f"{tag}: {len(active)} active leaders, expected 4")
                    for l in labs0:
                        need(l.get('inVp') is True, f"{tag}: {l.get('id')} outside the viewport")
                        sil = l.get('sil')
                        need(bool(sil), f"{tag}: {l.get('id')} silhouette rect missing")
                        if sil:
                            o = rect_ov(l['rect'], sil)
                            need(o == 0, f"{tag}: {l.get('id')} overlaps the silhouette {o}%")
                    check_coda_leaders(need, s, s.get('dbg') or {}, mob, tag)
                    check_no_orphan_dots(need, tag, s)
                    check_idle_lines_hidden(need, tag, s)
            elif g == 21:
                cb, kb, card, size = r.get('cb') or {}, r.get('kb') or {}, r.get('card') or {}, r.get('size') or {}
                btn = cb.get('btn') or {}
                need(btn.get('h', 0) >= 44 and btn.get('w', 0) >= 44, f"caseback toggle target {btn}")
                need(cb.get('diff', 0) >= 1.5, f"caseback canvas unchanged mean diff {cb.get('diff')}")
                s1 = cb.get('state') or {}
                need(s1.get('view') == 'back' and s1.get('back') == 'true' and s1.get('front') == 'false', f"caseback state {s1} / btn {btn}")
                need(cb.get('spots', 0) >= 1, "no studio hotspots")
                need((cb.get('cardOpen') or {}).get('open') is True, f"hotspot card did not open on the back view {cb.get('cardOpen')}")
                need((cb.get('esc') or {}).get('closed') is True and (cb.get('esc') or {}).get('expanded') == 0, f"Esc did not close the hotspot card {cb.get('esc')}")
                d = cb.get('deep') or {}
                need(d.get('view') == 'back' and d.get('back') == 'true' and 'view=back' in (d.get('search') or ''), f"?view=back deep link {d}")
                need(d.get('size') == ['l'] and 'size=l' in (d.get('search') or ''), f"?size=l deep link {d}")
                cp = cb.get('copy') or {}
                need('view=back' in (cp.get('text') or '') and 'size=l' in (cp.get('text') or ''), f"Copy link missing view/size: {cp}")
                need(cp.get('status') == 'Link copied', f"Copy link status {cp.get('status')!r}")
                need(kb.get('tabbable') is True, "hotspots are not tabbable <button>s")
                need(kb.get('f0') and kb.get('f1') and kb.get('f0') != kb.get('f1'), f"ArrowRight did not move focus {kb.get('f0')} → {kb.get('f1')}")
                need(kb.get('f2') == kb.get('f0'), f"ArrowLeft did not come back {kb.get('f2')}")
                en, es = kb.get('enter') or {}, kb.get('esc') or {}
                need(en.get('open') is True and en.get('expanded') == 'true', f"Enter did not open the hotspot card {en}")
                need(es.get('closed') is True and es.get('expanded') == 'false', f"Esc did not close/focus-return {es}")
                need('studio-caseback-full.jpg' in ' '.join(r.get('shots') or []), "missing caseback screenshot")
                need((card.get('fn') or '') == 'meridian-origin-steel-silver.png' or ((card.get('fn') or '').startswith('meridian-origin') and (card.get('fn') or '').endswith('.png')), f"card filename {card.get('fn')}")
                need(card.get('size', 0) > 10240, f"card size {card.get('size')} <= 10 kB")
                need(card.get('status') == 'Card saved', f"card status {card.get('status')!r}")
                need(card.get('stateSame') is True, "Save card changed localStorage state")
                cfp = os.path.join(OUT, f"{r['vp']}-studio-card.png")
                need(os.path.exists(cfp), "card png not saved")
                if os.path.exists(cfp):
                    ci = Image.open(cfp)
                    need(ci.format == 'PNG' and ci.size == (1200, 1500), f"card not a 1200x1500 PNG: {ci.format} {ci.size}")
                    # §33 ronde 2 (P1-B): paper field, not a black box; URL stays inside the margin
                    lum = ci.convert('L')
                    px = list(lum.resize((240, 300)).getdata())
                    dark = sum(1 for v in px if v < 60) / len(px)
                    need(ImageStat.Stat(lum).mean[0] > 150 and dark < 0.35,
                         f"card is dominated by black: mean {ImageStat.Stat(lum).mean[0]:.0f} dark {dark:.2f}")
                    strip = lum.crop((1110, 1396, 1146, 1446))
                    ink = sum(1 for v in strip.getdata() if v < 180)
                    need(ink == 0, f"card URL/ink runs into the right margin ({ink} px)")
                need('studio-caseback-close.jpg' in ' '.join(r.get('shots') or []), "missing caseback close-up")
                bd = r.get('band')
                if bd:
                    vw, bb, rr = bd.get('viewer') or {}, bd.get('bb'), bd.get('rects') or {}
                    need(bool(vw) and bool(bb), f"phone band: no viewer/subject {bd}")
                    if bb and vw:
                        sub = (vw['x'] + bb['x0'], vw['y'] + bb['y0'], vw['x'] + bb['x1'], vw['y'] + bb['y1'])
                        need((sub[2] - sub[0]) >= 0.30 * bb['w'],
                             f"phone subject {sub[2] - sub[0]}px is under 30% of the {bb['w']}px band")
                        for k, q in rr.items():
                            if not q:
                                continue
                            ox = max(0, min(sub[2], q['x'] + q['w']) - max(sub[0], q['x']))
                            oy = max(0, min(sub[3], q['y'] + q['h']) - max(sub[1], q['y']))
                            need(ox * oy <= 0.01 * (sub[2] - sub[0]) * (sub[3] - sub[1]),
                                 f"phone controls ({k}) cover the piece {ox}x{oy}px")
                b, aL, ar = size.get('base') or {}, size.get('afterL') or {}, size.get('afterReset') or {}
                need(aL.get('size') == ['l'] and 'size=l' in (aL.get('search') or ''), f"strap L state {aL}")
                need(b.get('price') and b.get('price') == aL.get('price') == ar.get('price'), f"strap length changed price {b.get('price')} → {aL.get('price')} → {ar.get('price')}")
                need((size.get('spec') or {}).get('has170') is True, f"spec sheet missing 170 mm {size.get('spec')}")
                need(ar.get('size') == ['m'] and 'size=l' not in (ar.get('search') or '') and ar.get('view') == 'front', f"Reset did not restore M/front {ar}")
                need(aL.get('sw', 0) <= aL.get('cw', 0) + 1, f"studio overflow {aL.get('sw')} > {aL.get('cw')}")
            elif g == 22:
                rail, ch = r.get('rail') or {}, r.get('ch') or {}
                need(rail.get('n') == 7, f"rail items {rail.get('n')}")
                need(rail.get('minH', 0) >= 44 and rail.get('minW', 0) >= 44, f"rail target < 44px {rail.get('minW')}x{rail.get('minH')}")
                labels = ' '.join(rail.get('labels') or []).upper()
                need('01' in labels and 'FIFTY YEARS' in labels, f"rail labels {rail.get('labels')}")
                c4 = ch.get('ch4') or {}
                need(c4.get('active') == '04' and c4.get('bench') == ['04'], f"?ch=4 landed on {c4.get('active')} rail {c4.get('bench')}")
                need(c4.get('railN') == 7, f"rail count {c4.get('railN')}")
                need(c4.get('sw', 0) <= c4.get('cw', 0) + 1, f"atelier overflow {c4.get('sw')} > {c4.get('cw')}")
                c6 = ch.get('click06') or {}
                need(c6.get('active') == '06' and c6.get('bench') == ['06'], f"rail click 06 → {c6.get('active')} / {c6.get('bench')}")
                k7 = ch.get('key7') or {}
                need(k7.get('bench') == ['e'] and (k7.get('active') or '').startswith('e'), f"shortcut 7 → {k7.get('bench')} / {k7.get('active')}")
                k1 = ch.get('key1') or {}
                need(k1.get('active') == '01' and k1.get('bench') == ['01'], f"shortcut 1 → {k1.get('active')} / {k1.get('bench')}")
                c99 = ch.get('ch99') or {}
                need(c99.get('active') == '01' and c99.get('bench') == ['01'], f"?ch=99 fallback {c99.get('active')} / {c99.get('bench')}")
                seen = (r.get('fire') or {}).get('seen') or []
                need(len(seen) == 3 and any('1/3' in x for x in seen) and any('2/3' in x for x in seen) and any('3/3' in x for x in seen),
                     f"firing readout went {seen}")
                tr = r.get('trace') or {}
                need(tr.get('minLen', 0) > 200, f"trace path too short {tr.get('minLen')}")
                need(tr.get('distinctAmp', 0) >= 2 and tr.get('distinctBe', 0) >= 2, f"trace static amp={tr.get('distinctAmp')} be={tr.get('distinctBe')}")
                ov = r.get('overlap') or {}
                need(ov.get('n', 0) >= 1, f"no callout visible at chapter 04")
                need(not ov.get('hitsRail'), f"callout hits the rail {ov.get('hitsRail')}")
                need(not ov.get('hitsCopy'), f"callout hits the copy {ov.get('hitsCopy')}")
                need(not ov.get('hitsTrace'), f"callout hits the trace {ov.get('hitsTrace')}")
                cta = r.get('cta') or {}
                need(cta.get('route') == 'studio' and 'model=origin' in (cta.get('search') or '') and cta.get('model') == 'origin',
                     f"CTA landed on {cta}")
                need('atelier-trace-full.jpg' in ' '.join(r.get('shots') or []), "missing atelier trace screenshot")
                if r['vp'] == 'd1440':
                    red = r.get('reduced') or {}
                    need(red.get('len', 0) > 200 and red.get('same') is True, f"reduced trace moved/short {red}")
                    need(re.search(r'[123]/3', red.get('firing') or '') is not None, f"reduced firing readout {red.get('firing')}")
            elif g == 23:
                stills = r.get('stills') or []
                need(len(stills) == 4, f"maison stills {len(stills)}")
                for s_ in stills:
                    need(s_.get('nw') == 800 and s_.get('nh') == 800, f"still not decoded {s_.get('src')} {s_.get('nw')}x{s_.get('nh')}")
                    need(s_.get('src', '').startswith('/maison-'), f"still not self-hosted {s_.get('src')}")
                    need(len(s_.get('alt') or '') > 12, f"still alt missing for {s_.get('src')}")
                    need(len(s_.get('cap') or '') > 6, f"still caption missing for {s_.get('src')}")
                    need(s_.get('lazy') == 'lazy', f"still not lazy {s_.get('lazy')}")
                sy = r.get('sys') or {}
                sws = sy.get('swatch') or {}
                need(sws.get('n') == 6, f"swatches {sws.get('n')}")
                need((sws.get('status') or '').startswith('Copied'), f"swatch status {sws.get('status')!r}")
                need((sws.get('hex') or '').startswith('#') and (sws.get('clip') or '').startswith('#'), f"swatch clipboard {sws.get('clip')!r}")
                g1, g2 = sy.get('grid1') or {}, sy.get('grid2') or {}
                need(sy.get('grid0') == 'true' and g1.get('pressed') == 'false' and 'is-grid' not in (g1.get('cls') or ''), f"grid toggle off {g1}")
                need(g2.get('pressed') == 'true' and 'is-grid' in (g2.get('cls') or ''), f"grid toggle on {g2}")
                need(len(sy.get('specimen') or []) >= 3, f"type specimen rows {sy.get('specimen')}")
                ns = r.get('stats') or {}
                need(ns.get('n') == 7, f"numbers rows {ns.get('n')}")
                ntxt = ns.get('text') or ''
                for tok in ('127', '41,028', '5', '3'):
                    need(tok in ntxt, f"numbers block missing {tok}: {ntxt[:120]}")
                need('0' in ntxt, "numbers block missing a zero row")
                visits = r.get('visits') or []
                need(len(visits) == 2, f"visit cards {len(visits)}")
                need(all('/studio' in ' '.join(v.get('links') or []) and '/atelier' in ' '.join(v.get('links') or []) for v in visits),
                     f"visit card links {[v.get('links') for v in visits]}")
                lost = r.get('lost') or {}
                need(re.match(r'^\d\d:\d\d:\d\d$', lost.get('clock') or '') is not None, f"lost clock {lost.get('clock')!r}")
                need(lost.get('btnH', 0) >= 44, f"wind button {lost.get('btnH')}px")
                need('Still ticking' in (lost.get('status') or ''), f"wind status {lost.get('status')!r}")
                need(not str(lost.get('clock2') or '').startswith('--'), f"lost clock not live {lost.get('clock2')!r}")
                need(len(lost.get('links') or []) >= 4, f"lost links {lost.get('links')}")
                need(lost.get('route') == 'lost', f"lost route {lost.get('route')}")
                need(lost.get('sw', 0) <= lost.get('cw', 0) + 1, f"lost overflow {lost.get('sw')} > {lost.get('cw')}")
                need('lost-full.jpg' in ' '.join(r.get('shots') or []), "missing lost screenshot")
                og = r.get('og') or {}
                want = {'maison': 'og-maison.jpg', 'studio': 'og-studio.jpg', 'atelier': 'og-atelier.jpg', 'home': 'og.jpg', 'model': 'og-orbit.jpg'}
                for k, f in want.items():
                    m = og.get(k) or {}
                    need((m.get('og') or '').endswith('/' + f), f"og:image {k} = {m.get('og')}")
                    need(m.get('ogW') == '1200' and m.get('ogH') == '630', f"og:image size meta {k} = {m.get('ogW')}x{m.get('ogH')}")
                    need((m.get('tw') or '').endswith('/' + f), f"twitter:image {k} = {m.get('tw')}")
                    need(m.get('card') == 'summary_large_image', f"twitter:card {k} = {m.get('card')}")
                    need('meridian.example' in (m.get('url') or '') and '127.0.0.1' not in (m.get('url') or ''), f"og:url {k} = {m.get('url')}")
                    need('meridian.example' in (m.get('canon') or '') and '127.0.0.1' not in (m.get('canon') or ''), f"canonical {k} = {m.get('canon')}")
                need((og.get('maison') or {}).get('canon') == 'https://meridian.example/maison', f"canonical /maison = {(og.get('maison') or {}).get('canon')}")
                pub = os.environ.get('AUDIT_PUBLIC', 'public')
                for f in ('og-studio.jpg', 'og-atelier.jpg', 'og-maison.jpg'):
                    fp = os.path.join(pub, f)
                    need(os.path.exists(fp), f"missing {f}")
                    if os.path.exists(fp):
                        need(os.path.getsize(fp) <= 120 * 1024, f"{f} {os.path.getsize(fp)} bytes > 120 kB")
                        oi = Image.open(fp)
                        need(oi.format == 'JPEG' and oi.size == (1200, 630), f"{f} {oi.format} {oi.size}")
                for f in ('maison-dial.jpg', 'maison-movement.jpg', 'maison-atelier.jpg', 'maison-wrist.jpg'):
                    fp = os.path.join(pub, f)
                    need(os.path.exists(fp) and 8000 < os.path.getsize(fp) < 200 * 1024, f"{f} missing or over 200 kB")
                if r['vp'] == 'd1440':
                    red = r.get('reduced') or {}
                    need(red.get('frozen') is True, f"reduced lost clock still ticking {red}")
                    need('Still ticking' in (red.get('status') or ''), f"reduced wind status {red.get('status')!r}")
                    need(red.get('route') == 'lost', f"reduced lost route {red.get('route')}")
            elif g == 24:
                # §34 Studio wrist try-on + light scenes
                need(r.get('mode') == 'wrist', f"wrist toggle did not switch mode ({r.get('mode')})")
                need((r.get('wristDiff') or 0) > 2 and (r.get('wristHi') or 0) > 2,
                     f"wrist canvas barely changed (mean {r.get('wristDiff')} hi {r.get('wristHi')}%)")
                need((r.get('variantHi') or 0) >= 0.2, f"variant did not repaint the object (hi {r.get('variantHi')}%)")
                need((r.get('wristVariantHi') or 0) >= 0.1, f"variant did not repaint the wrist (hi {r.get('wristVariantHi')}%)")
                need((r.get('dragHi') or 0) >= 0.2, f"drag did not turn the piece (hi {r.get('dragHi')}%)")
                need((r.get('fitHi') or 0) >= 0.2, f"fit slider did not change the wrist (hi {r.get('fitHi')}%)")
                need(r.get('fitCat') in ('tight', 'balanced', 'ideal', 'loose', 'small', 'large', 'snug'), f"fit category {r.get('fitCat')!r}")
                need(r.get('card') is True, "hotspot did not open its card on the wrist")
                need(r.get('loupe') is True, "loupe did not open")
                need(r.get('casebackMode') == 'object' and r.get('casebackView') == 'back',
                     f"caseback from wrist left mode/view {r.get('casebackMode')}/{r.get('casebackView')}")
                need(r.get('deepMode') == 'wrist' and 'view=wrist' in (r.get('deepHref') or ''),
                     f"?view=wrist did not restore ({r.get('deepMode')} {r.get('deepHref')})")
                need(r.get('resetMode') == 'object' and r.get('resetView') == 'front' and r.get('resetLight') == 'day',
                     f"reset left {r.get('resetMode')}/{r.get('resetView')}/{r.get('resetLight')}")
                need((r.get('nightHi') or 0) >= 1, f"light scene did not relight the scene (hi {r.get('nightHi')}%)")
                gn, gd = r.get('lumeNight3') or 0, r.get('lumeDay3') or 0
                need(gn > 60 and gn > gd * 1.5,
                     f"night lume does not read as lume at night (green {gn} hs vs day {gd})")
                need((r.get('sw') or 0) <= (r.get('cw') or 0) + 1, f"studio overflow {r.get('sw')} > {r.get('cw')}")
                need(not (r.get('perr') or []), f"studio errors {r.get('perr')}")
                need(r.get('reducedMode') == 'wrist', f"reduced motion wrist mode {r.get('reducedMode')}")
                rs = r.get('reducedStill')
                need(rs is not None and rs < 1.5, f"reduced motion frame still moving ({rs})")
                # §33 ronde 4 (P1-C): the two control rows own their strip — the piece may not render
                # behind them (field overlap inside each control rect on the wrist-only shot)
                wf = os.path.join(OUT, f"{r['vp']}-studio-wrist-watch.jpg")
                if os.path.exists(wf):
                    wim = Image.open(wf).convert('RGB')
                    for k in ('wristHud', 'wristModes'):
                        q = r.get(k)
                        if not q or q.get('w', 0) < 2:
                            continue
                        ov = field_overlap(wim, q)
                        need(ov is not None and ov <= 2, f"controls sit on the piece ({k} {ov}% > 2%)")
            elif g == 25 and r.get('probe') == 'route':
                # §35 2a: one conductor per route transition
                need(r.get('peak') == 1, f"route transitions overlapped (peak {r.get('peak')})")
                need(r.get('active') == 0, f"transition class left behind ({r.get('active')})")
                need(r.get('queuedTo') == 'atelier', f"second navigation not queued ({r.get('queuedTo')})")
                fly = r.get('fly') or {}
                wipe = r.get('wipe') or {}
                need(fly.get('mode') == 'fly' and fly.get('to') == 'studio', f"showcase->studio mode {fly.get('mode')}")
                need(wipe.get('mode') == 'wipe' and wipe.get('to') == 'atelier', f"studio->atelier mode {wipe.get('mode')}")
                # §35 2b.7: mobile (≤899px) runs the same score ×0.8
                k = 0.8 if r['vp'] in MOBILE_VPS else 1
                need(abs((fly.get('dur') or 0) - round(700 * k)) <= 12, f"fly duration {fly.get('dur')} is not --dur-scene*1.25")
                need(abs((wipe.get('dur') or 0) - round(560 * k)) <= 12, f"wipe duration {wipe.get('dur')} is not --dur-scene")
                for tag, tr in (('fly', fly), ('wipe', wipe)):
                    mid = [s for s in (tr.get('samples') or []) if 0.35 <= (s.get('p') or 0) <= 0.45]
                    need(len(mid) >= 1, f"{tag}: no sample in the p 0.35-0.45 window")
                    for s in mid:
                        need((s.get('old') or 0) >= 0.9 or (s.get('neu') or 0) >= 0.9,
                             f"{tag}: half-visible content at p {s.get('p')} (old {s.get('old')} new {s.get('neu')})")
                    end = (tr.get('samples') or [])[-1] or {}
                    need(end.get('cur') == tr.get('to') and (end.get('neu') or 0) >= 0.99,
                         f"{tag}: new content not fully in at the end ({end})")
                d = (wipe.get('wipeReleaseAt') or 0) - (wipe.get('wipeEndAt') or 0)
                need(wipe.get('wipeEndAt') is not None, "wipe never reported its end")
                need(0 <= d <= 80, f"hairline released {d}ms after the wipe ended")
                sc = r.get('scope') or {}
                need(not sc.get('bad'), f"a .view-inner > * rule still transitions overlays: {sc.get('bad')}")
                need((sc.get('loupe') or '').endswith('|0s'), f"loupe inherits a route transition ({sc.get('loupe')})")
            elif g == 25 and r.get('probe') == 'refine':
                # §35 2b.1 theme crossfade: starts at 0, passes through a mix, lands on 1
                mx = r.get('mix') or {}
                need((mx.get('n') or 0) >= 3, f"themeMix never sampled ({mx})")
                need(mx.get('partial') is True, f"theme never crossfaded through a mix ({mx})")
                # explicit None checks: lo is legitimately 0 and `lo or 1` read that as missing
                hi, lo = mx.get('hi'), mx.get('lo')
                need(hi is not None and hi >= 0.99, f"theme crossfade never completed ({mx})")
                need(lo is not None and lo <= 0.9, f"theme crossfade did not start from the old theme ({mx})")
                # §35 2b.2 chapter handoff: one active chapter, ≤650ms, direction-aware
                ch = r.get('chapter') or {}
                need(ch.get('active') == 1, f"{ch.get('active')} chapters active at once")
                need(ch.get('dir') in ('down', 'up'), f"chapter direction missing ({ch.get('dir')})")
                sec = lambda v: float(str(v or '0s').rstrip('s')) if str(v or '').endswith('s') else 0.0
                outd, ind = sec(ch.get('outDur')), sec(ch.get('inDur'))
                need(0.1 <= outd <= 0.25, f"chapter exit {ch.get('outDur')} is not the 160ms handoff")
                need(0.3 <= ind <= 0.5, f"chapter enter {ch.get('inDur')} is not the 420ms handoff")
                need(outd + ind <= 0.66, f"chapter handoff {outd + ind:.2f}s exceeds 650ms")
                need(ch.get('outProp') in ('opacity', 'transform', 'all'), f"chapter exit animates {ch.get('outProp')}")
                cur = ch.get('chapter') or {}
                need(cur.get('to') is not None and 'p' in cur, f"motion.chapter not reported ({cur})")
                # §35 2b.3 five calibre-specific dissolve pairs, each distinct
                dis = r.get('dissolve') or []
                need(len(dis) == 5, f"{len(dis)} dissolve pairs, expected 5")
                sig = {(d.get('mode'), d.get('swirl'), d.get('additive')) for d in dis}
                need(len(sig) == 5, f"dissolve pairs share a character ({len(sig)} distinct)")
                # §35 2b.4 every destination names its own variant in one table
                va = r.get('variants') or {}
                EXP_V = {'showcase': 'dissolve', 'studio': 'brass-sweep', 'atelier': 'ripple', 'maison': 'curtain',
                         'journal': 'paper-slide', 'reserve': 'brass-sweep', 'brands': 'brass-band', 'lost': 'chromatic'}
                for k, name in EXP_V.items():
                    got = (va.get(k) or {}).get('name')
                    need(got == name, f"variant for {k} is {got}, expected {name}")
                need(set((va.get('paths') or {}).values()) == {'reserve', 'brands', 'journal'},
                     f"deep routes do not map to their variants ({va.get('paths')})")
                # §35 2b.6 the overlay grows out of its trigger, not from 0,0
                org = r.get('origin') or {}
                need(not r.get('hasIndexBtn') or bool(org.get('open')), "index overlay did not open")
                if org.get('open'):
                    need(bool(org.get('inline')) and org['inline'].strip() not in ('0px 0px', '50% 50%'),
                         f"overlay transform-origin not taken from the trigger ({org.get('inline')})")
                # §35 2b.5 coda end card: wordmark + tagline + /reserve, hairline drawn
                ce = r.get('codaEnd') or {}
                need((ce.get('opacity') or 0) >= 0.99 and ce.get('visibility') == 'visible',
                     f"end card not fully in at the end of the coda ({ce.get('opacity')}/{ce.get('visibility')})")
                need(ce.get('link') is True, "end card lost its /reserve link")
                need(ce.get('text') == 'Meridian', f"end card wordmark {ce.get('text')!r}")
                need((ce.get('end') or 0) >= 0.99, f"motion.coda.end {ce.get('end')}")
                need('matrix' in (ce.get('rule') or ''), f"end-card hairline not drawn ({ce.get('rule')})")
            elif g == 25 and r.get('probe') == 'states':
                # §35 2d: every visible control eases between states; hover/press/focus actually move
                cov = r.get('cov') or {}
                for k in ('showcase', 'studio', 'atelier', 'maison'):
                    c = cov.get(k) or {}
                    need(c, f"motion.coverage missing on {k}")
                    need(c.get('nMissing') == 0, f"{k}: controls without a state transition {c.get('missing')}")
                    need((c.get('total') or 0) >= 4, f"{k}: coverage saw only {c.get('total')} controls")
                    _ov = c.get('overflow')
                    need((99 if _ov is None else _ov) <= 1, f"{k}: horizontal overflow {_ov}px")
                if r.get('vp') == 'd1440':
                    hov = {k: v for k, v in (r.get('hov') or {}).items() if not v.get('absent')}
                    changed = [k for k, v in hov.items() if v.get('changed')]
                    need(len(changed) >= 8, f"only {len(changed)}/{len(hov)} controls changed on hover: {sorted(hov)} on={[k for k, v in hov.items() if v.get('on')]}")
                    press = {k: v for k, v in (r.get('press') or {}).items() if not v.get('absent')}
                    need(len(press) >= 3, f"press probe tested {len(press)} buttons")
                    for k, v in press.items():
                        need(v.get('changed'), f"{k}: mouse down changed nothing")
                        need('tr' in v['changed'] or 'bg' in v['changed'], f"{k}: press changed only {v['changed']}")
                    f = r.get('focus') or {}
                    need(f.get('ok') is True, f"keyboard focus drew no outline/shadow {f.get('last')}")
                    rd = r.get('reduced') or {}
                    need(((rd.get('dec') or {}).get('dur', 9)) <= 0.12, f"reduced motion still transitions {rd.get('dec')}")
                    need(rd.get('hover') is True, "reduced motion: hover stopped changing colour")
                    need(r.get('shot') and os.path.exists(os.path.join(OUT, r['shot'])), "hover-states screenshot missing")
            elif g == 25 and r.get('probe') == 'depth':
                # §35 2g: shareable progress, pre-compiled shaders, free-look, x-ray
                w = r.get('warm') or {}
                need((w.get('compiled') or 0) >= 1, f"shaders were never pre-compiled ({w})")
                need(w.get('ms') is not None and w['ms'] < 2500, f"shader warm-up took {w.get('ms')}ms")
                lk = r.get('link') or {}
                need('model=orbit' in (lk.get('url') or '') and 'ch=2' in (lk.get('url') or ''),
                     f"URL did not sync the chapter ({lk.get('url')})")
                need((lk.get('deep') or {}).get('model') == 'orbit' and (lk.get('deep') or {}).get('ch') == 2,
                     f"motion.deepLink is {lk.get('deep')}")
                need(r.get('h1') == r.get('h0'), f"history grew during the scroll ({r.get('h0')} -> {r.get('h1')})")
                need((r.get('reopened') or {}).get('ch') == 'orbit-2',
                     f"reloading the link opened {(r.get('reopened') or {}).get('ch')}")
                need('ch=' not in ((r.get('intro') or {}).get('url') or ''), "intro kept a chapter in the URL")
                need('ch=' not in ((r.get('finale') or {}).get('url') or ''), "finale kept a chapter in the URL")
                if r['vp'] == 'd1440':
                    fl = r.get('flTest') or {}
                    need(abs(fl.get('peak') or 0) >= 0.15, f"drag did not rotate the watch (yaw {fl.get('peak')})")
                    need((fl.get('held') or {}).get('active') is True, f"free-look never went active ({fl.get('held')})")
                    need(abs((fl.get('back') or {}).get('yaw') or 0) < 0.02, f"free-look did not spring back ({fl.get('back')})")
                    need((fl.get('afterScroll') or {}).get('yaw') == 0, f"scroll did not reset free-look ({fl.get('afterScroll')})")
                    need((fl.get('railCh') or '').startswith('depth'), f"rail click stopped working after the drag ({fl.get('railCh')})")
                bef = r.get('before') or {}
                btn = bef.get('btn') or {}
                need(btn and not btn.get('hidden'), "chapter 3 has no x-ray control")
                need((btn.get('h') or 0) >= 44, f"x-ray tap target is {btn.get('h')}px")
                need(btn.get('pressed') == 'false', f"x-ray starts pressed ({btn.get('pressed')})")
                need((bef.get('btnTextOverlap') or 0) == 0,
                     f"x-ray control overlaps the copy by {bef.get('btnTextOverlap')}px2")
                on = (r.get('on') or {}).get('xray') or {}
                need(on.get('on') is True, f"x-ray did not switch on ({on})")
                need((on.get('ghosted') or 0) >= 4, f"x-ray ghosted only {on.get('ghosted')} meshes")
                off = (r.get('off') or {}).get('xray') or {}
                need(off.get('on') is False, f"x-ray did not switch off ({off})")
                need(((r.get('moved') or {}).get('xray') or {}).get('on') is False,
                     f"x-ray survived a chapter change ({(r.get('moved') or {}).get('xray')})")
                shot = os.path.join(OUT, r.get('shot') or '')
                need(os.path.exists(shot), f"x-ray screenshot missing ({r.get('shot')})")
                if r['vp'] == 'd1440':
                    before_img = os.path.join(OUT, 'd1440-xray-before.jpg')
                    box = bef.get('box') or {}
                    if os.path.exists(before_img) and box.get('w', 0) > 4 and box.get('h', 0) > 4:
                        from PIL import ImageChops
                        bb = (int(box['x']), int(box['y']), int(box['x'] + box['w']), int(box['y'] + box['h']))
                        A = Image.open(before_img).convert('RGB').crop(bb)
                        B2 = Image.open(shot).convert('RGB').crop(bb)
                        md = sum(ImageStat.Stat(ImageChops.difference(A, B2)).mean) / 3.0
                        need(2 <= md <= 40, f"x-ray changed the case by {md:.1f}/255, expected 2-40")
                need(((r.get('rfl') or {}).get('yaw') or 0) == 0, f"reduced motion still free-looks ({r.get('rfl')})")
                need(((r.get('rx') or {}).get('on')) is True, f"reduced motion broke the x-ray toggle ({r.get('rx')})")
            elif g == 25 and r.get('probe') == 'zoom':
                # §35 2h: macro zoom rides the chapter progress, never past the case, off under reduced
                oe, om = r.get('originEntry') or {}, r.get('originMid') or {}
                need(om.get('scale') is not None and om['scale'] <= 0.86, f"macro chapter zoom is {om.get('scale')}")
                need((om.get('push') or 0) > 0.8, f"zoom envelope at mid is {om.get('push')}")
                need(oe.get('dist') is not None and om.get('dist') is not None and om['dist'] < oe['dist'],
                     f"zoom did not move the camera in ({oe.get('dist')} -> {om.get('dist')})")
                vm = r.get('veilMid') or {}
                need(vm.get('scale') is not None and 0.88 <= vm['scale'] <= 0.97, f"calm chapter zoom is {vm.get('scale')}")
                need(abs((r.get('veilEntry') or {}).get('scale', 9) - 1) <= 0.02,
                     f"calm chapter opens zoomed ({(r.get('veilEntry') or {}).get('scale')})")
                o2 = (r.get('orbit2Mid') or {}).get('scale')
                need(o2 is not None and o2 <= 0.9, f"mid-detail chapter zoom is {o2}")
                ends = r.get('ends') or []
                need(len(ends) >= 20, f"zoom probe only sampled {len(ends)} chapter tails")
                for e in ends:
                    need(e.get('scale') is not None and abs(e['scale'] - 1) <= 0.02,
                         f"{e.get('id')} leaves zoom at t=0.98: {e.get('scale')}")
                fm = r.get('finMid') or {}
                need((fm.get('scale') or 0) >= 1.05 or (fm.get('push') or 0) >= 0.05, f"finale pull-back is {fm}")
                for i, x in enumerate(r.get('red') or []):
                    need(x is not None and x.get('scale') == 1, f"reduced zoom sample {i} is {x}")
                need(r.get('docW', 0) <= r.get('cliW', 0) + 1,
                     f"zoom introduced horizontal overflow {r.get('docW')} > {r.get('cliW')}")
                need(bool(r.get('shots')), "zoom screenshots not taken")
                for s in r.get('shots') or []:
                    need(os.path.exists(os.path.join(OUT, s)), f"zoom screenshot missing ({s})")
            elif g == 25 and r.get('probe') == 'turn':
                # §35 2e "The Turn": one envelope from progress — handoff, crossfade, no snap
                smp = {round(x.get('k', -1), 2): x for x in (r.get('samples') or [])}
                need(len(smp) >= 8, f"turn probe sampled only {len(smp)} points")
                for k, x in sorted(smp.items()):
                    tn = x.get('turn')
                    need(tn, f"motion.turn null at t={k}")
                    if not tn:
                        continue
                    need(abs((tn.get('t') or -9) - k) < 0.06, f"turn t {tn.get('t')} != scroll {k}")
                    need((tn.get('cloud') or 0) > 0, f"no cloud at t={k}")
                    need(max(tn.get('solidA') or 0, tn.get('solidB') or 0) > 0.02, f"no silhouette at t={k}")
                early, mid, late = smp.get(0.2) or {}, smp.get(0.5) or {}, smp.get(0.8) or {}
                need((early.get('turn') or {}).get('solidA', 0) > 0.9, f"A not solid at t=0.2: {early.get('turn')}")
                need((late.get('turn') or {}).get('solidB', 0) > 0.9, f"B not solid at t=0.8: {late.get('turn')}")
                mt = mid.get('turn') or {}
                need((mt.get('cloud') or 0) > 0 and max(mt.get('solidA') or 0, mt.get('solidB') or 0) > 0.4,
                     f"midpoint handoff is empty: {mt}")
                need(0.05 < (mid.get('themeMix') or 0) < 0.95, f"theme never crossfaded mid-turn (mix {mid.get('themeMix')})")
                ends = {(smp.get(0.02) or {}).get('field'), (smp.get(0.98) or {}).get('field')}
                # §35 2e.4: the field token is either a real mid colour or the themeMix proves the
                # crossfade (themes whose field luminance switches snap the field to keep contrast)
                need(mid.get('field') not in ends or (0.05 < (mid.get('themeMix') or 0) < 0.95),
                     f"field token mid-turn equals an endpoint ({mid.get('field')}) and themeMix is {mid.get('themeMix')}")
                # intertitle: lines stagger in from scroll, all in at the midpoint
                need((early.get('kicker') or 0) > (early.get('name') or 0) > 0.1, f"intertitle lines do not stagger ({early.get('kicker')}/{early.get('name')})")
                need((early.get('line') or 0) < 0.2, f"intertitle line arrives too early ({early.get('line')})")
                need((mid.get('kicker') or 0) > 0.9 and (mid.get('name') or 0) > 0.9 and (mid.get('line') or 0) > 0.85,
                     f"intertitle not fully in at the midpoint ({mid.get('kicker')}/{mid.get('name')}/{mid.get('line')})")
                # anticipation / settle clouds ride on progress alone
                an = (r.get('antic') or {}).get('turn') or {}
                need((an.get('cloud') or 0) > 0 and an.get('t') == 0, f"no anticipation cloud at the chapter 4 tail: {an}")
                st = (r.get('settle') or {}).get('turn') or {}
                need((st.get('cloud') or 0) > 0 and st.get('t') == 1, f"no settle cloud at the chapter 1 head: {st}")
                # camera: continuous into and out of the turn, with the orbit arc mid-way
                def _d(a, b):
                    return ((a['x'] - b['x']) ** 2 + (a['y'] - b['y']) ** 2 + (a['z'] - b['z']) ** 2) ** 0.5
                cams = [x.get('cam') or {} for x in sorted(smp.values(), key=lambda x: x['k'])]
                if all('x' in c for c in cams):
                    steps = [_d(cams[i], cams[i + 1]) for i in range(len(cams) - 1)]
                    total = sum(steps)
                    need(total > 0.2, f"camera never moved through the turn ({total:.3f})")
                    need(max(steps) <= 0.45 * total, f"camera snapped mid-turn: step {max(steps):.2f} of {total:.2f}")
                    azs = [c['az'] for c in cams]
                    need(max(azs) - min(azs) >= 12, f"no orbit arc through the turn (az sweep {max(azs) - min(azs):.1f})")
                    pa, pb = (r.get('preA') or {}).get('cam'), (r.get('postB') or {}).get('cam')
                    need(pa and _d(pa, cams[0]) <= 0.35, f"camera jumps into the turn: {pa} -> {cams[0]}")
                    need(pb and _d(pb, cams[-1]) <= 0.35, f"camera jumps out of the turn: {cams[-1]} -> {pb}")
                # budget: the live cloud never exceeds the pair's point budget
                cl = (mid.get('cloud') or {})
                need((cl.get('n') or 0) > 0 and (cl.get('n') or 0) <= (cl.get('budget') or 0),
                     f"cloud budget: {cl.get('n')} points vs {cl.get('budget')}")
                # reduced motion: no particles, one solid silhouette, no arc, text not masked
                rs = r.get('rSamples') or []
                need(len(rs) >= 3, "reduced turn probe is short")
                for x in rs:
                    tn = x.get('turn') or {}
                    need(tn.get('cloud') == 0, f"reduced motion still draws the cloud ({tn.get('cloud')})")
                    need(max(tn.get('solidA') or 0, tn.get('solidB') or 0) > 0.9,
                         f"reduced motion has no solid silhouette at t={x.get('k')}: {tn}")
                    need((x.get('name') or 0) > 0.9 and (x.get('line') or 0) > 0.9,
                         f"reduced intertitle still masked at t={x.get('k')} ({x.get('name')}/{x.get('line')})")
                need((r.get('rAntic') or {}).get('turn') is None, "reduced motion still shows the anticipation cloud")
                rcz = [c['az'] for c in ((x.get('cam') or {}) for x in rs) if 'az' in c]
                if len(rcz) >= 3 and all('x' in c for c in cams):
                    full = max(c['az'] for c in cams) - min(c['az'] for c in cams)
                    red = max(rcz) - min(rcz)
                    need(red <= 0.6 * full, f"reduced motion still arcs: sweep {red:.1f} vs {full:.1f}")
            elif g == 25 and r.get('probe') == 'live':
                # §35 2f: the Studio clock runs on the wall clock; the toggle parks it on 10:09:36
                def _secs(t):
                    return None if not t else t.get('h', 0) * 3600 + t.get('m', 0) * 60 + t.get('s', 0)

                def _parse(txt):
                    p = (txt or '').split(':')
                    return int(p[0]) * 3600 + int(p[1]) * 60 + int(p[2]) if len(p) == 3 and all(x.isdigit() for x in p) else None

                la = (r.get('local') or {}).get('a') or {}
                st_a, st_b = la.get('st'), (r.get('local') or {}).get('b', {}).get('st')
                need(st_a and st_a.get('mode') == 'local', f"studio clock is not local without a query: {st_a}")
                need(st_b and st_b.get('mode') == 'local', f"studio clock left local mode mid-run: {st_b}")
                need(_secs(st_a) != _secs(st_b), f"live clock never advanced: {st_a} -> {st_b}")
                ra, now_a = _parse(la.get('txt')), la.get('now')
                need(ra is not None, f"studio readout is not HH:MM:SS: {la.get('txt')!r}")
                if ra is not None:
                    d = abs(ra - now_a)
                    need(min(d, 86400 - d) <= 2, f"studio readout {la.get('txt')} is {d}s off the device clock")
                tg = r.get('toggle') or {}
                need(tg.get('present'), "studio has no Show local time toggle")
                need(tg.get('pressed') == 'true', f"toggle starts off (aria-pressed={tg.get('pressed')})")
                need((tg.get('h') or 0) >= 44, f"toggle tap target is {tg.get('h')}px")
                need('local time' in (tg.get('label') or '').lower(), f"toggle label is {tg.get('label')!r}")
                cp = (r.get('campaign') or {}).get('st') or {}
                need(cp.get('mode') == 'campaign', f"toggle off did not park the clock: {cp}")
                need((cp.get('h'), cp.get('m'), cp.get('s')) == (10, 9, 36), f"campaign pose is {cp}")
                need(((r.get('campaign') or {}).get('txt') or '') == '10:09:36',
                     f"campaign readout is {(r.get('campaign') or {}).get('txt')!r}")
                fz = r.get('frozen') or {}
                fst = fz.get('st') or {}
                need(fst.get('mode') == 'frozen', f"?time= did not freeze the clock: {fst}")
                need((fst.get('h'), fst.get('m'), fst.get('s')) == (10, 9, 36), f"frozen pose is {fst}")
                need((fz.get('txt') or '') == '10:09:36', f"frozen readout is {fz.get('txt')!r}")
                # inline micro-moment: tick draws in 200ms, status announces and reverts, button keeps its size
                fb = r.get('fb') or {}
                need(fb.get('txt') == 'Card saved', f"save card status is {fb.get('txt')!r}")
                need(fb.get('state') == 'ok', f"status state is {fb.get('state')!r}")
                need(fb.get('live') == 'polite', f"status live region is {fb.get('live')!r}")
                need(fb.get('icon'), "status has no check icon")
                need(fb.get('anim') == 'studio-check-draw', f"check does not animate ({fb.get('anim')!r})")
                need(fb.get('dur') is not None and 0.1 <= fb['dur'] <= 0.3,
                     f"check draw is {fb.get('dur')}s, expected 200ms")
                need((r.get('fbAfter') or '') == '', f"status did not revert after 2.5s: {r.get('fbAfter')!r}")
                bw0 = r.get('btnW') or 0
                need(bw0 == 0 or abs((fb.get('bw') or 0) - bw0) <= 1,
                     f"save card button resized under the status ({bw0} -> {fb.get('bw')})")
                # reduced motion: seconds quantise per second, tick appears without drawing
                rs = r.get('rSamples') or []
                need(len(rs) >= 3, "reduced clock probe is short")
                rsec = [x.get('sec') for x in rs]
                need(all(v is not None for v in rsec), f"reduced clock did not report seconds: {rsec}")
                need(all(float(v).is_integer() for v in rsec), f"reduced seconds still sweep: {rsec}")
                need(any(rsec[i] == rsec[i + 1] for i in range(len(rsec) - 1)),
                     f"reduced seconds changed on every sample: {rsec}")
                rfb = r.get('rFb') or {}
                need(rfb.get('txt') == 'Card saved', f"reduced save card status is {rfb.get('txt')!r}")
                need(rfb.get('icon'), "reduced status has no check icon")
                need((rfb.get('dur') or 0) <= 0.12, f"reduced check draw is {rfb.get('dur')}s")
                need('0' == str(rfb.get('dash') or '').rstrip('px'), f"reduced check is not fully drawn ({rfb.get('dash')})")
            elif g == 25 and r.get('probe') == 'boot':
                # §35 2c: an honest boot loader — only when readiness is really slow, never stuck
                cb = (r.get('cold') or {}).get('boot') or {}
                need(cb, "boot stats missing from __meridianStats()")
                need((r.get('cold') or {}).get('overlay') is False, "boot overlay still up 3.6s after load")
                ms = cb.get('milestones') or {}
                if cb.get('failsafe'):
                    need(cb.get('readyAt') is not None, "failsafe fired without a ready mark")
                else:
                    need(all(ms.get(k) is True for k in ('fonts', 'stage', 'route')), f"boot milestones incomplete {ms}")
                if cb.get('shown'):
                    need(cb.get('readyAt') is not None and (cb.get('ms') or 99999) <= 3500,
                         f"boot exit ran {cb.get('ms')}ms after start")
                h1 = (r.get('cold') or {}).get('h1') or {}
                need((h1.get('op') or 0) >= 0.99 and h1.get('vis') == 'visible', f"hero not visible after boot ({h1})")
                wb = (r.get('warm') or {}).get('boot') or {}
                need(wb.get('shown') is False or (wb.get('ms') or 99999) <= 1200,
                     f"warm reload flashed the loader ({wb.get('ms')}ms)")
                rd = r.get('reduced') or {}
                need((rd.get('boot') or {}).get('shown') is False, "reduced motion still showed the loader")
                need(((rd.get('h1') or {}).get('op') or 0) >= 0.99, f"reduced hero hidden behind boot ({rd.get('h1')})")
                ho = r.get('hold') or {}
                need(ho.get('overlay') is True, "?boot=hold did not keep the overlay")
                need(ho.get('hidden') is True, "#boot is not aria-hidden")
                need(ho.get('pointer') == 'none', f"#boot blocks clicks ({ho.get('pointer')})")
                need(abs((((ho.get('boot') or {}).get('progress')) or 0) - 0.66) <= 0.01, f"?boot=hold progress {(ho.get('boot') or {}).get('progress')}")
                need(ho.get('label') == 'Winding the movement', f"?boot=hold label {ho.get('label')!r}")
                need(ho.get('mark') == 'MERIDIAN', f"?boot=hold wordmark {ho.get('mark')!r}")
                need(ho.get('arc') not in (None, ''), "boot arc never drew")
                need((r.get('afterEsc') or {}).get('overlay') is False, "Esc did not dismiss the loader")
                need((r.get('afterClick') or {}).get('overlay') is False, "click did not dismiss the loader")
                need((r.get('clientRoute') or {}).get('overlay') is False, "a client route re-showed the loader")
                if r['vp'] == 'd1440':
                    need(os.path.exists(os.path.join(OUT, 'd1440-boot-mid.jpg')), "d1440-boot-mid.jpg missing")
            elif g == 26:
                # §36 The Film — sticky scrub section (additive gate, ids g26-film*)
                pr = r.get('probe')
                BUDGET = {'desktop': 4718592, 'mobile': 1258291}  # 4.5 MB / 1.2 MB, src/config/film.js
                POSTERS = ('poster.webp', 'poster-m.webp')  # mobile set uses poster-m.webp

                def sigdiff(a, b):
                    if not a or not b or len(a) != len(b):
                        return 0.0
                    return round(sum(abs(x - y) for x, y in zip(a, b)) / len(a), 1)

                def caps(x, label):
                    need(x.get('beatsVisible') == 1, f"{label}: {x.get('beatsVisible')} captions visible (want 1)")
                    need(x.get('beatsOn') == 1, f"{label}: {x.get('beatsOn')} captions .is-on (want 1)")
                    ov = x.get('overlap') or {}
                    need(ov.get('plate') == 0, f"{label}: caption sits on the plate/heading box ({ov.get('plate')})")
                    need(ov.get('beat') == 0, f"{label}: caption sits on the frame subject box ({ov.get('beat')})")
                    co = x.get('contrast') or {}
                    for k in ('head', 'beat'):
                        need(co.get(k) is not None and co.get(k) >= MC, f"{label}: caption contrast {k}={co.get(k)} < {MC}")

                if pr == 'film':
                    b, s1, s2 = r.get('before') or {}, r.get('s15') or {}, r.get('s65') or {}
                    e, a2 = r.get('atEnd') or {}, r.get('afterEnd') or {}
                    need(not (r.get('errs') or []), f"console errors: {(r.get('errs') or [])[:3]}")
                    need(b.get('exists') is True, "#film missing on home")
                    need(b.get('state') == 'scrub', f"film state {b.get('state')} (want scrub)")
                    po = b.get('poster') or {}
                    need(po.get('vis') is True and po.get('src') in POSTERS, f"poster not shown before frames {po}")
                    need(po.get('nw', 0) > 1, f"poster not decoded {po}")
                    early = [f for f in (r.get('lazyReqs') or []) if (f.get('n') if isinstance(f, dict) else f) not in POSTERS]
                    need(not early, f"frames requested before the section neared the viewport: {early[:4]}")
                    for k, x in (('p0.15', s1), ('p0.65', s2)):
                        need(x.get('exists') is True, f"{k}: film missing")
                        need(x.get('total', 0) > 0 and x.get('ready') == x.get('total'), f"{k}: preload {x.get('ready')}/{x.get('total')}")
                        need(x.get('shown') == x.get('frame') and x.get('frame', -1) >= 0, f"{k}: frame not drawn {x.get('frame')}/{x.get('shown')}")
                        need((x.get('ink') or 0) > 0.05 and (x.get('sd') or 0) > 3, f"{k}: blank/flat canvas ink={x.get('ink')} sd={x.get('sd')}")
                        need((x.get('white') or 0) < 0.9, f"{k}: canvas mostly white ({x.get('white')})")
                        need(bool(x.get('inkBox')), f"{k}: no frame subject drawn")
                        cv, md = x.get('canvas') or {}, x.get('media') or {}
                        need(bool(md), f"{k}: no .film-media box")
                        need(abs(cv.get('l', 0) - md.get('l', 0)) <= 1 and abs(cv.get('t', 0) - md.get('t', 0)) <= 1
                             and abs(cv.get('w', 0) - (md.get('r', 0) - md.get('l', 0))) <= 1 and abs(cv.get('h', 0) - (md.get('b', 0) - md.get('t', 0))) <= 1,
                             f"{k}: canvas {cv} does not cover its media box {md}")
                        need(md.get('l', 0) >= -1 and md.get('r', 0) <= x.get('cliW', 0) + 1, f"{k}: media box overflows the viewport {md} cliW={x.get('cliW')}")
                        need(cv.get('l', 0) >= -1 and cv.get('t', 0) >= -1 and cv.get('l', 0) + cv.get('w', 0) <= x.get('cliW', 0) + 1,
                             f"{k}: canvas overflows the viewport {cv} cliW={x.get('cliW')}")
                        need(x.get('docW', 0) <= x.get('cliW', 0) + 1, f"{k}: horizontal overflow {x.get('docW')} > {x.get('cliW')}")
                        caps(x, k)
                    need(s1.get('frame') != s2.get('frame'), f"frame index did not change {s1.get('frame')} -> {s2.get('frame')}")
                    sd = sigdiff(s1.get('sig'), s2.get('sig'))
                    need(sd > 4, f"canvas pixels barely changed between 0.15 and 0.65 (mean |d|={sd})")
                    need(s1.get('beatText') != s2.get('beatText'), f"caption did not advance: {s1.get('beatText')!r} -> {s2.get('beatText')!r}")
                    need(e.get('p', 0) >= 0.99 and abs(e.get('stageTop', 99)) <= 1, f"stage not pinned at top at end of section {e}")
                    need(abs(e.get('codaTop', 0) - e.get('vh', 0)) <= 1, f"stage covers the next section at section end (codaTop={e.get('codaTop')} vh={e.get('vh')})")
                    need(a2.get('stageTop', 0) < 0, f"stage still pinned after the section {a2}")
                    need(a2.get('codaTop', 99) < a2.get('vh', 0), f"next section not visible after the film {a2}")
                    need(a2.get('docW', 0) <= a2.get('cliW', 0) + 1, f"horizontal overflow after the film {a2}")
                    files = [f.get('n', '') for f in (r.get('filmFiles') or [])]
                    need(len(files) > 0, "no film asset requested")
                    want, other = ('m-', 'd-') if r['vp'] == 'p375' else ('d-', 'm-')
                    bad = [f for f in files if f.startswith(other)]
                    need(not bad, f"wrong frame set loaded: {bad[:4]}")
                    fr = [f for f in files if f.startswith(want)]
                    need(len(fr) == (s2.get('total') or 0), f"loaded {len(fr)} frames, set has {s2.get('total')}")
                    need(len(files) == len(fr) + 1, f"film set requested {len(files)} entries, want {len(fr)} frames + poster")
                    need(not (r.get('suitLeak') or []), f"coda suit frames requested by the film: {(r.get('suitLeak') or [])[:4]}")
                    need(any(f in POSTERS for f in files), f"poster not loaded: {files[:6]}")
                    tot = sum(f.get('s', 0) for f in (r.get('filmFiles') or []))
                    key = 'mobile' if r['vp'] == 'p375' else 'desktop'
                    need(tot <= BUDGET[key], f"film bytes {tot} > {BUDGET[key]}")
                elif pr in ('reduced', 'save'):
                    x = (r.get('red') if pr == 'reduced' else r.get('save')) or {}
                    label = 'reduced-motion' if pr == 'reduced' else 'saveData'
                    need(x.get('exists') is True, f"{label}: film missing")
                    need(x.get('state') == 'static', f"{label}: film state {x.get('state')} (want static)")
                    need(x.get('stagePos') not in ('sticky', 'fixed'), f"{label}: stage still pinned ({x.get('stagePos')})")
                    need(x.get('secH', 0) <= x.get('vh', 0) * 4, f"{label}: section still tall (scrub) h={x.get('secH')} vh={x.get('vh')}")
                    po = x.get('poster') or {}
                    need(po.get('vis') is True and po.get('src') in POSTERS and po.get('nw', 0) > 1, f"{label}: poster not shown {po}")
                    allb = x.get('beatsAll') or []
                    need(len(allb) == 5 and all(q.get('on') for q in allb), f"{label}: captions not all readable {[q.get('on') for q in allb]}")
                    for i in range(len(allb)):
                        for j in range(i + 1, len(allb)):
                            q, p2 = allb[i].get('r'), allb[j].get('r')
                            if q and p2 and max(0, min(q['r'], p2['r']) - max(q['l'], p2['l'])) * max(0, min(q['b'], p2['b']) - max(q['t'], p2['t'])) > 0:
                                need(False, f"{label}: captions {i} and {j} overlap")
                    need(x.get('docW', 0) <= x.get('cliW', 0) + 1, f"{label}: horizontal overflow {x.get('docW')} > {x.get('cliW')}")
                    files = [f.get('n', '') for f in (r.get('redFiles') if pr == 'reduced' else r.get('saveFiles') or [])]
                    frames = [f for f in files if f.startswith('d-') or f.startswith('m-')]
                    need(not frames, f"{label}: loaded {len(frames)} frames {frames[:3]}")
                    need(any(f in POSTERS for f in files), f"{label}: poster not loaded {files[:6]}")
                elif pr == 'route':
                    rt = r.get('routeFilm') or {}
                    for k in ('studio', 'atelier', 'maison', 'lost-time'):
                        x = rt.get(k) or {}
                        need(not x.get('files'), f"/{k}: film assets requested {x.get('files')}")
                        need(x.get('active') is False, f"/{k}: film still active")
                    bk = rt.get('back') or {}
                    need(bk.get('active') is True, "film not active after returning to /")
                    need(bk.get('state') == 'scrub', f"film state after returning to / = {bk.get('state')}")
                    need(bk.get('total', 0) > 0 and bk.get('ready') == bk.get('total'), f"film did not reload on return {bk.get('ready')}/{bk.get('total')}")
                else:
                    need(False, f"unknown g26 probe {pr}")
            elif g == 28:
                pr = r.get('probe')
                if pr == 'phases':
                    b0, a3, sw, f0, tie, hero, back, again = (r.get(k) or {} for k in
                        ('before', 's3d', 'sSwap', 's0', 'sTie', 'sHero', 'sBack', 'sAgain'))
                    need(b0.get('phase') == '3d', f"beat 4 idle phase {b0.get('phase')}")
                    need(not (r.get('lazyReqs') or []), f"suit assets requested on load {[x.get('n') for x in (r.get('lazyReqs') or [])][:4]}")
                    need(a3.get('phase') == '3d' and a3.get('paused') is False and a3.get('glVis') == 'visible',
                         f"phase A not live 3D {a3.get('phase')}/{a3.get('paused')}/{a3.get('glVis')}")
                    need(a3.get('beat') == '4', f"phase A beat {a3.get('beat')}")
                    need(float(a3.get('suitA') or 0) < 0.02, f"phase A suit overlay on {a3.get('suitA')}")
                    need(sw.get('phase') == 'swap' and 0.0 < float(sw.get('suitA') or 0) < 1.0, f"swap phase {sw.get('phase')} a={sw.get('suitA')}")
                    need(f0.get('phase') == 'film' and (f0.get('frame') or '') in ('0', '1') and f0.get('paused') is True and f0.get('glVis') == 'hidden',
                         f"film frame0 {f0.get('phase')}/{f0.get('frame')}/{f0.get('paused')}/{f0.get('glVis')}")
                    # ±1: index 0 may still be decoding when the probe samples; a neighbour is fine
                    need(0 <= (f0.get('shown') if f0.get('shown') is not None else -9) <= 1,
                         f"frame 0 not drawn shown={f0.get('shown')}")
                    need(float(f0.get('suitA') or 0) > 0.98, f"film overlay opacity {f0.get('suitA')}")
                    walk = r.get('walk') or []
                    fr = [w.get('frame') for w in walk]
                    need(len(fr) >= 5 and all(isinstance(x, int) for x in fr), f"scrub walk {fr}")
                    if fr and all(isinstance(x, int) for x in fr):
                        need(all(fr[i] <= fr[i + 1] for i in range(len(fr) - 1)), f"scrub frames go backwards {fr}")
                        need(fr[-1] > fr[0], f"scrub frames did not advance {fr}")
                        need(all(0 <= x <= (tie.get('n') or 48) - 1 for x in fr), f"scrub frames out of range {fr}")
                    need(tie.get('phase') == 'film' and tie.get('beat') == '4' and tie.get('beatN') == 5,
                         f"tie beat {tie.get('beat')}/{tie.get('beatN')} phase {tie.get('phase')}")
                    cp = tie.get('cap') or {}
                    need(len(cp.get('text') or '') > 12 and cp.get('h', 0) > 6, f"beat 4 caption missing {cp}")
                    need(hero.get('phase') == 'film-hold' and hero.get('ctaOn') is True and hero.get('paused') is True,
                         f"hero hold {hero.get('phase')}/{hero.get('ctaOn')}/{hero.get('paused')}")
                    need(hero.get('beatsOn') == 1 and hero.get('beat') == '4', f"hero beats {hero.get('beatsOn')} beat {hero.get('beat')}")
                    need(hero.get('docW', 0) <= hero.get('cliW', 0) + 1, f"hero overflow {hero.get('docW')} > {hero.get('cliW')}")
                    need(back.get('phase') == '3d' and back.get('paused') is False and back.get('glVis') == 'visible',
                         f"scroll back to 3d {back.get('phase')}/{back.get('paused')}/{back.get('glVis')}")
                    need(again.get('phase') == 'film-hold' and again.get('ctaOn') is True, f"forward again {again.get('phase')}/{again.get('ctaOn')}")
                    names = [f.get('n', '') for f in (r.get('suitFiles') or [])]
                    want, other = ('m-', 'd-') if r['vp'] == 'p375' else ('d-', 'm-')
                    need(not [f for f in names if f.startswith(other)], f"wrong suit frame set {[f for f in names if f.startswith(other)][:4]}")
                    need(len([f for f in names if f.startswith(want)]) >= 6, f"suit frames loaded {names[:8]}")
                    need(any(f in ('poster.webp', 'poster-first.webp', 'poster-m.webp', 'poster-first-m.webp') for f in names),
                         f"suit poster not requested {names[:6]}")
                    tot = sum(f.get('s', 0) for f in (r.get('suitFiles') or []))
                    need(tot <= (838861 if r['vp'] == 'p375' else 2516582), f"suit bytes {tot} > budget")
                    need(not (r.get('errs') or []), f"suit console errors {r.get('errs')}")
                    fa, fb = os.path.join(OUT, f"{r['vp']}-coda-suit-3d-watch.jpg"), os.path.join(OUT, f"{r['vp']}-suit-cut0-watch.jpg")
                    if os.path.exists(fa) and os.path.exists(fb):
                        md = mean_abs_diff(fa, fb, band=FRAME_BAND)
                        need(md <= 12, f"match-cut 3D→frame0 diff {md} > 12 (frame band)")
                    else:
                        need(False, "match-cut shots missing")
                    ft, fh = os.path.join(OUT, f"{r['vp']}-coda-suit-tie-watch.jpg"), os.path.join(OUT, f"{r['vp']}-coda-suit-hero-watch.jpg")
                    if os.path.exists(ft) and os.path.exists(fh):
                        need(mean_abs_diff(ft, fh, band=FRAME_BAND) > 2,
                             "sequence canvas static: 0.5 and 0.95 shots identical in the frame band")
                    else:
                        need(False, "sequence shots missing")
                elif pr == 'reduced':
                    x = r.get('red') or {}
                    need(x.get('phase') == 'film-hold', f"reduced phase {x.get('phase')}")
                    need(x.get('staticMode') is True, f"reduced not static {x.get('staticMode')}")
                    st = x.get('still') or {}
                    need(st.get('vis') is True and st.get('src') in ('poster.webp', 'poster-m.webp') and st.get('nw', 0) > 1,
                         f"reduced poster not shown {st}")
                    need(x.get('beatsOn') == 5 and x.get('beatN') == 5, f"reduced captions {x.get('beatsOn')}/{x.get('beatN')}")
                    need((x.get('canvas') or {}).get('disp') == 'none', f"reduced canvas visible {x.get('canvas')}")
                    need(x.get('docW', 0) <= x.get('cliW', 0) + 1, f"reduced overflow {x.get('docW')} > {x.get('cliW')}")
                    rq = r.get('redReqs') or []
                    need(not [f for f in rq if f.startswith(('d-', 'm-'))], f"reduced loaded frames {[f for f in rq if f.startswith(('d-', 'm-'))][:3]}")
                    need(any(f in ('poster.webp', 'poster-m.webp') for f in rq), f"reduced poster not requested {rq[:5]}")
                elif pr == 'save':
                    x = r.get('save') or {}
                    st = x.get('still') or {}
                    need(x.get('staticMode') is True, f"saveData not static {x.get('staticMode')}")
                    need(st.get('vis') is True and st.get('src') in ('poster.webp', 'poster-m.webp'), f"saveData poster not shown {st}")
                    rq = r.get('saveReqs') or []
                    need(not [f for f in rq if f.startswith(('d-', 'm-'))], f"saveData loaded frames {[f for f in rq if f.startswith(('d-', 'm-'))][:3]}")
                    need(float(x.get('suitA') or 0) > 0.98, f"saveData overlay {x.get('suitA')}")
                elif pr == 'route':
                    rt = r.get('routeSuit') or {}
                    for k in ('studio', 'atelier', 'maison', 'lost-time'):
                        y = rt.get(k) or {}
                        need(not y.get('files'), f"/{k}: suit assets requested {y.get('files')}")
                        need(y.get('active') is False, f"/{k}: suit film still active")
                    bk = rt.get('back') or {}
                    need(bk.get('phase') == 'film' and bk.get('shown') is not None and bk.get('shown') >= 0,
                         f"suit after return to / {bk.get('phase')} shown={bk.get('shown')}")
                else:
                    need(False, f"unknown g28 probe {pr}")
            elif g == 'p3-overlay-tray':
                need(r.get('indexOpen') is False, "index overlay still open when tray opens")
                need(r.get('trayOpen') is True and r.get('panel') is True, "tray did not open from overlay")
                a = r.get('after') or {}
                need(a.get('trayOpen') is False, "Esc did not close tray")
                need(a.get('indexOpen') is False and a.get('ovHidden') is True, f"overlay reopened/left open after Esc {a}")
            elif g == 'p3-tray':
                need(r.get('count') == 1, f"sanitised tray count {r.get('count')}")
                need(r.get('modelId') == 'origin' and r.get('qty') == 3 and r.get('thumb') is None,
                     f"tray item not sanitised qty={r.get('qty')} thumb={r.get('thumb')}")
                need(r.get('panelOpen') is True and 'Origin' in (r.get('panelText') or ''), "sanitised tray did not render")
            pts.append({'vp': r['vp'], 'id': r['id'], 'section': 'gate', 'gate': g})
            continue
        if r.get('hideOk') is False:
            viol.append(f"{tag}: hide failed — watch shot may still contain UI {r.get('hideLeak') or ''}")
            pts.append({'vp': r['vp'], 'id': r['id'], 'section': r['section'], 'hideOk': False})
            continue
        # the plate stays (v5 behaviour), so the copy rect is readable again like any other section
        a = analyze(r)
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
                        # §33 ronde 4 (P1-C): overlap probe — neither control row may sit on the piece
                        for k in ('hud', 'modes'):
                            q = r.get(k)
                            if q and q.get('w', 0) > 1 and hits(bb, q, 4):
                                viol.append(f"{tag}: watch bbox {bb} hits .studio-{k} {q['l']},{q['t']}-{q['r']},{q['b']}")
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

    # §36b ronde 2: a shard that died before emitting g26/g28 used to leave both gates vacuously green
    for gid in ('g26-film', 'g28-suit'):
        for vp in ('d1440', 'p375'):
            if not any(r.get('id') == gid and r.get('vp') == vp for r in rows):
                viol.append(f"{vp} {gid}: row missing — gate did not run")

    # §36b ronde 1: one probe per coda beat — a probe regression (two shots on the same beat)
    # silently dropped beats 2 and 3, so assert the beat ids and that every beat has its own rect
    for vp in sorted({r.get('vp') for r in rows if r.get('vp')}):
        cb = sorted([r for r in rows if r.get('vp') == vp and r.get('section') == 'coda' and r.get('beat') is not None],
                    key=lambda r: r['id'])
        if not cb:
            continue
        beats = [str(r.get('beat')) for r in cb]
        if beats != ['0', '1', '2', '3', '4']:
            viol.append(f"{vp}: coda beat probes {beats} != ['0','1','2','3','4']")
        rects = [tuple(round(r['rect'][k]) for k in ('l', 't', 'r', 'b')) for r in cb if r.get('rect')]
        if len(rects) != len(cb) or len(set(rects)) != len(rects):
            viol.append(f"{vp}: coda beats share a copy rect: {rects}")

    for vp, e in env.items():
        for err in e.get('errs', []):
            viol.append(f"{vp}: console error: {err}")
        if e.get('ext'):
            viol.append(f"{vp}: external requests: {e['ext'][:5]}")
        fonts = e.get('fonts', [])
        fams = {f.split('|')[0].strip('"\'') for f in fonts}
        if not any('Archivo' in f for f in fams) or not any('IBM Plex Mono' in f for f in fams) or not any('Bodoni Moda' in f for f in fams):
            viol.append(f"{vp}: fonts missing, declared={sorted(fams)}")
        if any(f.endswith('|error') for f in fonts):
            viol.append(f"{vp}: font face error: {[f for f in fonts if f.endswith('|error')]}")
        if len(e.get('woff', [])) < 2 or not any('BodoniModa-Variable.woff2' in w for w in e.get('woff', [])):
            viol.append(f"{vp}: woff2 requests {e.get('woff')}")
        try:
            htmlsrc = open('index.html', encoding='utf8').read()
            if 'BodoniModa-Variable.woff2' not in htmlsrc or 'rel="preload"' not in htmlsrc.split('BodoniModa-Variable.woff2')[0][-160:]:
                viol.append(f"{vp}: Bodoni Moda not preloaded in index.html")
        except OSError:
            pass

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
