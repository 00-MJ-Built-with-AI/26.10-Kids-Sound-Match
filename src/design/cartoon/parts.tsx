import type { CSSProperties } from 'react';
import { art } from '../pics';
import type { Pose } from '../kit';

export const toon = (file: string) => art(`${file}.webp`, 'cartoon');

/** Bunny, drawn in ink: six pictures to a pose. */
export const Bunny = ({ mood, className = '' }: { mood: Pose; className?: string }) => (
  <span className={`toon-bunny toon-${mood} mascot-${mood} ${className}`} aria-hidden="true" />
);

/** A painted place filling the screen: one painting for an upright screen, one for a wide one. */
export const Place = ({ tall, wide, className = '' }: { tall: string; wide: string; className?: string }) => (
  <i className={`tn-place ${className}`} style={{ '--tall': `url(${toon(`place/${tall}`)})`, '--wide': `url(${toon(wide)})` } as CSSProperties} />
);
/** Clouds that drift across a sky. */
export const Clouds = () => (
  <>
    {[0, 1].map((i) => (
      <img key={i} className={`tn-cloud c${i}`} src={toon('ui/cloud')} alt="" draggable={false} />
    ))}
  </>
);
/** Ramadan and Eid: a string of lanterns, hung again and again where the screen is wide. */
export const Garland = ({ season }: { season: string }) => (
  <i className="tn-garland" style={{ backgroundImage: `url(${toon(`backgrounds/season-${season}`)})` }} aria-hidden="true" />
);
export const seasonNow = () => {
  const season = document.documentElement.dataset.season;
  return season === 'ramadan' || season === 'eid' ? season : null;
};

/** How large a word in thick lettering may be: its letters, for the style sheet. */
export const letters = (text: string) => ({ '--n': Math.max(4, Array.from(text.normalize('NFC').replace(/\p{M}/gu, '')).length) }) as CSSProperties;
