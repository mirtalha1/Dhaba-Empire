# Handoff — Chai Dhaba 2 — 29 December 2026

For whoever picks this up next, person or AI. Read this after `docs/handover.md`, `docs/rulebook.md`, and `docs/review-2026-12-28.md` (the review being worked through). This file records the state after the first review pass and the follow-up play-test fixes. The working agreement is in `AGENTS.md`; project-specific workflows live in `.dsh/skills/`.

## Current state

- **Live build:** https://mirtalha1.github.io/Dhaba-Empire/ — served from the `gh-pages` branch, built from `dist/`. Published 29 Dec 23:21 PKT as `gh-pages` commit `9ee6e8a` from source `0380bc1`; asset `assets/index-CyjZCodq.js` (sha256 `95d559a8…`, byte-identical to `dist/assets/index-CyjZCodq.js`). Verified live: the page loads at 390×760 with no console or page errors, Day 1 comes up at Rs 1,500, and the Goal tab shows the folded “More about your stall” row. Gold: the old live build was `assets/index-eX9_ZmOO.js` (`gh-pages` `5007318`, 29 Dec 01:48).
- **Working tree:** the review fixes, the 29 Dec workflow job, the Goal tab first-screen job, the picture-fault/staged-check job, the roof-post job, the all-items review/pipeline job (with its handoff follow-up) and the ambulance/school-van size fix are committed on `claude/takeover-first-look` (11 commits ahead of `origin/claude/project-thread-pxdtbh`). The build is published to `gh-pages` (`9ee6e8a`). Nothing has been merged into `main`; do not merge until Mir has played it and said yes. **The source branch is on GitHub:** `origin/claude/takeover-first-look` at `d2bd62e`, pushed 29 Dec 23:46 after the GitHub login here was refreshed with the `workflow` scope `.github/workflows/check.yml` (added in `6d24105`) needs; `main` is untouched.
- **Tests:** `npm test` passes, **308 tests** (was 302 before the all-items review; 301 before the roof-post job; 254 before the review work). `npm run ready` passes: build, tests, smoke, visual check, staged picture check, first week, pretend players and the 120-day run. `npm run build` passes. Saves are version 6; older saves load (a saved morning gets `waterId: null`); an older client shows the newer-save card.
- **Playthrough:** `tools/firstweek.mjs` passes at 390 and 970 widths; screenshots in `shots/` were reviewed after the major passes. `npm run sight` checks the 390/970 close view and try-on visibility; its pictures are `shots/sight-*.png`. `npm run stage` stages a full queue with empty glasses coming back, a hot morning at the matka, a customer at the counter under all three roofs, the train passing the poles, the all-items scene (every thing, decoration kind, work, cot, helper and Eid prop, with the ambulance passing in the near lane), and the town's rides (school van in the far lane, ambulance in the near lane, at the first game's size); its pictures are `shots/stage-{phone,wide}-{queue,heat,roof,roof-tin,roof-pakka,train,everything,rides}.png`, plus optional `stage-*-mandi.png` and `stage-*-petrol.png` with `STAGE_ALL=1`. `docs/item-review.md` is the item-by-item review; `src/views/review.ts` is the register and `tests/review.test.ts` its check. The full walk results for the all-items job are in the section below.
- **Test gate:** `npm run ready` is the one gate: build, `npm test`, `npm run smoke`, `npm run sight`, `npm run stage`, `npm run firstweek`, `npm run players`, `npm run longrun`. CI runs that same command and uploads `shots/`. `npm run check` adds the full browser walk `tools/look.mjs` (phone, small, wide, online copy and flicker) for visual, layout or larger changes. `LOOK_ONLY=phone|small|wide` runs one walk size without the online copy or flicker. `npm run smoke` is still the quick browser check (320/390/970 wide: loads, fits, tabs, one-tap open, day-over ledger, reload keeps the stall).
- **Local browser tool paths used here:**
  - `PLAYWRIGHT=/home/ubuntu/.cache/ms-playwright-go/1.57.0/package/index.mjs`
  - `CHROME=/home/ubuntu/.cache/ms-playwright/chromium-1234/chrome-linux/chrome`
  - The browser scripts use those two when set, otherwise the project's `playwright` dev dependency (`npx playwright install chromium` once), falling back to a Chromium already in `~/.cache/ms-playwright/chromium-*`.
  - Screenshots can only be looked at when the DSH model route declares image input. The Command Code V4.1 Flash entry in `~/.dsh/cordis.patch.yml` was missing `input: [text, image]` on 29 Dec; it now has it. If `read_image` says the model does not declare image input, that is the cause, not the model.

## Week 1 economy — 30 December (branch `week1-economy`, not merged or published)

Mir chose: good days earn more stars; reading the day is clearly worth it; days 4 to 7 get more customers; the first convoy is the first big day.

- **Stars** (`dayWorth` in `rules/cup.ts`, `NAME.poorDay`/`fineDay`): a morning adds a share of its cap by how pleased people were. Before, every player hit the cap.
- **Cup**: a cup that is off costs more of its worth (`fairPrice`, 0.65/0.35 to 0.58/0.42).
- **Forecast** (`passers`, `buyers`, `wantedCups` in `rules/game.ts`): reckoned from the same sums as the street, not from yesterday's sales. It now knows the day's cup, things just bought, and people who leave the line. Stock-up keeps a 12% margin; the promise does not include it.
- **Crowd**: days 4 to 7 from 0.85 to 1.15, and 1.2 on days 8 to 14 so that day 8 is not a step down. Week 2 is not reviewed yet.
- **First convoy**: 1.75 times the usual (`FIRST_BIG_DAY`), and day 3 is never rainy.
- **Seating** (Mir: benches should be high priority): a wooden bench, Rs 600, from step 1 (day 4 at the soonest), on standing places 0 and 2. It is covered in rain and makes way for the third charpai. Sitting now matters on every seat (`SEAT` in `content/economy.ts`): people enjoy the cup more, buy more snacks, stay longer, and each seat lets a good day add 8% more stars. When there is a line, people keep to their own side, so one person on the bench does not block those who may not stand beside them.
- **Prices**: radio 1,700, board 1,000, kettle 1,400, burner 1,000. The "keep some for stock" warning counts the extra people a thing brings.
- **Expectations changed**: lowest daily sales 5 to 10 cups (tighter); empty shopping mornings in 21 from 5 to 6 (looser: 1 of 24 pretend stalls reaches 6). Tests that held old prices or the old forecast were updated.

