// Paper Town's words: photos are printed and cut out, drawings are made again from cut card.
import { collage, photoWord } from './paper2d.js';
export async function word(from) {
  const m = /^packs\/(.+)\.(\w+)$/.exec(from);
  if (m && m[2] !== 'svg') return { shots: [await photoWord(m[1])], quality: 0.66 };
  if (from.startsWith('../backgrounds/')) return { ...(await collage('/public/backgrounds/' + from.slice(15), { size: 1000, whole: !/season-/.test(from) })), quality: 0.62 };
  return { ...(await collage('/public/assets/' + from)), quality: 0.7 };
}
