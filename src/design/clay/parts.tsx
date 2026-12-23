import { art } from '../pics';
import type { Pose } from '../kit';

export const clay = (file: string) => art(`${file}.webp`, 'clay');

/** Something of the set, standing on the studio floor. */
export function Prop({ file, x, y = 0, h, className = '', flip }: { file: string; /** % across */ x: number; y?: number; /** height, in hundredths of the screen's shorter side */ h: number; className?: string; flip?: boolean }) {
  return <img className={`cl-prop ${className}`} src={clay(`prop/${file}`)} alt="" draggable={false} style={{ left: `${x}%`, bottom: `${y}%`, height: `calc(${h} * var(--m))`, ...(flip ? { scale: '-1 1' } : {}) }} />;
}
/** Something hanging into the picture on its string. */
export function Hung({ file, x, h, delay = 0, className = '' }: { file: string; x: number; h: number; delay?: number; className?: string }) {
  return <img className={`cl-hung ${className}`} src={clay(`prop/${file}`)} alt="" draggable={false} style={{ left: `${x}%`, height: `calc(${h} * var(--m))`, animationDelay: `${-delay}s` }} />;
}
/** A string across the studio, hung again and again where the wall is wide. */
export const Flags = ({ src }: { src: string }) => <i className="cl-flags" style={{ backgroundImage: `url(${src})` }} aria-hidden="true" />;
/** A ledge of the studio: its floor, its round edge and the wall under it. y: where things on it stand. */
export const Ledge = ({ y }: { y: number }) => <i className="cl-ledge" style={{ top: y }} aria-hidden="true" />;

/** Bunny, modelled anew for every pose and filmed a picture at a time. */
export const Bunny = ({ mood, className = '' }: { mood: Pose; className?: string }) => <span className={`clay-bunny clay-${mood} mascot-${mood} ${className}`} aria-hidden="true" />;
