import { useRef, type CSSProperties, type ReactNode } from 'react';
import { layoutRows, useBoxSize } from '../../ui/kid/layout';
import type { StageProps } from '../kit';
import { NameWords } from './names';

/** The whole question: its width, the height of one row, and how many rows and columns there are. */
export interface Box {
  w: number;
  h: number;
  rows: number;
  cols: number;
}

interface Props extends StageProps {
  /** Names the classes: 'paper' gives paper-stage, paper-row and so on. */
  kind: string;
  style?: CSSProperties;
  /** The ground of a row, drawn behind its things or in front of them. y: where their feet are. */
  behind?: (row: number, y: number, size: number, box: Box) => ReactNode;
  front?: (row: number, y: number, size: number) => ReactNode;
  /** What carries a name beside a big picture. */
  sign: ReactNode;
  pop: (size: number) => ReactNode;
}

/**
 * The question without cards: things stand on the ground, one row in front of the other, with their names on
 * a sign beside them (up to three on an upright screen) or on a label at their feet. Every thing gets the
 * same size and light, so nothing gives the answer away.
 */
export function QuestionRows({ options, pictures, names, stateOf, celebrated, onTap, kind, style, behind, front, sign, pop }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const box = useBoxSize(ref);
  const n = options.length,
    upright = box.h >= box.w,
    single = upright && n <= 3;
  const fit = (rows: number[][]) => {
    const cols = Math.max(...rows.map((r) => r.length)),
      rowH = box.h / rows.length;
    const label = names && !single ? Math.max(30, Math.min(54, rowH * 0.17)) : 0,
      foot = Math.max(10, rowH * 0.07);
    return { rows, rowH, label, foot, size: Math.floor(Math.min(rowH - label - foot + (single ? 6 : 0), box.w / cols - 18, single ? box.w * 0.62 : Infinity)) };
  };
  const all = options.map((_, i) => i);
  const usual = fit(single ? all.map((i) => [i]) : layoutRows(n, upright ? 'portrait' : 'landscape'));
  // On a phone held sideways, things side by side can be much larger than in two low rows.
  const line = upright ? usual : fit([all]);
  const { rows, rowH, label, foot, size } = line.size > usual.size * 1.15 ? line : usual;
  const thing = (key: string) => (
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
      {celebrated(key) && pop(size)}
    </button>
  );
  return (
    <div className={`kid-grid ${kind}-stage`} ref={ref} style={style}>
      {size > 40 &&
        rows.map((row, r) => {
          const ground = Math.round((r + 1) * rowH - foot - label);
          return (
            <div key={r} className={`${kind}-row`} style={{ zIndex: r }}>
              {behind?.(r, ground, size, { w: box.w, h: rowH, rows: rows.length, cols: row.length })}
              <div className={`${kind}-things`} style={{ top: ground - size + 5, height: size }}>
                {row.map((i) => {
                  const key = options[i],
                    name = names?.[key];
                  if (!name) return thing(key);
                  return single ? (
                    <div key={key} className={`${kind}-pair${r % 2 ? ' flip' : ''}`}>
                      {thing(key)}
                      <span className="sign" style={{ width: Math.min(box.w - size - 22, 190) }} onPointerDown={() => onTap(key)}>
                        {sign}
                        <NameWords name={name} className="sign-words" />
                      </span>
                    </div>
                  ) : (
                    <div key={key} className={`${kind}-tagged`} style={{ width: size }}>
                      {thing(key)}
                      <span className="name-tag" style={{ height: label }} onPointerDown={() => onTap(key)}>
                        <NameWords name={name} className="name-words" />
                      </span>
                    </div>
                  );
                })}
              </div>
              {front?.(r, ground, size)}
            </div>
          );
        })}
    </div>
  );
}

/** Twelve small things that spring out around the right answer. */
export function Pop({ size, src, className }: { size: number; src: (i: number) => string; className: string }) {
  return (
    <span className={className}>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.2,
          d = size * (0.5 + (i % 3) * 0.09);
        return (
          <img
            key={i}
            src={src(i)}
            alt=""
            style={
              {
                '--dx': `${Math.cos(a) * d}px`,
                '--dy': `${Math.sin(a) * d}px`,
                '--turn': `${(i % 2 ? -1 : 1) * 200}deg`,
                width: Math.max(22, size * 0.14),
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
