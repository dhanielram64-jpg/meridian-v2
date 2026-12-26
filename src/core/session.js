import { STUDIO } from '../config/models.js';

// Shared model selection across Showcase and Studio (V2.16/V2.20): in-memory only.
let selected = 'origin';
const valid = (id) => STUDIO.some((m) => m.id === id);

export const getSelected = () => selected;
export function setSelected(id) {
  if (valid(id)) selected = id;
}
export function indexOfSelected() {
  return Math.max(0, STUDIO.findIndex((m) => m.id === selected));
}
