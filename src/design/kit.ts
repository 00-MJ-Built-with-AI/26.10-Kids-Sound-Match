import { createContext, useContext, useEffect, useState } from 'react';
import { isDesign, type Design, type Look } from '../settings/settings';

/** What a design brings, loaded with its styles only for a child who uses it. Its own screens join here as they are built. */
export interface DesignKit {
  readonly id: Design;
}

/** Each design's code, fetched on demand: `paper: () => import('./paper')`. Empty until the first one is built. */
const LOADERS: Partial<Record<Design, () => Promise<{ kit: DesignKit }>>> = {};

const PREVIEW_KEY = 'ksm.designPreview';
/** `/?design=paper` shows an unfinished design in this tab only; nothing is saved to the child. */
export function previewDesign(): Design | null {
  try {
    const asked = new URLSearchParams(window.location.search).get('design');
    if (asked !== null) sessionStorage.setItem(PREVIEW_KEY, asked);
    const id = sessionStorage.getItem(PREVIEW_KEY) as Look | null;
    return id && isDesign(id) ? id : null;
  } catch {
    return null;
  }
}

const Kit = createContext<DesignKit | null>(null);
export const DesignProvider = Kit.Provider;
/** The complete design on screen, or null for an older look. */
export const useDesign = (): DesignKit | null => useContext(Kit);

/** The chosen design once its code and styles are here. `ready` is false only while they load. */
export function useDesignKit(look: Look): { kit: DesignKit | null; ready: boolean } {
  const [kit, setKit] = useState<DesignKit | null>(null);
  const [failed, setFailed] = useState<Look | null>(null);
  useEffect(() => {
    if (!isDesign(look)) return setKit(null);
    let live = true;
    const load = LOADERS[look];
    if (!load) return setFailed(look);
    load()
      .then((m) => live && setKit(m.kit))
      // Offline before it was ever fetched: the app still opens, in the original look.
      .catch(() => live && setFailed(look));
    return () => {
      live = false;
    };
  }, [look]);
  if (!isDesign(look) || failed === look) return { kit: null, ready: true };
  return kit?.id === look ? { kit, ready: true } : { kit: null, ready: false };
}

/** A picture of the design on screen, e.g. art('paper', 'bunny/wave.webp'). */
export const art = (design: Design, file: string) => `${import.meta.env.BASE_URL}assets/looks/${design}/${file}`;
