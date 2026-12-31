// Every number that decides money, pace and how many people come. Nothing else in the game holds one.

/** What is kept on the shelf. A cup uses as many steps of each as its recipe says. */
export const GOODS = {
  milk: { name: 'Doodh (milk)', step: 20, unit: 'ml', pack: 25, rupees: 100, swing: [0.9, 1.15], words: ['Thin', 'Light', 'Medium', 'Rich', 'Creamy'] },
  patti: { name: 'Patti (tea)', step: 1, unit: 'g', pack: 50, rupees: 100, swing: [0.9, 1.1], words: ['Very light', 'Light', 'Medium', 'Strong', 'Very strong'] },
  sugar: { name: 'Cheeni (sugar)', step: 6.25, unit: 'g', pack: 40, rupees: 40, swing: [0.85, 1.25], words: ['Barely sweet', 'Little', 'Medium', 'Sweet', 'Very sweet'] },
  // sweetens in place of cheeni, the same weight for the same sweetness, at twice the money
  gur: { name: 'Gur (jaggery)', step: 6.25, unit: 'g', pack: 40, rupees: 80, swing: [0.85, 1.25], words: ['Barely sweet', 'Little', 'Medium', 'Sweet', 'Very sweet'] },
} as const;

/** Gas for one cup, paid out of the takings. */
export const GAS = 5;

/** The shelf of a brand new stall, in steps: enough for the first morning's likely crowd. */
export const FIRST_SHELF = { milk: 75, patti: 100, sugar: 80, gur: 0 } as const;

/** What share of the milk left over has turned by the next morning. */
export const SOURS = 0.5;

/** The neighbour's wire, before you have a meter: Rs `each` a day for every thing on it, and it carries `holds`. */
export const WIRE = { each: 50, holds: 2 } as const;
/** What a fridge and a deep freezer hold overnight, in litres, and how much of that one serving of each takes. */
export const COLD = { small: 10, big: 30, of: { dahi: 0.25, qeema: 0.15, kulfi: 0.1, lemon: 0.1 } } as const;
/** Blocks of ice a deep freezer makes for the matka each night. */
export const FREEZER_ICE = 2;

/** What is brought from the market while the stall is open costs this many times the price: a tenth for whoever runs for it. */
export const RUNNER = 1.1;

/** When the money will not stretch to this many cups, the shopkeeper lends the rest. */
export const UDHAAR_CUPS = 10;

/**
 * What is for sale in the first chapter comes as the stall gets known, not by the calendar. A step needs both: cups sold,
 * and days closed. Selling well brings it sooner. Later chapters bring all of theirs as they begin.
 */
export const STEPS = [{ cups: 0, days: 0 }, { cups: 60, days: 3 }, { cups: 200, days: 6 }, { cups: 350, days: 9 }, { cups: 550, days: 12 }] as const;

/**
 * Things for the stall. `step` is the one of the steps above that brings it, `ch` the chapter. `day` keeps a small one back for the second or third morning. The rest says what it does: more people stopping (a share), longer
 * patience in the line (seconds), more tips (added chance), a quicker pour (seconds it takes), less milk turning
 * (the share that still does), less gas a cup (rupees), and buyers who add a rusk (chance).
 */
/** The tarpaulin: the share of rain's and dust's stay-aways it wins back, up to `full`, and what its shade is worth in heat. */
export const TARP = { full: 1.02, back: 0.75, shade: 1.12 } as const;

