import '../roles.css';
import './paper.css';
import './drawn.css';
import type { DesignKit } from '../kit';
import { Home } from './Home';
import { Bunny } from './parts';
import { Celebrate, Idle, Rest, Scenery } from './Scenery';
import { Stage } from './Stage';

export const kit: DesignKit = { id: 'paper', Home, Bunny, Scenery, Stage, Celebrate, Idle, Rest };
