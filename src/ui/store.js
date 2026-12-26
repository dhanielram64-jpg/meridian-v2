import { STUDIO, byId, defaultVariant } from '../config/models.js';

// V2.17/V2.18 persistence: studio variants + tray. localStorage only, never network.
const K_VAR = 'meridian.studio.v1';
const K_TRAY = 'meridian.tray.v1';

const read = (k, fb) => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || 'null');
    return v ?? fb;
  } catch {
    return fb;
  }
};
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: session-only */ }
};

let variants = read(K_VAR, {});
const rawTray = read(K_TRAY, []);
// V2.20 sanitize persisted tray: drop corrupt rows before drawer/render can touch them.
const cleanTray = (list) => (Array.isArray(list) ? list : []).flatMap((it) => {
  if (!it || typeof it !== 'object' || !STUDIO.some((m) => m.id === it.modelId)) return [];
  const m = byId(it.modelId);
  const variant = {};
  for (const g of m.groups) {
    const opt = it.variant && g.options.find((o) => o.id === it.variant[g.id]);
    variant[g.id] = opt ? opt.id : defaultVariant(m)[g.id];
  }
  const qty = Math.max(1, Math.min(3, Math.round(Number(it.qty)) || 1));
  const price = Number(it.price);
  if (!Number.isFinite(price) || price < 0) return [];
  return [{ modelId: it.modelId, variant, price, qty, ...(typeof it.thumb === 'string' && it.thumb.startsWith('data:') ? { thumb: it.thumb } : {}) }];
});
let tray = cleanTray(rawTray);
if (JSON.stringify(tray) !== JSON.stringify(rawTray)) write(K_TRAY, tray);
const subs = new Set();
const emit = (what) => { for (const f of subs) f(what); };

export function variantOf(id) {
  const m = byId(id);
  const d = defaultVariant(m);
  const saved = variants[id] || {};
  for (const g of m.groups) if (saved[g.id] && g.options.some((o) => o.id === saved[g.id])) d[g.id] = saved[g.id];
  return d;
}

export function setVariantOption(id, group, optId) {
  variants = { ...variants, [id]: { ...variantOf(id), [group]: optId } };
  write(K_VAR, variants);
  emit('variant');
}

export function resetVariant(id) {
  const next = { ...variants };
  delete next[id];
  variants = next;
  write(K_VAR, variants);
  emit('variant');
}

export const trayItems = () => tray;
export const trayCount = () => tray.reduce((s, it) => s + it.qty, 0);

export function addToTray(item) {
  const key = item.modelId + '|' + JSON.stringify(item.variant);
  const i = tray.findIndex((it) => it.modelId + '|' + JSON.stringify(it.variant) === key);
  if (i >= 0) tray[i] = { ...tray[i], qty: Math.min(3, tray[i].qty + 1), price: item.price, thumb: item.thumb || tray[i].thumb };
  else tray = [...tray, { ...item, qty: Math.min(3, item.qty || 1) }];
  write(K_TRAY, tray);
  emit('tray');
}

export function setQty(i, qty) {
  if (!tray[i]) return;
  tray[i] = { ...tray[i], qty: Math.max(1, Math.min(3, qty)) };
  write(K_TRAY, tray);
  emit('tray');
}

export function removeItem(i) {
  tray = tray.filter((_, k) => k !== i);
  write(K_TRAY, tray);
  emit('tray');
}

export function clearTray() {
  tray = [];
  write(K_TRAY, tray);
  emit('tray');
}

export const subscribe = (fn) => { subs.add(fn); return () => subs.delete(fn); };

export const modelIds = STUDIO.map((m) => m.id);
