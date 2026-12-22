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
- [ ] 3 Paper Town (try it with `/?design=paper`):
  - [x] every word, tile and avatar picture; scenery; Bunny; icon font (`node tools/looks/coverage.mjs paper`: no gaps)
  - [x] Home in both languages, the five buildings, the question game with 2 to 10 pictures
  - [x] redo the weakest photo cut-outs (parrot, whale, wolf, peacock, tiger, cat)
  - [x] all other games, the celebration and end screens, her menu, Eid greeting (the pictures drawn in code are recoloured by `node tools/looks/recolour.mjs paper`)
  - [ ] rest screen and stickers
  - [ ] parent screens, welcome steps, seasons, Evening calm
  - [ ] tablet, sideways and computer; look chooser and the Home card; then `READY_DESIGNS`
- [ ] 4 Clay Studio: the same list
- [ ] 5 Cartoon World: the same list
- [ ] 6 Final pass and the "Done means" list in the brief
