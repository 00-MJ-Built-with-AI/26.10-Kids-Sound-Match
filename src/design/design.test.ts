import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { gaps } from '../../tools/looks/coverage.mjs';
import { choosePictures } from '../ui/kid/layout';
import { DESIGNS, defaultSettings, isDesign, LOOKS, OLDER_LOOKS, READY_DESIGNS, sanitizeSettings } from '../settings/settings';
import { applyLook } from '../content/looks';
import type { LoadedItem, LoadedPack, ResolvedAsset } from '../content/types';
import { wordArt } from './pics';

describe('the three complete designs', () => {
  it('are offered only when every picture is there', () => {
    for (const d of READY_DESIGNS) expect(gaps(d), d).toEqual([]);
    for (const d of READY_DESIGNS) expect(fs.existsSync(path.resolve('public/assets/looks', d, 'ui/preview.webp')), d).toBe(true);
  });
  it('sit beside the older looks, and an older choice stays as it was', () => {
    expect(LOOKS).toEqual([...OLDER_LOOKS, ...DESIGNS]);
    for (const look of LOOKS) expect(sanitizeSettings({ ...defaultSettings('en'), look }, 'en').look).toBe(look);
    expect(sanitizeSettings({ look: 'lantern' }, 'en').look).toBe('now');
    expect(OLDER_LOOKS.some(isDesign)).toBe(false);
  });
  it('gives every role its value, so nothing falls back to another look', () => {
    const roles = fs.readFileSync(path.resolve('src/design/roles.css'), 'utf8');
    const used = new Set([...roles.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
    for (const d of DESIGNS) {
      const file = path.resolve('src/design', d, `${d}.css`);
      if (!fs.existsSync(file)) continue;
      const css = fs.readFileSync(file, 'utf8');
      const missing = [...used].filter((r) => !css.includes(`${r}:`) && !roles.includes(`${r}:`));
      expect(missing, d).toEqual([]);
    }
  });
});

describe('word pictures', () => {
  const asset = (path: string, photo: boolean, art: ResolvedAsset['art']): ResolvedAsset => ({ path, url: `/assets/${path}`, real: true, photo, art });
  const pack = (images: ResolvedAsset[], drawings: ResolvedAsset[]) => [{ id: 'p', items: [{ key: 'cat', images, drawings } as unknown as LoadedItem] } as unknown as LoadedPack];
  it('keep a photo and a drawing apart in Paper Town', () => {
    expect(wordArt('paper', 'packs/animals/cat.jpg')).toBe('looks/paper/words/animals/cat.webp');
    expect(wordArt('paper', 'packs/animals/cat.svg')).toBe('looks/paper/words/animals/cat.draw.webp');
    expect(wordArt('clay', 'packs/animals/cat.svg')).toBe('looks/clay/words/animals/cat.webp');
    const [p] = applyLook(pack([asset('packs/a/cat.jpg', true, { paper: '/x.webp' })], [asset('packs/a/cat.svg', false, { paper: '/x.draw.webp' })]), 'paper');
    expect(p.items[0].images[0]).toMatchObject({ url: '/x.webp', photo: true, square: '/assets/packs/a/cat.jpg' });
    expect(p.items[0].drawings?.[0]).toMatchObject({ url: '/x.draw.webp', photo: false });
  });
  it('make a question all drawings when one of its animals has no photo to cut out', () => {
    const words = ['cat', 'parrot'].map((k) => pack([asset(`packs/animals/${k}.jpg`, true, { paper: `/${k}.webp` })], [asset(`packs/animals/${k}.svg`, false, { paper: `/${k}.draw.webp` })]));
    const items = words.map((w, i) => ({ ...applyLook(w, 'paper')[0].items[0], key: String(i) }));
    expect(choosePictures(items)).toEqual({ 0: '/cat.draw.webp', 1: '/parrot.draw.webp' });
    expect(choosePictures([items[0]])).toEqual({ 0: '/cat.webp' });
  });
  it("never redraw the family's own photos", () => {
    const own = { ...asset('packs/a/mum.jpg', true, { paper: '/x.webp', clay: '/x.webp' }), url: 'blob:1' };
    for (const d of DESIGNS) expect(applyLook(pack([own], []), d)[0].items[0].images[0].url).toBe('blob:1');
  });
});
