// Clay Studio's words: every drawing modelled in clay (clay-relief.js).
import { landscape, model } from './clay-relief.js';
import { wordPieces } from './models.js';
const un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export async function word(from, { spp = 224, size = 460 } = {}) {
  if (/backgrounds\/(?!season-)/.test(from)) return { ...(await landscape('/public/' + from.slice(3), { spp: Math.min(160, spp) })), quality: 0.72 };
  const o = { spp, size }; if (/season-/.test(from)) Object.assign(o, { stand: false, size: 1100, K: 2.2 }); if (/counting\//.test(from)) o.board = '#FFF6EA'; if (/shapes\//.test(from)) o.own = () => un('#4F6BEB');
  return { ...(await model(await wordPieces(from), o)), quality: 0.72 };
}
