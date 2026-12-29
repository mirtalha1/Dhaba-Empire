# Rulebook: mistakes already made, and the check for each

Read before changing anything. Mir's copy: https://claude.ai/artifact/6DNQU73jmPnpAF9KMnJNmg (25 Dec 2026). The five reviews as one list: https://claude.ai/artifact/L9TArUNC6dVzEret5uHDRx.

| Mistake | Rule | How it is checked |
|---|---|---|
| Street and close-up disagree | The close view is the same scene seen from nearer. Never draw a second copy of the stall | tools/look.mjs takes both, in clear, fog and rain |
| Things appear with no reason | Every new thing: who brings it, cost, why now, can it be tapped, what it does | By hand before publishing |
| Words or numbers promise what the game doesn't do | Numbers on screen come from src/rules. Each line of text is read against the rules | tests/, then by hand |
| Too much on screen | While open the picture gets the screen. No new tabs or cards for new things | tools/look.mjs at 320, 390 and 1366 wide |
| Against common sense | Keep left (lane by the dhaba runs rightward). Nobody walks in a lane. Film what moves | tools/look.mjs frames |
| People walked over something standing in the road's edge (it was painted into the ground) | Anything that stands up is its own piece, sorted by the line it stands on, so people pass behind it | Film people walking past it |
| Someone judged the chai before tasting it | Words about a cup come after the glass has been to the lips | tests/ |
| Pace wrong | A day runs from dawn to sunset: 2 minutes on day 1, 3 on days 2 and 3, 4 to the end of week 1, then 5 to 8, and longer with the night open. Each day has a goal and two choices. Stars move slowly at first | tools/players.ts, tests/ |
| Money breaks | Nobody can get stuck at Rs 0. Playing always beats leaving. Always something to save for | tools/players.ts, tests/ |
| A change or tap does the wrong thing | A change counts from the next cup. Guard double taps. Try by tapping, not by calling functions | tools/look.mjs taps |
| Story in the wrong order | One calendar. At most one new thing a day. Nothing passes while away | Step 6 tests |
| Lines from the wrong person, hour, weather | Each line says who may speak it and when | tests/ (from step 4) |
| Progress lost | Versioned save, never overwrite newer, erasing asks twice | tests/ (from step 3) |
| Crowd bigger than the sales | Only customers from src/rules are drawn at the stall | By construction |
| The same remark over and over | A line is not said again until the rest of its list has been. No short lists | tests/ |
| Seating that would not happen in rural Punjab | Women come alone and drink at the stall as men do, and anyone may take chai away. A woman and a man who are strangers keep well apart; friends and family stand together. One rule (src/rules/places.ts) for every place to wait, stand or sit | tests/ |
| A main button fell below the screen on a small phone | The button that moves the game on stays in reach, and the rest scrolls | tools/look.mjs at 320 wide |
| The copy kept online could be overwritten by an older or empty one | Read before writing. A doubtful answer, or a copy that cannot be read, is left alone | tests/ |
| Too much on day one | A new stall is one table with no stars. Seats, roof, walls and the rest are each earned | By hand, tests/ for the stars |
| Something familiar from the old game dropped or changed without a word (tap to look closer, recipe bars) | Compare each step with the old game. Keep what is familiar, or say what differs when delivering | By hand against the old game; tools/look.mjs taps the stall |
| Coming closer only made the same pixels bigger | Nearer and bigger screens bring new detail: art is drawn finer, in the same places | Screenshots at all three sizes, looked at before sending |
| A tap works with a mouse but not on a phone | Phaser takes no input; the page reads taps | tools/look.mjs taps by touch on the phone sizes |
| One view approved, the other left in old art | Both views use the same painters at their own fineness. There is no second set of art | Screenshots of far and near, looked at before sending |
| A tap felt slow on a phone | Paint what the next tap needs ahead of time, a piece each frame | Time the tap with the processor slowed to phone speed |
| Things appear in a hand from nowhere | Show where each thing comes from and goes: the cup is filled, handed over and handed back | Film a pour and look at the frames |
| People waiting stood on top of one another | Every place to wait or drink is a body's width from the next (src/rules/places.ts), and someone looking at the price stops at a free one | tests/day.test.ts for the places; tools/look.mjs counts overlaps through a busy stretch |
| The shelf no longer covered the day and nothing said so | Anything that changes what is needed (cup, price, spice, weather, a choice) goes through shortages(), shown before opening and while open | tests/day.test.ts |
| The picture flashed blank | A canvas that changes size is empty until drawn again: draw in the same step, and keep the space under the picture one height while the stall is open | tools/flicker.mjs, run by tools/look.mjs, films a phone frame by frame |
| Picture left at its old size on some screens | Set Phaser's zoom after its size: resize alone skips the screen size when zoom is exactly 1 | tools/look.mjs fails if the picture does not fill its space |
| A thing flew through the air to get from one person to another | It changes hands where two hands meet: both people walk there | Film a handover and look at the frames |
| A thing stayed where it was after someone took it | Count what the stall owns. Each one is in one place: clean, filling, in a hand, or in the wash | Film a cup from the stack and back |
| A used thing went straight back into use | Show what has to happen in between, such as washing | Film a return and the wash |
| Smoother art lost the pixel-art look, and then coarse pixels lost the detail from far off | A drawn pixel stays big enough to see, but from far a unit of the street has at least two of them (faces keep eyes), and nearer has more (layout.ts pixelSize). Steam, rain and shadows are pixels too | Screenshots of far and near at all sizes, looked at before sending |
| Small faces turned into white blobs | At small sizes draw the few pixels that read (an eye is one dark pixel) | Enlarge a face in the far view and look |
| Someone who never gives up waiting kept a morning from ever ending once the shelf ran out | Anyone who waits without limit is sent on their way when nothing can be poured | tests/, and many pretend mornings (tools/players.ts) |
| A scene happens where it could not (a class sitting out in the rain) | Each thing shown outdoors has its weather | By hand against each weather |
| Customers walked through the table and went behind it for their cup | Every place a customer goes is in front of the table's line; a cup is set on the counter and taken from the front | tools/look.mjs watches their feet through a busy stretch |
| People stood in the rain with nothing over them | Weather reaches people as well as the sky: an umbrella, a raincoat or a shopping bag | By hand, filmed in each weather |
| Waiting got boring: a new player had one thing to buy in the first week | Each early morning brings one new small thing, affordable from a day's takings, seen at the stall and doing something real (THINGS in src/content/economy.ts) | tests/: something is bought every morning for 12 mornings |
| A cot or anything new in the yard is one more thing to walk through | A way onto it goes round its end (COTS.gate in src/rules/places.ts) | tools/look.mjs watches feet inside the cots |
| Parts of the first game were left behind in the rebuild and turned up one at a time in play | Keep the list of old against new (docs/old-game.md). A part is brought over with its check, or listed as not there | `npm run ready` before every update; `npm run check` for visual or larger changes |
| A fix made in the first game was lost in the rebuild (the side panel), because its check never measured anything | A check for a past report measures the thing reported | tools/look.mjs measures the picture's room, the day's colours, who sits in rain |
| A word the player did not know (too dear) | Screens say things in plain everyday English. A reason for leaving is named only when it is clearly the main one | tests/day.test.ts |
| Something bought could not be seen at the stall (the truck-art signboard on a bare stall) | Whatever is for sale has a picture made from the same drawing the street uses; what has nothing to show waits for the thing it needs | tools/look.mjs: no blank picture in the shop |
| The rebuild changed how the menus work without saying so, and the old design was liked much better | A screen that replaces one from the first game keeps its layout, or the change is shown and asked about first | Screens of both games side by side before sending |
| A card floating over the picture hid the right side of the stall and its queue | Whatever lies over the picture is told to the layout, which sets the stall in the space left | tools/sight.mjs, tools/look.mjs: stall and line clear of the card at the sizes Mir uses |
| "Close up" (shut for the day) was read as a close-up view | A button names what it does in words that cannot mean something else on the same screen | By hand |
| Gur was built as something for the pot, on top of the cheeni, though it replaces cheeni (and did in the first game) | Things that stand in for one another are one choice on screen, on the shelf and in the save | tests/gur.test.ts |
| The old-against-new list was called complete, but brewing time had no row and rain was ticked because nobody sat on a wet charpai | Compare screen by screen and control by control, with both games running, and tick only what was seen working | docs/old-game.md |
| Things were left standing out in the rain | A change of weather is checked for every thing outdoors: what an owner would do with it | tests/rain.test.ts, film a wet morning |
| A charpai was for sale on day one, and a big town stood behind a new stall, though Mir had asked for a bare start: the old unlock order had been copied over it | Copying the old game never undoes something Mir has asked for since. The first week is played and looked at before every update | tests/newthing.test.ts, tools/firstweek.mjs and the pictures |
| A button said "Saving 100%" for good, with no way to see how to stop or buy | A button that starts something shows how it ends: stop it, or buy when the money is there | tests/shopscreen.test.ts |
| Rusks sold but the jar stayed full; empty glasses were carried back full | The rules counted right and the picture did not. Anything counted is drawn from the count | tests/jars.test.ts, tests/glass.test.ts |
| An unlit stall traded in the dark | Open hours and the light in the picture are checked together | tests/daylight.test.ts |
| Late in the game the crowd outgrew the helpers, stars fell and Lahore could not be reached | Pretend players run past day 100 after any change to crowd, price or helpers | tools/players.ts, tools/longrun.ts |
| The 970-wide close-up was checked only before opening, so the card hid the queue and people were cut off | A view is checked at the size and in the state reported: 390 and 970, road and close, the card open and a queue standing | tools/sight.mjs: close view at 390 and 970 |
| A try-on was called working because the button changed, not because the thing appeared; the calendar and the pictures on the right stood outside the close frame | Trying a thing on is checked by where it is drawn: its box is inside the visible picture and clear of the card | tools/sight.mjs: every right-hand picture, truck parking and the board up the road |
| The done list was five commands and CI ran a different five, so a repaired check could live in one and not the other | One `npm run ready` is the gate and CI runs that same command; visual or larger changes also run `npm run check` | package.json, .github/workflows/check.yml |
| A test was loosened to make a fix pass (the sales floor 10→5, the empty-shopping allowance) and the handoff said so only in passing | Changing an existing expectation is a decision: write the old value, the new value and why in the commit and handoff, and add a test for what is promised now | Review the diff of tests/ with the handoff |
| The Goal tab buried its own chapter action under records, and finished goals showed "66 of 18" or "1,300 of 1,200" | The Goal tab leads with the current chapter and keeps a ready chapter action in the fixed bar; a met goal shows its target with a ✓; the records, notebook, daybook and week ahead wait behind one "More about your stall" row | tests/goals.test.ts, tools/smoke.mjs, tools/look.mjs: the chapter action is on screen and in the fixed bar, and the records start folded under More |

How we work: one thread changes the code at a time. No review agents unless Mir asks (usage). Each step waits until Mir has played the one before. Nephew's web link comes once saving works (step 3): ask Mir before making it public.
