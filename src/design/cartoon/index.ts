import '../roles.css';
import './cartoon.css';
import './drawn.css';
import type { DesignKit } from '../kit';
import { Home } from './Home';
import { Bunny, toon } from './parts';
import { Celebrate, Idle, Rest, Scenery } from './Scenery';
import { Stage } from './Stage';
import { Welcome } from './Welcome';

/** What comes at the end of a game, and behind a right answer, has no time to load then: it is fetched with the design, and kept. */
const ready =
  typeof Image === 'undefined' ? [] : ['bunny/cheer', 'bunny/sleep', 'ui/burst', 'ui/hill'].map((f) => Object.assign(new Image(), { src: toon(f) }));

export const kit: DesignKit & { ready: readonly HTMLImageElement[] } = { ready, id: 'cartoon', Home, Bunny, Scenery, Stage, Celebrate, Idle, Rest, Welcome };
