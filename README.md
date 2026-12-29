# Dhaba Empire (Chai Dhaba, rebuilt)

A lazy tea-stall game, being moved to Phaser and TypeScript.

- `src/content` numbers and words. `src/rules` the game's logic, with no drawing. `src/views` the picture. `src/screens` cards and buttons.
- `npm run dev` to work on it, `npm test` for the rules, `npm run players` for pretend players, `npm run build` to make the page.
- `npm run ready` is the one gate before handing over: build, tests, the quick browser check (`npm run smoke`), the visual check (`npm run sight`), the staged picture check (`npm run stage`), the first week (`npm run firstweek`), the pretend players and the 120-day run (`npm run longrun`). CI runs the same command.
- `npm run check` runs `ready` plus the full long walk (`tools/look.mjs`), for visual, layout or larger changes. `npm run sight` checks the 390 and 970 close view and "See it" try-on pictures.
- `npm run stage` stages a full queue with empty glasses coming back, a hot morning at the matka, a customer under the roof posts (thatch, tin and the brick room), the passing train, the **all-items scene** (every thing, decoration kind, work, cot, helper and festival prop at once at 390 and 970, checking standing order, helper overlaps, the mirror at the counter end, the cart inside the picture and the ambulance passing in the near lane) and the town's **rides** (school van and ambulance at the first game's size, measured against a person). Pictures are `shots/stage-*.png`. `STAGE_ALL=1 npm run stage` also stages the mandi/Shaadi and petrol days; the full item review is in `docs/item-review.md`.
- Every thing, decoration piece, work, roof, cot, helper, event, festival and prop is listed in `src/views/review.ts` with where it is drawn; `tests/review.test.ts` fails when a new item is missing from the list, a fixture has no owner, or a standing piece is sorted on the wrong side of a person's feet.
- The browser scripts use `PLAYWRIGHT` and `CHROME` when set (see `docs/handoff.md` for this Ubuntu ARM box), otherwise the project's Playwright (`npx playwright install chromium` once on a supported machine), falling back to a Chromium already in `~/.cache/ms-playwright`.
- Pull requests run `npm run ready` and upload `shots/` in `.github/workflows/check.yml`.
- Start with `docs/handover.md`: where things stand, what Mir has decided and what is still open.
- `reference/old-game` is the first version, in plain JavaScript. It is only there to be read and played: open its `index.html` through any local web server.
- Read `docs/rulebook.md` before changing anything.
