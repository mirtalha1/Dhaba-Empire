# Item review — every thing, decoration, work and standing piece

Mir: “thats why i said we need a pipeline catching these issues fix and a review of all existing items”.

This is the review of the existing picture items after the roof-post fix. It covers every bought
thing, every decoration piece, every town work, the roofs, cots, tarpaulin, cart, helpers and the
event/festival props. The machine-readable list is [`src/views/review.ts`](../src/views/review.ts);
[`tests/review.test.ts`](../tests/review.test.ts) fails if a new item, fixture or standing piece is
left out; `npm run stage` draws the all-items scene at 390 and 970.

## What the pipeline now checks

1. **Every item is registered.** Test: every THING (66), DECOR piece (29), WORK (6), event (5),
   festival (5), cart season (6) and helper (5) is in `REVIEW`, and no stale row exists.
2. **Every fixture has an owner.** Test: for all combinations of things, decorations and rain at
   three layouts, every fixture name produced by `fixtures()` matches a registered fixture prefix
   (longest match wins), and every registered fixture is produced at least once. A new fixture name
   with no owner fails.
3. **Standing order is measured, not eyeballed.** Every fixture or prop that stands up carries its
   feet line (`ground`), its x extents (`span`) and its top/bottom. For every waiting, standing,
   counter-end and helper home whose body it overlaps horizontally and vertically, the test requires
   `(depth > feetY) === (ground > feetY)`: it must be drawn on the same side of the person as its
   feet stand on. A tie at the same depth is a failure too, because `setJars()` can redraw fixtures
   after the actors and flip the order. This is what catches a roof post, a jhandi pole, a hanging
   mirror, a petrol sign or a mandi animal drawn at a fixed height instead of its ground line.
4. **The all-items scene.** `tools/stage.mjs` (`everything`) draws all 66 things, one decoration of
   every kind, all six works, all three cots, the tarpaulin, all helpers, Baba's cart and the **Eid**
   props (goat, free table, flag, balloons, bunting, festival goods) at once, with six waiting,
   six drinking/sitting, a takeaway at the right end, a cold-water visitor at the left end and
   Guddu serving the person at standing place 4. At 390 and 970 it checks:
   - every thing is present, all people resting are measured (`overlaps()`), helpers are measured
     (`helperOverlaps()`), nobody is behind the front line, in the table or in a cot;
   - the mirror at the right end does not cover the customer's head (pixel sample against the same
     mirror above the head);
   - Baba's cart is inside the visible picture (phone and card-open wide), and the 970 picture is
     staged with the menu card open;
   - the ambulance is staged in the near lane and its painted art is measured against a person's
     (`ridesInfo()`, `personSize()`): it must be a little taller than a person, over 2.5 people long,
     in the near lane, and its top must stay below the waiting feet line so it covers nobody;
   - screenshots: `shots/stage-{phone,wide}-everything.png`.
   `STAGE_ALL=1 npm run stage` (or `STAGE_ONLY=mandi` / `STAGE_ONLY=petrol`) adds the mandi + Shaadi
   day (`stage-*-mandi.png`) and the petrol-price day (`stage-*-petrol.png`).
5. **The roof check covers all three roofs.** The `roof` scene now samples thatch, tin and the brick
   room's tin roof at both sizes.
6. **Helpers are in the crowd measure.** `crowding()` and the staged checks now include helpers, and
   `helperOverlaps()` reports Guddu standing on a neighbour or any hand standing on a customer.
7. **The town's rides are the first game's size, in their own lanes.** The `rides` scene stages the
   school van in the far lane and the ambulance in the near lane at 390 and 970, with no customers on
   the road, and measures their painted art against the keeper's (`ridesInfo()`, `personSize()`). At
   least as tall as a person (the ambulance a little taller) and over 2.5 people long; the van must
   be in the far lane and no taller than the bikes it shares it with, the ambulance in the near lane
   with its top below the waiting feet line. Pictures: `shots/stage-{phone,wide}-rides.png`.

The full review commands are:

```sh
npm test                                  # includes tests/review.test.ts
STAGE_ALL=1 npm run stage                 # everything + mandi + petrol, 390 and 970
STAGE_ONLY=rides npm run stage             # the school van and ambulance at both sizes
node tools/look.mjs                       # full walk (slow)
```

