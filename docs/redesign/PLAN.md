# Build plan for the three new designs

Confirmed by the parent on 23 December 2026: **Paper Town** (real photos), **Clay Studio** (clay models) and
**Cartoon World** (drawings). Order: Paper Town, Clay Studio, Cartoon World. Lantern Garden is dropped.
The brief is `docs/REDESIGN-PROMPT.md`. Tick things here as they land, so work can resume from this page.

## How it fits together

- `LOOKS` in `src/settings/settings.ts` holds every look. A new design is offered in Settings only when it is in
  `READY_DESIGNS`. To try an unfinished one on the dev server, open `/?design=paper`.
- `<html data-look="paper" data-design="paper">`. Shared CSS has no colours of its own: every value is a token in
  `src/ui/theme/tokens.css` (today's values), and `src/design/roles.css` points those tokens at about 25 role colours
  that each design supplies.
- `src/design/<design>/` holds a design's CSS and its own components, loaded only when it is used.
- `public/assets/looks/<design>/` holds its pictures: `words/<pack>/<key>.webp`, `ui/` (nine-slice cards and buttons,
  textures), `icons/`, `bunny/`, `scenes/`, `tiles/`.
- Pictures come from `tools/looks`. Photo words are cut-outs (paper), models (clay) or drawings (cartoon). The 370 or
  so drawn words go through each design's own renderer, shape by shape, from the drawings already in the app.
- `node tools/looks/coverage.mjs` lists what has no art yet.

## Steps

- [x] 1 Tokens: shared CSS without fixed colours, all 5,160 rules identical to before
- [x] 2 Design loader, settings, `?design=`, coverage script, tests, `src/design/README.md` (the list of roles)
- [x] Remove the Lantern tools, frames and Reem Kufi font
- [x] 3 Paper Town, offered in Settings since 23 December 2026 (try it with `/?design=paper`):
  - [x] every word, tile and avatar picture; scenery; Bunny; icon font (`node tools/looks/coverage.mjs paper`: no gaps)
  - [x] Home in both languages, the five buildings, the question game with 2 to 10 pictures
  - [x] redo the weakest photo cut-outs (parrot, whale, wolf, peacock, tiger, cat)
  - [x] all other games, the celebration and end screens, her menu, Eid greeting (the pictures drawn in code are recoloured by `node tools/looks/recolour.mjs paper`)
  - [x] rest screen and stickers
  - [x] parent screens, welcome steps, seasons, Evening calm
  - [x] tablet, sideways and computer; look chooser and the Home card; then `READY_DESIGNS`
  - [x] text contrast (`tools/looks/contrast.js`), offline (`tools/looks/offline.mjs`), 11.7 MB of pictures
- [x] 4 Clay Studio, offered in Settings since 24 December 2026: the same list (the kit also needs `Welcome`; each design needs `ui/preview.webp` from `tools/looks/preview.mjs`, and `drawn.css` from `recolour.mjs`)
  - [x] the clay modeller (`clay-relief.js`), new drawings (`tools/looks/drawings/`, written out by `make.mjs`), sheets to look at (`clay-sheet.mjs`)
  - [x] all pictures (`words.mjs clay`), backgrounds, avatars, stickers; the set's own pieces (`set.mjs clay`, from `clay-set.js`)
  - [x] the set: studio backdrops, Bunny's poses, Home's table, cards and buttons, icons, `drawn.css`
  - [x] Home, game screen, celebration, end, rest, welcome, her menu, look preview
  - [x] every other game and parent page, seasons, Evening calm, tablet, sideways, computer
  - [x] contrast, offline, size, then `READY_DESIGNS`
- [x] 5 Cartoon World, offered in Settings since 24 December 2026: the same list (shares the drawings in `tools/looks/drawings/`, the set in `drawings/set.mjs`, `models.js`, and the question's rows in `src/design/common/rows.tsx`; start from `src/design/clay/` and scope every class with `:where(:root[data-design='cartoon'])`)
- [x] 6 Final pass and the "Done means" list in the brief (24 December 2026). Left for the parent: how it feels on her own phone, and
  which look new installs start with (still "As it is now")
