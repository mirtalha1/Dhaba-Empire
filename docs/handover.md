# Handover, 28 December 2026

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
- `npm run players`: pretend players, for money and pace. Run past day 100 after changing crowd, prices or helpers.
- `node tools/firstweek.mjs` after a build: plays the first week at both sizes and puts pictures in `shots/`. It needs Playwright; set `PLAYWRIGHT` and `CHROME` to your copies.
- `node tools/look.mjs`: a longer walk through every screen. It takes over ten minutes on a slow machine. It was not run to the end on this exact version, so an old step may need updating before it passes.
- Open the page with `?check` for `window.chaiCheck` (`state()`, `skip(seconds)`), which the tools use.
- Saves are in the browser under `chai-dhaba-2`. When the page runs inside claude.ai it also keeps an online copy (`src/save.ts`); anywhere else that part switches itself off. Mir has real saves, so old ones must always load.
- Phaser is version 4. Most guides online are for version 3; the package's own `skills/` folder has the right ones.

## Where things stand

All tests pass on this branch. It has everything `main` has, plus: the Shop and big cards, goals, the Plan tab's parts, the udhaar khata, the old game's prices, wages, unlocks, calendar and dish stars, the big roadside slate, the third charpai, emptying jars and glasses, the daylight fix, the bare start, the growing town, and clear ends to saving.

`laptop-work` is an older, partial copy of the same work. Do not build on it. Its comparison lists are in `docs/compare/`.

## Still open

- Nobody has compared every control and behaviour of the two games side by side. Expect gaps. `docs/compare/` is a starting index, not the truth.
- Mir has not played the latest changes yet.
- Shop money: what is bought in the morning is shown, but check that the day-over page reads clearly ("Cash box at the start").
- Three names for one job: "Stock up", "Top up" and "Stock up for N cups".
- The day-over page puts tomorrow's weather and advice at the very bottom.
- The udhaar button is only on the Stock tab, while Plan says "Buy stock first".
- "Send the boy from the next shop": Mir asked who he is and whether he is paid. The text says the market costs a tenth more and that the tenth is his; check that it is clear on every screen that offers him.
- Lines in Roman Urdu and the music have not been checked by a person who knows them, other than what Mir has seen in play.
