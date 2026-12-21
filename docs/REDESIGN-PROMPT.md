# Redesign Kids Sound Match: three complete new designs

You are the art director, illustrator and front-end engineer for this redesign. Rebuild how the whole app looks and moves, three times over, as three separate designs a parent can switch between in **Settings > Look**. All three get built in full. The parent has said the current design is very bad and wants work at the level of the best children's apps, and has said to take as long as it needs. Spend the time on the pictures and on looking hard at your own screens.

The games, words, sounds, saved data and learning rules already work. Keep all of them. What changes is everything the eye sees: artwork, layout, lettering, colour, depth, motion, and how Home is organised.

## Who it is for

- **The child** is a girl of about 20 months. She can't read. She taps with a whole fingertip, holds the phone in both hands, and learns by recognising pictures. She sees Arabic and English.
- **The parent** sets up games, reads the Report and records voices, often one-handed and in a hurry. The parent reads Arabic or English, so every screen exists right-to-left and left-to-right.
- **The device** is an ordinary Android phone, installed as a web app and used offline. A computer is used sometimes.

These are two audiences with two kinds of screen. The child's screens are a place with things in it. The parent's screens are calm, quick tools that share the same materials and colours at a much lower volume.

## What is wrong today

Measured in the running app at 412 x 892. Look for yourself before you start, and keep "before" screenshots.

1. **No single art style.** One grid of game tiles mixes glossy 3D emoji, outlined cartoon children, flat shapes and photographs, all cropped into the same small circles. The lion's face and the shoe are cut off.
2. **The pictures she must recognise are tiny.** In a three-picture game the photos cover about 11% of the screen. The rest is white card, label and empty sky.
3. **Home is a list.** It is 6,338 px tall, over seven phone screens, with 49 games in near-identical pastel cards of small text. A software version note sits above the Start button. Reminder cards push the games down further.
4. **Backgrounds are filler.** Ellipse clouds, two green curves and dots, with no light source, depth or place.
5. **The app has no face.** The welcome screen is a stock speaker icon on cream above an empty page. Bunny is a small outlined drawing that rarely matters.
6. **Lettering is the phone's system font** in the default look, and Arabic is treated as a second line under the English.
7. **No system underneath.** `styles.css` is 7,974 lines with 532 hard-coded colours, 65 font sizes, 37 corner radii and 127 shadows. The components hold 289 more hard-coded colours, and emoji stand in for icons in over 130 places.
8. **Earlier looks were paint over the old layout.** `looks.css` overrides colours on the same boxes, so the old green still shows through: primary buttons fade from green into brown or purple.

Point 8 is the trap to avoid. If one of your designs could be described as "the old app with new colours", it has failed, however tidy it is.

## The three designs

Each has its own material, light, lettering, layout and way of moving. Someone shown one screen from each, with the words hidden, should think they are three different apps by three good studios.

### 1. Paper Town (`paper`)

**Idea:** a tabletop theatre built from cut coloured paper, lit by one lamp from the upper left. She looks into a box with real depth.

- **Material:** thick coloured paper with visible fibre and slightly uneven scissor edges. Five to seven layers per scene, each casting a soft shadow on the one behind; shadows widen with distance. Folds, tabs, slots and split pins are what make things move.
- **Colour:** saturated school paper: tomato `#E8452C`, marigold `#F6A81C`, leaf `#2F8F4E`, ultramarine `#2B4FBF`, sky `#8CCBE8`, pink `#F490A8`, clean white `#FBFBF7`, ink `#1D2A44`. Each scene uses three or four of them, never all.
- **Lettering:** Lalezar for titles and words, like letters cut from card, in both scripts. Readex Pro for parent text.
- **Her pictures:** the photo cut-outs in `public/assets/looks/sticker` become printed photos cut out with scissors, with a thin white edge, standing in the scene on paper tabs. Photo plus coloured paper is a real collage tradition, so this turns the photographs into a strength.
- **Game screen:** no cards. The things stand on paper stages at different depths. A right answer pops up like a pop-up book page; a wrong one bends and springs back.
- **Home:** a paper town street. Buildings are the groups of games, their doors and windows open, and Bunny is a jointed paper puppet with split pins at the arms.

### 2. Clay Studio (`clay`)

**Idea:** a stop-motion film set. Everything is modelled in soft clay by hand and photographed under big soft lights.

