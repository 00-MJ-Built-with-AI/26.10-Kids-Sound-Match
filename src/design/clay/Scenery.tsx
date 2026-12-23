import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { art } from '../pics';
import { Bunny, clay, Flags, Hung, Prop } from './parts';

/** Each game has one studio backdrop, a single colour from floor to wall, with a few things of the set around it. */
interface World {
  wall: string;
  hung?: ReactNode;
  set?: ReactNode;
}
const clouds = [<Hung key="a" file="cloud1" x={4} h={25} />, <Hung key="b" file="cloud2" x={64} h={20} delay={3} />];
const stars = [<Hung key="a" file="star" x={8} h={20} />, <Hung key="b" file="star2" x={32} h={14} delay={2} />, <Hung key="c" file="star" x={62} h={26} delay={4} />, <Hung key="d" file="star2" x={86} h={18} delay={1} />];
const flags = <Flags key="f" src={clay('prop/bunting')} />;
const CORAL = '#ff8b7a', MINT = '#7ad3b4', BUTTER = '#ffd65c', PERI = '#8c9cff', SAND = '#f2c9a1';
export const WORLDS: Record<string, World> = {
  farm: { wall: MINT, hung: clouds, set: <><Prop file="barn" x={64} h={34} /><Prop file="fence" x={3} h={15} /></> },
  garden: { wall: SAND, hung: [<Hung key="s" file="sun" x={64} h={36} />, clouds[0]], set: <><Prop file="tree1" x={4} h={36} /><Prop file="flower1" x={72} h={18} /><Prop file="flower2" x={84} h={14} /></> },
  park: { wall: BUTTER, hung: [flags], set: <><Prop file="tent" x={64} h={34} /><Prop file="tree2" x={3} h={34} /></> },
  road: { wall: SAND, hung: clouds, set: <><Prop file="city" x={3} h={36} /><Prop file="light" x={84} h={30} /></> },
  sea: { wall: PERI, hung: [<Hung key="s" file="sun" x={66} h={30} />, <Hung key="g" file="gull" x={14} h={18} />, <Hung key="h" file="gull" x={42} h={13} delay={3} />], set: <Prop file="boat" x={6} h={34} className="cl-bob" /> },
  space: { wall: PERI, hung: [stars[0], stars[1], <Hung key="p" file="planet" x={64} h={32} delay={2} />, <Hung key="q" file="planet2" x={18} h={28} delay={5} />], set: <Prop file="rocket" x={74} h={34} /> },
  stage: { wall: CORAL, hung: [flags], set: <><Prop file="balloon1" x={4} h={34} /><Prop file="balloon2" x={82} h={38} /></> },
  kitchen: { wall: BUTTER, hung: [<Hung key="l" file="lamp" x={42} h={26} />, <Hung key="p" file="pan" x={78} h={24} delay={3} />], set: <Prop file="shelf" x={3} y={26} h={24} /> },
  playroom: { wall: MINT, hung: [flags], set: <><Prop file="window" x={5} y={26} h={32} /><Prop file="balloon3" x={82} h={34} /></> },
  'hide-room': { wall: PERI, hung: [<Hung key="l" file="lamp" x={42} h={26} />], set: <><Prop file="door" x={72} h={46} /><Prop file="window" x={5} y={24} h={30} /></> },
};
const NIGHT = '#33438f';
const worldNow = (): World => WORLDS[document.documentElement.dataset.scene ?? 'garden'] ?? WORLDS.garden;
/** Evening calm: the same studio with the big lamps off. */
const calm = () => document.documentElement.hasAttribute('data-calm');

/** Ramadan and Eid: a string of lanterns across the studio. */
function Season() {
  const season = document.documentElement.dataset.season;
  return season === 'ramadan' || season === 'eid' ? <Flags src={art(`backgrounds/season-${season}.webp`, 'clay')} /> : null;
}

/** Games that fill the screen with something of their own; the studio stays out of the way. */
const OWN = new Set(['paint', 'camera', 'sleep']);
export function Scenery({ stage }: { stage: string }) {
  const w = worldNow(), dark = calm(), season = Boolean(document.documentElement.dataset.season);
  if (OWN.has(stage)) return null;
  // While she is choosing, only the plain studio: the question's own ledges stand in it (Stage).
  const choosing = stage === 'playing';
  return (
    <div className={`scenery cl-studio${choosing ? ' choosing' : ''}${dark ? ' dark' : ''}`} style={{ '--wall': dark ? NIGHT : w.wall } as CSSProperties} aria-hidden="true">
      {!choosing && <i className="cl-ledge floor" />}
      {!choosing && !season && (dark ? stars : w.hung)}
      <Season />
      {!choosing && <div className="cl-set">{w.set}</div>}
    </div>
  );
}

/** The end of a game: Bunny jumps on the turntable and small pieces of clay rain down. */
export function Celebrate() {
  const bits = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ n: (i % 6) + 1, left: Math.random() * 100, delay: Math.random() * 0.7, time: 1.5 + Math.random() * 0.9, turn: Math.round(Math.random() * 500 - 250), size: 5 + Math.random() * 4 })), []);
  return (
    <div className="clay-party cl-studio" style={{ '--wall': BUTTER } as CSSProperties} aria-hidden="true">
      <i className="cl-ledge floor" />
      {flags}
      <img className="cl-podium" src={clay('ui/podium')} alt="" />
      <Bunny mood="cheer" className="party-bunny" />
      <img className="cl-balloon a" src={clay('prop/balloon1')} alt="" />
      <img className="cl-balloon b" src={clay('prop/balloon2')} alt="" />
      <img className="cl-balloon c" src={clay('prop/balloon3')} alt="" />
      {bits.map((b, i) => (
        <img key={i} className="cl-bit" src={clay(`ui/bit-${b.n}`)} alt="" style={{ left: `${b.left}%`, width: `calc(${b.size} * var(--m))`, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s`, '--turn': `${b.turn}deg` } as CSSProperties} />
      ))}
    </div>
  );
}

/** After a game, and time to rest: the lamps are low and Bunny is asleep under a blanket. */
const Night = ({ className = '' }: { className?: string }) => (
  <div className={`clay-night cl-studio dark ${className}`} style={{ '--wall': NIGHT } as CSSProperties} aria-hidden="true">
    <i className="cl-ledge floor" />
    {stars}
    <Hung file="moon" x={40} h={52} delay={2} className="cl-moon" />
    <Bunny mood="sleep" className="night-bunny" />
  </div>
);
export const Idle = () => <Night />;
export const Rest = () => <Night className="rest" />;