export const THINGS = [
  { id: 'garland', step: 0, rupees: 150, name: 'Genda garland', bringer: 'A flower seller welcomes a new stall with a marigold garland.', does: 'A few more people stop. Marigolds along the table.', more: 1.01 },
  { id: 'rusks', step: 1, rupees: 700, name: 'Jar of cake rusk', bringer: 'The baker from the bazaar brings a jar of cake rusk for the chai.', does: 'About one buyer in four takes a rusk with their chai. Comes with 10; refills are in the market.', rusk: 0.25 },
  { id: 'packets', step: 1, rupees: 300, name: 'Strips of nimko and biscuits', bringer: 'A grocer from the corner hangs nimko and biscuit strips, as at any khokha.', does: 'Some buyers take a packet with their chai. Comes with 12, and they never spoil.', snacks: 1 },
  { id: 'slate', step: 0, rupees: 400, name: 'Price slate', bringer: 'The sign painter from the adda brings a price slate for your new stall.', does: 'People see the price as they come up, so more stop.', more: 1.05 },
  { id: 'matka', step: 0, day: 2, rupees: 400, name: 'Matka of cool water', bringer: 'The potter from the bus stop leaves a matka for the hot days.', does: 'A free drink of water, so people wait longer in the line. On hot days you can buy ice for it.', patience: 6 },
  { id: 'sacking', step: 0, day: 3, rupees: 500, name: 'Wet sacking for the milk', bringer: 'The milkman brings wet sacking to cover the can, so less turns overnight.', does: 'Keeps the can cool, so less of the milk left over turns.', sours: 0.3 },
  { id: 'radio', step: 1, rupees: 1700, name: 'Radio', bringer: 'The barber’s old radio: film songs and the news, so people tip more often.', does: 'People tip more often. Old film songs and the news.', tip: 0.1 },
  { id: 'board', step: 1, rupees: 1000, name: 'CHAI signboard', bringer: 'A carpenter at the adda paints a CHAI board, read from far up the road.', does: 'Read from far up the road, so more people stop.', more: 1.3 },
  { id: 'gulab', step: 1, rupees: 300, name: 'Gulab in a painted pot', bringer: 'A neighbour from the mohalla brings a rose in a painted pot for the table.', does: 'A few more people stop. A rose by the table.', more: 1.01 },
  { id: 'kettle', step: 1, rupees: 1400, name: 'Brass kettle', bringer: 'The bazaar blacksmith beats out a brass kettle that pours quicker.', does: 'Pours quicker, so the line moves faster.', pour: 2.5 },
  { id: 'burner', step: 1, rupees: 1000, name: 'Better burner', bringer: 'The stove repairman fits a better burner, to save Rs 2 of gas a cup.', does: 'Each cup costs Rs 2 less in gas.', gas: 2 },
  { id: 'jhandi', step: 2, rupees: 600, name: 'Jhandiyan', bringer: 'A kite seller strings up paper jhandiyan, bright from the road.', does: 'A few more people stop. Paper flags on a string, bright from the road.', more: 1.01 },
  { id: 'paint', step: 4, rupees: 5000, name: 'Truck paint for the table', bringer: 'A truck painter from the adda paints the table the way the trucks are.', does: 'Painted the way the trucks are. More people stop, and some tip.', more: 1.05, tip: 0.05 },
  { id: 'elaichi', step: 0, rupees: 300, name: 'Jar of elaichi', bringer: 'A spice seller from the mandi leaves a jar of cardamom for the pot.', does: 'Makes the cup a little better on any day. Cardamom for the pot, if you choose it.' },
  { id: 'adrak', step: 1, rupees: 350, name: 'Basket of adrak', bringer: 'A farmer from the chak brings a basket of ginger for foggy mornings.', does: 'Makes the cup better in fog and rain. Ginger for the pot, if you choose it.' },
  { id: 'gur', step: 3, rupees: 800, name: 'Lump of gur', bringer: 'A sugarcane grower brings a lump of gur to sweeten in place of cheeni (sugar).', does: 'Gur (jaggery) to sweeten with, in place of cheeni (sugar). Best on foggy mornings, and it costs twice as much. Comes with 500 g.' },
  { id: 'tarpal', step: 0, day: 4, rupees: 900, name: 'A tarpal over the stall', bringer: 'A truck cleaner at the adda sells you an old blue tarpal, patched and still good.', does: 'Keeps the stove and the table dry, so more people come in the rain. A real roof takes its place later.', rain: 0.7 },
  { id: 'bench', step: 1, rupees: 600, name: 'A wooden bench', bringer: 'A carpenter from the adda knocks together a plain bench for tired drivers.', does: 'Two can sit, and your name grows faster. They enjoy the cup more and eat more with it. Put away in rain.', more: 1.03, patience: 6 },
  { id: 'bench2', step: 1, rupees: 800, name: 'A second bench', bringer: 'The carpenter is back with the first one’s twin, made from the same plank.', does: 'Two more can sit, beside the table. Put away in rain.', more: 1.02, patience: 3, needs: 'bench' },
  { id: 'charpai', step: 2, rupees: 1200, name: 'A charpai', bringer: 'A village carpenter carries in a charpai, for people to sit and drink.', does: 'Many more people stop, and two more can sit. Some tip. In rain it’s put away unless you have a tarpaulin.', more: 1.25, tip: 0.04, patience: 4 },
  { id: 'mez', step: 2, rupees: 900, name: 'A table for the benches', bringer: 'The carpenter saws the legs off an old school desk, so plates have somewhere to stand.', does: 'People who sit order more food, and tip more. A low wooden table with a jug of water, beside the bench. Covered with a sheet in rain.', tip: 0.03, needs: 'bench' },
  { id: 'chhappar', step: 2, rupees: 2500, name: 'Thatch roof on four posts', bringer: 'The village thatcher puts a thatch roof on four posts for rainy days.', does: 'Shade and a dry place, so more people stop on any day. Few stay away in rain, and lamps can hang from it.', rain: 0.9, more: 1.05 },
  { id: 'nasreen', step: 2, rupees: 3000, name: 'Nasreen Apa and her karahi', bringer: 'Nasreen Apa from the next gali asks to fry pakoray beside your stove.', does: 'She fries pakoray beside you for Rs 350 a day. They sell best in rain and fog, and she brings her own cover for the rain.', pakora: 1 },
  { id: 'laltain', step: 2, rupees: 900, name: 'A laltain on a stick', bringer: 'A lantern seller hangs a laltain on a stick, lit before sunrise.', does: 'A few more people stop. Lit before sunrise, so the early ones see you.', more: 1.01 },
  { id: 'charpai2', ch: 2, rupees: 7000, name: 'A second charpai', bringer: 'The carpenter brings a second charpai as the afternoon crowd grows.', does: 'Many more people stop, and some tip. It stands where the second bench was.', more: 1.2, tip: 0.04, patience: 4 },
  { id: 'charpai3', ch: 3, rupees: 11000, name: 'A third charpai', bringer: 'A third charpai from the carpenter, for the busiest evenings.', does: 'Set out in front of the table in place of the bench, so everyone can sit. Many more stop. The tarpaulin does not reach it, so in rain it’s put away.', more: 1.167, tip: 0.04, patience: 4, needs: 'charpai2' },
  { id: 'slate2', ch: 2, rupees: 6000, name: 'Big slate by the road', bringer: 'A signwriter from the GT Road puts up a big slate on legs, read from buses.', does: 'The whole menu in chalk, on legs at the roadside, read from the buses and trucks. It takes the place of the one on the table, and more people stop.', more: 1.067, needs: 'slate' },
  { id: 'tarp', step: 4, rupees: 2200, name: 'A tarpaulin over the charpais', bringer: 'A tentmaker from the bazaar stretches a tarpaulin over the charpais for rain.', does: 'Stretched on two bamboos. People stay seated under it in the rain, and fewer stay away in rain, dust or heat.', needs: 'charpai' },
  { id: 'dari', step: 4, rupees: 600, name: 'A striped dari', bringer: 'A weaver from the village spreads a striped dari in front of the table.', does: 'Spread in front of the table, off the dust. People tip for it.', tip: 0.04 },
  { id: 'tin', step: 2, rupees: 8000, name: 'Tin roof', bringer: 'The tin-sheet man at the adda puts a tin roof over the stall.', does: 'Many more people stop, and rain keeps nobody away. Tin sheets, with or without the thatch first.', rain: 1, more: 1.2 },
  { id: 'tawa', step: 2, rupees: 2500, name: 'A tawa for parathas', bringer: 'Nasreen Apa asks for a tawa to make parathas for those without breakfast.', does: 'Nasreen Apa makes hot parathas for those who came out without breakfast. It comes with atta and ghee for 10.', serves: 'paratha', needs: 'nasreen' },
  { id: 'nimbu', step: 2, rupees: 1200, name: 'Nimbu and a jug', bringer: 'A lemon grower from the chak brings nimbu and a jug for hot, dusty days.', does: 'Nimbu pani for hot and dusty days. Lemons go soft if they are left over.', serves: 'nimbu' },
  { id: 'qehwa', ch: 2, rupees: 4500, name: 'A pot for Peshawari qehwa', bringer: 'A Peshawari driver leaves a pot for qehwa, for foggy mornings and weddings.', does: 'Green tea with elaichi, for foggy mornings, rain and weddings.', serves: 'qehwa' },
  { id: 'samosa', ch: 2, rupees: 4500, name: 'A second karahi, for samose', bringer: 'Nasreen Apa asks for a second karahi to fill and fry potato samose.', does: 'Nasreen Apa fills and fries potato samose too.', serves: 'samosa', needs: 'nasreen' },
  { id: 'mitthu', step: 3, rupees: 800, name: 'Mitthu in a cage', bringer: 'A parrot seller brings Mitthu, a green parrot who has learned to say chai.', does: 'A green parrot who has learned to say chai. People stop to hear him.', more: 1.01, needs: 'roof' },
  { id: 'parandi', step: 3, rupees: 300, name: 'Parandi tassels', bringer: 'A wedding tassel seller ties bright parandi along the eaves.', does: 'Bright tassels along the eaves. A few more stop.', more: 1.01, needs: 'roof' },
  { id: 'ghari', step: 3, rupees: 400, name: 'An old clock', bringer: 'A clock repairman hangs an old clock, for those with a bus to catch.', does: 'People with a bus to catch can see they have time, and wait longer.', patience: 4, needs: 'roof' },
  { id: 'plant', step: 3, rupees: 500, name: 'Money plant in a bottle', bringer: 'A neighbour brings a money plant in a bottle, for barkat.', does: 'For barkat, as everyone says. People tip for it.', tip: 0.03, needs: 'roof' },
  { id: 'diya', step: 3, rupees: 400, name: 'Clay lamps', bringer: 'A potter’s boy sets little clay lamps along the front for dusk.', does: 'Little lamps along the front, lit at dusk. It looks cared for, and people tip.', tip: 0.02 },
  { id: 'pudina', step: 3, rupees: 500, name: 'A bunch of pudina', bringer: 'A farmer from the chak brings mint, what people want in the heat.', does: 'Mint for the pot. It is what people want in the heat.' },
  { id: 'bulbs', step: 3, rupees: 1200, name: 'Coloured bulbs', bringer: 'An electrician strings coloured bulbs along the roof, seen at night.', does: 'A string of bulbs along the roof. Seen from far off, especially at night. It runs off a wire.', more: 1.01, needs: 'roof' },
  { id: 'aina', step: 3, rupees: 700, name: 'A truck-art mirror', bringer: 'A mirror seller brings a truck-art mirror for a turban or a dupatta.', does: 'For a man to set his turban, or a woman her dupatta. A few more stop.', more: 1.01, needs: 'roof' },
  { id: 'lassi', step: 3, rupees: 3000, name: 'A lassi matka and dahi', bringer: 'A dairy farmer sends a lassi matka and dahi for the hot days.', does: 'Lassi for the hot days: fewer people stay away, and many take a glass.', lassi: 1 },
  // the second part of the climb
  { id: 'bashir', step: 2, rupees: 1600, name: 'Hire Bashir Chacha', bringer: 'Bashir Chacha, who has poured chai for forty years, asks for work behind the kettle.', does: 'Pours faster than anyone, so fewer leave a busy line. An old chai ustaad, for Rs 250 a day.', pour: 1.1, wage: 250 },
  { id: 'dalcheeni', ch: 2, rupees: 1200, name: 'Sticks of dalcheeni', bringer: 'A spice seller from Peshawar brings cinnamon sticks for the chill.', does: 'Cinnamon for the pot. Best when there is a chill.' },
  { id: 'pakka', ch: 2, free: true, rupees: 0, name: 'A brick room behind the stall', bringer: 'The mason builds a brick room behind the stall, so the khokha becomes a dhaba.', does: 'Walls, shelves and your own painted front. The khokha becomes a dhaba.', more: 1.05, patience: 6, rain: 1 },
  { id: 'signboard', ch: 2, rupees: 6000, name: 'A truck-art signboard', bringer: 'A truck artist makes a signboard with peacocks and your name, for passing buses.', does: 'Peacocks and your name, made to be read from a moving bus.', more: 1.23, needs: 'pakka' },
  { id: 'malai', ch: 2, rupees: 1800, name: 'A pan of malai', bringer: 'A dairy farmer brings a pan of malai, a spoon of cream on top of the cup.', does: 'A spoon of cream on top of the cup, over whatever is in the pot. Rich, but heavy in the heat.' },
  { id: 'guddu', step: 2, rupees: 2000, name: 'Hire Guddu', bringer: 'Guddu from the next shop asks to carry the glasses round the tables.', does: 'Takes each cup to where people stand, so fewer leave a busy line. He costs Rs 200 a day, and people tip more.', patience: 8, tip: 0.04, wage: 200, quick: 0.83 },
  { id: 'samovar', ch: 2, rupees: 8000, name: 'A samovar', bringer: 'A Kashmiri trader leaves a samovar for pink chai on cold mornings.', does: 'Pink Kashmiri chai with cream and nuts, for cold mornings and weddings.', kashmiri: 1, needs: 'pakka' },
  { id: 'tv', ch: 2, rupees: 5500, name: 'A TV', bringer: 'A neighbour sells an old TV for cricket and the news, on your borrowed wire.', does: 'For cricket and the news. People stop, and stay. It runs off a wire.', more: 1.1, patience: 4, needs: 'pakka' },
  { id: 'store', ch: 2, rupees: 5000, name: 'A pantry', bringer: 'The bazaar wholesaler offers a pantry, so doodh (milk), patti (tea) and cheeni (sugar) cost less.', does: 'Room to buy wholesale: doodh (milk), patti (tea) and cheeni (sugar) cost 15% less.', cheaper: 0.15, needs: 'pakka' },
  { id: 'tandoor', ch: 2, rupees: 18000, name: 'A clay tandoor', bringer: 'A village mason builds a clay tandoor, for hot naan from your own oven.', does: 'Hot naan from your own oven. The smell does half the selling.', naan: 1, more: 1.1, needs: 'pakka' },
  { id: 'meter', step: 2, rupees: 6000, name: 'An electricity meter', bringer: 'The electrician fits an electricity meter, so the stall stays open till eleven.', does: 'You stay open till eleven at night, with your own line and lamps over the yard. The bill is Rs 20 a day for each thing it runs.', more: 1.04, needs: 'roof' },
  { id: 'fridge', ch: 2, rupees: 4500, name: 'A fridge', bringer: 'A shopkeeper sells an old fridge, keeping 10 litres of milk fresh overnight.', does: 'Milk costs 15% less, bought by the big can. It keeps 10 litres of milk, or that much of anything cold, fresh overnight. Runs off a wire.', sours: 0, bulk: 0.15, needs: 'pakka' },
  { id: 'freezer', ch: 2, rupees: 4000, name: 'A deep freezer', bringer: 'The second-hand man brings a deep freezer, making ice for the matka.', does: 'Holds three times as much as the fridge, and makes two blocks of ice for the matka every night.', needs: 'fridge' },
  // training the hands: each has two steps, and a bigger wage with each
  { id: 'nasreen2', ch: 2, rupees: 6500, name: 'A bigger karahi for Nasreen Apa', bringer: 'Nasreen Apa asks for a bigger karahi as the queue for pakoray grows.', does: 'She fries a fifth more plates, and the smell brings people over. Rs 300 more a day.', wage: 300, needs: 'nasreen', more: 1.03, plates: 1.2 },
  { id: 'bashir2', ch: 2, rupees: 5000, name: 'A second kettle for Bashir Chacha', bringer: 'Bashir Chacha asks for a second kettle, to keep two on the boil.', does: 'One kettle is only for people who take their chai away, so more of them do and there is more room. Rs 250 more a day.', pour: 0.85, togo: 0.2, wage: 250, needs: 'bashir' },
  { id: 'guddu2', ch: 2, rupees: 5000, name: 'A proper tray for Guddu', bringer: 'Guddu asks for a proper tray that carries eight glasses at once.', does: 'Eight glasses at once, out to drivers who stay in their trucks. More people served, better tips, and one more shop he can carry to. Rs 200 more a day.', patience: 4, tip: 0.05, togo: 0.16, wage: 200, needs: 'guddu', quick: 0.93 },
  { id: 'kabab', ch: 3, rupees: 9000, name: 'A flat pan for chapli kabab', bringer: 'A Peshawari cook sends a flat pan for chapli kabab, big as a plate.', does: 'Peshawar style, big as a plate, and the priciest thing on the road. Meat does not keep without a fridge.', serves: 'kabab', needs: 'nasreen' },
  { id: 'kulfi', ch: 2, rupees: 4500, name: 'A matka of kulfi', bringer: 'A milk seller brings a matka of kulfi for the hot days.', does: 'Milk cooked down and frozen on a stick, for hot days. It melts overnight without a fridge.', serves: 'kulfi' },
  // and the third
  { id: 'hall', ch: 3, rupees: 20000, name: 'A family hall upstairs', bringer: 'The mason takes the roof up to build a family hall for six.', does: 'Families of three to six go up to sit, mostly later in the day, and order more food. A second stove pours quicker.', more: 1.1, tip: 0.03, patience: 6, families: true, needs: 'pakka' },
  { id: 'zafran', ch: 3, rupees: 5000, name: 'A tin of zafran', bringer: 'A spice trader brings a tin of saffron, welcome on any day.', does: 'Saffron for the pot. Costly, and welcome on any day.' },
  { id: 'nasreen3', ch: 3, rupees: 15000, name: 'A kitchen of her own for Nasreen Apa', bringer: 'Nasreen Apa asks for a kitchen of her own when the bazaar comes for her cooking.', does: 'The bazaar comes for her cooking, for Rs 650 more a day.', wage: 650, needs: 'nasreen2', more: 1.03 },
  { id: 'bashir3', ch: 3, rupees: 14000, name: 'The big samovar kettle for Bashir Chacha', bringer: 'Bashir Chacha asks for the big samovar kettle, the fastest hands on the GT Road.', does: 'The fastest hands on the GT Road, for Rs 600 more a day.', pour: 0.75, wage: 600, needs: 'bashir2' },
  { id: 'guddu3', ch: 3, rupees: 12000, name: 'A uniform and a whistle for Guddu', bringer: 'Guddu asks for a uniform and a whistle, to run the line as head waiter.', does: 'A head waiter now. The line moves faster still and tips are the best yet, for Rs 500 more a day.', patience: 4, tip: 0.04, wage: 500, needs: 'guddu2', quick: 0.95 },
  { id: 'parking', ch: 3, rupees: 9000, name: 'Truck parking', bringer: 'The chowkidar marks out truck parking after the convoys notice your stall.', does: 'A place to pull in. The convoys have noticed.', more: 1.3 },
  { id: 'billboard', ch: 3, rupees: 12000, name: 'A board up the road', bringer: 'A hoarding man puts a board two miles up the road, so drivers think of chai.', does: 'Two miles before they reach you, they are already thinking of chai.', more: 1.19 },
  { id: 'mural', ch: 3, rupees: 12000, name: 'A peacock on the wall', bringer: 'A painter from the bazaar puts a peacock on the wall, worth a photograph.', does: 'Ustaad work, and worth a photograph. People tip for it.', tip: 0.04, needs: 'pakka' },
  { id: 'generator', ch: 3, rupees: 18000, name: 'A generator', bringer: 'A mechanic from the bazaar brings a generator, so the lights stay on when the bijli goes.', does: 'When the light goes, yours stays. Nobody leaves in the dark.', patience: 6, more: 1.03, needs: 'pakka' },
] as const;

