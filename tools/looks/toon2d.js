// For recolour.mjs: the paint pot nearest to a colour.
import { paint } from './cartoon-ink.js';
export const card = (c) => '#' + paint(c).slice(0, 3).map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
