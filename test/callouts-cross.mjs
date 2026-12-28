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
