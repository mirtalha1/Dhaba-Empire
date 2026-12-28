> Draft lists by a cheaper model, made on 27 December 2026 before the old prices, unlocks, calendar and dish stars were brought over. The Old column is a useful index into reference/old-game; the New column is out of date. Check every row in the code.

# Shop: old game vs new game

## Chapters and Lahore
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Ch 1 goals | served 250, rep 3.2, raunaq 3 | sim.js:417 | cups 1200, stars 2.4, things 18 | content/chapters.ts:3 | bigger, adds things |
| Ch 2 goals | served 1000, rep 3.9, recipes 2, raunaq 10 | sim.js:418 | cups 3400, stars 4, needs bashir+guddu | content/chapters.ts:4 | different goals |
| Ch 3 goals | none, gift taj | sim.js:419 | cups 6000, stars 4.2, needs hall | content/chapters.ts:5 | new sets goal |
| Lahore parts | 30000/110000/160000/200000 = 500000 | sim.js:408-411 | 30000/60000/50000/40000 = 180000 | content/cities.ts:15-18 | 500000 -> 180000 |
| Lahore needs | rep 4/4.1/4.2/4.3; 1/day; pagri -5%/star | sim.js:431-433 | stars 3.8/3.9/4/4.1; no limit/discount | content/cities.ts:15-18 | condition differs |
| City spots | Shahdara h0-2 +25%; Anarkali h3-6 +35%; Lakshmi h7-11 +20% | sim.js:423-425 | fair/goods/crowd 1.2/1.12/1.2, 1.3/1.18/1.3, 1.25/1.15/1.25; Lakshmi evening | content/cities.ts:4-6 | different effects |

## Staff
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Bashir | 1600/5500/14000; wage 250/600/1200; +45/+100/+170 served | sim.js:380 | 3000 ch2, 6000 ch2+18, 14000 ch3+7; wage 300/150/200; pour 1.1/0.9/0.75; more 1.05/1.03/1.04 | content/economy.ts:79,94,102 | upgrades 3; no +served |
| Nasreen | 3000/7500/15000; wage 350/750/1400; 40/90/160 plates | sim.js:381 | 1500 day18; 7500 ch2+16; 15000 ch3+4; wage 200/100/200; more 1.03/1.04/1.05 | content/economy.ts:59,93,101 | starts 1500; no plate cap |
| Guddu | 2000/6000/12000; wage 200/500/1000; +20/+45/+80; 2/3/4 shops | sim.js:382 | 4000 ch2+6; 6000 ch2+20; 12000 ch3+8; wage 250/100/200; more 1.04; patience 8/4/4; tip .04/.03/.04; 2/3/4 shops | content/economy.ts:84,95,103; rules/bazaar.ts:36 | different effect |

