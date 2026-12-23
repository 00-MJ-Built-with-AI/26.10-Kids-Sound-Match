import { useLayoutEffect, useMemo, type CSSProperties } from 'react';
import { Bunny, Clouds, Garland, Place, seasonNow, toon } from './parts';
import { readyFrames } from './Stage';

/** The paintings behind each world's games: an upright one, a wide one, and whether clouds drift over it. */
const WORLDS: Record<string, { tall: string; wide: string; clouds?: boolean }> = {
  ...Object.fromEntries(['farm', 'garden', 'park', 'road', 'sea'].map((k) => [k, { tall: k, wide: `backgrounds/${k}`, clouds: true }])),
  ...Object.fromEntries(['space', 'stage', 'kitchen', 'playroom'].map((k) => [k, { tall: k, wide: `backgrounds/${k}` }])),
  'hide-room': { tall: 'bedroom', wide: 'wide/bedroom' },
};
/** Evening calm: the same place in the last light. */
const calm = () => document.documentElement.hasAttribute('data-calm');

/** Games that fill the screen with something of their own; the painting stays out of the way. */
const OWN = new Set(['paint', 'camera', 'sleep']);
export function Scenery({ stage }: { stage: string }) {
  const w = WORLDS[document.documentElement.dataset.scene ?? 'garden'] ?? WORLDS.garden,
    season = seasonNow();
  useLayoutEffect(readyFrames, []);
  // While she is choosing, the question's own comic frames fill the screen (Stage).
  if (OWN.has(stage) || stage === 'playing') return null;
  return (
    <div className={`scenery${calm() ? ' dark' : ''}`} aria-hidden="true">
      <Place tall={w.tall} wide={w.wide} />
      {w.clouds && !calm() && !season && <Clouds />}
      {season && <Garland season={season} />}
    </div>
  );
}

/** The end of a game: a comic burst, Bunny leaping on a hill in front of it, and confetti. */
export function Celebrate() {
  const bits = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        n: (i % 6) + 1,
        left: Math.random() * 100,
        delay: Math.random() * 0.7,
        time: 1.6 + Math.random() * 0.9,
        turn: Math.round(Math.random() * 500 - 250),
        size: 5 + Math.random() * 4,
      })),
    [],
  );
  return (
    <div className="toon-party" aria-hidden="true">
      <i className="tn-rays" />
      <i className="tn-dots" />
      <img className="tn-burst" src={toon('ui/burst')} alt="" />
      <i className="tn-hill" />
      <Bunny mood="cheer" className="party-bunny" />
      {bits.map((b, i) => (
        <img
          key={i}
          className="tn-bit"
          src={toon(`ui/bit-${b.n}`)}
          alt=""
          style={
            {
              left: `${b.left}%`,
              width: `calc(${b.size} * var(--m))`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.time}s`,
              '--turn': `${b.turn}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** After a game, and time to rest: night over the meadow, and Bunny asleep. */
const Night = ({ className = '' }: { className?: string }) => (
  <div className={`toon-night ${className}`} aria-hidden="true">
    <Place tall="night" wide="wide/night" />
    <span className="tn-asleep">
      <Bunny mood="sleep" />
      <img className="tn-zz" src={toon('home/zz')} alt="" />
    </span>
  </div>
);
export const Idle = () => <Night />;
export const Rest = () => <Night className="rest" />;
