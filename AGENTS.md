# Dhaba Empire — working agreement

Mir plays the game and makes the decisions. You write the code. Mir is not a software
engineer: use plain everyday English, keep messages short, and explain what changed and
where to see it. When a decision is needed, ask one question, give your recommendation
first, and wait.

## Start here

- `docs/handover.md` — the project, how we work, and what is still open.
- `docs/handoff.md` — the most recent state, review work, test counts, and local
  browser paths. Keep its current-state lines up to date.
- `docs/rulebook.md` — mistakes already made and the check for each. Read it before
  changing anything.
- `docs/old-game.md` and `reference/old-game/` — where the rebuild differs from the
  first game. Never edit `reference/old-game/`.
- `README.md` — commands and the project layout.

## How we work

- One small job at a time. No new work while a reported fault is open.
- Where the old game and this one differ, do it the old game's way without asking,
  unless Mir has asked for something else or `docs/old-game.md` says it is different
  on purpose.
- Do not merge to `main` and do not publish until Mir has played the change and said
  yes.
- No review agents and no parallel code changes unless Mir explicitly asks. A subagent,
  if used, is a read-only researcher or second opinion; it does not edit the game.
- When Mir reports a fault, find why it happened, look for the same fault elsewhere,
  and add a test that measures the thing reported.
- Never lose a save. Old saves must always load.
- Do not change `reference/old-game/`, add dependencies, delete unrelated work, or
  publish without explicit approval.
- If the browser scripts cannot launch Playwright's Chromium, use the `PLAYWRIGHT`
  and `CHROME` paths in `docs/handoff.md`. Do not install a browser without asking.
- Commit one completed job as one save point on the current branch. Never bundle jobs,
  merge, force-push, or rewrite history.

## Code map

- `src/content` — numbers and words.
- `src/rules` — the game's logic, with no drawing.
- `src/views` — the picture.
- `src/views/review.ts` — the picture review register: every thing, decoration, work, roof,
  cot, helper, event, festival and prop, where it is drawn and what checks it. New items
  belong there; `tests/review.test.ts` fails until they are.
- `src/screens` — cards and buttons.
- `src/main.ts` — joins them. `src/save.ts` — saving.
- Phaser is version 4.3.0. Use the Phaser 4 skills in `node_modules/phaser/skills/`;
  most online guides are for Phaser 3.

## Project skills

The skills in `.dsh/skills/` hold the detailed workflows:

- `dhaba-change` — one requested change, from code to tested handoff.
- `dhaba-bug` — reproduce a reported fault, prove it with a test, then fix it.
- `dhaba-playtest` — play the build at phone and window sizes and inspect the pictures.
- `dhaba-balance` — measure crowd, prices, helpers, goals and pacing with the pretend
  players.
- `phaser-4` — find the installed Phaser 4 documentation before using an engine API.
- `dhaba-release` — publish only after Mir's explicit yes, then check the live link.

## Done means

- `npm run ready` passes. That one command builds, runs the tests, the quick browser
  check, the visual check, the staged picture check, the first week, the pretend
  players and the run past day 100. The same command runs in CI.
- Visual, layout or larger changes also run `npm run check` (ready plus the full walk in
  `tools/look.mjs`), and you open the pictures in `shots/` yourself. If `read_image` says
  this model has no image input, the DSH profile is missing `input: [text, image]`; fix
  that before saying you looked.
- A picture fault gets a deterministic scene in `tools/stage.mjs` (or an extended one), so
  `npm run ready` measures it: stand-ins overlapping, anyone behind the table line, the
  train over the poles, roof posts over a customer, the mirror over a counter end, helpers
  on customers, water spoken but not drunk, all items at once, the van and ambulance sized
  like vehicles beside a person. Looking at a random
  screenshot is not a check. A check that only counts people standing still does not cover
  cups coming back, cups being handed over, the water beat or z-order.
- Anything that stands up is its own fixture (or its own prop piece) sorted by the ground
  line its feet stand on, not at a fixed height; overhead things that reach head height are
  their own piece too. `src/views/review.ts` records the feet line and extents;
  `tests/review.test.ts` fails if a piece is on the wrong side of a person's feet, if a
  fixture name has no owner, or if a new THING/DECOR/WORK/event/festival/season/helper is
  not registered. `npm run stage` runs the all-items scene at 390 and 970; open
  `shots/stage-{phone,wide}-everything.png` and read `docs/item-review.md` before saying
  the existing items were reviewed. `STAGE_ALL=1 npm run stage` covers the mandi/Shaadi and
  petrol days too.
- The relevant rulebook checks pass, with new or updated tests for the change. A check
  measures the thing reported, at the size and in the state reported.
- Visual or first-week changes: the handoff shows the important screenshots.
- `docs/handover.md` is updated with the new state. Add a row to `docs/rulebook.md`
  when the job adds a lasting rule. Keep the current-state lines of `docs/handoff.md`
  up to date too.
- The handoff says what changed, where to see it, what was checked, and what Mir should
  play. Show the important screenshots.
