# Dhaba Empire (Chai Dhaba, rebuilt)

A lazy tea-stall game, being moved to Phaser and TypeScript.

- `src/content` numbers and words. `src/rules` the game's logic, with no drawing. `src/views` the picture. `src/screens` cards and buttons.
- `npm run dev` to work on it, `npm test` for the rules, `npm run players` for pretend players, `npm run build` to make the page.
- `npm run ready` is the one gate before handing over: build, tests, the quick browser check (`npm run smoke`), the visual check (`npm run sight`), the staged picture check (`npm run stage`), the first week (`npm run firstweek`), the pretend players and the 120-day run (`npm run longrun`). CI runs the same command.
- `npm run check` runs `ready` plus the full long walk (`tools/look.mjs`), for visual, layout or larger changes. `npm run sight` checks the 390 and 970 close view and "See it" try-on pictures.
- `npm run stage` stages a full queue with empty glasses coming back, a hot morning at the matka, a customer under the roof posts and the passing train, and checks that nobody stands on anyone or behind the stall, that cold-water visitors drink at the matka, that the roof posts stand behind the customer, and that the train is drawn behind the poles. Pictures are `shots/stage-*.png`.
- The browser scripts use `PLAYWRIGHT` and `CHROME` when set (see `docs/handoff.md` for this Ubuntu ARM box), otherwise the project's Playwright (`npx playwright install chromium` once on a supported machine), falling back to a Chromium already in `~/.cache/ms-playwright`.
- Pull requests run `npm run ready` and upload `shots/` in `.github/workflows/check.yml`.
- Start with `docs/handover.md`: where things stand, what Mir has decided and what is still open.
- `reference/old-game` is the first version, in plain JavaScript. It is only there to be read and played: open its `index.html` through any local web server.
- Read `docs/rulebook.md` before changing anything.