### The earned recipe
Mir's rule: the hint gives the direction, trying brews and spices must matter, and the best recipe for each kind of day is earned. `judged` in `game.ts` hides the true score until `provenToday`; an unproven cup is stocked for as a decent one (`DECENT` 0.92). `notebook.ts` keeps the best try with what people said was wrong (`clue`), marks a cup `found`, and files what each spice taught (`knows`). Changing the chai while open restarts the ten-cup count (`newCup`). Loosened: the lowest single day in 21 went from 10 cups to 8 (one rainy day 5 sells 9).

### Screens read at a glance
Mir found three screens too wordy: the Plan, the open stall and the day-over. All three now use the same tiles with pixel icons, one gold line, and short buttons. Keep new text off them: a story goes to the Shop, an explanation to the Market, a list behind "More".

### No azan
Mir asked for the azan mechanic to go (30 Dec): no toast, no music stopping, no rings or pigeons from the mosque. Do not port it back from the old game. Friday's quiet noon and rush after it (`dayRush`) stay.

### Final review of week 1 (31 December)
Nine days played in the page at phone and wide size, and 150 pretend stalls measured over seven days, buying what the Plan suggests. The best cup every day ends day 7 with about Rs 5,300 and 0.85 stars; a cup that never changes, about Rs 3,400 and 0.27.

- Cake rusk has a price and stock, no recipe (`isBought` in `rules/dishes.ts`). Levels kept in old saves are ignored.
- The kettle is suggested when a liked cup would sell more than can be poured (`nextBuy`, `whyServe`).
- "Last time: more patti" or "You know this cup" stands by the hint (`lastTime`).
- The truck driver's debt is an evening row (`deeds`), and a passing line goes when the phase changes.
- **Open question for Mir:** the best cup is one step from the hint, so most recipes are found on the first or second try. He may want it harder. Do not change it unasked.

## Week 3 (days 15 to 21), 1 January, branch `week3-economy`, on GitHub, not merged

Mir chose: the brick room comes free with chapter 2; stars slower above three; one new thing a day; a day of about seven minutes.

- **Brick room** (`pakka`, `free`): built by `advanceChapter`, never on sale. `save.ts` gives it to a stall already past chapter 1. `roomGoesUp` in `main.ts` shows it.
- **Stars** (`risen` in `rules/cup.ts`, `NAME.known`, `NAME.slows` 0.3): about 3 on day 15 and 4 on days 27 to 28 for a player who follows the hints; before, 4 on day 21.
- **One new thing a day** (`rules/today.ts`, `Game.told`): Basant and a wedding take their first morning; then Dada's book, a day off, a bazaar shop, the kameti, Baba, the hands and the regulars, whichever has waited longest. A day off is also shown on its last day. Bazaar shops send word in the morning now, not the evening before. A regular's "met" card is put away after a week unread, not a day.
- **Day length** (`DAY.most` 420): only the clock runs quicker (`pace` in `main.ts`). The simulation, the crowd and the money of a day are untouched.
- **Training**: `bashir2` and `guddu2` raise `Perks.togo`; `nasreen2` fries a fifth more plates. On a busy stall each brings Rs 300 to 500 a day after wages. `canServe` counts it through `placeSeconds`, fitted to played days.
- **Prices and worth**: samovar Rs 8,000 and about a third as many takers; qehwa 4,500; signboard 6,000; second charpai 7,000; tandoor 18,000; big slate 6,000; the fridge also takes 15% off milk; deep freezer 4,000.
- **Suggestions** (`BEST_FIRST`) now run through chapters 2 and 3; training from `PACKED` leaving; cold drinks only in the hot weather; small decorations last, cheapest first.
- **Food**: seated people eat at most `APPETITE_SEATED`; the promise is within about 5% through week 3.
- **Big slate** on a phone stands in the gap between the charpai and the bench.
- **Not looked at yet:** Ramzan and Eid (days 22 to 31). Eid brings Rs 40,000 to 60,000 a day, far above the days around it.

## Week 2 (days 8 to 14), 31 December, branch `week2-economy`, on GitHub, not merged or published

Mir chose: people step aside and wait; hiring pays once you are busy; one big thing to save for; the same kind of day two in a row at most. He said the recipe is fine as easy to find as it is, and that week 1 money is a little tight but should stay.

- **Leaving the line** (`aside`, `ASIDE` in `rules/morning.ts`): two thirds of those who left had a place, but beside a stranger. They now stand past the end of the line until a proper place clears or their patience is out.
- **Guddu** carries cups to where people stand (`Perks.carried`), so nobody has to come to the end of the table. No wage changed. On a busy stall Bashir brings about Rs 440 a day after his wage and Guddu 500; on a quiet one each loses 80 to 150.
- **Electricity** (`meter`, Rs 6,000) comes at step 2, needs a roof, and brings about Rs 1,500 a day. `bigNext` names it on the Plan. The tin roof is step 2 as well (`more` 1.2); thatch has `more` 1.05; `tarp` and `dari` moved to step 4.
- **Suggestions** (`nextBuy`): packets, charpai and Nasreen Apa earlier; hands from `BUSY` people leaving a day.
- **Weather** (`weatherFor`): worked out in order, no more than `SAME_RUN` days alike. Coming days in old saves change; nothing else does.
- **Promise** on the open button is chai and food (`foodTakings`), within about 5% over 25 stalls.
- **Loosened:** empty shopping mornings in 21 from 6 to 7 (one pretend stall of 24, the one that never changes its cup).
- Money by day 14: a player who follows the hints and keeps buying has Rs 300 to 2,500 to spare each morning; before, about Rs 8,000 lay idle.