## Dishes and sides
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Cake rusk | learn 700; fair 42; uses rusk 1; gas 1 | sim.js:227 | thing 350 day2; sells 15; comes with 10 | content/economy.ts:42,179 | 700->350; 42->15 |
| Nimbu pani | learn 1200; fair 90; gas 4; uses nimbu 1, sugar 2 | sim.js:228 | thing 600 day13; sells 50 | content/economy.ts:66,121 | 1200->600; 90->50 |
| Qehwa | learn 1800; fair 82; gas 4; uses sugar 1 | sim.js:229 | thing 1100 day19; sells 60 | content/economy.ts:67,122 | 1800->1100; 82->60 |
| Pakoray | learn 2500; fair 92; gas 2; needs besan 1, ghee .48; cook 1 | sim.js:230 | Nasreen 1500 day18; sells 80; wage 200/day | content/economy.ts:59,114 | 2500->1500; 92->80 |
| Samosay | learn 4000; fair 98; gas 0; needs atta 1, ghee 1; cook 1 | sim.js:231 | thing 2500 day22, needs nasreen; sells 70 | content/economy.ts:68,119 | 4000->2500; 98->70 |
| Kabab | learn 9000; fair 265; gas 13; needs qeema 1; cook 2 | sim.js:232 | thing 5000 ch2+8, needs nasreen; sells 240 | content/economy.ts:96,120 | 9000->5000; 265->240 |
| Naan | via tandoor 12000; fair 88; uses atta 1, milk .4, ghee .3; gas 4 | sim.js:234,388 | via tandoor 20000 ch2+18; sells 60; atta 10 Rs150 | content/economy.ts:88,170 | 12000->20000; 88->60 |
| Kulfi | via fridge lvl2 4500+8000; fair 125; up to 60/night | sim.js:236,401 | thing 4500 ch2+11; sells 120; melts without fridge | content/economy.ts:97,123 | 12500->4500; 125->120 |
| Paratha | fair 90; needs Nasreen | sim.js:255,879 | tawa 1400 day8; sells 70 | content/economy.ts:65,118 | 90->70; separate tool |
| Lassi | churn 3000; fair 110 | sim.js:257,400 | thing 2000 day31; sells 90 | content/economy.ts:77,166 | 3000->2000; 110->90 |
| Pink chai | samovar 5000; fair 135 | sim.js:223,396 | samovar 7000 ch2+9 needs pakka; sells 100 | content/economy.ts:85,169 | 5000->7000; 135->100 |
| Paratha kinds (selling price) | aloo 122; anda 138 (sada 90) | sim.js:255 | aloo 85; anda 95 (sada 70) | content/dishes.ts:159-160; rules/sides.ts:30 | aloo -37; anda -43 (corrected in review) |
| Naan kinds (selling price) | qeema 205 (roghni 88), Nasreen level 2 | sim.js:256 | qeema 120 (roghni 60), needs kabab pan | content/dishes.ts:164; rules/sides.ts:30 | qeema -85 (corrected in review) |
| Lassi kinds (selling price) | aam 162 (meethi 110), fridge | sim.js:257 | aam 105 (meethi 90), fridge | content/dishes.ts:155; rules/sides.ts:30 | aam -57 (corrected in review) |

## Spices
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Elaichi | 0; extra 2/cup | sim.js:360 | 300 day13; cup 2 | content/economy.ts:54,140 | free->300 |
| Adrak | 350; extra 2 | sim.js:361 | 500 day14; cup 2 | content/economy.ts:55,141 | 350->500 |
| Pudina | 500; extra 2 | sim.js:362 | 500 day28; cup 2 | content/economy.ts:74,142 | same; day 28 |
| Gur | 800; replaces sugar | sim.js:363 | 800 day15; comes 500 g; replaces cheeni | content/economy.ts:56,163 | same price; timed |
| Dalcheeni | 1200; extra 3 | sim.js:364 | 2500 ch2+1; cup 3 | content/economy.ts:80,143 | 1200->2500 |
| Malai | 1800; extra 6; on top | sim.js:365 | 4000 ch2+5; cup 6; on top | content/economy.ts:83,144 | 1800->4000 |
| Zafran | 5000; extra 12 | sim.js:366 | 12000 ch3+2; cup 12 | content/economy.ts:100,145 | 5000->12000 |

