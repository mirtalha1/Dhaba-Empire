---
name: dhaba-playtest
description: Use when Mir asks to playtest or review the game, or before handing over a visual, layout, control, animation, or story change in Dhaba Empire.
---

# Dhaba playtest

Play the built game as Mir would. Do not edit game code unless Mir asked for a fix.
All paths and commands below are from the repository root.

## Steps

1. Read `AGENTS.md`, `docs/handover.md`, `docs/handoff.md`, and `docs/rulebook.md`, then
   run `npm run ready`. The browser scripts use the project's Playwright through
   `tools/browser.mjs`; if the project's own browser is missing, `tools/browser.mjs`
   falls back to a cached Chromium. If that still cannot launch, use the `PLAYWRIGHT`
   and `CHROME` paths from `docs/handoff.md`. Do not install a browser.
2. `npm run ready` includes `npm run smoke`, which checks 320, 390 and 970 wide, the
   tabs, opening the day, finishing a day, and reloading the saved stall. It also runs
   `npm run sight`, the 390/970 close-view and try-on check.
3. For anything visible or in the first week, inspect `shots/week-*.png`,
   `shots/sight-*.png` and `shots/stage-*.png`; `npm run firstweek`, `npm run sight` and
   `npm run stage` make them. The staged pictures show a full queue with empty glasses
   coming back, a hot morning at the matka, a customer at the counter under the roof posts
   and the train passing the poles, plus the all-items scene (`shots/stage-*-everything.png`:
   every thing, decoration kind, work, cot, helper and festival prop). `STAGE_ALL=1 npm run stage`
   also makes the mandi/Shaadi and petrol pictures; `docs/item-review.md` is the item-by-item
   review. For a broad
   walk, run `node tools/look.mjs` (or `LOOK_ONLY=phone`, `LOOK_ONLY=small`, or
   `LOOK_ONLY=wide`) or the full `npm run check`, and inspect `shots/`. The full walk
   can take over ten minutes.
4. If the scripts do not cover the change, play it yourself in the browser with `?check`.
   Check phone size and about 970 wide: taps, scrolling, the main button staying
   reachable, the picture filling its space, and no page or console errors.
5. Compare with `reference/old-game/` when the behaviour should match, and with
   `docs/old-game.md` for differences that are on purpose.
6. Look at the pictures, not just pass/fail: the pixel-art look, close and far views,
   people not walking through things, rain, bubbles, and blank or flashing frames. In
   the staged pictures check especially: nobody standing on anyone (including a cup
   coming back or being handed over), nobody behind the stall or in the field, the train
   behind the poles, the roof posts behind the customer at the counter, and a cold-water
   visitor visibly drinking from the matka's steel tumbler after saying they wanted water.
   In the all-items picture check the mirror and money plant at the counter ends, the
   tarpaulin over the cots, the roof posts, Baba's cart beside the ambulance, and the
   festival props behind the queue.
   If `read_image` says the model does not declare image input, the DSH profile is
   missing `input: [text, image]`; fix that before saying the pictures were looked at.
7. Report in plain words what worked, what is wrong, how to trigger it, screenshot
   paths, and what you did not cover. Never say "all good" without saying what you
   played.
