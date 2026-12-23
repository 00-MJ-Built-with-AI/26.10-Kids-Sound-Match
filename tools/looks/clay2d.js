// For recolour.mjs: the clay stick nearest to a colour.
import { stick } from './clay-relief.js';
export const card = (c) => '#' + stick(c, 0.85).slice(0, 3).map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