## Upgrades with an old match
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Price slate | 400 +5%; 10000 +7% | sim.js:391 | 500 day3 +5% only | content/economy.ts:44 | level 2 missing |
| Signboard | 800/4000/12000; +30/60/90% | sim.js:392 | board 900 day7 +6%; signboard 6000 ch2+4 +10%; billboard 15000 ch3+6 +5% | content/economy.ts:48,82,105 | 3 signs; far weaker |
| Charpais | 1200/4500/11000; +25/50/75% | sim.js:393 | charpai 2000 day16 +6% tip .04; charpai2 1500 day20 +5% tip .04 | content/economy.ts:57,61 | 2 only; weaker |
| Roof | tin 8000; +10% people | sim.js:394 | chhappar 2500 day17 rain .9; tin 8000 day22 rain 1 +5% | content/economy.ts:58,64 | 2 tiers; rain effect |
| Paint | 5000; +5% people | sim.js:395 | 1000 day12; +2% tip .05 | content/economy.ts:53 | 5000->1000; weaker |
| Samovar | 5000; adds pink | sim.js:396 | 7000 ch2+9 needs pakka; adds pink | content/economy.ts:85 | 5000->7000; ch2 |
| Store | 3500; 4x hold; goods 15% less | sim.js:397 | 6000 ch2+15 needs pakka; goods 10% less | content/economy.ts:87 | 15->10%; no 4x |
| Radio | 1500; forecast right; choose music | sim.js:398 | 700 day6; tips +0.1 | content/economy.ts:47 | different effect |
| Tarp | 2200; rain/dust fewer away; heat shade; charpai up in rain | sim.js:399 | 2200 day21 needs charpai; full 1.02, back .75, shade 1.12 | content/economy.ts:62,38 | same price; needs charpai |
| Churn/lassi | 3000; adds lassi | sim.js:400 | lassi 2000 day31; adds lassi | content/economy.ts:77 | 3000->2000 |
| Fridge | 4500: 10 kg; 8000: 30 kg + 60 kulfi + 5 kg ice | sim.js:401 | fridge 14000 ch2+24: 10 L; freezer 8000 ch2+27: 30 L + 2 ice blocks | content/economy.ts:90,91 | 2 things; prices up |
| TV | 4500; +10%; cricket crowds | sim.js:402 | 9000 ch2+12 needs pakka; +6%, patience 4; wire | content/economy.ts:86 | 4500->9000; weaker |
| Parking | 9000; +30%; convoys | sim.js:403 | 25000 ch3+3; +8%; convoy +20% | content/economy.ts:104 | 9000->25000; weaker |
| Meter | lights 6000; own line; Rs20/day each vs Rs50; +2h; more people | sim.js:386 | meter 10000 ch2+21 needs pakka; till 23:00; 1.5x time, 1.25 crowd; Rs150/day; +4% | content/economy.ts:89,227 | 6000->10000; differs |
| Tandoor | 12000; naan; +25% plates; +10% (+20% fog) | sim.js:388 | 20000 ch2+18 needs pakka; naan; +2% | content/economy.ts:88 | 12000->20000; weaker |
| Family hall | 20000; families 3-6; +25% cups | sim.js:390 | 40000 ch3+0 needs pakka; families; +10%, tip .03, patience 6, stove 1.25 | content/economy.ts:99 | 20000->40000; differs |

## New-only things
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Comforts day 1-12 | not found | not found | garland 150 +3%; packets 300 snack; matka 400 patience 6; sacking 500 sours .3; gulab 300 +2%; kettle 1200 pour 2.5; burner 900 gas-2; jhandi 600 +3% | content/economy.ts:41-52 | only new |
| Comforts day 19-31 | not found | not found | laltain 900 +3%; dari 600 tip .04; mitthu 800 +4%; parandi 300 +2%; ghari 400 patience 4; plant 500 tip .03; diya 400 tip .02; bulbs 1200 +4%; aina 700 +3% | content/economy.ts:60-76 | only new |
| Ch2/3 extras | not found | not found | pakka 15000 ch2+2 +10%, patience 6, rain; mural 12000 ch3+9 tip .04; generator 18000 ch3+12 patience 6 +3% | content/economy.ts:81,106,107 | only new |

