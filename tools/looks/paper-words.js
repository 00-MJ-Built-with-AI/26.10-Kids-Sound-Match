// Paper Town's words: photos are printed and cut out, drawings are made again from cut card.
import { collage, photoWord } from './paper2d.js';
export async function word(from) {
  const m = /^packs\/(.+)\.(\w+)$/.exec(from);
  if (m && m[2] !== 'svg') return { shots: [await photoWord(m[1])], quality: 0.66 };
  return { ...(await collage('/public/assets/' + from)), quality: 0.7 };
}
