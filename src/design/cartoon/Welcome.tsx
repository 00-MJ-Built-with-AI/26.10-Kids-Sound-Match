import { Bunny, Clouds, Place, toon } from './parts';

const PLACES = ['garden', 'park', 'farm', 'playroom'];
/** The first four screens, each a frame of a comic: Bunny waves, shows the corner to hold, stands by the lock, and waits for the PIN. */
export function Welcome({ step }: { step: number }) {
  const place = PLACES[step] ?? PLACES[0];
  return (
    <div className={`welcome-scene step-${step}`} aria-hidden="true">
      <Place tall={place} wide={`backgrounds/${place}`} />
      {step < 3 && <Clouds />}
      {step >= 2 && <img className="tn-lock" src={toon('ui/lock')} alt="" />}
      <Bunny mood={step === 0 ? 'wave' : step === 1 ? 'point' : step === 2 ? 'idle' : 'think'} className="welcome-bunny" />
    </div>
  );
}
