> Draft lists by a cheaper model, made on 27 December 2026 before the old prices, unlocks, calendar and dish stars were brought over. The Old column is a useful index into reference/old-game; the New column is out of date. Check every row in the code.

# Events and callers: OLD vs NEW

## Weather, week and year

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Weather | 5 weathers with want/foot/pay/food; first days clear, rain; forecast may miss | sim.js:13-19, 779 | season shares; d1 clear d2 fog, Basant clear | rules/weather.ts:11-17 | d2 rain->fog; weights differ |
| Week | hourly h; Mangal/Budh food 1.12 RARE 1.12; Itwaar fam 1.5 BAZAAR .88; Jumerat tips 1.5 | sim.js:29-37 | flat mult; nagha Tue/Wed; Jumerat 1.5; Itwaar cheap .12 patti/sugar/gur | rules/week.ts:17-24 | no food/meat/family; 3-good bazaar |
| Year | SPELL 7, 42d, starts Khizan | sim.js:47 | SEASON_DAYS 10, 60d, starts Sardi | content/calendar.ts:3-16 | 42->60d; starts Sardi |
| Season prices | buy map per season | sim.js:41-46 | not found | not found | only old |
| Season dish | day 5 auto; shares 30/50/45/15/15/30 | sim.js:50-54 | Baba day 15; shares 25/40/40/20/25/20 | content/baba.ts:9, 14-21 | day 5->15; shares differ |

## Town events

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Event roll | first 6 fixed; then 42% of 5; fits4 | sim.js:779-790 | quiet 6, 30%, no festival, convoy Shahdara only | rules/events.ts:12-22 | fixed->quiet+30%; road rule |
| Cricket | foot 1.3 pay 1.05 shift [0,0,1] late; TV x1.75 | sim.js:21 | people 1.3 fair 1.05 tips .05 likes [0,0,1]; TV 1.2/radio 1.08 | content/events.ts:9-10 | +tips; TV 1.75->1.2 |
| Convoy | foot 1.3 pay 1.05 shift [0,1,1]; parking x1.55 | sim.js:22 | people 1.3 fair 1.05 road only; parking 1.2 | content/events.ts:11 | parking 1.55->1.2; road only |
| Shaadi event | foot 1.2 pay 1.3 shift [1,0,0] | sim.js:23 | people 1.2 fair 1.15 tips .15 likes [1,0,0] | content/events.ts:13 | pay 1.3->1.15+tips .15 |
| Load-shedding | foot 1.08 cap .75 pay 1 | sim.js:24 | people 1.1 slow 1.35; generator cancels | content/events.ts:15 | cap .75->slow 1.35 |
| Petrol | foot .78 pay .92 | sim.js:25 | people .8 fair .9 goods 1.12 | content/events.ts:17 | pay .92->.9; prices +12% |