/**
 * Pakoray: what a plate is sold for, how many buyers of chai take one in each
 * weather, and what Nasreen Apa is paid for a day.
 */
export const PAKORA = { price: 90, odds: { clear: 0.18, fog: 0.3, rain: 0.5, heat: 0.06, dust: 0.12 }, wage: 350 } as const;

/** What is made beside the chai besides those: what each sells for, and how many buyers of chai take one in each weather. */
export const FOOD = {
  paratha: { price: 90, odds: { clear: 0.16, fog: 0.24, rain: 0.2, heat: 0.1, dust: 0.14 } },
  samosa: { price: 100, odds: { clear: 0.18, fog: 0.18, rain: 0.2, heat: 0.08, dust: 0.14 } },
  kabab: { price: 265, odds: { clear: 0.07, fog: 0.1, rain: 0.08, heat: 0.04, dust: 0.08 } },
  nimbu: { price: 90, odds: { clear: 0.06, fog: 0, rain: 0, heat: 0.35, dust: 0.18 } },
  qehwa: { price: 80, odds: { clear: 0.06, fog: 0.2, rain: 0.14, heat: 0, dust: 0.08 } },
  kulfi: { price: 125, odds: { clear: 0.1, fog: 0.02, rain: 0.03, heat: 0.3, dust: 0.15 } },
} as const;

