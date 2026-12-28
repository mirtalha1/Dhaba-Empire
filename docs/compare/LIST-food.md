> Draft lists by a cheaper model, made on 27 December 2026 before the old prices, unlocks, calendar and dish stars were brought over. The Old column is a useful index into reference/old-game; the New column is out of date. Check every row in the code.

# Food: old vs new

OLD = `old-game/sim.js`; NEW = `src/`.

## Stock

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Milk (stock) | Rs 400 for 2 L (100 uses), sours | sim.js:178 | 500 ml (25 uses) for Rs 100 | content/economy.ts:5 | same Rs 200/L; pack 2 L -> 500 ml |
| Dahi | Rs 225 for 1 kg (5 uses), sours | sim.js:179 | extra "Dahi", 10 glasses Rs 400, sours | content/economy.ts:192 | shelf good -> jar |
| Malai | Rs 450 for 0.5 kg (75 uses), sours | sim.js:180 | extra "Malai", 25 cups Rs 150 | content/economy.ts:205 | shelf good -> jar |
| Qeema | Rs 1300 for 1 kg (8 uses), sours | sim.js:181 | extra "Qeema", 10 kababs Rs 1400, sours | content/economy.ts:199 | shelf good -> jar |
| Nimbu | Rs 300 for 1 kg (15 uses), sours | sim.js:182 | extra "Nimbu", 10 glasses Rs 200, sours | content/economy.ts:196 | shelf good -> jar |
| Aam | Rs 480 for 2 kg (14 uses), sours | sim.js:183 | not found (aam lassi kind takes no good) | content/dishes.ts:155 | only old as good |
| Shakarkandi | Rs 240 for 2 kg (8 uses), sours | sim.js:185 | not found (Baba's cart, own goods) | content/baba.ts:15 | only old |
| Gajar | Rs 180 for 2 kg (12 uses), sours | sim.js:186 | not found | content/baba.ts:16 | only old |
| Sarson | Rs 220 for 2 kg (10 uses), sours | sim.js:187 | not found | content/baba.ts:17 | only old |
| Tarbooz | Rs 280 for 4 kg (10 uses), sours | sim.js:188 | not found | content/baba.ts:18 | only old |
| Falsay | Rs 200 for 0.5 kg (4 uses), sours | sim.js:189 | not found | content/baba.ts:19 | only old |
| Bhutta | Rs 210 for 0.5 dozen (6 uses), sours | sim.js:190 | not found | content/baba.ts:20 | only old |
| Pudina | Rs 100 for 0.25 kg (50 uses), sours | sim.js:191 | extra "Pudina", 25 cups Rs 50 | content/economy.ts:203 | jar only, no shelf stock |
| Barf (ice) | Rs 100 for 5 kg (50 uses), melts | sim.js:192 | matka block Rs 100 for 8 cups, midday x1.5, melts; freezer makes 2 | content/economy.ts:176 | matka block Rs 160 -> 100 (sim.js:894); cold-store barf 5 kg Rs 100 gone |
| Patti | Rs 500 for 0.25 kg (250 uses) | sim.js:193 | 50 g (50 uses) for Rs 100 | content/economy.ts:6 | same Rs 2000/kg; pack 250 g -> 50 g |
| Sabz patti | Rs 200 for 0.1 kg (40 uses) | sim.js:194 | extra "Sabz chai", 25 cups Rs 250 | content/economy.ts:197 | jar only |
| Sugar | Rs 160 for 1 kg (160 uses) | sim.js:195 | 250 g (40 uses) for Rs 40 | content/economy.ts:7 | same Rs 160/kg; pack 1 kg -> 250 g |
| Gur | Rs 320 for 1 kg (160 uses) | sim.js:196 | 250 g (40 uses) for Rs 80; first lump 500 g | content/economy.ts:9,163 | same Rs 320/kg; pack 1 kg -> 250 g |
| Atta | Rs 140 for 1 kg (10 uses) | sim.js:197 | extra "Atta", 10 naan Rs 150 | content/economy.ts:194 | shelf good -> jar |
| Besan | Rs 192 for 1 kg (12 uses) | sim.js:198 | extra "Besan and oil", 10 plates Rs 350 | content/economy.ts:191 | shelf good -> jar |
| Ghee | Rs 600 for 1 kg (25 uses) | sim.js:199 | extra "Atta and ghee", 10 parathas Rs 250 | content/economy.ts:195 | shelf good -> jar |
| Aloo | Rs 240 for 2 kg (16 uses) | sim.js:200 | extra "Potatoes and maida", 10 plates Rs 300 | content/economy.ts:198 | shelf good -> jar |
| Anday | Rs 312 for 1 dozen (12 uses) | sim.js:201 | not found | not found | only old |
| Cake rusk | Rs 200 for 0.5 kg (12.5 uses) | sim.js:202 | extra "Cake rusk", 10 rusks Rs 80, keeps | content/economy.ts:189 | shelf good -> jar |
| Snack packets | Rs 216 for 12 packet (12 uses) | sim.js:203 | extra "Snack packets", 12 for Rs 216, keeps | content/economy.ts:190 | base 18 -> 18 a packet |
| Badam pista | Rs 300 for 0.1 kg (25 uses) | sim.js:204 | extra "Cream and nuts", 10 cups Rs 200 | content/economy.ts:193 | jar only |
| Khajoor | Rs 300 for 0.5 kg (45 uses) | sim.js:205 | not found | not found | only old |
| Laal sharbat | Rs 380 for 1 bottle (18 uses) | sim.js:206 | not found | not found | only old |
| Phal | Rs 180 for 1 kg (8 uses), sours | sim.js:207 | not found | not found | only old |
| Sewaiyan | Rs 160 for 0.5 kg (11 uses) | sim.js:208 | not found | not found | only old |
| Mirch masala | Rs 225 for 0.25 kg (125 uses) | sim.js:209 | not found | not found | only old |
| Namak | Rs 60 for 1 kg (300 uses) | sim.js:210 | not found as good; only a part of namkeen lassi | content/dishes.ts:144 | only old as good |
| Til | Rs 200 for 0.25 kg (50 uses) | sim.js:211 | not found | not found | only old |
| Elaichi | Rs 200 for 0.025 kg (100 uses) | sim.js:212 | extra 25 cups Rs 50; pot jar Rs 300 day 13 | content/economy.ts:201 | jar only; market-day day 13 |
| Adrak | Rs 300 for 0.5 kg (150 uses) | sim.js:213 | extra 25 cups Rs 50; jar Rs 500 day 14 | content/economy.ts:202 | jar only; market-day day 14 |
| Dalcheeni | Rs 300 for 0.1 kg (100 uses) | sim.js:214 | extra 25 cups Rs 75; jar Rs 2500, ch 2 after 1 | content/economy.ts:204 | jar only; chapter 2 after 1 |
| Zafran | Rs 600 for 1 g (50 uses) | sim.js:215 | extra 25 cups Rs 300; jar Rs 12000, ch 3 after 2 | content/economy.ts:206 | jar only; chapter 3 after 2 |
| Kulfi (made) | Rs 580 for 10 stick (10 uses) | sim.js:217 | extra 10 sticks Rs 500, sours | content/economy.ts:200 | good -> jar; 58 -> 50 |
| Spice: elaichi | cost 0, extra 2 | sim.js:360 | pot jar Rs 300 day 13; cup 2 | content/economy.ts:140 | learn cost -> shop day 13 |
| Spice: adrak | cost 350, extra 2 | sim.js:361 | jar Rs 500 day 14; cup 2 | content/economy.ts:141 | cost 350 -> 500, day 14 |
| Spice: pudina | cost 500, extra 2 | sim.js:362 | jar Rs 500 day 28; cup 2 | content/economy.ts:142 | cost same, day 28 |
| Spice: gur | cost 800, extra 0, sweet | sim.js:363 | jar Rs 800 day 15; good pack 250 g Rs 80 | content/economy.ts:163 | day 15; no separate learn |
| Spice: dalcheeni | cost 1200, extra 3 | sim.js:364 | jar Rs 2500, ch 2 after 1; cup 3 | content/economy.ts:143 | cost 1200 -> 2500 |
| Spice: malai | cost 1800, extra 6, top | sim.js:365 | jar Rs 4000, ch 2 after 5; cup 6 | content/economy.ts:144 | cost 1800 -> 4000 |
| Spice: zafran | cost 5000, extra 12 | sim.js:366 | jar Rs 12000, ch 3 after 2; cup 12 | content/economy.ts:145 | cost 5000 -> 12000 |
| Sour rate | SOURS .5; fridge 10/30 kg first-cold | sim.js:1319 | SOURS 0.5; cold small 10, big 30 L of dahi/qeema/kulfi/lemon | content/economy.ts:24 | same share; cold room counts servings not kg |
| Starter shelf | patti 150, sugar 160, elaichi 100; pantry goods start 0 | sim.js:773 | FIRST_SHELF milk 50, patti 50, sugar 80, gur 0 | content/economy.ts:16 | adds milk; sugar 160 -> 80 steps |

## Dishes and drinks

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Chai | fair 60; gas 5; milk+patti+sugar; spice +0..12 | sim.js:222,360-366 | fair 60, start 50, range 35-90 step 5; gas 5; shelf 3 goods | content/economy.ts:215,13; rules/stock.ts:44 | start 50, range added; fair same |
| Pink chai | fair 135, gas 7, needs sabz 1.4, extra 26; needs samovar | sim.js:223,879 | price 100; needs samovar + mewa jar | content/economy.ts:169,85; rules/sides.ts:21 | 135 -> 100; jar not goods |
| Paratha | fair 90 sada / 122 aloo / 138 anda; atta; nasreen | sim.js:224,255 | 70 sada, +15 aloo, +25 anda; tawa + ghee jar | content/economy.ts:65,118; content/dishes.ts:157-160 | 90 -> 70; anda 138 -> 95 |
| Lassi | fair 110 meethi / 106 namkeen / 162 aam; dahi; churn | sim.js:225,257 | 90 meethi/namkeen, aam +15; matka + dahi jar; aam needs fridge | content/economy.ts:77,155,166; content/dishes.ts:152-156 | 110 -> 90; aam 162 -> 105 |
| Cake rusk | fair 42, gas 1, uses rusk 1; learn 700; ready | sim.js:227 | 15; rusk jar 10/Rs 80; jar day 2 Rs 350 | content/economy.ts:42,179,189; rules/sides.ts:14 | 42 -> 15 |
| Nimbu pani | fair 90, gas 4, nimbu 1 + sugar 2; learn 1200 | sim.js:228 | 50; lemon jar 10/Rs 200; thing day 13 Rs 600 | content/economy.ts:66,121,196 | 90 -> 50; odds half beside lassi |
| Qehwa | fair 82, gas 4, sugar 1; learn 1800 | sim.js:229 | 60; sabz jar 25/Rs 250; pot day 19 Rs 1100 | content/economy.ts:67,122,197 | 82 -> 60; opens day 19 |
| Pakoray | fair 92, gas 2, besan 1 + ghee .48; learn 2500 | sim.js:230 | 80; besan/oil jar 10/Rs 350; Nasreen day 18 Rs 1500 | content/economy.ts:59,114,191 | 92 -> 80; no ghee |
| Samosay | fair 98, gas 0, atta 1 + ghee 1; learn 4000; cook 1 | sim.js:231 | 70; aloo jar 10/Rs 300; day 22 Rs 2500 needs nasreen | content/economy.ts:68,119,198 | 98 -> 70; needs karahi |
| Chapli kabab | fair 265, gas 13, qeema 1; learn 9000; cook 2 | sim.js:232 | 240; qeema jar 10/Rs 1400; ch 2 after 8 Rs 5000 | content/economy.ts:96,120,199 | 265 -> 240; ch2 after 8 |
| Naan | fair 88 roghni / 205 qeema; atta+milk+ghee; tandoor+nasreen | sim.js:234,256 | 60 roghni, qeema +60; atta jar 10/Rs 150; tandoor ch2 after 18 Rs 20000 | content/economy.ts:88,164,170,194 | 88 -> 60; qeema 205 -> 120, needs kabab pan |
| Kulfi | fair 125, gas 2; frozen night before; freezer 60 | sim.js:236,249 | 120; kulfi jar 10/Rs 500; ch 2 after 11 Rs 4500 | content/economy.ts:97,123,200 | 125 -> 120; jar not made shelf good |
| Iftari | fair 150, gas 4, ghee .3; all fasting days | sim.js:238 | prep Rs 500, gain 40, odds .5; Ramzan day 27, 6 days | content/calendar.ts:25 | 150 -> +40 a plate; prep 500 |
| Sewaiyan | fair 105, gas 3; Eid | sim.js:239 | prep Rs 600, gain 45, odds .45; Eid day 33, 2 days | content/calendar.ts:26 | 105 -> +45 a plate; prep 600 |
| Tikka banwai | fair 120, gas 6; Bari Eid | sim.js:240 | prep Rs 900, gain 75, odds .35; Bari Eid day 55 | content/calendar.ts:28 | 120 -> +75 a plate; prep 900 |
| Shakarkandi (Baba) | fair 95, share 30; khizan; goods kandi | sim.js:242,50 | share 25; khizan; Baba own goods | content/baba.ts:15 | share 30 -> 25 |
| Gajar halwa (Baba) | fair 130, share 50; gajar+ghee; sardi | sim.js:243 | share 40; sardi | content/baba.ts:16 | share 50 -> 40 |
| Sarson saag (Baba) | fair 130, share 45; sarson+atta; basant | sim.js:244 | share 40; basant | content/baba.ts:17 | share 45 -> 40 |
| Tarbooz (Baba) | fair 75, share 15; bahar | sim.js:245 | share 20; bahar | content/baba.ts:18 | share 15 -> 20 |
| Falsay sharbat (Baba) | fair 135, share 15; garmi | sim.js:246 | share 25; garmi | content/baba.ts:19 | share 15 -> 25 |
| Bhutta (Baba) | fair 90, share 30; bhutta 1; barsaat | sim.js:247 | share 20; barsaat | content/baba.ts:20 | share 30 -> 20 |
| Baba's first dish | day 5 (FIRSTDISH), once welcomed | sim.js:50-53 | day 15 (BABA.from) | content/baba.ts:9 | day 5 -> 15 |

## Biggest differences
- Milk, patti, sugar and gur cost the same per litre or kilo; the packs are smaller (milk 2 L -> 500 ml, patti 250 g -> 50 g, sugar 1 kg -> 250 g).
- Most old shelf goods (dahi, malai, qeema, atta, ghee, besan, aloo, rusk, packets, kulfi, spices) are now filled from jars per serving ("extras") instead of weighed stock.
- A matka ice block for 8 cups drops from Rs 160 to Rs 100; the old 5 kg barf good is gone.
- Spice jars: elaichi free -> Rs 300 day 13; adrak 350 -> 500; pudina 500 day 28; gur 800 day 15; dalcheeni 1200 -> 2500; malai 1800 -> 4000 (ch 2 after 5); zafran 5000 -> 12000 (ch 3 after 2).
- Seasonal goods (aam, shakarkandi, gajar, sarson, tarbooz, falsay, bhutta) and feast goods (khajoor, phal, sharbat, sewaiyan, anday) are gone from stock; Baba's cart keeps the seasonal dishes.
- Kulfi is now a jar of 10 at Rs 500 and spoils; old was a made shelf good at Rs 58.
- Most dish prices fell (nimbu 90 -> 50, rusk 42 -> 15, paratha 90 -> 70, samosa 98 -> 70, lassi 110 -> 90, pink 135 -> 100).
- Feast food went from on-menu dishes to a once-per-festival prep cost (500/600/900) that adds 40/45/75 a plate; Baba comes day 15 not 5, with lower shares.

_Reviewed: the old column of the stock rows was recalculated from sim.js (pack price = pack x base, sim.js:1430), and the milk, patti, sugar, gur and ice rows and two summary bullets were corrected._
