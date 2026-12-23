import type { CSSProperties } from 'react';
import { Bunny, clay, Flags, Hung, Prop } from './parts';

const WALLS = ['#ffd65c', '#7ad3b4', '#8c9cff', '#f2c9a1'];
/** The first four screens: Bunny waves in the studio, shows the corner to hold, stands by the lock, and waits for the PIN. */
export function Welcome({ step }: { step: number }) {
  return (
    <div className={`welcome-scene cl-studio step-${step}`} style={{ '--wall': WALLS[step] ?? WALLS[0] } as CSSProperties} aria-hidden="true">
      <i className="cl-ledge floor" />
      {step === 0 ? <Flags src={clay('prop/bunting')} /> : <Hung file={step === 2 ? 'star' : 'cloud1'} x={step === 1 ? 62 : 8} h={24} delay={2} />}
      {step === 2 && <Hung file="star2" x={78} h={20} delay={4} />}
      <div className="cl-set">
        {step === 0 && <Prop file="balloon1" x={8} h={40} />}
        {step === 0 && <Prop file="balloon2" x={78} h={44} />}
        {step === 1 && <Prop file="tree1" x={5} h={36} />}
        {step === 1 && <Prop file="flower1" x={82} h={18} />}
        {step === 2 && <Prop file="lock" x={66} h={30} />}
        {step === 3 && <Prop file="lock" x={66} h={20} />}
      </div>
      <Bunny mood={step === 0 ? 'wave' : step === 1 ? 'point' : step === 2 ? 'idle' : 'think'} className="welcome-bunny" />
    </div>
  );
}
