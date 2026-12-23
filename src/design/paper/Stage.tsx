import { Pop, QuestionRows } from '../common/rows';
import type { StageProps } from '../kit';
import { Hill, paper } from './parts';
import { sheetVars, worldNow } from './Scenery';

const EDGES = ['hill1', 'hill2', 'hill3'] as const;
/** The question in the paper town: each thing stands between two sheets of paper, its name on a signpost. */
export function Stage(props: StageProps) {
  const edge = worldNow().edge;
  return (
    <QuestionRows
      {...props}
      kind="paper"
      style={sheetVars()}
      behind={(r, y, size) => <Hill edge={edge ?? EDGES[r % 3]} color={`var(--s${Math.min(4, r + 1)})`} className="behind" style={{ top: y - Math.min(size * 0.3, 70) }} />}
      front={(r, y) => <Hill edge={edge ?? EDGES[(r + 1) % 3]} color={`var(--s${Math.min(4, r + 2)})`} className="front" style={{ top: y }} />}
      sign={<img src={paper('ui/sign')} alt="" draggable={false} />}
      pop={(size) => <Pop size={size} className="paper-pop" src={(i) => paper(`ui/bit-${(i % 6) + 1}`)} />}
    />
  );
}
