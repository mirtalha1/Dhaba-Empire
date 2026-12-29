# Handover, 29 December 2026

For whoever works on the game next, person or AI. Read this, then `docs/rulebook.md`, then `docs/old-game.md`.

## What it is

Chai Dhaba: a roadside tea stall on the GT Road at Lalamusa, Punjab, that grows from one table into a famous dhaba, and then moves to Lahore. Each morning the player sets the recipe, price and stock, opens, watches the day, and spends what was earned. Pixel art with truck art, English screens with Roman Urdu customer lines. For now it is for fun: no ads, no accounts. It runs in a browser, on phones and computers.

There are two versions:

- **This one**: Phaser 4 and TypeScript, in `src/`. All new work goes here.
- **The first one**: plain JavaScript, in `reference/old-game/`. Mir prefers its gameplay, menus, progression and feel. Do not change it. Read it, and run it beside this one.

## Working with Mir

- Mir decides and plays; Mir does not write code. Use plain everyday words and short messages. Say what changed and where to see it.
- **Where the two games differ, the old game's way is the answer, without asking**, except where Mir has since asked for something else (below) or `docs/old-game.md` lists it as different on purpose.
- Do not merge to `main` until Mir has played the change and said yes.
- One small job at a time. Nothing new while a reported fault is open.
- Mir should not be the one finding faults. Before handing anything over, play a brand new game through the first week at phone size and in a window about 970 wide, look at the pictures, and compare them with this page. Mir plays on an Android phone and on a Windows computer with the game beside a chat, so 970 wide matters as much as full screen.
- When Mir reports a fault, find why it happened, look for the same fault elsewhere, and add a test that measures the thing reported.
- Before handing over, run `npm run ready`; CI runs the same command. Visual, layout or larger changes also run `npm run check`, and the pictures in `shots/` are opened.

## What Mir has asked for (these win over the old game)

- **Bare start.** One table, no stars, open fields. Seats, helpers, roof, village and town come slowly. Only small things are for sale at first.
- At least one small improvement within reach most days. The first week must not be only waiting.
- Things unlock by cups sold together with days open, not by the day alone.
- Days run 2 minutes at first and grow to 5 and more, each with a goal and two choices, and a button to hurry quiet hours.
- The stall closes when the light goes, until there is electricity.
- One Shop for everything, showing prices and what is still locked, so the player can plan and save.
- Menus laid out like the old game's: Plan, Stock, Shop, Goal. Pantry first on the Stock tab. No side panel in the way of the stall.
- Cheeni and gur are one choice, never both. Brewing time is a choice. No pouring by hand.
- Nasreen Apa makes the parathas; the tawa alone sells nothing. She can be hired after 200 cups and 6 days.
- Things outdoors are put away in rain, and people cover themselves.
- Women come alone or together and drink at the stall; strangers who are women and men keep apart.
- Objects behave as in life: glasses are filled, handed over, emptied, returned and washed. Jars empty as things sell. Nobody comments on chai before tasting it.
- Pixel art stays, with more detail the closer one looks.
- No invented nuisances that make no sense. (A leaking metal kettle was removed.)
- Decisions should matter.
- Later: moving between cities is separate from improving a stall; a new city starts fresh, with a trusted helper left as manager of the old stall. Multiplayer visits only after a launch.

## Unlocks in chapter 1

`STEPS` and `THINGS` in `src/content/economy.ts`:

| When | What |
|---|---|
| Day 1 | Garland, price slate, elaichi (matka on day 2, wet sacking on day 3) |
| 60 cups and 3 days | Signboard, gulab, radio, rusks, packets, adrak, kettle, burner |
| 200 cups and 6 days | Charpai, Bashir, Guddu, Nasreen, thatch roof, jhandi and more |
| 350 cups and 9 days | Meter, tarpaulin and more. A village appears behind the stall |
| 550 cups and 12 days | Tin roof and more. The town appears |

## The code

