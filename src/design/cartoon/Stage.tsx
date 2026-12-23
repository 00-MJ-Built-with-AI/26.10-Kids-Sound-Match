import type { CSSProperties } from 'react';
import { Pop, QuestionRows, type Box } from '../common/rows';
import type { StageProps } from '../kit';
import { toon } from './parts';

/** The paintings for each world's comic: every frame a place of its own, in colours unlike the frame beside it. */
const FRAMES: Record<string, readonly string[]> = {
  farm: ['desert', 'barn', 'savanna'],
  garden: ['garden', 'park', 'savanna'],
  park: ['park', 'garden', 'savanna'],
  road: ['road', 'dusk', 'park'],
  sea: ['sea', 'desert', 'snow'],
  space: ['space', 'space2', 'space3'],
  stage: ['stage', 'stage2', 'stage3'],
  kitchen: ['kitchen', 'bathroom', 'playroom'],
  playroom: ['playroom', 'bedroom', 'kitchen'],
  'hide-room': ['bedroom', 'bathroom', 'playroom'],
};
/** The parts of a painting (two wide, one high) above and below the edge of its ground. */
const SKY = 0.64,
  GROUND = 0.36;
/** The first frame runs up behind the round buttons (and the last one a little past the edge); the ink line; half the white between frames. */
const PAST = 112,
  INK = 4,
  GAP = 5;

/** The frames of the world she is about to play in, fetched before its first question so that no frame ever opens empty. */
const kept = new Map<string, HTMLImageElement>();
export function readyFrames() {
  for (const name of FRAMES[document.documentElement.dataset.scene ?? 'garden'] ?? FRAMES.garden) {
    if (kept.has(name)) continue;
    const img = Object.assign(new Image(), { src: toon(`panel/${name}`) });
    kept.set(name, img);
    img.decode?.().catch(() => undefined);
  }
}

type Point = readonly [number, number];
const polygon = (p: readonly Point[]) => `polygon(${p.map(([x, y]) => `${x}px ${y}px`).join(', ')})`;

/** One frame: ink to its slanted edge, and the painting just inside it, with the ground's edge at y = land. */
function Frame({
  name,
  x,
  y,
  w,
  h,
  edge,
  inside,
  land,
  to,
}: {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  edge: readonly Point[];
  inside: readonly Point[];
  land: number;
  to: 0 | 1;
}) {
  const H = Math.ceil(Math.max((land - y) / SKY, (y + h - land) / GROUND, w / 2));
  const at = (p: readonly Point[]) => polygon(p.map(([a, b]) => [Math.round(a - x), Math.round(b - y)] as const));
  return (
    <i className="tn-frame" style={{ left: x, top: y, width: w, height: h, clipPath: at(edge) }} aria-hidden="true">
      <i
        style={
          {
            clipPath: at(inside),
            background: `url(${toon(`panel/${name}`)}) ${to ? w - 2 * H : 0}px ${Math.round(land - y - SKY * H)}px / ${2 * H}px ${H}px no-repeat`,
          } as CSSProperties
        }
      />
    </i>
  );
}

function Frames({ row, y, size, box }: { row: number; y: number; size: number; box: Box }) {
  const names = FRAMES[document.documentElement.dataset.scene ?? 'garden'] ?? FRAMES.garden;
  const land = y - Math.min(44, size * 0.17),
    name = (i: number) => names[i % names.length];
  if (box.rows > 1) {
    // One frame to a row, their edges slanting to and fro.
    const lean = box.cols > 1 ? 9 : 20,
      line = (i: number, side: 0 | 1) => i * box.h + (box.cols > 1 ? 0 : 4) + (i % 2 === side ? -1 : 1) * lean;
    const first = row === 0,
      last = row === box.rows - 1,
      L = -12,
      R = box.w + 12;
    const top = first ? [-PAST, -PAST] : [line(row, 0) + GAP, line(row, 1) + GAP],
      bottom = last ? [(row + 1) * box.h + 40, (row + 1) * box.h + 40] : [line(row + 1, 0) - GAP, line(row + 1, 1) - GAP];
    const y0 = Math.min(...top),
      h = Math.max(...bottom) - y0,
      shape = (k: number): Point[] => [
        [L, top[0] + k],
        [R, top[1] + k],
        [R, bottom[1] - k],
        [L, bottom[0] - k],
      ];
    return <Frame name={name(row)} x={L} y={y0} w={R - L} h={h} edge={shape(0)} inside={shape(INK)} land={land} to={row % 2 ? 0 : 1} />;
  }
  // One row (a screen on its side): a frame to a thing, side by side, meeting half way between the things.
  const gap = (box.w - box.cols * size) / (box.cols + 1),
    cut = (i: number) => (i <= 0 ? -60 : i >= box.cols ? box.w + 60 : i * (size + gap) + gap / 2),
    y0 = -PAST,
    y1 = box.h + 40;
  return (
    <>
      {Array.from({ length: box.cols }, (_, i) => {
        const lean = (n: number) => (n <= 0 || n >= box.cols ? 0 : n % 2 ? 16 : -16),
          l = cut(i) + (i ? GAP : 0),
          r = cut(i + 1) - (i < box.cols - 1 ? GAP : 0);
        const shape = (k: number): Point[] => [
          [l + lean(i) + k, y0],
          [r + lean(i + 1) - k, y0],
          [r - lean(i + 1) - k, y1],
          [l - lean(i) + k, y1],
        ];
        const x0 = l - Math.abs(lean(i)),
          w = r + Math.abs(lean(i + 1)) - x0;
        return <Frame key={i} name={name(i)} x={x0} y={y0} w={w} h={y1 - y0} edge={shape(0)} inside={shape(INK)} land={land} to={i % 2 ? 0 : 1} />;
      })}
    </>
  );
}

/** The question as a page of a comic: each thing has a frame of its own, and its name in big letters. */
export function Stage(props: StageProps) {
  return (
    <QuestionRows
      {...props}
      kind="toon"
      behind={(row, y, size, box) => <Frames row={row} y={y} size={size} box={box} />}
      sign={null}
      pop={(size) => <Pop size={size} className="toon-pop" src={(i) => toon(`ui/bit-${(i % 6) + 1}`)} />}
    />
  );
}
