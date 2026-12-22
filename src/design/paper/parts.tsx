import type { CSSProperties, ReactNode } from 'react';
import { art } from '../pics';
import type { Pose } from '../kit';

export const paper = (file: string) => art(`${file}.webp`, 'paper');
type Edge = 'hill1' | 'hill2' | 'hill3' | 'wave' | 'flat' | 'scallop' | 'city';

/** A sheet of coloured paper with a cut top edge, throwing its shadow on whatever is behind it. */
export function Hill({ edge = 'hill1', color, className = '', style, children }: { edge?: Edge; color: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div className={`hill edge-${edge} ${className}`} style={{ '--sheet': color, ...style } as CSSProperties} aria-hidden="true">
      <i />
      <b />
      {children}
    </div>
  );
}

/** A picture of the set, placed by its foot. */
export function Prop({ file, x, y = 0, h, className = '', flip }: { file: string; /** % across */ x: number; y?: number; /** height, in hundredths of the screen's shorter side */ h: number; className?: string; flip?: boolean }) {
  return <img className={`prop ${className}`} src={paper(file)} alt="" draggable={false} style={{ left: `${x}%`, bottom: `${y}%`, height: `calc(${h} * var(--m))`, ...(flip ? { scale: '-1 1' } : {}) }} />;
}
/** Something hanging from the top on its thread. */
export function Hung({ file, x, h, y = 0, delay = 0 }: { file: string; x: number; h: number; y?: number; delay?: number }) {
  return <img className="hung" src={paper(file)} alt="" draggable={false} style={{ left: `${x}%`, top: `${y}%`, height: `calc(${h} * var(--m))`, animationDelay: `${-delay}s` }} />;
}

const HEAD: Record<Pose, string> = { wave: 'wave', idle: 'wave', listen: 'think', point: 'wave', cheer: 'cheer', sleep: 'sleep', think: 'think' };
/** Bunny, a jointed paper puppet: a head, a body and two arms that turn on split pins. */
export function Bunny({ mood, className = '' }: { mood: Pose; className?: string }) {
  return (
    <span className={`puppet puppet-${mood} mascot-${mood} ${className}`} aria-hidden="true">
      <img className="arm arm-a" src={paper('bunny/arm')} alt="" draggable={false} />
      <img className="torso" src={paper('bunny/body')} alt="" draggable={false} />
      <img className="arm arm-b" src={paper('bunny/arm')} alt="" draggable={false} />
      <img className="head" src={paper(`bunny/head-${HEAD[mood]}`)} alt="" draggable={false} />
    </span>
  );
}