## Faults found and fixed

| item(s) | fault | fix |
|---|---|---|
| roof posts (thatch, tin, brick room) | canopy and posts were one fixture at `b+5`, so posts were drawn over a customer at the counter end | canopy stays at `b+5`; front posts on `b`, back posts on `b-6` (previous job), now pixel-checked for all three roofs |
| jhandi | no picture at all once the brick room was owned; poles sorted at `b-8` though their feet are at `b-2`, so Guddu at `b-5` covered the right pole | always draw it: under the eaves with a roof (including the brick room), on the pole feet line `b-2` without one |
| mirror (`aina`), money plant (`plant`) | part of the high `hung` piece at `b+5.2`, over the counter-end customers at `b+4`; the mirror reached the head and was drawn over it | split into `hung-low-…` on the roof front line `b`, behind a customer at the end; mirror pixel sample in the all-items scene |
| petrol sign | `happening` drew it on the road (`road-2`) but sorted the whole piece at the stool's `b+6`, so a waiter at `b+9` was drawn over the nearer sign | own depth `road-3`; moved to `x0+64..77`, behind the standing row and clear of the waiting places and right counter end |
| mandi animals | three animals on feet lines `base+2`, `base+11`, `base+12` shared one piece at `base+12`; the first was drawn 10 units in front of its feet and over the festival stool | three pieces with `mandiAt()`: feet `base+2`, `base+4`, `base+4`; moved behind the standing/waiting row so animals no longer cover people |
| Guddu serving | `spot.x ± 8, spot.y + 2` landed on the next drinker for standing places 0, 1, 3 and 4; helpers were not in `overlaps()` | `besideSpot()` tries the preferred side, other side, behind at the same offset, then in front; `helperOverlaps()` catches helper-on-customer; all-items scene has him serving with neighbours |
| Guddu errand | leaving home crossed the table front at `base+3` and the queue; returning crossed the standing row and the ends | `errandRoute()` runs behind the table (`base-16`) and out past the left of the field, and back the same way; unit test samples the whole route against every place and helper home |
| tarpaulin / cots | tarp depth was `b+22` (tie with sitters at `b+22`); a rusk sale redrew fixtures after actors, which could flip the tie and draw the tarp pole over a sitter; cots were `b+20.5` for feet at `b+21` | tarp and cots both sort on `b+21`, so sitters at `b+22` are consistently in front and nothing ties |
| stood cots in rain | without a tarpaulin, first and third cots stood at `x0+50` and `x0+55` and overlapped for 9 units | third stands at `x0+65` when there is no tarpaulin |
| big slate (`slate2`) | its depth `road` put it in front of the front-left waiter at `b+23`, hiding them; it also tied the parking sign on narrow widths | slate stands two units back (`road-2`, feet line `road-2`), so the front-left waiter at `b+24` is in front; `WAIT[5]` moved from y23 to y24 |
| festival goods stool / cricket / load-shedding stool | at `base+6`, in front of the right counter end at `base+4`, hiding the customer and cup | stool moves to `base+3`, just behind the customer at `base+4` |
| goat | at `base+9`, in front of the first left waiter (`base+5`) | at `base+4`, behind the waiting line |
| balloon seller | at `base+12`, on top of the first right waiter at `base+9` | at `base+8`, just behind the waiter |
| ambulance (`gaari`) and Baba's cart | both sat at the far right on the same line; the parked ambulance covered the cart and Baba (found by the all-items scene) and hid the milestone | the ambulance is a moving ride in the near lane, 62×36, as in the first game: below the feet of everyone at the stall, so it covers neither the cart, the queue nor the milestone; the cart stays at `base-1` |
| ambulance (`gaari`) and school van (`van`) size | drawn at half the first game's size — 27×18 and 31×17, beside people drawn 32 tall; the first game's ambulance is 62×36 and its school van 60×34, in the same units as its 36×38 people — so they looked like toys (Mir: “why the ambulance is so small in this pic”) | the first game's sizes again, both as moving rides: the ambulance in the near lane (below every waiting foot, so it cannot cover the queue), the school van in the far lane with the bikes; `rides` scene measures the painted art against a person; `tests/review.test.ts` holds the old-game sizes and the near-lane clearance; all-items picture stages the ambulance |
| right street lamp (`batti`) | at `seen-18`, it could land inside Baba's cart on phone/wide layouts | moved to `seen-44`, short of the cart |
| Baba's cart on the phone | with Baba here, the phone picture still used the bare-stall width, cutting the cart off at the right | `fit()` reserves `CART_ROOM` whenever Baba is here, not only when the wide card is open |
| 970 staged scenes | clicking the active Today tab folded the menu card away, so the staged 970 picture was not what the game shows | `start()` switches away and back on the fresh page; the all-items scene asserts the card is covering its part of the picture |

