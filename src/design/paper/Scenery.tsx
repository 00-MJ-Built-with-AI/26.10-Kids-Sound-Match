import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { Bunny, Hill, Hung, paper, Prop } from './parts';

/** Each world: its sky (or wall), four sheets of paper from the back to the front, and what stands in it. */
interface World {
  sky: string;
  sheets: [string, string, string, string];
  edge?: 'hill1' | 'wave' | 'flat' | 'scallop';
  hung: ReactNode;
  back?: ReactNode;
}
const clouds = [<Hung key="a" file="sky/cloud1" x={4} h={27} />, <Hung key="b" file="sky/cloud2" x={58} h={19} delay={3} />, <Hung key="c" file="sky/cloud3" x={78} h={34} delay={5} />];
const stars = [<Hung key="a" file="sky/star1" x={8} h={24} />, <Hung key="b" file="sky/star2" x={30} h={17} delay={2} />, <Hung key="c" file="sky/star3" x={62} h={30} delay={4} />, <Hung key="d" file="sky/star2" x={84} h={22} delay={1} />];
export const WORLDS: Record<string, World> = {
  farm: { sky: '#8ccbe8', sheets: ['#f8bd4a', '#f6a81c', '#5db374', '#2f8f4e'], hung: clouds, back: <><Prop file="prop/barn" x={62} h={38} /><Prop file="prop/fence" x={2} h={15} /></> },
  garden: { sky: '#c4e5f3', sheets: ['#a9d88f', '#5db374', '#3d9c5a', '#2f8f4e'], hung: [<Hung key="s" file="sky/sun" x={66} y={3} h={42} />, ...clouds.slice(0, 2)], back: <><Prop file="town/tree1" x={6} h={36} /><Prop file="town/flower1" x={38} h={18} /><Prop file="town/flower3" x={50} h={15} /><Prop file="town/bush" x={70} h={20} /></> },
  park: { sky: '#8ccbe8', sheets: ['#a9d88f', '#6cc07f', '#f6a81c', '#2f8f4e'], hung: [<img key="b" className="bunting" src={paper('ui/bunting')} alt="" />, ...clouds.slice(1)], back: <><Prop file="prop/tent" x={56} h={40} /><Prop file="town/tree2" x={4} h={38} /></> },
  road: { sky: '#c4e5f3', sheets: ['#a9d88f', '#8a93a3', '#f6a81c', '#4a5568'], edge: 'flat', hung: clouds.slice(0, 2), back: <><img className="skyline" src={paper('prop/city')} alt="" /><Prop file="prop/light" x={82} h={34} /></> },
  sea: { sky: '#c4e5f3', sheets: ['#8ccbe8', '#5c86e0', '#2b4fbf', '#22387f'], edge: 'wave', hung: [<Hung key="s" file="sky/sun" x={64} y={4} h={36} />, <Hung key="g" file="prop/gull" x={14} h={24} />, <Hung key="h" file="prop/gull" x={40} h={18} delay={3} />], back: <Prop file="prop/boat" x={10} h={38} className="bob" /> },
  space: { sky: '#22387f', sheets: ['#7a4fb8', '#5b3a98', '#2b4fbf', '#182a63'], hung: [...stars, <Hung key="p" file="prop/planet" x={66} h={46} delay={2} />, <Hung key="q" file="prop/planet2" x={12} h={34} delay={5} />], back: <Prop file="prop/rocket" x={40} h={34} /> },
  stage: { sky: '#fceFd2', sheets: ['#f6a81c', '#c99a66', '#b5804c', '#9a6a3e'], edge: 'flat', hung: [<img key="v" className="valance" src={paper('prop/valance')} alt="" />], back: <><img className="curtain a" src={paper('prop/curtain')} alt="" /><img className="curtain b" src={paper('prop/curtain')} alt="" /></> },
  kitchen: { sky: '#ffdf9b', sheets: ['#fbfbf7', '#8ccbe8', '#2c9c9a', '#1f7f80'], edge: 'scallop', hung: [<Hung key="l" file="prop/lamp" x={42} h={36} />, <Hung key="p" file="prop/pan" x={76} h={34} delay={3} />], back: <Prop file="prop/shelf" x={3} h={24} y={24} /> },
  playroom: { sky: '#fac3cf', sheets: ['#f490a8', '#ffc94a', '#8ccbe8', '#2b4fbf'], edge: 'flat', hung: [<img key="b" className="bunting" src={paper('ui/bunting')} alt="" />, <Hung key="s" file="sky/star1" x={48} h={32} />], back: <><Prop file="prop/window" x={3} h={44} y={16} /><Prop file="prop/blocks" x={64} h={28} /></> },
  'hide-room': { sky: '#c4e5f3', sheets: ['#f8bd4a', '#f6a81c', '#e8452c', '#c93a2a'], edge: 'flat', hung: [<Hung key="l" file="prop/lamp" x={44} h={34} />], back: <><Prop file="prop/door" x={70} h={56} /><Prop file="prop/window" x={3} h={40} y={20} /></> },
};
const NIGHT = { sky: '#182a63', sheets: ['#22387f', '#1d3170', '#172858', '#111f48'] as const };
export const worldNow = (): World => WORLDS[document.documentElement.dataset.scene ?? 'garden'] ?? WORLDS.garden;
/** Evening calm: the same place, after dark. */
export const calm = () => document.documentElement.hasAttribute('data-calm');
export const sheetVars = (): CSSProperties => {
  const w = worldNow(), s = calm() ? NIGHT.sheets : w.sheets;
  return Object.fromEntries(s.map((c, i) => [`--s${i + 1}`, c])) as CSSProperties;
};

