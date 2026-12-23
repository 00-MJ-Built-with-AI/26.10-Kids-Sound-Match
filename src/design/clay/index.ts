import '../roles.css';
import './clay.css';
import './drawn.css';
import type { DesignKit } from '../kit';
import { Home } from './Home';
import { Bunny, clay } from './parts';
import { addRelief } from './relief';
import { Celebrate, Idle, Rest, Scenery } from './Scenery';
import { Stage } from './Stage';
import { Welcome } from './Welcome';

addRelief();
/** Bunny's cheer and sleep come at the end of a game with no time to load them: they are fetched with the design, and kept. */
const ready = typeof Image === 'undefined' ? [] : ['bunny/cheer', 'bunny/sleep', 'ui/podium'].map((f) => Object.assign(new Image(), { src: clay(f) }));

export const kit: DesignKit & { ready: readonly HTMLImageElement[] } = { ready, id: 'clay', Home, Bunny, Scenery, Stage, Celebrate, Idle, Rest, Welcome };
