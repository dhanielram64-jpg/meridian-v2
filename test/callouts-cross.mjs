// Self-check for untangleCross: replay the §29 d1440 coda beat-0 crossing from CI
// (coda-dial wrapped to 178x31, coda-crystal below its anchor) and require the swap to clean it.
import assert from 'node:assert/strict';
import { leaderPath, leaderCross, untangleCross } from '../src/ui/callouts.js';

const S = { l: 658.3, t: 283.8, r: 1213.6, b: 661.0 };
const env = { top: 60, pad: 12, H: 900, S, safe: [], gap: 16, minLead: 48, maxLead: 340 };
const mk = (id, ax, ay, x, y, w, h, side = 'left') => ({
  id, ax, ay, x, y, w, h, side, rect: { l: x, t: y, r: x + w, b: y + h },
  geo: leaderPath(ax, ay, x, y, w, h, side),
});
const laid = [
  mk('dial', 873.5, 430.3, 466.3, 216.8, 178, 31),
  mk('crystal', 937.2, 393.1, 506.3, 384.1, 138, 18),
];
assert.ok(leaderCross(laid[0].geo.d, laid[1].geo.d), 'fixture must reproduce the crossing');
const fixed = untangleCross(laid, env);
assert.equal(fixed.length, 1, 'swap must resolve the crossing');
assert.ok(!leaderCross(laid[0].geo.d, laid[1].geo.d), 'leaders still cross after swap');
assert.ok(laid[0].geo.len <= env.maxLead && laid[1].geo.len <= env.maxLead, 'leader cap kept');
assert.ok(laid[0].rect.b <= env.H - env.pad && laid[1].y >= env.top, 'labels stay on screen');
console.log('callouts-cross ok');

// §30 d1920: the dial label wrapped (180x31) above the copy column and the crystal sits on its
// own anchor row — the swap breaks the 340px cap, so the pair is stacked instead (dial below).
{
  const S2 = { l: 930.4, t: 334.6, r: 1597.6, b: 798.2 };
  const env2 = { top: 60, pad: 12, H: 1080, S: S2, safe: [{ l: 277, t: 339, r: 730, b: 761 }], gap: 14, minLead: 48, maxLead: 340 };
  const l2 = [
    mk('dial', 1160.0, 513.4, 736.4, 281.9, 180, 31),
    mk('crystal', 1244.0, 469.6, 778.4, 460.6, 138, 18),
  ];
  assert.ok(leaderCross(l2[0].geo.d, l2[1].geo.d), 'd1920 fixture must reproduce the crossing');
  assert.equal(untangleCross(l2, env2).length, 1, 'd1920 pair must be untangled');
  assert.ok(!leaderCross(l2[0].geo.d, l2[1].geo.d), 'd1920 leaders still cross');
  assert.equal(Math.round(l2[0].y), 493, 'dial stacked right under the crystal label');
  assert.equal(Math.round(l2[1].y), 461, 'crystal keeps its anchor row');
  assert.ok(l2[0].geo.len <= 340 && l2[1].geo.len <= 340, 'd1920 leader cap kept');
  console.log('callouts-cross d1920 ok');
}
