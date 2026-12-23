import { Pop, QuestionRows } from '../common/rows';
import type { StageProps } from '../kit';
import { clay, Ledge } from './parts';

/** The question in the studio: each thing sits on a ledge, its name pressed into a clay tablet beside it. */
export function Stage(props: StageProps) {
  return (
    <QuestionRows
      {...props}
      kind="clay"
      behind={(_, y) => <Ledge y={y} />}
      sign={<img src={clay('ui/tablet')} alt="" draggable={false} />}
      pop={(size) => <Pop size={size} className="clay-pop" src={(i) => clay(`ui/bit-${(i % 6) + 1}`)} />}
    />
  );
}