/** What a dish may be sold for, in steps of so many rupees: from half of what people expect to pay up to twice as much. */
export const ASK = { step: 5, least: 0.5, most: 2 } as const;

/** Nobody eats everything: the most that the chance of a plate, or of a second drink, comes to for one buyer. */
export const APPETITE = { plate: 0.55, drink: 0.65 } as const;
/** And for somebody who has sat down, with a table to put it on. */
export const APPETITE_SEATED = { plate: 0.75, drink: 0.75 } as const;

/** With lassi on the stall, fewer ask for nimbu pani. */
export const NIMBU_BESIDE_LASSI = 0.5;

/** Nimbu pani keeps some of them from staying at home in the heat, though not as many as lassi does. */
export const NIMBU_HEAT = 0.9;

/**
 * What can go in the pot: up to two of these, and malai on top of them. `cup` is what each adds to the cost of a cup.
 * `love` is how much more the cup is worth to people in each weather: more pay the price, and go away happier.
 */
export const SPICES = {
  elaichi: { name: 'Elaichi', cup: 2, love: { clear: 0.07, fog: 0.05, rain: 0.05, heat: 0.04, dust: 0.05 } },
  adrak: { name: 'Adrak', cup: 2, love: { clear: 0.02, fog: 0.11, rain: 0.13, heat: -0.08, dust: 0.05 } },
  pudina: { name: 'Pudina', cup: 2, love: { clear: 0.04, fog: -0.05, rain: -0.04, heat: 0.15, dust: 0.08 } },
  dalcheeni: { name: 'Dalcheeni', cup: 3, love: { clear: 0.05, fog: 0.09, rain: 0.07, heat: 0, dust: 0.05 } },
  malai: { name: 'Malai', cup: 6, love: { clear: 0.08, fog: 0.07, rain: 0.09, heat: -0.08, dust: 0.04 } },
  zafran: { name: 'Zafran', cup: 12, love: { clear: 0.1, fog: 0.1, rain: 0.1, heat: 0.05, dust: 0.06 } },
} as const;
/** Goes on top of the cup, so it does not take one of the two places in the pot. */
export const ON_TOP = 'malai';
export const IN_POT = 2;