- **Material:** matte modelling clay with faint fingerprints, tiny dents and rounded seams. Fat, simple forms. Light passes slightly into thin edges such as ears. It should read as handmade clay, with no plastic gloss.
- **Light:** one large soft key light from the upper left, a warm bounce from the floor, true contact shadows. The same camera, lens and lights for every object in the app, so that any two objects can share a screen.
- **Colour:** one seamless studio backdrop per game, a single colour that curves from floor to wall: coral `#FF7A66`, mint `#7AD3B4`, butter `#FFD65C`, periwinkle `#8C9CFF`, sand `#F2C9A1`. Ink `#2A2350`. Objects contrast with their backdrop.
- **Lettering:** Fredoka with Baloo Bhaijaan 2 (both already in the app). Her words look pressed into a clay tablet.
- **Her pictures:** the 3D pictures in `public/assets/looks/puffy` where one exists, relit or placed so they belong to the set; your own clay models for the rest.
- **Game screen:** two to four big objects sitting on the studio floor with real shadows. Press: it squashes. Right: it hops and lands with weight. Movement runs at 12 steps a second, like stop-motion, for character animation only.
- **Home:** a round clay table seen from above at an angle, with a toy for each group of games. Bunny is a clay figure with real poses, not one picture tilted.

### 3. Lantern Garden (`lantern`)

**Idea:** a courtyard garden at blue hour, lit by coloured glass lanterns. It takes its patterns from Arabic geometric art, and it is the design where Arabic leads.

- **Material:** coloured glass held in thin dark metal, pierced brass, glazed tile, still water that reflects. Light comes from inside the things she can touch, so whatever glows is tappable.
- **Colour:** night blue `#10204A`, deep teal `#0E5A63`, pomegranate `#C72C48`, saffron `#FFB52E`, glass green `#2FB67C`, moon `#FFF3CF`. Dark surroundings, warm bright subjects. It must feel cosy and safe, never spooky: open sky, warm windows, soft plants, no black.
- **Pattern:** real eight-fold and twelve-fold star patterns constructed by code from their geometry, with lines that join correctly at the edges. Use them on frames, floors and lantern sides, and leave plain space around them.
- **Lettering:** Reem Kufi for titles and words, Readex Pro for parent text. Arabic is set first and larger; English supports it.
- **Her pictures:** each thing sits in an arched glass lantern, brightly and evenly lit so its true colours show.
- **Game screen:** two to four hanging lanterns. Asking a question warms them all equally. A right answer blooms with light that spills over the courtyard; a wrong one swings gently and settles.
- **Home:** a courtyard with arched doorways, one per group of games. Bunny carries a small lantern. Parent screens use a light version of the palette (moon background, teal ink) so they stay readable by day.

## Rules that protect her learning

- **The picture is the lesson.** Restyle the frame, the set and the light around it. The cow must still look like a cow at a glance.
- **One kind of picture per screen.** A photo beside a drawing gives the answer away. `choosePictures` enforces this; keep it true for every design.
- **Nothing hints at the answer.** Every choice gets the same size, frame, light and movement until she taps or the existing hint starts.
- **Bigger pictures.** In a three-picture game the pictures themselves cover at least 30% of the screen, with every tap target at least 96 px and at least 16 px apart. Stack them on an upright phone if that is what it takes.
- **Quiet while listening.** While a question plays and she is choosing, scenery behind the choices stands almost still. Save the show for the celebration, and keep that under two seconds.
- **No fright, no flashing.** Wrong answers stay kind.
- **Her family's photos are never redrawn**, only framed.

## How to make the pictures

The artwork decides whether this succeeds, so build the picture-making tools first and the screens second. Hand-placed ellipses and outlined SVG figures are what made the current design look amateur.

- **Render, then ship pictures.** Build each design's objects and scenes as high-quality renders on this PC (it has an RTX 4070), then save them as WebP or AVIF at 2x and 3x with transparent layers. The phone moves finished layers around with `transform` and `opacity`; it doesn't run live blurs, SVG filters or 3D.
- **Paper:** draw layers as shapes, then render edges, fibre and stacked shadows in a headless browser.
- **Clay:** model with smooth-blended signed distance fields or three.js, and render offline with soft area lights, many samples and one shared scene file.
- **Lantern:** construct the geometry in code, then render glass colour, metal and glow offline.
- **One recipe per design.** Camera, light, palette, edge and shadow live in one file. Every picture goes through it, so consistency comes from the tool and not from care.
- **People** are drawn by `tools/art/child-lib.mjs` and `people-lib.mjs`. Give each design its own version of the child, the family and Bunny, with several real poses each: idle, listening, pointing, cheering, thinking, sleeping.
- **Cover everything.** Write a script that lists, for each design, every word, game tile, scene, icon, sticker and season decoration, and whether it has art. Photo cut-outs exist for 287 cards and 3D pictures for 223. Packs such as actions, body, care, family, feelings, jobs, learn, manners, routine and shapes have only outlined drawings and need new art in every design. Finish when the list shows no gaps.
- **Icons** are drawn as a set for each design. Remove emoji from the interface; they may stay in text a parent shares.
- **Sources:** make the art yourself or reuse what is in the repo. You may download these fonts from Google Fonts (SIL Open Font License) and pack them with the app: Lalezar, Readex Pro, Reem Kufi. Ask before downloading anything else, including software and AI models. Record each source in `public/assets/licenses`. Don't imitate a named artist, studio, film or existing app, and use no existing characters.

