# The first game against this one

Compared on 26 December 2026, from the first game's files (game.js, sim.js, place.js, art.js). Before every update, `npm run check` runs the tests and the walk-through. When something here is brought over, move its row up and name its check.

## Brought over, and what checks it

| From the first game | Check |
|---|---|
| Side panel gets out of the way on a computer | tools/look.mjs: the picture's room while open |
| Light, sky, street and sound change through the morning | tools/look.mjs: six o'clock and noon differ |
| Buy more while open, close up early, sold-out board | tests/game.test.ts, tools/look.mjs |
| Ice for the matka on hot mornings | tests/game.test.ts |
| Tap the price slate and change the price on it | tools/look.mjs |
| Tap the matka, rusk jar, radio and other things for a closer look | tools/look.mjs (slate, matka, radio) |
| Snacks, lassi and spices run out and are bought again | tests/game.test.ts |
| Pictures of the market and of your own shelf | tools/look.mjs |
| Tap a customer for a line, sometimes a tip | tests/game.test.ts, tools/look.mjs |
| Tap yourself close up for a line (helpers too) | tools/look.mjs (yourself) |
| Who walked on and why, at the day's end and while open | By hand |
| Tomorrow's weather at the day's end | By hand |
| Nobody sits on a wet charpai | tools/look.mjs |
| In the rain the charpais are stood up against the table and bring nobody extra; loose things go under a sheet and come out again | tests/rain.test.ts, tools/look.mjs (sitting), filmed by hand |
| Brewing time: quick, normal or slow dum | tests/brew.test.ts |
| Two spices in the pot at once, named pairs, and dalcheeni, malai and zafran | tests/brew.test.ts |
| How to make pakoray, lassi (three kinds), pink chai, naan and cake rusk, and what the day wants of each | tests/dishes.test.ts, filmed by hand |
| The TV: the news, a drama with an episode a day, three old films, live cricket and the 1992 final | filmed by hand |
| Parathas (sada, aloo, anda), samosay, chapli kababs (and qeema naan), nimbu pani, qehwa and kulfi, each with its recipe, stock and drawing | tests/sides.test.ts, filmed by hand |
| Baba Karam Din's cart and the dish of each season, with a word of him first, a welcome, and going halves on his sacks | tests/baba.test.ts, filmed by hand |
| Daytime callers: the food inspector, a stranded family, a wallet left behind, the food vlogger (a video that comes out fills the next day), the stall down the road, the qawwals, and those of 14 August, Basant and the mandi | tests/day.test.ts, filmed by hand |
| "What earned it" after a day: the day played again without each thing, with the difference in rupees | tests/earned.test.ts, filmed by hand |
| Before the meter, a borrowed wire that costs Rs 50 a thing each day and carries two: the fridge, and the TV or the bulbs | tests/power.test.ts, filmed by hand |
| A fridge that holds 10 litres and a deep freezer that holds 30 and makes the matka's ice; a neighbour's meat at Bari Eid | tests/power.test.ts, filmed by hand |
| The register: each helper's story in four parts, days off they ask for, a relative standing in, and two steps of training each | tests/crew.test.ts, filmed by hand |
| Chai for the bazaar: five shops send word, their tray is made on your stove, what they think of it decides the order, and they pay every seventh day | tests/bazaar.test.ts, filmed by hand |
| The jantri: seven days of the week, each with its own trade; no butcher on Mangal and Budh; the bazaar pays on Jumerat | tests/gullak.test.ts, filmed by hand |
| The gullak: a share of each day put by for what you are saving for, and broken to buy it | tests/gullak.test.ts, filmed by hand |
| The daybook: a page for every day, what each week came to and the best day | tests/gullak.test.ts, filmed by hand |
| Rafiq Darzi's kameti: eight evenings, a slip for your turn, what the others do with theirs, and somebody who asks for yours | tests/kameti.test.ts, filmed by hand |
| Strips of snack packets to sell | tests/game.test.ts, filmed by hand |
| The tarpaulin over the charpais | tests/rain.test.ts, filmed by hand |
| The recipe notebook, "use it" for a day like this, and famous blends | tests/notebook.test.ts, filmed by hand |
| A warning when a purchase leaves too little for stock | tests/game.test.ts |
| A notice when something is bought | By hand |
| One shop for everything, decorations and paintings, and trying a thing on before paying | tests/shop.test.ts, tools/look.mjs: every group, a picture for everything, try on |
| Saving for something, with how much is left | tests/shop.test.ts, tools/look.mjs: the line on the morning screen |
| The menus: Plan, Stock, Shop (Grow) and Goal tabs at the bottom, one fixed button to open, a chip for the day, a menu with Start over | tools/look.mjs: every tab, the picture keeps its size, the card folds on a computer |
| The family hall: families of three to six go up, mostly later in the day, eat more, are seen at the windows, and go on if the line is long; a second stove pours a quarter quicker | tests/hall.test.ts, filmed by hand |
| Raunaq: a score for the look of the stall in the Shop and on the Goal tab, and on every decoration. The first game also asked for some raunaq to finish a chapter; this one does not | tests/decor.test.ts, filmed by hand |
| Works for the town: the committee's register, the name on the stone, each one built by the road | tests/town.test.ts, filmed by hand |
| Weddings: three days of degs, the price asked, who carries, and the groom's sehra. Chosen before opening, not during the day | tests/shadi.test.ts, filmed by hand |
| The practice dhaba: a copy from the menu where a day lasts a minute and nothing is kept. Reloading the page ends it | filmed by hand |
| How the iftari, sewaiyan and tikka are made, part by part | tests/feastfood.test.ts, filmed by hand |

## Larger parts not brought over yet

Nothing from the first list is left. The regulars' book of the first game is the "Your people" pages here, and the bazaar's account is under the bazaar. The udhaar khata page (what is owed to the stall and what it owes) was added on 27 December. Families upstairs was dropped from this list once by mistake, when the hall could be bought but no family came, and was built on 27 December. That the list is empty is not the same as every control and behaviour matching: only running both games side by side shows that.

Compared again on 27 December 2026 by running both games, going through the first one's rules and the requests made while playing it. The first comparison went by files and feature names, so a single control (brewing time) or a behaviour (putting things away in rain) was never listed.

## Different on purpose

- A new stall sells only small things on its first days, and stands in open country until the village and the town come up to it. The first game sold charpais from the start; Mir wants a bare start (24 and 28 December).
- Baba Karam Din buys his own goods and cooks his own way. The first game had him turn up with no story and let the player set his recipes, which made no sense to Mir.
- There is no limit of five dishes a day. A buyer takes one plate and one extra drink at the most.
- A dish is bought once in the Shop, not learned. Qehwa does not sell on its own once the milk is finished, which the old game did.

- Only people who really buy are drawn at the stall, and days are short: 2 minutes at first, about 12 at most (approved plans).
- The day runs from six to sunset (to eleven at night with the meter), with a goal, two choices and a button to hurry quiet hours. The first game had none of these.
- A block of ice costs Rs 100, not Rs 160: the pretend players showed the old price never paid in the new money.
- No pouring by hand (Mir, 26 December 2026).