/** Pairs that go well enough together to have a name, by their ids in order. A named cup is worth a little more. */
export const BLENDS: Readonly<Record<string, string>> = { 'adrak+elaichi': 'Masala chai', 'dalcheeni+gur': 'Gur wali chai', 'elaichi+malai': 'Malai special', 'malai+zafran': 'Shahi chai', 'elaichi+pudina': 'Thandi hawa chai', 'adrak+dalcheeni': 'Sardi ki chai' };
export const BLEND_LIFT = 0.04;

/** How long the chai is left to brew. `speed` is how much faster it pours than usual, `taste` what that does to the cup. */
export const BREWS = {
  quick: { name: 'Quick', speed: 1.3, taste: -0.08 },
  normal: { name: 'Normal', speed: 1, taste: 0 },
  dum: { name: 'Slow dum', speed: 0.7, taste: 0.09 },
} as const;

/** What gur adds to a cup's welcome when it sweetens in cheeni's place, and what a new lump of it holds. */
export const GUR = { love: { clear: 0.04, fog: 0.09, rain: 0.05, heat: -0.04, dust: 0.04 }, first: 80 } as const;

/** A glass of lassi: what it sells for, and how many buyers take one too. */
export const LASSI = { price: 110, odds: { clear: 0.1, fog: 0, rain: 0, heat: 0.6, dust: 0.25 } } as const;

