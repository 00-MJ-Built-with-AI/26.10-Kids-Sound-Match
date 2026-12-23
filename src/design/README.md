# The complete designs

A design is a whole look: its own Home, scenery, Bunny, pictures, lettering and icons. It is loaded only for a child
who uses it. To try one: `/?design=paper` on the dev server.

- `kit.ts`: what a design has to bring (`DesignKit`): `Home`, `Bunny`, `Scenery`, `Stage`, `Celebrate`, `Idle`, `Rest`, `Welcome`.
  A shared screen calls `useDesign()` and hands that part over when a design is loaded; otherwise it shows the older look.
- `pics.ts`: `pic('packs/animals/cat.jpg')` gives the design's own version of a picture.
- `common/`: parts that designs share: what Home knows (`home`), and the question's rows of things to tap (`rows.tsx`).
- `<design>/`: its components, and `<design>.css`, which must supply every role below under `:root[data-design='<design>']`.

## Roles

`roles.css` points every shared token at one of these, so shared screens never need to know which design is on.

| Role | Used for |
| --- | --- |
| `--page` | the page behind everything |
| `--surface`, `--surface-2` | cards, and quieter areas inside them |
| `--ink`, `--muted`, `--line` | text, secondary text, dividing lines |
| `--on-strong` | text on a strong colour |
| `--night`, `--shade` | evening backgrounds, shadows and veils |
| `--main`, `--accent`, `--danger`, `--leaf`, `--pink`, `--sky`, `--sun`, `--violet` | each also has `-soft` (a background) and `-deep` (text on it) |
| `--round-s/m/l/full` | corners |
| `--depth-1/2/3` | shadows, from resting to floating |
| `--text-1` to `--text-7` | text sizes |
| `--font`, `--emoji` | lettering; the design's icon font comes first in both |

## Checks

- `node tools/looks/coverage.mjs [design]`: pictures still missing. `npm test` refuses a design in `READY_DESIGNS` with a gap.
- `node tools/looks/shots.mjs <design> <full folder path> [name…]`: opens the dev server and photographs the screens
  (`home`, `game3`, `g-peekaboo`, `g-*`…), with the share of the screen the pictures take and anything too wide.
- `node tools/looks/board.mjs <folder> <height> <name…>`: puts them side by side.
