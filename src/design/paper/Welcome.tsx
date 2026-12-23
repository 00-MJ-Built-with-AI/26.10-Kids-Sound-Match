import { Bunny, Hill, Hung, paper, Prop } from './parts';

/** The first four screens: Bunny waves in the town, shows the corner to hold, stands by the locked door, and waits for the PIN. */
export function Welcome({ step }: { step: number }) {
  return (
    <div className={`welcome-scene step-${step}`} aria-hidden="true">
      {step === 0 && <img className="rays" src={paper('ui/rays')} alt="" />}
      {step === 0 ? <img className="bunting" src={paper('ui/bunting')} alt="" /> : <Hung file="sky/sun" x={step === 1 ? 6 : 68} h={34} />}
      <Hung file="sky/cloud1" x={step === 1 ? 62 : 8} h={24} delay={2} />
      <Hung file="sky/cloud2" x={step === 0 ? 78 : 40} h={17} delay={4} />
      <Hill edge="hill1" color="#a9d88f" className="w1" />
      {step === 0 && <Prop file="town/learn" x={3} y={24} h={38} />}
      {step === 0 && <Prop file="town/songs" x={68} y={24} h={42} />}
      {step === 1 && <Prop file="town/tree2" x={8} y={24} h={40} />}
      {step === 2 && <Prop file="town/tree1" x={70} y={22} h={40} />}
      <Hill edge="hill3" color="#5db374" className="w2" />
      {step === 2 && <Prop file="town/door" x={18} y={12} h={46} />}
      {step === 3 && <Prop file="town/door" x={60} y={12} h={34} />}
      <Bunny mood={step === 0 ? 'wave' : step === 1 ? 'point' : step === 2 ? 'idle' : 'think'} className="welcome-bunny" />
      <Prop file="town/flower1" x={8} y={2} h={15} />
      <Prop file="town/flower4" x={82} y={3} h={16} />
      <Hill edge="hill2" color="#2f8f4e" className="w3" />
    </div>
  );
}