## Festivals and calendar days

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Ramzan/Eid | ROZA 22 MOON 35; 6+1+3d every 35d | sim.js:59, 70 | day 27 6d + day 33 2d each 60d; chand=last Ramzan | content/calendar.ts:25-26 | lunar->fixed; Eid 3d->2d |
| Ramzan hours | 12 hourly tables | sim.js:59-69 | 10-tenth IFTAR_RUSH | content/calendar.ts:32 | tables->one rush curve |
| Basant dates | day 20/42, shifts +/-week; raat+basant | sim.js:73-74 | day 18-19/60; people 1.35 tips .1 prep 600/.35/60 | content/calendar.ts:24 | movable 42->fixed 60; prep |
| Basant roof | RENT [0,1200,2500,5000], KIDS .03, LADDER .92 | sim.js:81 | kids .03, rent [1500,2500,5000], slower 1.1, pakka | content/feasts.ts:31 | rent +300; needs pakka |
| Kite rivals | 6; PECHA .01; GUDDI 40/kite; auto | sim.js:83-85 | 6 named stats; PECHA_NAME .01; duel game | content/feasts.ts:34-42 | Rs40 cost old; skill new |
| 14 August | day 39/42, suppressed if holy; PARCHAM .04; laddu 300/600/1500 | sim.js:76, 120-123 | day 45/60; flags 150/.02 or 800/.06; class 400/900/1800/.05 | content/calendar.ts:27 | date; old rep .04->.02/.06; class costs up |
| Paper flags | lots 15/30/45; wish .3/.27/.24/.16/.09; BAJA 40; NOISE .06 | sim.js:126-131 | lots 20/40/80; wish .75/.65/.55/.35/.15 | content/feasts.ts:26 | wish high; horns/noise gone |
| Traders' camp | CAMP 8/14/20; CAMPPAY .8/1; paid up .7-1 | sim.js:132-139 | not found | not found | only old |
| Bari dates | mandi 3d+azha 3d every 35d | sim.js:86-88 | MANDI 53-54 + azha 55-56 each 60d | content/feasts.ts:45 | 3+3 of 35->2+2 of 60 |
| Goats | 6: 6500..16500; HISSA 2500; FALLS/FLAWS; PATIENCE 4 | sim.js:91-92 | 3: 4000/7000/11000; COW 3000; LOOKS 2; OFFER .8 | content/feasts.ts:46-50 | 6->3; cheaper; no haggling |
| Goat flaws | deterministic 3/6; seller/look/bid/walkOff | sim.js:95-104 | 45%/yr; checks teeth/walk/back; 50% refusal if sound | rules/feasts.ts:61-65 | bargaining->one offer |
| Share bakra | PARTS rep .05/.09/.03; keep bakra, share haar | sim.js:110-118 | thirds 1/tips .1, poor 1.4/0; keep pet+haar; name .06/.09/.13*share | content/feasts.ts:60-63 | rep->name_; keep loses bakra |
| Free table | 5/10/20 free; .04sqrt(n/20); BARKAT .3/140 | sim.js:166-167 | paid 300/10 or 900/30; .02/.05; Eid .3*fed/150; resets | content/feasts.ts:4-10 | free->paid; 140->150 |
| Eidi | [0,1,2] wages; GLAD 1.08/1.15; 7d | sim.js:168-169 | days 1/2 pace .93/.86; GLAD_FOR 8 | content/feasts.ts:15-19 | 7->8d; speed differs |

## Weddings, kameti, Dada, town, Baba, home

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Wedding dates | week>=1; Hafta/Budh, not garmi, avoid holy+mela | sim.js:145-146 | day>=15; Hafta/Budh, not garmi, avoid festivals (not mandi) | rules/shadi.ts:16, 19-33 | week 1->15; mandi ignored |
| Wedding deg | 6 FAMS, DEG, MORE 1.25, walima pink if samovar | sim.js:143-164 | same 6 FAMILIES, DEG/DEG_AT/ASKS, no pink | content/shadi.ts:19-36 | pink only old |
| Kameti open | ch>1, darzi+hajjam, off, day>=at | sim.js:454 | same minus ch; Latif before Baba | rules/kameti.ts:51, 68 | ch gate removed; Latif |
| Kameti rules | 8/3/4; sizes .3-.8 last/expect; milk sums | sim.js:450-487 | 8/3/4; sizes 2000-12000 earning; milk max | rules/kameti.ts:10-58 | base clamp; milk max; floor .5->0 |
| Dada parcel | day 2+arrived>=3; pair+taste .9 | sim.js:522, 528 | day 14; exact recipe+masala+sweet, 5 cups | content/dada.ts:9 | day 2->14; exact brew+5 cups |
| Dada letter/page | LIST 2, PROUD .08rep, QUIET .95, FAME .08, BACK/TELL .03; pick pair | sim.js:524, 533-553 | CHOICE.at 2, more 1.03, cheaper .03, HEIRLOOM 1.05; current cup | content/dada.ts:37-49 | rewards 3%; page current cup |
| Town works | same 6; ch3+neki/won/cash; unveil rep+pul market.off | sim.js:492-516 | same; home since>=2+works/cash; pul milk factor | content/town.ts:34-71 | no Lahore after won; pul factor |
| Baba | day 5 card; baba 0/1/2/3; shares 30/50/45/15/15/30 | sim.js:50-54 | day 15 home only; rumour/waiting/here; stake 1500 halves 1.75 | content/baba.ts:9, 14-21 | day 5->15; sacks added |
| Home visit | not found | not found | fare 300, every 5, tin 3, kettle +100 up to 10 | content/home.ts:4-13 | only new |

