# Dhaba Empire (Chai Dhaba, rebuilt)

A lazy tea-stall game, being moved to Phaser and TypeScript.

- `src/content` numbers and words. `src/rules` the game's logic, with no drawing. `src/views` the picture. `src/screens` cards and buttons.
- `npm run dev` to work on it, `npm test` for the rules, `npm run players` for pretend players, `npm run build` to make the page.
- After a build, `npm run smoke` is the quick browser check (about a minute, 320/390/970 wide); `node tools/firstweek.mjs` plays the first week and `npm run check` runs the full long walk (`tools/look.mjs`). The browser scripts use `PLAYWRIGHT` and `CHROME` when set (see `docs/handoff.md` for this Ubuntu ARM box), otherwise the project's Playwright (`npx playwright install chromium` once on a supported machine).
- Pull requests run tests, build, smoke and the first-week walk in `.github/workflows/check.yml`.
- Start with `docs/handover.md`: where things stand, what Mir has decided and what is still open.
- `reference/old-game` is the first version, in plain JavaScript. It is only there to be read and played: open its `index.html` through any local web server.
- Read `docs/rulebook.md` before changing anything.
