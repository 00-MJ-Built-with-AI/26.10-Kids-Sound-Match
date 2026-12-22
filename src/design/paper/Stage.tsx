import { useRef } from 'react';
import { layoutRows, useBoxSize } from '../../ui/kid/layout';
import type { StageProps } from '../kit';
import { Hill, paper } from './parts';
import { sheetVars, worldNow } from './Scenery';

/**
 * The question: no cards. Each thing stands on a sheet of paper, one row in front of the other, with
 * its name on a signpost (or a label at its feet when there are many). Every thing gets the same size
 * and light, so nothing gives the answer away.
 */
export function Stage({ options, pictures, names, stateOf, celebrated, onTap }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useBoxSize(ref);
  const n = options.length, upright = box.h >= box.w;
  const single = upright && n <= 3;
  const rows = single ? options.map((_, i) => [i]) : layoutRows(n, upright ? 'portrait' : 'landscape');
  const cols = Math.max(...rows.map((r) => r.length)), rowH = box.h / rows.length;
  const label = names && !single ? Math.max(30, Math.min(54, rowH * 0.17)) : 0, foot = Math.max(10, rowH * 0.07);
  const size = Math.floor(Math.min(rowH - label - foot + (single ? 6 : 0), box.w / cols - 18, single ? box.w * 0.62 : Infinity));
  const edge = worldNow().edge, edges = ['hill1', 'hill2', 'hill3'] as const;
  return (
    <div className="kid-grid paper-stage" ref={ref} style={sheetVars()}>
      {size > 40 &&
        rows.map((row, r) => {
          const ground = Math.round((r + 1) * rowH - foot - label);
          return (
            <div key={r} className="paper-row" style={{ zIndex: r }}>
              <Hill edge={edge ?? edges[r % 3]} color={`var(--s${Math.min(4, r + 1)})`} className="behind" style={{ top: ground - Math.min(size * 0.3, 70) }} />
              <div className="paper-things" style={{ top: ground - size + 5, height: size }}>
                {row.map((i) => {
                  const key = options[i];
                  const thing = (
                    <button
                      type="button"
                      key={key}
                      className={`option stand${stateOf(key)}`}
                      style={{ width: size, height: size }}
                      data-key={key}
                      tabIndex={-1}
                      aria-hidden="true"
                      onPointerDown={() => onTap(key)}
                    >
                      <img src={pictures[key]} alt="" draggable={false} />
                      {celebrated(key) && <Pop size={size} />}
                    </button>
                  );
                  const name = names?.[key];
                  if (!name) return thing;
                  const words = (
                    <span className={single ? 'sign-words' : 'name-words'}>
                      <span lang="ar" dir="rtl" className="ar">
                        {name.ar}
                      </span>
                      <span lang="en" dir="ltr" className="en">
                        {name.en}
                      </span>
                    </span>
                  );
                  return single ? (
                    <div key={key} className={`paper-pair${r % 2 ? ' flip' : ''}`}>
                      {thing}
                      <span className="sign" style={{ width: Math.min(box.w - size - 22, 190) }} onPointerDown={() => onTap(key)}>
                        <img src={paper('ui/sign')} alt="" draggable={false} />
                        {words}
                      </span>
                    </div>
                  ) : (
                    <div key={key} className="paper-tagged" style={{ width: size }}>
                      {thing}
                      <span className="name-tag" style={{ height: label }} onPointerDown={() => onTap(key)}>
                        {words}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Hill edge={edge ?? edges[(r + 1) % 3]} color={`var(--s${Math.min(4, r + 2)})`} className="front" style={{ top: ground }} />
            </div>
          );
        })}
    </div>
  );
}

/** Paper shapes that spring up around the right answer. */
export function Pop({ size }: { size: number }) {
  return (
    <span className="paper-pop">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.2, d = size * (0.5 + (i % 3) * 0.09);
        return <img key={i} src={paper(`ui/bit-${(i % 6) + 1}`)} alt="" style={{ '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d}px`, '--turn': `${(i % 2 ? -1 : 1) * 200}deg`, width: Math.max(22, size * 0.14) } as React.CSSProperties} />;
      })}
    </span>
  );
}