/** Pink chai from the samovar and naan from the tandoor: what is made on each, and how many buyers of chai take one. */
export const KASHMIRI = { price: 135, odds: { clear: 0.05, fog: 0.13, rain: 0.09, heat: 0, dust: 0.02 } } as const;
export const NAAN = { price: 90, odds: { clear: 0.22, fog: 0.26, rain: 0.24, heat: 0.14, dust: 0.14 } } as const;

/**
 * Ice for the matka, on a hot morning with no lassi to sell. A block keeps water cold for `cups` of those who would
 * have walked on in the heat. Sent for while the stall is open it costs `later` times as much. It all melts by night.
 */
export const ICE = { cups: 8, rupees: 100, later: 1.5, most: 8 } as const;

/** A rusk is sold for this. */
export const RUSK = { price: 40 } as const;

/** A packet off the strips is sold for this, its price printed on it, and this share of buyers take one. */
export const SNACK = { price: 30, odds: { clear: 0.26, rain: 0.3, fog: 0.26, heat: 0.18, dust: 0.2 } } as const;

/**
 * What the things on the stall are filled with. A thing comes filled with one pack; after that it is bought at the
 * market, so many servings at a time. `thing` is what it fills, and `sours` marks what goes off overnight as milk does.
 */
export const EXTRAS = {
  rusk: { name: 'Cake rusk', thing: 'rusks', pack: 10, rupees: 170, unit: 'rusk', units: 'rusks', sours: false },
  packet: { name: 'Snack packets', thing: 'packets', pack: 12, rupees: 216, unit: 'packet', units: 'packets', sours: false },
  besan: { name: 'Besan and oil', thing: 'nasreen', pack: 10, rupees: 360, unit: 'plate', units: 'plates', sours: false },
  dahi: { name: 'Dahi', thing: 'lassi', pack: 10, rupees: 480, unit: 'glass', units: 'glasses', sours: true },
  mewa: { name: 'Cream and nuts', thing: 'samovar', pack: 10, rupees: 260, unit: 'cup of pink chai', units: 'cups of pink chai', sours: false },
  atta: { name: 'Atta', thing: 'tandoor', pack: 10, rupees: 300, unit: 'naan', units: 'naan', sours: false },
  ghee: { name: 'Atta and ghee', thing: 'tawa', pack: 10, rupees: 380, unit: 'paratha', units: 'parathas', sours: false },
  lemon: { name: 'Nimbu', thing: 'nimbu', pack: 10, rupees: 280, unit: 'glass', units: 'glasses', sours: true },
  sabz: { name: 'Sabz chai', thing: 'qehwa', pack: 25, rupees: 400, unit: 'cup of qehwa', units: 'cups of qehwa', sours: false },
  aloo: { name: 'Potatoes and maida', thing: 'samosa', pack: 10, rupees: 520, unit: 'plate', units: 'plates', sours: false },
  qeema: { name: 'Qeema', thing: 'kabab', pack: 10, rupees: 1750, unit: 'kabab', units: 'kababs', sours: true },
  kulfi: { name: 'Kulfi', thing: 'kulfi', pack: 10, rupees: 600, unit: 'stick', units: 'sticks', sours: true },
  elaichi: { name: 'Elaichi', thing: 'elaichi', pack: 25, rupees: 50, unit: 'cup', units: 'cups', sours: false },
  adrak: { name: 'Adrak', thing: 'adrak', pack: 25, rupees: 50, unit: 'cup', units: 'cups', sours: false },
  pudina: { name: 'Pudina', thing: 'pudina', pack: 25, rupees: 50, unit: 'cup', units: 'cups', sours: false },
  dalcheeni: { name: 'Dalcheeni', thing: 'dalcheeni', pack: 25, rupees: 75, unit: 'cup', units: 'cups', sours: false },
  malai: { name: 'Malai', thing: 'malai', pack: 25, rupees: 150, unit: 'cup', units: 'cups', sours: false },
  zafran: { name: 'Zafran', thing: 'zafran', pack: 25, rupees: 300, unit: 'cup', units: 'cups', sours: false },
} as const;