## Named callers

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Caller schedule | planned 2+; 12% miss; one new per fresh; RAAT Ramzan | sim.js:584-588 | chapter since+from; unmet daily; met 10% miss; wrongRun every 3rd | rules/people.ts:43-56 | 12->10%; unmet daily; 2 Lahore |
| Master | ch1 t.07 [2,4,1] cost 600 | sim.js:560 | day 2 [2,4,1]; slates 600; market page all/patti+sugar | content/characters.ts:52-75 | same cup/cost; marketPage yes/no |
| Amma | ch1 t.17 [5,2,3] adrak cost 1200; milk 10/5% | sim.js:561 | day 4 [5,2,3]; vet 1200; milk 10/5% | content/characters.ts:79-101 | same |
| Painter | ch2 t.42 [4,3,3] malai cost 2000; decor 20% | sim.js:562 | ch2 day 1 [4,3,3]; glasses 2000; all things 20/10% | content/characters.ts:105-128 | decor->all things |
| Shabana | ch2 t.56 [4,2,2] elaichi cost 800; name perk | sim.js:563 | ch2 day 3 [4,2,2]; team 800; people +6/3% | content/characters.ts:132-155 | name->people |
| Gul | ch3 t.74 [2,5,3] gur dalcheeni cost 0; no +8000/repay; spices 20% | sim.js:564 | ch3 day 1 [2,5,3]; bag 0 gain 8000; repay 8000; patti 10% | content/characters.ts:159-182 | spices 20->patti 10 |
| Bilal | ch3 t.88 [3,4,5] adrak elaichi cost 1500; TRAIN .06 | sim.js:565 | ch3 day 3 [3,4,5]; fee 1500; people +6/3% | content/characters.ts:186-209 | 6%->6/3% |
| Jeera/Hina | not found | not found | Lahore; Jeera day 2 [3,5,4] meter 6000; Hina day 3 [5,3,3] stall 4000; +8/3% | content/characters.ts:213-263 | only new |
| Story/hear | BEATS [0,3,7,12], ASKS 2, PERFECT .97, AMANAT 8000; one a visit | sim.js:569, 590-604 | per-scene cups/after, one/morning; off 0->1, 1->.5 | rules/people.ts:60-79 | beats->cups+days; points differ |

## Counter visitors