- `src/content`: numbers and words. `src/rules`: the game's logic, no drawing. `src/views`: the picture. `src/screens`: cards and buttons. `src/main.ts` joins them. `src/save.ts`: saving.
- `npm ci`, `npm run dev`, `npm test`, `npm run build`. Node 22.18 or newer, since the tests run TypeScript directly.
- `npm run ready` before handing over: build, tests, `smoke`, `sight`, `stage`, first week, pretend players and the run past day 100. CI runs the same command. `npm run check` adds the full walk `tools/look.mjs` (over ten minutes on a slow machine); `tools/browser.mjs` falls back to a cached Chromium if the project's own browser is missing.
- `npm run players` and `npm run longrun`: pretend players, for money and pace; both are in `ready`.
- `npm run smoke` (quick phone/970 browser check), `npm run sight` (390/970 close-up and try-on check), `npm run stage` (full queue + empty glasses coming back, hot-day water at the matka, customer under all three roofs, train behind the poles, and the all-items scene with every thing/decoration/work/cot/helper/festival prop at 390 and 970; pictures `shots/stage-*.png`; `STAGE_ALL=1 npm run stage` adds the mandi/Shaadi and petrol days), `node tools/firstweek.mjs` (first week at both sizes, pictures in `shots/`). The item review is `docs/item-review.md`, the register `src/views/review.ts`, and its tests `tests/review.test.ts`.
- `node tools/look.mjs`: a longer walk through every screen; it is part of `npm run check` for visual, layout or larger changes.
- Open the page with `?check` for `window.chaiCheck` (`state()`, `skip(seconds)`), which the tools use.
- Saves are in the browser under `chai-dhaba-2`. When the page runs inside claude.ai it also keeps an online copy (`src/save.ts`); anywhere else that part switches itself off. Mir has real saves, so old ones must always load.
- Phaser is version 4. Most guides online are for version 3; the package's own `skills/` folder has the right ones.

## Where things stand

All tests pass on this branch, and `npm run ready` passes (the one gate; see `docs/handoff.md`). It has everything `main` has, plus: the Shop and big cards, goals, the Plan tab's parts, the udhaar khata, the old game's prices, wages, unlocks, calendar and dish stars, the big roadside slate, the third charpai, emptying jars and glasses, the daylight fix, the bare start, the growing town, and clear ends to saving. The 29 Dec workflow job added the single `npm run ready` gate and the 390/970 close-view and try-on checks. The Goal tab's first screen now leads with the current chapter, puts a ready chapter action in the fixed bar, caps met goals at their target with a ✓, and folds Raunaq, road works, the notebook, the daybook and Jantri under one “More about your stall” row. The picture-fault job moved the waiting line back in front of the stall (six places), made returning glasses use only a free end without crossing the queue, put the train behind the poles and roadside trees, gave cold-water visitors a real glass at the matka with a steel tumbler that is taken and put back, and added `tools/stage.mjs` to `npm run ready` so those four faults are measured at 390 and 970. The roof-post job split the roof canopy from its four posts, so a customer at the counter or in the yard is drawn in front of the posts instead of behind them, and added a `roof` scene to the staged check. The item-review job added the register (`src/views/review.ts`), the ground-order/fixture tests (`tests/review.test.ts`), the all-items staged scene, and fixed the jhandi, mirror/plant, petrol sign, mandi animals, Guddu serving and errand, tarp/cot ties, stood cots, festival props, slate, ambulance/cart and phone cart clipping found in the review; full findings and what was deliberately left are in `docs/item-review.md`. After Mir saw the all-items picture, the town's ambulance and school van were put back to the first game's size (62 × 36 and 60 × 34) as road rides — the parked toy ambulance is gone — and a `rides` scene was added to the staged check.

`laptop-work` is an older, partial copy of the same work. Do not build on it. Its comparison lists are in `docs/compare/`.

## Still open

- Nobody has compared every control and behaviour of the two games side by side. Expect gaps. `docs/compare/` is a starting index, not the truth.
- Goal tab Job 2: the Lahore page still shows all four parts with repeated hints. Next job: show the next part first, with paid and future parts compact.
- Review jobs 8–10 in `docs/handoff.md` are still open: pictures and sound, speed and the remaining save edges, and phone/Windows polish.
- Hot-day water beyond the matka needs a decision: the `nal` water cooler adds hot-day crowd but nobody drinks at it and advice can still say there was no cold water; nimbu pani (a cold drink) does not stop the parched/ice path; freezer ice blocks are not shown in the ice row before opening. These are balance/visual choices for a later job, not part of the picture-fault fix.
- Mir has not played the latest changes yet.
- Lines in Roman Urdu and the music have not been checked by a person who knows them, other than what Mir has seen in play.