/** While you are away a cousin minds the stall, brings his own milk and keeps half. */
export const AWAY = { hours: 2, most: 4, cups: 8 } as const;

/** What this road likes: [milk, patti, sugar], each 1 to 5. */
export const ROAD_LIKES = [3, 4, 3] as const;

export const PRICE = { min: 35, max: 90, step: 5, start: 50, fair: 60 } as const;

/**
 * The length of a day in the player's seconds: `first` is for the first week, then
 * `seconds` by chapter. With the electricity meter the stall stays open into the night: the day takes `lit` times as
 * long, brings `litCrowd` times the people and costs `power` rupees for the lamps and for each thing that runs on it. `hurry` is how much faster the button runs.
 */
export const DAY = {
  opens: 6, closes: 19, night: 23, evening: 18,
  // [up to this day, seconds, share of a full day's people]
  first: [[1, 120, 0.6], [3, 180, 0.7], [7, 240, 1.15], [14, 300, 1.2]] as readonly (readonly [number, number, number])[],
  seconds: [300, 390, 480],
  // a day longer than this goes by quicker on the clock, with the same people and the same money in it
  most: 420,
  lit: 1.5, litCrowd: 1.25, power: 20, hurry: 3,
} as const;

export const MORNING = {
  /** The seconds of a full early day, which crowds and stars are reckoned against. */
  seconds: 300,
  /** How many people come by wanting chai in a full day, before price and name are counted. */
  people: 46,
  /** How busy each tenth of the morning is. */
  rush: [1.15, 1.35, 1.2, 1, 0.9, 0.75, 0.75, 0.8, 0.85, 0.7],
  walkIn: 5,
  think: 1.2,
  pour: 3,
  drink: 14,
  /** Seconds a cold-water visitor spends at the matka: the steel tumbler is raised twice and set back. */
  water: 4.5,
  waterSips: [1.5, 3.0],
  waterSip: 1,
  /** When, in seconds of drinking, the glass is raised, and for how long. Nothing is said about a cup before the first. */
  sips: [2.2, 7, 11],
  sip: 1.1,
  walkOut: 5,
  /** Seconds more for someone taking an empty glass back before they may leave: they wait for a busy end to clear. */
  returnGrace: 2,
  /** Seconds more for someone who stops at Baba Karam Din's cart on the way. */
  cart: 4,
  /** How long someone waits in line before giving up. */
  patience: 24,
  /** Seconds for the runner to go to the market and bring more back. */
  fetch: 5,
  /** How many of those who come by are women, among people on their own. */
  women: 0.3,
  /** How often people come on their own, in twos and in threes. */
  party: [0.76, 0.19, 0.05],
  /** How often a cup is taken away in a flask instead of drunk at the stall. */
  takeaway: 0.22,
} as const;