| Thing | Old | Old file:line | New | New file:line | Difference |
|---|---|---|---|---|---|
| Visit schedule | 1-2/day; must first; no repeat; milkman/qawwal blocked Ramzan | sim.js:1205 | 2/day; rotation; festive first; FROM_DAY; friend skip | rules/visits.ts:27-58 | must->rotation; no Ramzan block |
| Bikers | Azadi; yes free+.07rep; no 50% +.2/-.01 else -.15/-.1 | sim.js:1252 | Azadi; yes free+.04; no 50% +.2/-.01 else -.15/-.05 | rules/visits.ts:145, 203-206 | rep halved |
| Dor | Basant d1; yes+.05; no 45% carton else -price*20/-.12 | sim.js:1253 | Basant d1; yes+.03; no 45% carton else -price*20/-.06 | rules/visits.ts:146, 208-213 | rep halved |
| Salis | Mandi d2; right+.06 else-.02; 6 old goats | sim.js:1254 | last mandi day; right+.03 else-.01; 3 GOATS*.8 | rules/visits.ts:116-120, 147 | day; rep halved |
| Gosht | Azha d2+fridge; lend 4kg+.06 | sim.js:1255 | Azha d2+fridge; lend 4L+.03 | rules/visits.ts:148, 217 | kg->L; .06->.03 |
| Inspector | any; yes 55%+.12 else-60%z; no-10%z-.07 | sim.js:1256 | day 6+; yes 55%+.06 else-.6sum; no-.1sum-.04 | rules/visits.ts:140, 178-183 | day 6; rep halved |
| Milkman | no Ramzan; 5L cheap; 50% bad-.1; no+.03 | sim.js:1257 | day 1 all; 40%off pack, 30% turns; no no-rep | rules/visits.ts:131-133, 155-159 | pack vs 5L; no+.03 rep |
| Credit | any; n=crowd*.12 (5-20); owe n*price*2; +.03 | sim.js:1258 | day 2+; fixed 5; owe 1.5x due d+3, 75% pays; no-.01 | rules/visits.ts:106, 136, 164-167 | 5 fixed/1.5x |
| Family | any; yes free 5+.13; no+.02 | sim.js:1259 | day 3+; yes free 5+.06; no+.01 | rules/visits.ts:139, 177 | rep halved; day 3 |
| Vlogger | 4-10; yes 65% buzz+.02; no 1 paid | sim.js:1260 | day 7+; 4-10; yes 65% buzz+.01; no 1 paid | rules/visits.ts:142, 189-192 | nudge .01; day 7 |
| Bus | 10-50; yes 80% rate; no full if accepts; rep 0 | sim.js:1261 | day 2+; 4-12; yes n at price-.03; no+.03 | rules/visits.ts:105, 135, 160-163 | 10-50->4-12; rep trade |
| Wallet | any; yes 30%+.2z+.1 else-.2z+.1; no+.03 | sim.js:1262 | day 4+; yes 30%+.2sum+.05 else-.2sum+.05; no+.02 | rules/visits.ts:141, 184-188 | rep halved; day 4 |
| Rival | 5-20; yes 70%+.08; no 50% 0 else-.04 | sim.js:1263 | day 9+; 5-20; yes 70%+.04; no 50% 0 else-.02 | rules/visits.ts:143, 194-197 | rep halved; day 9 |
| Qawwals | no Ramzan; yes 50%+.3z+.06 else-.3z+.03 | sim.js:1264 | day 8+ all; yes 50%+.3sum+.03 else-.3sum+.02 | rules/visits.ts:144, 198-202 | halved; no Ramzan block |
| Faqir | not found | not found | day 1+; yes free 1+.03; no-.02 | rules/visits.ts:27, 130, 154 | only new |
| Friend | not found | not found | day 3+ after met; yes free 1+friend; no-.01 | rules/visits.ts:28, 137, 168-171 | only new |
| Sipahi | not found | not found | day 4+; yes chai+Rs50; no 50%+.02 else fine<=150 | rules/visits.ts:28, 138, 172-176 | only new |
| Kettle | not found | not found | day 5+ (corrected in review); yes Rs120+.01; no 50%-.04 else 0 | rules/visits.ts:149, 218-219 | only new |

## Biggest differences

- Year 42d from autumn -> 60d from winter; festivals 35-day lunar loop -> fixed yearly dates.
- Weather: old per-weather economy and fixed clear/rain opening -> new season weights, clear then fog.
- Town events: fixed opener 42% -> 6 quiet mornings then 30%, no festival clashes, GT Road-only convoy; load-shedding slows instead of capping.
- Bari Eid: 6 goats, 3+3 days every 35d -> 3 cheaper goats, 2+2 days yearly; haggling -> one offer.
- Kameti: chapter gate removed, Latif stands in before Baba, sizes 2000-12000 of earning, milk perk max not sum.
- Dada: parcel day 2 -> 14, exact cup + 5 cups needed; letter rewards 3% not 5-8%; own page copies current cup.
- Four new counter visitors (faqir, friend, sipahi, kettle); old must-visits and Ramzan blocks -> fixed two-visit rotation.
- Callers: fixed cup beats -> per-scene cups+days; two Lahore-only people added; perks became people/market multipliers.