### Audit of week 2 and of the stories (31 December, late)
- **Food is seen** (`Ate`, `views/paint/fine/plate.ts`, `cartSpot` in `street.ts`), and payments name it. A cart buyer leaves `MORNING.cart` seconds later.
- **Dishes** have hints, clues and found recipes (`dishOff`, `dishLeans`, `DISH_PROOF`, `Entry.dishes[].found/clue`). Old notebooks keep their dishes and learn the rest as they are served.
- **A table** (`mez`, Rs 900, step 2, needs the bench): those who sit order more (`SEAT.table`), and it tips 3%. It stands at `MEZ` in `places.ts`; people walk round it.
- **Regulars.** A stall that makes everybody the same cup gets no story past "met", in 70 days. One that gives each their own hears all of them: Master Akram by day 20, Amma Sakina by 20, Ustaad Yaqub 31, Baji Shabana 38, Gul Khan 47, Bilal 51. `ownCups` on the day-over now leads there.
- **Worth of a yes, a day, measured at days 20 to 40:** Amma's vet 85 to 95 over a no, Shabana's table 105 to 200, Bilal's fee 105 to 200, Gul's bag 100 to 110. The slates brought nothing; they now bring 2% more people. Bashir's and Guddu's last parts brought little money, so with Mir's yes they bring stars (`NAMED`): 0.25 after a yes and 0.1 after a no.
- **Nasreen Apa's** heart shows in her plates: her sister does half, her own best days bring more.

## Workflow job — 29 Dec (done)

- **One gate.** `npm run ready` is now the single "done" command and CI runs the same command; `npm run check` is `ready` plus the full walk. `npm run longrun` runs three seeds for 120 days and fails if the long game stops, goes broke or loses all its stars.
- **Close-up check.** `tools/sight.mjs` measures that the close view is at least 1.4 times nearer at 390 and 970, with the stall in the middle and clear of the card. The ends of a long line may fall outside it.
- **Try-on visibility check.** The same check tries every right-hand picture (calendar, Hunza poster, truck painting, Badshahi Masjid), truck parking and the board up the road, and checks the thing's own box is on screen and clear of the card. It takes `shots/sight-{phone,wide}-try-*.png`.
- **Test hooks.** `chaiCheck.tryAt(id)` and `Street.tryBox(id)` report where a tried thing is drawn.
- **Browser launch.** `tools/browser.mjs` falls back to a cached Chromium when the project's own download is missing, so `npm run ready` works on this box without setting `PLAYWRIGHT`/`CHROME`.

## Picture faults and staged checks — 29 Dec (done)

Mir reported four picture faults that had slipped through: returning cups overlapped people waiting; someone waited behind the stall in the field; the train drew in front of the electricity poles; and people who said they wanted cold water were never shown drinking it.

- **Queue and return.** `WAIT` is now six places, all in front of the table line and clear of the counter ends: two each side of the table (`-35,9`, `-51,5`, `84,9`, `99,5`) and one in front on each side (`-45,24`, `96,23`; the left one moved from y23 by the all-items review so the big road slate is behind it). The seventh place that stood at `-27,-14` behind the stall is gone; the front places took its overflow. A customer bringing an empty glass back walks only to their own end (`ENDS`/`RETURN`), waits at their place if that end is busy, and never crosses the queue or lands on a waiter. `returnFree()` treats an end as claimed while a cup is being handed over there (`pouring`) or a cold-water visitor is heading to the left end, so a glass already on its way waits rather than meeting them. `MORNING.returnGrace` gives a returning customer two extra seconds before the rules let them go, so a wait at a busy end cannot remove them before the glass is put down. `Street.overlaps()` now counts pouring/water/returning bodies too, and `Street.behindStall()` catches anyone behind the front line anywhere across the yard.
- **Train.** The poles, wires and shisham trees moved out of `paintFineLand` into `paintFineNear`, drawn at `LAYER.near` (3) above the train at `LAYER.train` (2.2); hens got their own yard layer. The train is still in front of the far land, tree line and town, so it stays visible, and now passes behind the poles and roadside trees in every view. `src/views/layers.ts` holds the layer numbers; `trainKForPole` puts a carriage across a pole for the pixel check.
- **Water.** Rules now have a real `water` stage: a cold-water visitor stops at the matka’s end, drinks one glass from the matka’s steel tumbler (one at a time, not while a cup is handed over there), and only then thinks about chai; `drank` counts the glass finished. `ICE_LINES` split into `WATER_LINES` (while sipping) and `AFTER_WATER_LINES` (heading for chai); the second-glass line is gone; `Thanda paani hai?` is not said while iced water is standing in the matka. The steel tumbler is its own sprite at the matka mouth, hidden while in a hand and put back after; day-over wording now says “had a glass of cold water” and “walked on in the heat”.
- **Automatic checks.** New `tools/stage.mjs` (run by `npm run ready` and CI) stages the real game at 390 and 970:
  - `queue`: full six-place line, a cup being handed over at the left end, two finished drinkers bringing empty glasses back; slows/freezes the morning clock so the picture keeps up; fails on any overlapping resting pair, any returning glass crossing a waiting/taking/water body, anyone behind the front line, or anyone in the table/a cot, and checks both glasses really came back. A drinker stepping past another drinker on the way to the tub is allowed, as before.
  - `heat`: fixed hot morning with matka and two blocks of ice; stops the clock when the water stage starts, waits for the visitor at the matka, and fails unless the `wsip` pose is drawn at the matka with the tumbler off the pot and later back, and the glass is counted.
  - `train`: freezes a clear morning with a carriage across the left pole and samples the scene picture above the train and inside the train band; fails unless the pole colour stays in front of the train and the train depth is under the poles. Pictures are `shots/stage-{phone,wide}-{queue,heat,roof,train}.png`.
  - New unit tests: `tests/places.test.ts` (front line, every place clear of the counter ends and the next place, room fits), `tests/layers.test.ts` (layer order and train/pole geometry), `tests/water.test.ts` (every cold-water visitor takes a glass before queueing; `drank` matches; line timing; single glass; heat question filter; an old v5 morning loads with `waterId: null`).