/**
 * The hall upstairs. Some of those coming are one family of three to six: `share` is how often a group on the road turns
 * into one in each weather, and `hours` leans that towards the end of the day. They eat more, a second stove pours them
 * and everyone else quicker, and with this many already waiting they all go on.
 */
export const FAMILY = {
  share: { clear: 0.09, rain: 0.06, fog: 0.045, heat: 0.07, dust: 0.025 },
  hours: [0.4, 1, 1.6],
  hungry: 1.6,
  stove: 1.25,
  line: 4,
  /** How much longer than others they wait, and how much longer they sit. */
  waits: 2,
  sits: 2,
} as const;

/**
 * What a seat does for whoever drinks on it: how much happier they are with the cup, how much readier to eat something
 * with it, and how much longer they stay in the place.
 * `known`: a stall where people can sit is talked of more, so a good day may add this much more to its name for each seat.
 */
export const SEAT = { glad: 0.25, hungry: 1.3, table: 1.65, stays: 1.3, known: 0.08 } as const;

/** How many of the usual passers-by come in each weather. Cold brings people to the kettle; rain keeps most at home. */
export const WEATHER_PEOPLE = { clear: 1, fog: 1.15, rain: 0.45, heat: 0.7, dust: 0.7 } as const;

export const MOOD = {
  /** What makes a buyer happy: the cup, what it cost them, and how long they stood in line. */
  cup: 0.6,
  price: 0.25,
  wait: 0.15,
  /** How likely a buyer is to say what is wrong with the cup, and how much more likely per step off. */
  grumble: 0.18,
  grumblePerStep: 0.17,
  praise: 0.3,
  remark: 0.1,
  /** A cup made exactly as the road likes it sometimes brings a tip. */
  tipChance: 0.35,
  tip: 10,
  /** What someone may leave when you have a word with them over a good cup. */
  smallTip: 5,
  /** How often someone who walks away says why. */
  sayAway: 0.55,
  /** How much someone who walked away counts against the morning, next to someone served. */
  turnedAway: 0.5,
  /** What someone makes of a line too long to stand in: less than a cup, but they saw a stall worth waiting for. */
  longLine: 0.42,
} as const;

/**
 * What people want of the cup each kind of weather, as [milk, patti, sugar] before the town and the town's event
 * shift it. Clear is the ordinary cup; the others move each bar from it.
 */
export const WEATHER_WANTS = {
  clear: [3, 3, 3],
  rain: [4, 3, 4],
  fog: [3, 5, 3],
  heat: [2, 2, 2],
  dust: [3, 4, 3],
} as const;

/**
 * How many times the usual number the stall's things bring. Past `full` the road has mostly noticed already, and each
 * new sign adds less, so that a famous stall is busy and not buried.
 */
export const CROWD = { full: 3, past: 0.5 } as const;

/** How many times the usual come on the third morning, with the first truck convoy. */
export const FIRST_BIG_DAY = 1.75;

export const NAME = {
  /** A new stall is not known to anyone. */
  start: 0,
  /** The most stars one morning can add or take while nobody knows the stall yet. */
  mostPerMorning: 0.1,
  /** How pleased people must be, 0 to 1, before a day adds anything to a name, and for it to add all it can. */
  poorDay: 0.5,
  fineDay: 0.85,
  /** How fast a name moves towards what people thought of the morning. */
  pace: 0.16,
  /** Above this many stars a name is well known already, and each good day adds only this share of what it would. */
  known: 3,
  slows: 0.3,
} as const;

/** Old SWELL-style rising cap on stars gained in one morning: until this many cups served, no more than this. */
export const SWELL = [[150, 0.1], [400, 0.15]] as const;

export const START_CASH = 1500;