## Decorations
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Walls | feroza free r0; gulabi/basanti 900 r1; multani 4500 r3 ch2; sheesh 18000 r5 ch3 | sim.js:729 | gulabi/basanti 900 L2 ch2+3; feroza 3000 L3 ch2+7; multani 4500 L4 ch2+11; sheesh 18000 L6 ch3+4 | content/decor.ts:41-45 | feroza now 3000; life differs |
| Cloth | patti free; ajrak 1200 r1; phulkari 2400 r2 ch2; chamak 7500 r4 ch3 | sim.js:730 | patti 500 L1 d6; ajrak 1200 L2 d14; phulkari 2400 L3 ch2+3; chamak 7500 L5 ch3+1 | content/decor.ts:32-35 | patti now paid |
| Lights | bulbs free; laltain 1100 r1; jhalar 2800 r2 ch2; neon 8000 r4 ch3 | sim.js:731 | jhalar 2800 L2 ch2+9; bulbs 1200 and laltain 900 are things; neon not found | content/decor.ts:55 | neon gone |
| Pictures | ghari 400 r1; pahar 600 r1; sheesha 1400 r2; tasveer 3000 r3 ch2; note/photo earn r2 | sim.js:732-733 | calendar 250 L1 d2; pahar 600 L1 d5; tasveer 1800 L2 d11; masjid 3200 L3 ch2+4; note earn L2 | content/decor.ts:49-53 | sheesha/photo gone |
| Hanging | parandi 300 r1; ghungru 700 r1; tota 3500 r3 ch2; chabi/billa/topi earn | sim.js:734,740 | ghungru 700 L1 d20; jhalar 2800 L2 ch2+9; parandi 300 and mitthu 800 are things | content/decor.ts:54-55 | tota->mitthu; some gone |
| Pots | genda 350 r1; money 550 r1; gulab 1500 r2 ch2; matka 3200 r3 ch3; billi earn r3 | sim.js:735 | not found | not found | kind removed |
| Seat | sada free; khes 700 r1; ralli 2600 r2 ch2; takiya 6000 r3 ch3 | sim.js:736 | khes 700 L1 d16; ralli 2600 L2 ch2+5; takiya 6000 L3 ch3+2; needs charpai | content/decor.ts:38-40 | similar; same prices |
| Roof | patang 450 r1; jhandi 900 r1; kabootar 3800 r3 ch2; taj earn ch3 r4 | sim.js:737 | patang 450 L1 d19; kabootar 3800 L3 ch2+10; taj 9000 L5 ch3+0 | content/decor.ts:46-48 | jhandi thing; taj 9000 |
| Keepsakes | 14 earned: sona, gaind, khilona, chainak, ketli, parcham, loot, charkhi, haar, sehra, bakra, thali, kitaab, trophy | sim.js:738-745 | 5 earned: parcham, guddi, ketli, haar, sehra | content/decor.ts:56-60 | 14->5 |
| Floor | not found | not found | eent 1400 L2 d18; tiles 6000 L4 ch2+8 | content/decor.ts:36-37 | only new |
| Look cap | FULL 25, RAUNAQ .1 (+10% max) | sim.js:747,750 | LIFE_FULL 20, LIFE_MORE .1 (+10% max) | content/decor.ts:64-65 | cap 25->20 |

## Rules of buying
| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Dish stars | chai 150/600/2000; other 40/150/500; price +0/+2/+5/+8% | sim.js:1026 | not found | not found | dish stars removed |
| Price control | ASK .9/1/1.12; every dish min/max | sim.js:376,1035 | chai only: min35 max90 step5 start50 fair60 | content/economy.ts:215 | only chai adjustable |
| Side prices | each dish own fair/min/max | sim.js:222-247 | fixed: paratha 70, samosa 70, kabab 240, nimbu 50, qehwa 60, kulfi 120, lassi 90, pink 100, naan 60 | content/economy.ts:117-124 | old adjustable |
| Menu limit | MENU 5 kitchen dishes | sim.js:251 | not found | not found | limit removed |
| Availability | OPENS by chapter; COMES/ARRIVE by cups+days | sim.js:696-708 | day for early; chapter+days after for later | rules/shop.ts:113 | new schedule |
| Buying time | can buy while open | sim.js:1487 | before opening only | rules/game.ts:483 | new locked to morning |
| Big purchase bonus | opening day + salami 20% cash | sim.js:1488 | not found | not found | only old |
| Price modifier | fixed listed cost | sim.js:392 | Ustaad Yaqub x0.8 or x0.9, rounded to 10 | rules/game.ts:556 | new price can drop |

## Biggest differences
- Lahore: 500000 old vs 180000 new, lower star thresholds.
- Old upgrades multi-level and strong; new day-gated single items, small boosts.
- Old pays to learn dishes (700-9000); new buys a stall thing (350-5000).
- Old spices 0-5000; new 300-12000, timed by day/chapter.
- Old per-dish stars lift prices up to 8%; new has none.
- Old prices every dish; new prices only chai.
- Old raunaq cap 25; new life cap 20; several pieces removed.
- Old big purchases give opening day + 20% salami; new has no bonus.