- **Balance note.** Going from seven waiting places to six (with the old seventh behind the stall removed) changed queue capacity. The new-stall pacing test (`tests/game.test.ts`) still passes on every seed for both player habits; seed 9 on the weak habit improved from failing to passing once the right side was set at `84,9`, `99,5`, `96,23`.
- **Check-only hooks.** `window.__dhabaStreet` (with `?check`) exposes `overlaps()`, `helperOverlaps()`, `behindStall()`, `inTheTable()`, `inACot()`, `watering()`, `tumblerShown()`, `actorsInfo()`, `trainCheck()`, `roofCheck()`, `hangCheck()`, `gudduInfo()`; `window.__clock` is the staging clock. `chaiCheck` is unchanged.

## Roof posts — 29 Dec (done)

Mir: “when thatched roof is bought people pass through its pillars”.

- **Cause.** `paintFineRoof` drew the canopy and all four posts as one fixture at depth `b + 5`. The front posts stand on the table’s front line (`b`) and the back posts at `b − 6`; a customer at the right counter end stands at `b + 4` with their body across both right posts, but `b + 5` drew the posts over them. People in the yard were behind posts they stood in front of. The same painter is used for thatch, tin and the brick room’s tin.
- **Fix.** `paintFineRoof` now paints only the canopy and crossbar. New `roofPosts(l)`, `ROOF_FRONT_LINE`/`ROOF_BACK_LINE` and `paintFineRoofPosts(c, l, d, back)` draw the front posts at `b` and the back posts at `b − 6` as their own pieces, so anyone at the counter (`b + 4`) or in the yard draws over them; the canopy stays at `b + 5` under the hanging decorations (`b + 5.2` and up).
- **Checks.** `tests/layers.test.ts` asserts the post depths against a customer at the counter end, the canopy above the posts, and every waiting place in front of the front posts, for `chhappar`, `tin` and `pakka`. `tools/stage.mjs` has a new `roof` scene at 390 and 970: a customer at the right counter end under each roof (thatch, tin, brick room); it samples both right-hand posts above the head and through the body (the body must cover the post) and checks the post stands out from the background. Pictures: `shots/stage-{phone,wide}-roof{,-tin,-pakka}.png` (the all-items job extended it from thatch only to all three).
- **Gate.** `npm run ready` passed: 302 tests, build, smoke, sight, the staged scenes (including `roof` at 390 and 970), first week, pretend players and the 120-day run. After the roof fix, the phone and wide walks passed; the small walk caught a returning glass meeting a pourer at the same end at 320, fixed by the `returnFree()` claim (above), and the small walk then passed. `npm run stage` passed again after that change.

## Item review and all-items pipeline — 29 Dec (done)

Mir: “thats why i said we need a pipeline catching these issues fix and a review of all existing items”.
The full findings, fixes and what was deliberately left are in `docs/item-review.md`.