## How to build it

- **Real layouts per design.** Keep the game logic in shared hooks and give each design its own components for the screens that define it: Home, her own menu, the game screen, the celebration, the end screen, the rest screen, the welcome steps and Bunny. Other screens can share structure and take their look from tokens.
- **Tokens first.** Replace the hard-coded values with one set: colour by role, about seven text sizes, four radii, three depths, one spacing scale, and named motion curves. Each design supplies its own values. Afterwards, no colour is written directly in a component or in shared CSS.
- **Load only the chosen design.** Split each design's CSS, code and pictures. Aim for 12 MB or less per design for offline use, fetched only for a child who uses it (extend `warmLook`).
- **Smooth on an ordinary phone:** 60 frames a second in the games, no layout shift, no `backdrop-filter`, `filter` or large box-shadow animation. Respect `prefers-reduced-motion`.
- **Migration:** the look setting is saved per child and backed up. Show the three new designs first in Settings and in the end-screen style picker, each with a real miniature of its game screen. Keep the five older looks working under "Older looks" until the parent says to delete them. Leave each child's current choice as it is, and put one card on Home inviting the parent to choose.

### Home, reorganised

- The first screen without scrolling holds the child's face, one unmistakable Start, today's lesson, and the way to her own menu.
- Games are grouped into a handful of places: learn, play together, her games, songs and stories, bedtime. Opening a place shows its games as big pictures with one short name each. The longer line and the tips move behind the info button.
- Show at most one reminder card at a time, by priority. The others wait in a small "For you" tray.
- Parent tools sit behind one clearly marked door.
- The version note becomes a small line at the foot of Home, and shows as a card only when a newer update is ready. The "Get the update" button must still be easy to find then.
- Nothing is removed: every one of the 49 games stays within two taps of Home, and Home itself is no taller than two phone screens.

## Steps

1. **Learn the app.** Read `CLAUDE.md`, `docs/DECISIONS.md`, `src/App.tsx`, `src/ui/kid/KidFrame.tsx`, `useKidShell.tsx`, `OptionGrid.tsx`, `layout.ts`, `Home.tsx`, `src/ui/theme/` and `tools/art/`. Run it, open every screen, and save "before" screenshots.
2. **Style frames.** For each design, make three finished frames at 412 x 892 with final-quality art: Home, a three-picture animal game, and the celebration. Set one of each three in Arabic. Put all nine on one page beside the current screens. Critique them with the list below, then rebuild the weakest, at least twice.
3. **Show the parent the page and stop.** This is the only planned stop. Ask what they like and dislike in each design. All three go ahead; the answers steer them.
4. **Tokens and structure**, with the older looks still working and the tests passing.
5. **Paper Town in full, then Clay Studio, then Lantern Garden.** For each: art pipeline, all art, signature screens, every other game and parent screen, seasons (Ramadan and Eid), Evening calm, tablet and computer. Commit in working steps, and publish a design only when it is complete, so that nobody meets a half-finished look on the live app.
6. **Final pass** across all three together.

## How to judge your own work

Look at real screenshots, at full size and at thumbnail size. For each one, answer honestly:

- At thumbnail size, is it clear where to look first?
- Does everything on the screen share one light, one material and one level of detail?
- Is there any stretched, cropped, blurry or floating picture? Does every object touch the ground it stands on?
- Would a parent pay for this from one store screenshot?
- With the logo hidden, could it be any other kids' app? If yes, what would make it only this one?
- Does the Arabic look designed, or translated? Check joins, line height and mirrored layout. Never letter-space Arabic.
- What is the weakest thing on the screen? Fix it, and ask again.

Compare each finished screen with its "before" picture. If the difference isn't obvious from across a room, go back to the artwork.

## Done means

- [ ] Three designs selectable per child in Settings and after a game, each covering every screen
- [ ] The art coverage script reports no gaps in any design
- [ ] Every screen checked in a browser in all three designs, in Arabic and English, at 360 x 740, 412 x 892, 892 x 412 and 1280 x 800, plus Evening calm, Ramadan, Eid and reduced motion
- [ ] Pictures cover at least 30% of a three-picture game, measured in the browser
- [ ] Home is at most two phone screens tall, with all 49 games within two taps
- [ ] Parent text meets WCAG AA contrast in every design
- [ ] No hard-coded colours outside the design files; no emoji used as interface icons
- [ ] No game, setting, saved result, recording or photo lost; older saved settings still load
- [ ] `npm test` and `npm run build:test` pass, with new tests for the look setting, its migration and art coverage
- [ ] Works offline after switching design
- [ ] `docs/DECISIONS.md` updated, and new wording added to Check the Arabic

At the end, tell the parent in plain words what each design is like, what to try first, and anything you couldn't check, such as how it feels on her actual phone.