## Checked and left as designed

- **Brick room backdrop** is behind the helpers at `b-12`; upper storey, signboard, meter, generator
  are overhead at `b+5.6`; the billboard is a far layer at depth 2.5; floor and mat are flat under
  everyone; canopy, crest and high hanging pieces are overhead. These are registered with their
  expected depth, and the order test only applies where a piece reaches a person's body.
- **`ghari` (old clock)** is not drawn once the brick room is built; the code has said “the brick
  room leaves no space for the clock” since the shop job. This is deliberate, not a missing item.
- **Upgrades** (`nasreen2/3`, `bashir2/3`, `guddu2/3`) change wages, speed, trays and the portrait;
  they do not paint a new street object. Registered as rules/portrait only.
- **School van and ambulance** are moving rides on the road; there is no fixed fixture for either.
  Registered as vehicles with a `ride-size` check. The heap of bricks while each is being made ready
  still stands on its old spot.
- **Internal prop clutter, no person involved:** the CHAI board post cuts across the qehwa bench;
  the flag pole overlaps the CHAI board; the nimbu basket covers the tawa edge; the auto laltain at
  dusk can overlap a keepsake; the rolled mat sits over the table's low rail. These are cosmetic
  prop-on-prop overlaps; no customer or helper is hidden or walked through, and they are recorded
  here rather than changed in this job.
- **Foreground by ground line:** tarp edges/posts and cot fronts can cover people standing behind
  them, because they are genuinely nearer; animals now stand behind the queue, so a waiter may cover
  an animal. The parking sign can cover the lower part of the far-left waiter on the narrowest
  layout; it is a foreground roadside sign and the waiter's head and body remain visible. The
  everything scene leaves these visible for Mir to judge.
- **Family doors, cold-water/takeaway walkers, and the school class** can pass in front of or behind
  resting people while walking. The standing order of every item is now measured; routing every
  walker around the queue is a separate navigation job and is not claimed here.

## Coverage at a glance

| class | count | where the picture is checked |
|---|---|---|
| things | 66 | all-items scene; stall/table things inside the stall piece; helpers as actors; cots/roofs/jhandi/tarp/tandoor/parking/billboard/meter as fixtures; room/upper pieces; `slate2` as a prop; upgrades rules/portrait |
| decorations | 29 | all-items scene with one per kind (`chamak`, `tiles`, `takiya`, `sheesh`, `taj`, `sehra`, `masjid`, `jhalar`); every piece is registered; the register test covers fixture ownership for floor/crest/keepsake/pic/hang |
| works | 6 | all-items scene has all six done; the four fixed works are drawn in it, the ambulance is staged in the near lane and checked there, the two rides are staged and measured in the `rides` scene; register order check covers each fixed ground line |
| roofs / cots / tarpaulin | 3 roofs, 3 cots, tarp | roof scene (thatch/tin/pakka) and all-items scene (dry cots and tarps); rain fixture states in the register test |
| helpers | keeper, cook, Bashir, Guddu, Baba (+ stand-ins) | all-items scene and `helperOverlaps()`; Guddu serving/errand unit tests |
| events / festivals / props | 5 events, 5 festivals | all-items scene (Eid: balloons, goat, table, flag, bunting, festival goods); `STAGE_ALL=1` adds mandi+Shaadi and petrol; every event/festival is registered |
| cart seasons | 6 + covered cart | register fixture `thela:`; all-items scene has `thela:garmi`; register states cover all six dry and wet |