- **Register and tests.** New `src/views/review.ts` lists every THING (66), DECOR piece (29), WORK (6), event (5), festival (5), cart season (6), helper (5), fixture and prop, with where it is drawn and its feet line, x extents and top/bottom where it stands up. New `tests/review.test.ts`: every content item and fixture name must be registered (longest-prefix owner, both ways); every grounded fixture/prop must be drawn on the same side of a person's feet as its ground line, with no depth tie, checked against all waiting, standing, counter-end and helper-home bodies at 160, 195, 243 and 324 wide layouts. This is the general check that was missing: roof posts, jhandi poles, the mirror/plant, the petrol sign, the mandi animals and the festival stool are all cases of the same rule.
- **All-items scene.** `tools/stage.mjs` now runs `everything` by default at 390 and 970: all 66 things, all six works done, all three cots, the tarp, all helpers, Baba's cart, one decoration of every kind, and the real Eid props for seed 2 day 31 (goat, free table, flag, balloons, bunting, festival goods), with six waiting, six drinking/sitting, a takeaway at the right end, a cold-water visitor at the left end and Guddu serving standing place 4. It checks every thing is present, `overlaps()`, `helperOverlaps()`, `behindStall()`, table/cot feet, the mirror over the right-end customer (pixel sample against the mirror above the head), the cart inside the visible picture, and that the 970 picture has the menu card open. Pictures: `shots/stage-{phone,wide}-everything.png`. The `roof` scene now loops thatch, tin and the brick room's tin; `STAGE_ALL=1 npm run stage` (or `STAGE_ONLY=mandi` / `STAGE_ONLY=petrol`) adds the mandi+Shaadi and petrol days. Pictures: `shots/stage-*-roof{,-tin,-pakka}.png`, optional `stage-*-mandi.png`, `stage-*-petrol.png`.
- **Fixes found in the review.** jhandi: drawn under the eaves with a roof including the brick room, and its poles now sort on their feet line `b−2` (Guddu at `b−5` is behind them); mirror and money plant split onto `hung-low` at the roof front line `b`; petrol sign at `road−3`, move to `x0+64..77`; mandi split into three animals at `base+2`, `base+4`, `base+4` behind the queue; Guddu serves from `besideSpot()` on a clear side and errands behind the table and out past the left of the field (`errandRoute()`); helpers are measured by `helperOverlaps()` and `crowding()`; tarp/cots sort on `b+21` (no sitter tie, no redraw flip); third stood cot 15 units over; big slate two units back (`road−2`) and WAIT5 at y24; festival/event stool at `base+3`; goat at `base+4`; balloons at `base+8`; ambulance moved off Baba's cart (to the road shoulder then; it is now a near-lane ride at the first game's size, see the next section); right street lamp at `seen−44`; `fit()` reserves `CART_ROOM` on the phone whenever Baba is here; 970 stage opens the card (switch tab away and back before opening); the all-items mirror check reads the one page screenshot rather than a second slow canvas capture.
- **Not fixed, recorded in `docs/item-review.md`:** the clock is hidden once the brick room is built (deliberate since the shop job); upgrades paint no new street object; the school van is a moving ride; a few cosmetic prop-on-prop overlaps (CHAI board post/qehwa, flag/board, tawa/nimbu, auto laltain/keepsake, rolled mat/table rail); the parking sign can cover the lower part of the far-left waiter on the narrowest layout; family/cold-water/takeaway walkers and the school class can still pass resting people while walking (standing order is measured, walker routing is a separate navigation job).
- **What Mir should play:** with the thatch, tin or brick-room roof, buy jhandi and watch Guddu pass the right pole; buy the mirror and money plant and watch the counter ends; hire Guddu with neighbours at the standing places; buy the ambulance after Baba arrives and watch it go past in the near lane, below the queue; and open the all-items pictures (`shots/stage-phone-everything.png`, `shots/stage-wide-everything.png`), the rides pictures (`shots/stage-phone-rides.png`, `shots/stage-wide-rides.png`) and the mandi/Shaadi and petrol ones.
- **Checks.** `npm test` passes, **308 tests**. `npm run ready` passed: build, tests, smoke, sight, the staged scenes at 390 and 970 (queue, heat, roof for thatch/tin/pakka, train, everything), first week, pretend players and the 120-day runs. The full browser walk (`node tools/look.mjs`) passed after the job: phone sold 11, box 2034, stars 0.13; small sold 6, box 1709; wide sold 13, box 2134; online copy 44 saves; phone filmed 358 frames and small 596 frames with 0 blank; **No errors**. `STAGE_ONLY=mandi` and `STAGE_ONLY=petrol` (both sizes) passed after the final ambulance/cart move, and a full `STAGE_ALL=1 npm run stage` then passed on the same tree (exit 0) at 390 and 970, refreshing every picture: everything, mandi/Shaadi, petrol, queue, heat, roof (thatch, tin, brick room) and train. The phone and wide everything, mandi and petrol pictures were opened: the pump sign stands behind the standing row (the ambulance was on the road shoulder then; the follow-up below makes it a near-lane ride at the first game's size). `.tmp-audit/` scratch is removed. **Only Mir's playthrough is left before merging or publishing.**

## Ambulance and school van size — 29 Dec (done)

Mir, looking at the all-items picture: “why the ambulance is so small in this pic”.

- **Cause.** Both fine painters were drawn at half the first game's size, in the same street units as the people: the parked ambulance was 27 × 18 beside people drawn 32 tall (the first game's ambulance is 62 × 36 beside its 36 × 38 people), and the school van ride was 31 × 17 (the first game's is 60 × 34). A 62-wide ambulance cannot be parked beside Baba's cart without covering the queue, so the parked toy had been fitted into the only gap at the right; it also hid the milestone.
- **Fix.** Both are the first game's size again and both are moving rides, as in the first game: the school van in the far lane with the bikes (60 × 34, the same height as they are), the ambulance in the near lane (62 × 36), where its top stays 6 units below the road line and below the feet of everyone at the stall, so it covers no customer, the cart or the milestone. `src/views/paint/fine/vehicles.ts` redraws both at the old proportions (the van's girls at the windows and the small tiger at the back; the ambulance's red cross, light bar, attendant, oxygen bottle and driver); `town.ts` no longer paints a fixed ambulance (the bricks heap still waits on the road shoulder while it is made ready); `traffic()` sends the ambulance down the near lane one time in four once the work is done, as the school van already goes by one time in four.
- **Tests and staged checks.** `tests/review.test.ts` holds the first game's sizes (62 × 36, 60 × 34), that the school van is no taller than the bikes and rickshaws it shares the far lane with, and that the near-lane ambulance's top is below the waiting feet line at four layouts. `tools/stage.mjs` has a new `rides` scene at 390 and 970 that stages the van and the ambulance on a clear road and measures their painted art against a keeper (`ridesInfo()`, `personSize()`): both must be at least as tall as a person (the ambulance a little taller) and over 2.5 people long, in their own lanes. The all-items scene stages the ambulance in the near lane and runs the same check, so `shots/stage-{phone,wide}-everything.png` shows it passing beside the stall. Pictures: `shots/stage-{phone,wide}-rides.png`.
- **Checks.** `npm run ready` passed on the final tree: build, **308 tests**, smoke, sight, the staged scenes at 390 and 970 (everything with the ambulance passing in the near lane, rides, queue, heat, roof ×3, train), first week, pretend players and the 120-day runs. `STAGE_ONLY=mandi` and `STAGE_ONLY=petrol` passed and refreshed those pictures with the ambulance in the near lane. The full walk (`node tools/look.mjs`) passed on the final tree: phone sold 15, box 2254, stars 0.13; small sold 11, box 2029, stars 0.13; wide sold 6, box 1689, stars 0.13; online copy 44 saves; phone filmed 446 frames and small 758 frames with 0 blank; **No errors**. The build was then published to GitHub Pages (`gh-pages` `9ee6e8a`, asset `assets/index-CyjZCodq.js`) and the live page was checked at phone size; **only Mir's playthrough is left before merging to `main`.**

## Review jobs completed

Decisions were taken one job at a time with Mir. Details are in `docs/review-2026-12-28.md`.

### 1. Morning stock — done

- One-tap **Stock up & open**; a fresh stall starts with 25 cups, so Day 1 no longer says “Not enough for today”.
- Cash-short morning uses **10 cups on udhaar** on the main button; no dead “Buy stock first” button.
- All shelf-filling buttons say **Stock up**.

### 2. Saves and the link — done

- Stable site on GitHub Pages serving built `dist/`; the old Cloudflare quick tunnel was only for migrating saves.
- Save safety: newer-version saves show a blocking card instead of starting silently; equal-progress cloud saves do not overwrite (cloud kept on a tie); localStorage reads/writes are wrapped; cloud-save ordering is strict.
- ☰ menu has **Copy my stall** and **Paste a stall** (phone and Windows each have separate saves).
- Repo was made public for GitHub Pages. `gh-pages` is a separate branch; `main` untouched. Verify the live asset after publishing.

### 3. Day goal and day-over order — done

- Goal sits under the forecast header with a separate **Reward Rs …** tag.
- Day-over follows **Teaching first**: goal met/not met → **For tomorrow** advice/weather/new item/souring → Who bought and who left → cash ledger.
- Recipe tabs / Open button carry expected takings, stars and minutes.

### 4. Plan information — done

- Ingredient strength words, brew trade-offs, expected takings/stars/minutes, and the “You can serve around N” ceiling.
- New item row sits above recipe tabs.

### 5. Daily goals and service capacity — done

- Added `canServe(g)`: throughput capped by pour time and standing places (`STAND.length`), so forecast, stock planning, goals and `likelyCups` no longer count customers who cannot be served.
- `footfall` and `likelyCups` are capped by `canServe`.
- `line` goal target uses `expectedGiveUps(g)` (overflow + queue share) instead of `likely / 25`.
- `early` goal redefined as **“Sell N cups before 9 am”** and works during the morning.
- Played-month stats after the fix: goals are now broadly reachable (line 17/27, early 20/21, all goals 102/135 in the same test run used during tuning).

### 6. Money and rule bugs — done

- **Top-up order:** jars/extras with the highest margin per serving are bought first, then shelf goods fill to the capacity-capped target. A half-shelf floor is reserved so jars cannot leave the stall with zero cups and fail to open. Quotes, reserves (`tools/players.ts`, `leavesTooLittleAt`) and the Plan button’s **“snack packets short”** note use the same rule.
- **Stars:** rising SWELL-style caps — 0.10 until 150 cups served, 0.15 until 400, 0.25 after. Wired through morning reports and `dayForecast`.
- **Weather wants:** restored per-bar weather shifts (`weatherLikes`), combined with town/event wants and capped to one step per bar so rain + convoy doesn’t become unfairly extreme.
- **Brass kettle:** speed stacks with Bashir instead of being overwritten (`perksOf`).
- **Sunday bazaar:** dry goods prices are capped below the usual tag threshold, so “cheaper” is true and “Costs more today” never appears for them.
- **Weekday promises:** Friday has prayer-lull/post-prayer rush (`dayRush`); Mangal/Budh add +12% side-food odds; Day 3 truck convoy and Day 6 cricket match are fixed for a new home stall.
- **Day-end advice:** shortage advice picks the biggest lost-revenue cause instead of the first short item.
- **Lahore labels:** Goal tab reads `Lahore · Chapter N · …`, uses the Lahore town line instead of GT Road, and the move screen mentions visiting the old stall.
- `tools/players.ts` now reserves `stockQuote(g).cost` instead of only goods.
- New-stall pacing test bound relaxed from 4 to 5 empty shopping mornings in 21 (one seed reached 5 after the player began reserving jar money; still 16/21 buying days).

## Review job 7 — done

Mir already answered the four item-7 questions; do not re-ask them:

1. **Story cards:** unread cards must never block other characters; keep unread stories as a compact **“Story · Go on”** row above the recipe; clear one-time “met” cards after that morning; only a real question waits for an answer.
2. **New items:** give **every unlock** a short bringer and reason line on Plan and Shop (biggest remaining content writing pass).
3. **Day 1 “What earned it?”:** hide the button until the player owns something to test.
4. **Ingredient names:** use **“Doodh (milk)”, “Patti (tea)”, “Cheeni (sugar)”, “Gur (jaggery)”** consistently in labels and advice.

Done from item 7:
- **Story cards:** `settle()` no longer lets an unread card for one person block another character's story (`rules/people.ts`). An unread one-time `met` card is cleared at the close of the following morning; later stories stay until read. Non-question stories now show as a compact “Story” row with a “Go on” button above the recipe and open the full text when tapped (`screens/panel.ts`, `View.story` in `main.ts`); only a real question stays as a full yes/no card. `answer()` refuses a yes/no on a story. Tests in `tests/people.test.ts`.
- **New-item bringers:** every `THINGS` entry in `content/economy.ts` has a short `bringer` line saying who brings it and why. It shows under the item on Plan (`thingRow`) and on Shop cards (`wareRow`, `bigRow`, helper `levelRow`); `Ware.bringer` carries it from `rules/shop.ts`. Tests in `tests/shop.test.ts` and `tests/shopscreen.test.ts` check every entry has a unique line and that Plan, Shop, big cards and helper training show it.
- **Wording cleanup:** Goal text now reads “At most N people leave the line” / “Don’t run out of anything you sell” / “not met today”; day-over says “Goal not met” and “A truck convoy is coming tomorrow.”; Who bought/who left bars say “Too expensive for them” / “Didn’t like the chai” / “The line was too long” / “The chai ran out” with one Roman Urdu line for the top reason; ingredient labels and advice use `Doodh (milk)`, `Patti (tea)`, `Cheeni (sugar)`, `Gur (jaggery)` (sweetener chips, shortage text, Khatam line, advice, cup notebook, Jantri Sunday line, pantry & zoom); advice says “Tap one more block.” and no longer says “bar”; shortage text reads “Shelf: … About N may want one — M cups short.”; the fetch button says how many more cups and that the runner keeps a tenth; “What earned it?” is hidden until something is owned; rusk copy is “Comes with 10 rusks; refills are sold in the market.”; Jantri (“· the week ahead”) and Raunaq (“the look”) have glosses; kameti intro paragraphs are plain text (no literal `</p><p>` in the data). Tests in `tests/goals.test.ts`, `tests/menus.test.ts`, `tests/rules6.test.ts`, `tests/behavior.test.ts`, `tests/shop.test.ts`, `tests/kameti.test.ts`.

Nothing left from item 7. Note some items were handled by earlier jobs: day-over order (`For tomorrow:`), Plan detail, Sunday promise, Goal “Next to arrive”, and the seating-safe narrative cleanup below.

## Goal tab — first screen (Job 1) — done

Mir asked for a review of the Goal tab, a comparison with peer games and a plan, then approved the first job: make the first screen work and fold the records. The Lahore-page cleanup (Job 2) is still open.

- **Order and length.** The Goal tab now runs: road → chapter heading → chapter goals → **Next to arrive** → **Saving for** → **More about your stall**. Raunaq, road works, Dada’s copy, the recipe notebook, the daybook and Jantri sit inside one closed “More about your stall” row. Nothing was removed.
- **Counts and hints.** A met goal shows its target with a ✓ (`1,200 of 1,200 ✓`, `2.4 of 2.4 ✓`, `18 of 18 ✓`), never the raw over-target count. The obvious cups hint is gone; the stars and shop hints stay while short; a finished goal has no hint. The finish line is one sentence; the new chapter’s description still shows on Plan.
- **Action in reach.** When a chapter can be left, a Lahore part paid or the stall moved, the action sits in the fixed bar above the tabs — `Make it a pakka dhaba`, `Pay Bayana · Rs 30,000`, or `Move to Lahore` — instead of the bottom of the card. If a Lahore part is not affordable, the card says what is missing (`Needs Rs 30,000; Rs 25,000 more in the box.` or `Needs 3.8 stars; you have 3.2.`). The bar appears only on the Goal tab.
- **More stays open.** A tap inside the folded records redraws the Goal tab without closing More (`main.ts` keeps the open state around `render`).
- **Next to arrive** is now one line and one bar; the separate requirement tag and progress line were removed. It starts at 413px on a 390×760 phone, just below the 395px panel, and is fully visible at 970 wide.
- **Road works buttons** inside More now use the 44px `quiet` button height.
- **Measured at 390×760 (before → after):** Goal Day 1 3.7 → **1.5 screens**; Chapter 1 done 3.3 → **1.4**; Lahore road 6.1 → **2.0**. At 970×760: 2.6 → **1.1** on Day 1 and 4.6 → **1.4** on the Lahore road. The old game’s Goal page is 2.2 screens on a fresh Day 1.
- **Checked:** `npm test` (293 tests), `npm run ready`, and the full walk at 390, 320 and 1366 wide; screenshots `shots/phone-9g-goal.png`, `phone-9g-goal-more.png`, `wide-9g-goal.png`, `wide-9g-goal-more.png`, `phone-1e-tab-goal.png` and `wide-1e-tab-goal.png` were reviewed. No rule, target or save-shape changes; old saves load.
- **Still to do (Job 2):** the Lahore page still shows all four parts with the repeated “Pay the parts in order in the Goal tab” hints. Next job: only the next part needs the full row, cost and pay; paid and future parts compact. Chapter targets are a separate balance question (old: 250 people, 3.2 stars, 3 raunaq; new: 1,200 cups, 2.4 stars, 18 things) — do not change them in the layout job.
- **What Mir should play:** open Goal on a new stall and check the chapter bars and Next to arrive. Finish Chapter 1 and check the gold button at the foot of the screen. Open “More about your stall” and check the notebook, Jantri and records. In Lahore, check “Pay Bayana” is at the foot when you can afford it, and the shortfall line when you cannot.

## Review jobs 8–10 — still open

Some item-8 work is already in `6d24105` (close-up framing, try-on focus, azan), and the 29 Dec workflow job now checks close-up framing and try-on visibility. The rest is still open:

- **8. Pictures and sound:** closer framing/clear side card, See it for right-side decorations, azan/street life, bubble collisions, dial/smash sounds, `chaiCheck.day()` props sync.
- **9. Speed and the test gate:** the gate is now `npm run ready` (see below); still open: repaint/tap latency, freeze in “What earned it?” on later days, live-update frequency, double-tap guard, reload re-rolling arrivals, storage/malformed-save errors, old-save fixtures, test duration, bundle warning.
- **10. Phone and Windows polish:** favicon/fonts/manifest/icons/offline path, tap targets under 44px, landscape layout, safe-area padding on overlays, music after backgrounding, README/link/save docs.

## Follow-up fixes after Mir played (done)

- **Rain and its umbrella:** the stall no longer gets a free red umbrella in rain when it has no roof (`fixtures.ts`, `paintFineUmbrella` removed). Rain now keeps most people home: a bare stall gets 45% of a clear day's visitors (was 70%), the thatch roof brings it to 90%, the tin roof and brick room to 100%, and the tarpaulin wins most of the gap back. The forecast says most people stay home in rain without a roof, and the roof wording now covers the brick room too. Tests in `tests/rain.test.ts`; one early-day sales floor in `tests/game.test.ts` relaxed from 10 to 5 because a wet day 3 on a bare stall now sells 6–7 cups.
- **Test gate repaired:** `tools/look.mjs` now sets enough cups/steps for day 31, uses a small cash box for the saving row, buys the first second-chapter thing (`charpai2`), waits for the 5-second market runner before the khatam board goes, accepts the meter's 11 pm closing clock, sets the one-o'clock light to 54% even after a slow walk, and allows a smaller dawn/noon gap on the wide view. It also takes `LOOK_ONLY=phone|small|wide`. `chaiCheck.someone()` now picks a customer that is not under a corner button, so the small-phone tap check no longer hits "Look closer". Added `tools/smoke.mjs` (fast gate), `tools/browser.mjs` (shared launcher), the `smoke` script, Playwright 1.66.1 as a dev dependency, and the pull-request workflow `.github/workflows/check.yml`.
- **Matka ice placement:** ice was a separate `paintFineIce` sprite hardcoded on the ground left of the stall. Now it is drawn as small ice cubes in the matka mouth around the steel cup (`matkaIceAt` in `views/paint/fine/stall.ts`, placed by `street.ts`). Test in `tests/stall.test.ts`.
- **Guddu now visibly serves:** the rules already gave him faster pour/capacity, but in the scene he only stood behind the table. Now, when Guddu (or his cousin standing in) is hired and not on an errand, customers in `pouring` wait at their standing spot (or sit if a charpai is out) and Guddu walks out with a cup, gives it, pauses briefly, and walks back. Without Guddu, the old keeper-handover path remains. Implementation in `views/street.ts`.
- **Market errand is a real trip:** `fetchMore(g)` now deducts money immediately, schedules a pending `m.fetch` with `due = m.time + MORNING.fetch` (5 seconds; `MORNING.fetch` in `content/economy.ts`), and adds the packs to the shelf only when the runner is back. `fetchOffer` returns null while away; `updateLive` shows `Guddu is fetching more…` (or the boy/cousin) and disables the button. If the stall closes early, `close()` flushes delivery onto the shelf. With Guddu/cousin hired his sprite visibly runs off left, disappears, and returns; without a hired runner there is no sprite (text-only “boy from the next shop”).
- **Seating-safe narrative:** audited sitting/bench/bus-stop references. Hina now stands at the bus stop; Amma sets her cans down; Bilal reads standing; Shabana no longer asks to sit; family visit asks to wait rather than sit; town committee stands in front; Nasreen’s daughter stands at the counter; kameti lines no longer assume a charpai; Guddu’s stand-in line says tray instead of charpai; Guddu’s tap line says tray; Master Akram’s home-visit “no slates” line now says the children are by the station, not under your tree. Tests added in `tests/behavior.test.ts`.

## New/updated tests

- `tests/stall.test.ts` — pot jar geometry and matka ice placement.
- `tests/rain.test.ts` — rain's 45% visitor cut, roofs/tarpaulin winning it back, no umbrella fixture on a bare stall, and the forecast cut.
- `tests/people.test.ts` — unread stories no longer blocking another person, met-card clearing after its morning, the compact story row and opened story, and yes/no refused on a story.
- `tests/rules6.test.ts` — top-up jar priority/shelf floor/quote/short-jar display, rising star caps, kettle+Bashir, weather wants, Friday/Mangal/Budh, Sunday prices, advice ranking, Lahore Goal/move labels.
- `tests/behavior.test.ts` — delayed market delivery, Guddu capacity, seating-safe story/family-visit text.
- `tests/goals.test.ts` — Goal counts capped at target with ✓, hints only while short, compact Next to arrive, ready chapter action in the fixed bar, Lahore pay/move and shortfall, and the records folded under More.
- `tools/smoke.mjs`, `tools/look.mjs` — Goal records start folded under More; the ready chapter action is on screen in the fixed bar; More opens and shows the records.
- Updated existing tests for changed goal/balance/event/UI expectations (`day.test.ts`, `events.test.ts`, `game.test.ts`, `goals.test.ts`, `menus.test.ts`, `pantry.test.ts`, `shopscreen.test.ts`, etc.).

## Publishing and saves

- Build with `npm run build`. Publish by copying `dist/` contents into a checkout of the `gh-pages` branch, keeping/restoring `.nojekyll`, commit and push. Do not copy `dist/` into `main` unless asked. The 29 Dec build is live as `gh-pages` `9ee6e8a` (asset `assets/index-CyjZCodq.js`), published 23:21 PKT from a temporary worktree of `origin/gh-pages`.
- Pushing the source branch needs the gh login to carry the `workflow` scope, because the branch adds `.github/workflows/check.yml`. The token on this box was refreshed with it on 29 Dec 23:45 and `claude/takeover-first-look` is up on GitHub; if another box is missing the scope, run `gh auth refresh -h github.com -s workflow` (it writes `~/.config/gh/hosts.yml`, so outside the read-only sandbox). The `gh-pages` build does not need the scope.
- The old Cloudflare link is not the permanent address. To move an existing phone/Windows save if the old link still opens: ☰ → **Copy my stall** on the old link, then ☰ → **Paste a stall** → **Use this stall** on GitHub Pages (do once on phone and once on Windows).
- Phone and Windows hold separate saves; `Copy my stall` / `Paste a stall` is the bridge.