/** Ramadan and Eid: lanterns and a crescent hang over every game. */
function Lanterns() {
  const season = document.documentElement.dataset.season;
  if (!season) return null;
  return (
    <>
      <Hung file="sky/lantern1" x={24} h={44} delay={1} />
      <Hung file="sky/crescent" x={47} h={26} delay={4} />
      <Hung file="sky/lantern1" x={66} h={34} delay={6} />
    </>
  );
}

/** Games that fill the screen with something of their own; the scenery stays out of the way. */
const OWN = new Set(['paint', 'camera', 'sleep']);
export function Scenery({ stage }: { stage: string }) {
  const w = worldNow(), dark = calm();
  if (OWN.has(stage)) return null;
  // The question's pictures bring their own sheets of paper to stand on (Stage).
  const own = stage === 'playing';
  return (
    <div className={`scenery at-${stage}${dark ? ' dark' : ''}`} style={{ background: `${dark ? NIGHT.sky : w.sky}`, ...sheetVars() }} aria-hidden="true">
      {dark ? stars : w.hung}
      <Lanterns />
      {!own && (
        <>
          <div className="scenery-back">{w.back}</div>
          <Hill edge={w.edge ?? 'hill1'} color="var(--s2)" className="g1" />
          <Hill edge={w.edge ?? 'hill2'} color="var(--s3)" className="g2" />
          <Hill edge={w.edge ?? 'hill3'} color="var(--s4)" className="g3" />
        </>
      )}
      <span className="lamp-light" />
    </div>
  );
}

/** The end of a game: the sun opens like a pop-up book, Bunny jumps, and paper shapes fall. */
export function Celebrate() {
  const bits = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ n: (i % 6) + 1, left: Math.random() * 100, delay: Math.random() * 0.7, time: 1.5 + Math.random() * 0.9, turn: Math.round(Math.random() * 500 - 250), size: 5 + Math.random() * 4 })), []);
  return (
    <div className="paper-party" aria-hidden="true">
      <img className="rays" src={paper('ui/rays')} alt="" />
      <img className="bunting" src={paper('ui/bunting')} alt="" />
      <img className="party-burst" src={paper('ui/burst')} alt="" />
      <Hill edge="hill2" color="#5db374" className="party-hill" />
      <Bunny mood="cheer" className="party-bunny" />
      <img className="party-balloon a" src={paper('sky/balloon')} alt="" />
      <img className="party-balloon b" src={paper('sky/balloon')} alt="" />
      {bits.map((b, i) => (
        <img key={i} className="bit" src={paper(`ui/bit-${b.n}`)} alt="" style={{ left: `${b.left}%`, width: `calc(${b.size} * var(--m))`, animationDelay: `${b.delay}s`, animationDuration: `${b.time}s`, '--turn': `${b.turn}deg` } as CSSProperties} />
      ))}
    </div>
  );
}

function NightTown({ children }: { children?: ReactNode }) {
  return (
    <>
      {stars}
      <Hung file="sky/moon" x={36} h={62} delay={2} />
      <Hill edge="hill1" color="#2b4fbf" className="n1" />
      <Hill edge="hill3" color="#22387f" className="n2" />
      {children}
      <Hill edge="hill2" color="#182a63" className="n3" />
    </>
  );
}
/** After a game: evening in the paper town, waiting quietly. */
export const Idle = () => (
  <div className="paper-night" aria-hidden="true">
    <NightTown>
      <Bunny mood="sleep" className="night-bunny" />
    </NightTown>
  </div>
);
/** Time to rest: the moon is asleep too. */
export const Rest = () => (
  <div className="paper-night rest" aria-hidden="true">
    <NightTown>
      <Bunny mood="sleep" className="night-bunny" />
    </NightTown>
  </div>
);
