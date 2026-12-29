---
name: dhaba-playtest
description: Use when Mir asks to playtest or review the game, or before handing over a visual, layout, control, animation, or story change in Dhaba Empire.
---

# Dhaba playtest

Play the built game as Mir would. Do not edit game code unless Mir asked for a fix.
All paths and commands below are from the repository root.

## Steps

1. Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, and `docs/rulebook.md`, then
   run `npm run build` if the build may be stale. The browser scripts use the project's
   Playwright through `tools/browser.mjs`. On this Ubuntu box, plain `npm run smoke`
   fails until the `PLAYWRIGHT` and `CHROME` paths from `docs/handoff.md` are set;
   prefix browser commands with them. Do not install a browser.
2. Run `npm run smoke`. It checks 320, 390 and 970 wide, the tabs, opening the day,
   finishing a day, and reloading the saved stall.
3. For anything visible or in the first week, run `node tools/firstweek.mjs` and inspect
   `shots/week-*.png`. For a broad walk, run `node tools/look.mjs` (or
   `LOOK_ONLY=phone`, `LOOK_ONLY=small`, or `LOOK_ONLY=wide`) and inspect `shots/`. The
   full walk can take over ten minutes.
4. If the scripts do not cover the change, play it yourself in the browser with `?check`.
   Check phone size and about 970 wide: taps, scrolling, the main button staying
   reachable, the picture filling its space, and no page or console errors.
5. Compare with `reference/old-game/` when the behaviour should match, and with
   `docs/old-game.md` for differences that are on purpose.
6. Look at the pictures, not just pass/fail: the pixel-art look, close and far views,
   people not walking through things, rain, bubbles, and blank or flashing frames.
7. Report in plain words what worked, what is wrong, how to trigger it, screenshot
   paths, and what you did not cover. Never say "all good" without saying what you
   played.
