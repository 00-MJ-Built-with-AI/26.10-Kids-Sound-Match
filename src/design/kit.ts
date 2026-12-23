import { createContext, useContext, useEffect, useState, type ComponentType } from 'react';
import { isDesign, type Design, type Look } from '../settings/settings';
import type { HomeModel } from './common/home';
import type { LocalizedText } from '../content/types';

/** What Bunny is doing. */
export type Pose = 'wave' | 'cheer' | 'sleep' | 'think' | 'idle' | 'listen' | 'point';

/** The question's pictures, standing in the design's own world. */
export interface StageProps {
  options: readonly string[];
  pictures: Readonly<Record<string, string>>;
  names?: Readonly<Record<string, LocalizedText>>;
  /** ' celebrate', ' faded', ' resting', ' hint-a' or nothing: the same classes in every design. */
  stateOf: (key: string) => string;
  celebrated: (key: string) => boolean;
  onTap: (key: string) => void;
}

/** What a design brings, loaded with its styles only for a child who uses it. */
export interface DesignKit {
  readonly id: Design;
  Home: ComponentType<HomeModel>;
  Bunny: ComponentType<{ mood: Pose; className?: string }>;
  /** What stands behind a game: the farm, the sea, a stage... `stage` is the game or moment on screen. */
  Scenery: ComponentType<{ stage: string }>;
  Stage: ComponentType<StageProps>;
  /** The end of a game, the quiet after it, and time to rest. */
  Celebrate: ComponentType;
  Idle: ComponentType;
  Rest: ComponentType;
  /** The scene at the top of the four welcome screens. */
  Welcome: ComponentType<{ step: number }>;
}

/** Each design's code, fetched on demand. */
const LOADERS: Partial<Record<Design, () => Promise<{ kit: DesignKit }>>> = { paper: () => import('./paper'), clay: () => import('./clay'), cartoon: () => import('./cartoon') };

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

/**
 * The look to show: the chosen one, once a design's code and styles are here. `look` is null only while the first one loads
 * (a switch in Settings keeps the old look until the new one is ready).
 */
export function useDesignKit(want: Look): { kit: DesignKit | null; look: Look | null } {
  const { kit, ready } = useLoaded(want);
  const [last, setLast] = useState<Look | null>(null);
  const [lastKit, setLastKit] = useState<DesignKit | null>(null);
  const look = !isDesign(want) ? want : kit ? want : ready ? 'now' : null;
  if (look !== null && (look !== last || kit !== lastKit)) {
    setLast(look);
    setLastKit(kit);
  }
  return look === null ? { kit: lastKit, look: last } : { kit, look };
}

function useLoaded(look: Look): { kit: DesignKit | null; ready: boolean } {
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
