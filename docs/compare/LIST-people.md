> Draft lists by a cheaper model, made on 27 December 2026 before the old prices, unlocks, calendar and dish stars were brought over. The Old column is a useful index into reference/old-game; the New column is out of date. Check every row in the code.

# Helpers: old game vs new game

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Bashir Chacha, hire level 1 | cost 1600 | sim.js:380 | rupees 3000 | content/economy.ts:79 | price 1600 -> 3000 |
| Bashir level 2 | cost 5500 | sim.js:380 | rupees 6000 | content/economy.ts:94 | price 5500 -> 6000 |
| Bashir level 3 | cost 14000 | sim.js:380 | rupees 14000 | content/economy.ts:102 | same |
| Bashir wage level 1 | 250/day | sim.js:380 | 300/day | content/economy.ts:79 | wage 250 -> 300 |
| Bashir wage level 2 | 600/day | sim.js:380 | +150/day (450) | content/economy.ts:94 | wage 600 -> 450 |
| Bashir wage level 3 | 1200/day | sim.js:380 | +200/day (650) | content/economy.ts:102 | wage 1200 -> 650 |
| Bashir unlocks | chapters 1/2/3 by level | sim.js:697 | ch 2 after 0; ch 2 after 18; ch 3 after 7 | content/economy.ts:79,94,102 | old level 1 from chapter 1 -> new chapter 2 |
| Bashir effect | +45/100/170 people a day | sim.js:912 | pour /1.1, more x1.05 (levels add more) | content/economy.ts:79,94,102 | capacity -> pour speed |
| Bashir not hired / off | adds 0 capacity; stand-in .75, gain .15 | sim.js:912,611,622 | no pour effect; stand-in .75, gain .15 | rules/crew.ts:56,11,48 | off = pour slower; same stand-in |
| Bashir absence (story part 3) | 7 days away | sim.js:611 | 7 days away | content/crew.ts:11 | same |
| Bashir story gift | gift 'billa' | sim.js:611 | not found | not found | only old |
| Bashir rep bonus on yes | +HAJI .08 | sim.js:634 | g.stars +HAJI .08 | rules/crew.ts:117 | same |
| Nasreen Apa, hire level 1 | cost 3000 | sim.js:381 | rupees 1500 | content/economy.ts:59 | price 3000 -> 1500 |
| Nasreen level 2 | cost 7500 | sim.js:381 | rupees 7500 | content/economy.ts:93 | same |
| Nasreen level 3 | cost 15000 | sim.js:381 | rupees 15000 | content/economy.ts:101 | same |
| Nasreen wage level 1 | 350/day | sim.js:381 | 200/day (PAKORA.wage) | content/economy.ts:114 | wage 350 -> 200 |
| Nasreen wage level 2 | 750/day | sim.js:381 | +100/day (300) | content/economy.ts:93 | wage 750 -> 300 |
| Nasreen wage level 3 | 1400/day | sim.js:381 | +200/day (500) | content/economy.ts:101 | wage 1400 -> 500 |
| Nasreen unlocks | chapters 1/2/3 by level; arrivals step 2 | sim.js:697,705,708 | day 18 (ch 1); ch 2 after 16; ch 3 after 4 | content/economy.ts:59,93,101 | old: 200 cups sold and 6 days done -> new: day 18 (corrected in review) |
| Nasreen effect | cooks 40/90/160 plates a day | sim.js:381,913 | pakoray, +3% stop, more rises with effort (SHOWS .3) | content/economy.ts:59,114; rules/crew.ts:58 | plate cap -> footfall + pakora |
| Nasreen jobs level 1 | paratha, pakora, samosa, naan | sim.js:879,230-234 | tawa (paratha), pakora, samosa needs nasreen, kabab needs nasreen | content/economy.ts:65,59,68,96 | naan/tandoor no longer needs her |
| Nasreen jobs level 2 | anda paratha, qeema naan | sim.js:255-256 | not found (no level gate) | content/economy.ts:68,96 | only old level 2 dishes |
| Nasreen not hired / off | foodCap 0; stand-in .5, gain .15 | sim.js:913,612,622 | no pakora/footfall; stand-in .5, gain .15 | rules/crew.ts:58,12,48 | same idea |
| Nasreen absence | advance 3000, back 15 days, stays (no days away) | sim.js:612 | advance 3000, back 15 days | content/crew.ts:12 | same |
| Guddu, hire level 1 | cost 2000 | sim.js:382 | rupees 4000 | content/economy.ts:84 | price 2000 -> 4000 |
| Guddu level 2 | cost 6000 | sim.js:382 | rupees 6000 | content/economy.ts:95 | same |
| Guddu level 3 | cost 12000 | sim.js:382 | rupees 12000 | content/economy.ts:103 | same |
| Guddu wage level 1 | 200/day | sim.js:382 | 250/day | content/economy.ts:84 | wage 200 -> 250 |
| Guddu wage level 2 | 500/day | sim.js:382 | +100/day (350) | content/economy.ts:95 | wage 500 -> 350 |
| Guddu wage level 3 | 1000/day | sim.js:382 | +200/day (550) | content/economy.ts:103 | wage 1000 -> 550 |
| Guddu unlocks | chapters 1/2/3 by level; arrives after 200 cups and 6 days done | sim.js:697,705,708 | ch 2 after 6; ch 2 after 20; ch 3 after 8 | content/economy.ts:84,95,103 | old: 200 cups and 6 days -> new: chapter 2 |
| Guddu effect | +20/45/80 people a day | sim.js:912 | more x1.04, patience +8, tip +.04 (levels add) | content/economy.ts:84,95,103; rules/crew.ts:59-66 | capacity -> patience/tips/footfall |
| Guddu line calm | calm .12/.18/.24, more tips .02/.05/.08/.11 | sim.js:970,980 | patience +8, tip +.04 per level | content/economy.ts:84,95,103 | numbers differ |
| Guddu shops | 2/3/4 shops (TRAYS) | sim.js:664 | 2/3/4 shops (guddu2/3) | rules/bazaar.ts:36 | same |
| Guddu not hired / off | capacity 0; if off effort .5 scales work; trays still run | sim.js:912,622,671 | no effect if not hired; if off: half trays, effect scaled .5 | rules/bazaar.ts:43; rules/crew.ts:48 | old off does not cut trays |
| Guddu absence | cost 1200, 1 day away, stand-in .5 | sim.js:613 | cost 1200, 1 day away, stand-in .5 | content/crew.ts:13 | same |
| Guddu story gift | gift 'topi' | sim.js:613 | not found | not found | only old |
| Guddu new-shop visits | needs chapter 2 + hired | sim.js:692 | needs hired only | rules/bazaar.ts:90-91 | chapter 2 gate removed |
| Guddu wedding deg | gone 2 hours, capacity .75 for 2 hrs | sim.js:153,144 | gone 1/6 of morning, pour 1/.75 | rules/morning.ts:493,475,477 | same idea, new slows pour |
| Two boys for deg | 150/300/700 in chapters 1/2/3 | sim.js:144,151 | 150/300/700 by chapter | content/shadi.ts:36; rules/shadi.ts:36 | same (corrected in review) |
| Boy sent to the market at midday | not a hire, unnamed, no wage; goods cost a tenth more while open | sim.js:1429-1430; game.js:950 | not a hire, unnamed, no wage; no dearer price on the laptop copy | rules/game.ts:815-840 | cloud copy has the tenth extra (added in review) |
| Boy who inspects the bakra | Guddu if hired, else "A boy" | game.js:284 | not found | not found | only old |
| Guddu carries deg if hired | staff.guddu check only | sim.js:157 | guddu hired and not off | rules/shadi.ts:49 | new blocks off Guddu |
| Left in charge at old stall | not found | not found | Bashir/Nasreen if hired, else cousin | rules/game.ts:599-602 | only new |
| Story parts | TOLD [1,4,8,12], ASKS 2 | sim.js:614 | TOLD [1,4,8,12], ASKS 2 | content/crew.ts:8 | same |
| Day off ask | from 6, every 6, 4 days, glad 7, happy 1.1, sulk 3, slow .9 | sim.js:616 | from 6, every 6, 4 days, glad 7, happy 1.1, sulk 3, slow .9 | content/crew.ts:18 | same |
| Off / on leave rule | not hired false; seed leave map; or gone>0 or day-off wish today | sim.js:619 | gone>0 or day-off wish today | rules/crew.ts:44 | seed leave path dropped |
| Effort | off -> stand; else 1+gain*lasting; glad 1.1 / sulk .9 | sim.js:620-622 | off -> stand; else 1+gain*lasting; glad 1.1 / sulk .9 | rules/crew.ts:46-51 | same |
| Wages deducted | daily sum of staff wage by level | sim.js:908 | perks.wage + PAKORA.wage 200 for Nasreen | rules/game.ts:713; rules/earned.ts:23 | how Nasreen's 200 is counted |
| Eidi / festival wages | not found | not found | EIDI pays wages x days | rules/feasts.ts:58-89 | only new |
| Hirer refused while away | cannot train a helper who is gone | sim.js:1485 | not found | not found | only old |

## Biggest differences

- Helper wages are far lower per level in the new game (Bashir top 650 vs 1200, Nasreen top 500 vs 1400, Guddu top 550 vs 1000).
- Bashir no longer adds serving capacity; he speeds up pouring. Nasreen now brings people in (pakora, footfall) instead of a plate limit.
- Guddu's patience and tips are flat added numbers instead of level-scaled calm/tip shares.
- Guddu moves from arrivals step 2 to chapter 2; Bashir moves from chapter 1 to chapter 2; Nasreen moves to day 18.
- Nasreen's level-2 dishes (anda paratha, qeema naan) are gone; samosa and kabab need her but not at level 2.
- When Guddu is off, the new game halves his bazaar trays and blocks him from carrying the wedding deg; the old game did neither.
- The unpaid boy who checks the bakra (when Guddu is not hired) is not found in the new game.
- New: a hired Bashir or Nasreen can be left in charge of the old stall when you move to Lahore, and festival Eidi pays their wages.
