import type { Design } from '../settings/settings';

/** The complete design on screen (set on <html> by App), for the parts that aren't inside a component. */
export const designNow = (): Design | null => (typeof document === 'undefined' ? null : ((document.documentElement.dataset.design as Design | undefined) ?? null));

/** Where a design keeps its own picture of a word: Paper Town has a word's photo and its drawing as two pictures. */
export const wordArt = (design: Design, assetPath: string) =>
  assetPath.replace(/^packs\//, `looks/${design}/words/`).replace(/\.(\w+)$/, (_, ext: string) => (design === 'paper' && ext === 'svg' ? '.draw.webp' : '.webp'));

/**
 * The address of one of the app's own drawings ('packs/animals/cow.svg', 'tiles/paint.svg', 'avatars/g1.svg' or 'backgrounds/farm.svg'), in the
 * design on screen. The older looks show the drawing itself.
 */
export function pic(path: string): string {
  const design = designNow(), base = import.meta.env.BASE_URL;
  if (!design) return /^(avatars|backgrounds)\//.test(path) ? `${base}${path}` : `${base}assets/${path}`;
  return `${base}assets/${path.startsWith('packs/') ? wordArt(design, path) : `looks/${design}/${path.replace(/\.\w+$/, '.webp')}`}`;
}

/** A picture that belongs to the design itself, e.g. art('bunny/wave.webp'). */
export const art = (file: string, design: Design | null = designNow()) => `${import.meta.env.BASE_URL}assets/looks/${design ?? 'paper'}/${file}`;
