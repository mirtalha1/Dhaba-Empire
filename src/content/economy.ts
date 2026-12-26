// Every number that decides money, pace and how many people come. Nothing else in the game holds one.

/** What is kept on the shelf. A cup uses as many steps of each as its recipe says. */
export const GOODS = {
  milk: { name: 'Doodh (milk)', step: 20, unit: 'ml', pack: 25, rupees: 100, swing: [0.9, 1.15] },
  patti: { name: 'Patti (tea)', step: 1, unit: 'g', pack: 50, rupees: 100, swing: [0.9, 1.1] },
  sugar: { name: 'Cheeni (sugar)', step: 6.25, unit: 'g', pack: 40, rupees: 40, swing: [0.85, 1.25] },
  // sweetens in place of cheeni, the same weight for the same sweetness, at twice the money
  gur: { name: 'Gur (jaggery)', step: 6.25, unit: 'g', pack: 40, rupees: 80, swing: [0.85, 1.25] },
} as const;

/** Gas for one cup, paid out of the takings. */
export const GAS = 5;

/** The shelf of a brand new stall, in steps: enough for a few cups, not for a whole morning. */
export const FIRST_SHELF = { milk: 50, patti: 50, sugar: 80, gur: 0 } as const;

/** What share of the milk left over has turned by the next morning. */
export const SOURS = 0.5;

/** The neighbour's wire, before you have a meter: Rs `each` a day for every thing on it, and it carries `holds`. */
export const WIRE = { each: 50, holds: 2 } as const;
/** What a fridge and a deep freezer hold overnight, in litres, and how much of that one serving of each takes. */
export const COLD = { small: 10, big: 30, of: { dahi: 0.25, qeema: 0.15, kulfi: 0.1, lemon: 0.1 } } as const;
/** Blocks of ice a deep freezer makes for the matka each night. */
export const FREEZER_ICE = 2;

/** When the money will not stretch to this many cups, the shopkeeper lends the rest. */
export const UDHAAR_CUPS = 10;

/**
 * Small things for the stall, a new one on offer each morning, each priced so that a day's takings cover it.
 * `day` is the first morning it is offered. The rest says what it does: more people stopping (a share), longer
 * patience in the line (seconds), more tips (added chance), a quicker pour (seconds it takes), less milk turning
 * (the share that still does), less gas a cup (rupees), and buyers who add a rusk (chance).
 */
/** The tarpaulin: the share of rain's and dust's stay-aways it wins back, up to `full`, and what its shade is worth in heat. */
export const TARP = { full: 1.02, back: 0.75, shade: 1.12 } as const;

export const THINGS = [
  { id: 'garland', day: 1, rupees: 150, name: 'Genda garland', does: 'Marigolds along the table. A few more people stop.', more: 1.03 },
  { id: 'rusks', day: 2, rupees: 350, name: 'Jar of cake rusk', does: 'Some buyers take one with their chai. It comes full, and the market sells more.', rusk: 0.25 },
  { id: 'packets', day: 2, rupees: 300, name: 'Strips of nimko and biscuits', does: 'Hung up as at any khokha. Some buyers take a packet with their chai, and packets never spoil. It comes with 12.', snacks: 1 },
  { id: 'slate', day: 3, rupees: 500, name: 'Price slate', does: 'People see the price as they come up, so more stop.', more: 1.05 },
  { id: 'matka', day: 4, rupees: 400, name: 'Matka of cool water', does: 'A free drink of water, so people wait longer in the line. On hot days you can buy ice for it.', patience: 6 },
  { id: 'sacking', day: 5, rupees: 500, name: 'Wet sacking for the milk', does: 'Keeps the can cool, so less of the milk left over turns.', sours: 0.3 },
  { id: 'radio', day: 6, rupees: 700, name: 'Radio', does: 'Old film songs and the news. People tip more often.', tip: 0.1 },
  { id: 'board', day: 7, rupees: 900, name: 'CHAI signboard', does: 'Read from far up the road, so more people stop.', more: 1.06 },
  { id: 'gulab', day: 8, rupees: 300, name: 'Gulab in a painted pot', does: 'A rose by the table. A few more people stop.', more: 1.02 },
  { id: 'kettle', day: 9, rupees: 1200, name: 'Brass kettle', does: 'Pours quicker, so the line moves faster.', pour: 2.5 },
  { id: 'burner', day: 10, rupees: 900, name: 'Better burner', does: 'Each cup costs Rs 2 less in gas.', gas: 2 },
  { id: 'jhandi', day: 11, rupees: 600, name: 'Jhandiyan', does: 'Paper flags on a string, bright from the road. More people stop.', more: 1.03 },
  { id: 'paint', day: 12, rupees: 1000, name: 'Truck paint for the table', does: 'Painted the way the trucks are. More people stop, and some tip.', more: 1.02, tip: 0.05 },
  { id: 'elaichi', day: 13, rupees: 300, name: 'Jar of elaichi', does: 'Cardamom for the pot, if you choose it. A little better on any day.' },
  { id: 'adrak', day: 14, rupees: 500, name: 'Basket of adrak', does: 'Ginger for the pot. It warms people up in fog and rain.' },
  { id: 'gur', day: 15, rupees: 800, name: 'Lump of gur', does: 'Jaggery to sweeten with, in place of cheeni. Best on foggy mornings, and it costs twice as much. Comes with 500 g.' },
  { id: 'charpai', day: 16, rupees: 2000, name: 'A charpai', does: 'People sit down to drink. More stop, and some tip for the rest. Stood up out of the wet when it rains, unless a tarpaulin is over it.', more: 1.06, tip: 0.04 },
  { id: 'chhappar', day: 17, rupees: 2500, name: 'Thatch roof on four posts', does: 'Far fewer people stay away when it rains.', rain: 0.9 },
  { id: 'nasreen', day: 18, rupees: 1500, name: 'Nasreen Apa and her karahi', does: 'She fries pakoray beside you for Rs 200 a day. They sell best in rain and fog.', pakora: 1, more: 1.03 },
  { id: 'laltain', day: 19, rupees: 900, name: 'A laltain on a stick', does: 'Lit before sunrise, so the early ones see you. More stop.', more: 1.03 },
  { id: 'charpai2', day: 20, rupees: 1500, name: 'A second charpai', does: 'Room for two more to sit, and more stop.', more: 1.05, tip: 0.04 },
  { id: 'tarp', day: 21, rupees: 2200, name: 'A tarpaulin over the charpais', does: 'Stretched on two bamboos. People stay seated under it in the rain, and fewer stay away in rain, dust or heat.', needs: 'charpai' },
  { id: 'dari', day: 21, rupees: 600, name: 'A striped dari', does: 'Spread in front of the table, off the dust. People tip for it.', tip: 0.04 },
  { id: 'tin', day: 22, rupees: 8000, name: 'Tin roof', does: 'Tin sheets in place of the thatch, worth saving for. Nothing drips, and more people stop.', rain: 1, more: 1.05 },
  { id: 'tawa', day: 8, rupees: 1400, name: 'A tawa for parathas', does: 'Hot parathas for those who came out without breakfast. It comes with atta for 10.', serves: 'paratha' },
  { id: 'nimbu', day: 13, rupees: 600, name: 'Nimbu and a jug', does: 'Nimbu pani for hot and dusty days. Lemons go soft if they are left over.', serves: 'nimbu' },
  { id: 'qehwa', day: 19, rupees: 1100, name: 'A pot for Peshawari qehwa', does: 'Green tea with elaichi, for foggy mornings, rain and weddings.', serves: 'qehwa' },
  { id: 'samosa', day: 22, rupees: 2500, name: 'A second karahi, for samose', does: 'Nasreen Apa fills and fries potato samose too.', serves: 'samosa', needs: 'nasreen' },
  { id: 'mitthu', day: 23, rupees: 800, name: 'Mitthu in a cage', does: 'A green parrot who has learned to say chai. People stop to hear him.', more: 1.04, needs: 'roof' },
  { id: 'parandi', day: 24, rupees: 300, name: 'Parandi tassels', does: 'Bright tassels along the eaves. A few more stop.', more: 1.02, needs: 'roof' },
  { id: 'ghari', day: 25, rupees: 400, name: 'An old clock', does: 'People with a bus to catch can see they have time, and wait longer.', patience: 4, needs: 'roof' },
  { id: 'plant', day: 26, rupees: 500, name: 'Money plant in a bottle', does: 'For barkat, as everyone says. People tip for it.', tip: 0.03, needs: 'roof' },
  { id: 'diya', day: 27, rupees: 400, name: 'Clay lamps', does: 'Little lamps along the front, lit at dusk. It looks cared for, and people tip.', tip: 0.02 },
  { id: 'pudina', day: 28, rupees: 500, name: 'A bunch of pudina', does: 'Mint for the pot. It is what people want in the heat.' },
  { id: 'bulbs', day: 29, rupees: 1200, name: 'Coloured bulbs', does: 'A string of bulbs along the roof. Seen from far off, especially at night. It runs off a wire.', more: 1.04, needs: 'roof' },
  { id: 'aina', day: 30, rupees: 700, name: 'A truck-art mirror', does: 'For a man to set his turban, or a woman her dupatta. A few more stop.', more: 1.03, needs: 'roof' },
  { id: 'lassi', day: 31, rupees: 2000, name: 'A lassi matka and dahi', does: 'Lassi for the hot days: fewer people stay away, and many take a glass.', lassi: 1 },
  // the second part of the climb: `after` is how many mornings into the chapter it comes on offer
  { id: 'bashir', ch: 2, after: 0, rupees: 3000, name: 'Hire Bashir Chacha', does: 'An old chai ustaad. He pours faster than anyone, for Rs 300 a day.', pour: 1.1, more: 1.05, wage: 300 },
  { id: 'dalcheeni', ch: 2, after: 1, rupees: 2500, name: 'Sticks of dalcheeni', does: 'Cinnamon for the pot. Best when there is a chill.' },
  { id: 'pakka', ch: 2, after: 2, rupees: 15000, name: 'A brick room behind the stall', does: 'Walls, shelves and your own painted front. The khokha becomes a dhaba.', more: 1.1, patience: 6, rain: 1 },
  { id: 'signboard', ch: 2, after: 4, rupees: 6000, name: 'A truck-art signboard', does: 'Peacocks and your name, made to be read from a moving bus.', more: 1.1, needs: 'pakka' },
  { id: 'malai', ch: 2, after: 5, rupees: 4000, name: 'A pan of malai', does: 'A spoon of cream on top of the cup, over whatever is in the pot. Rich, but heavy in the heat.' },
  { id: 'guddu', ch: 2, after: 6, rupees: 4000, name: 'Hire Guddu', does: 'A quick boy to carry the glasses round. People wait happily and tip more, for Rs 250 a day.', more: 1.04, patience: 8, tip: 0.04, wage: 250 },
  { id: 'samovar', ch: 2, after: 9, rupees: 7000, name: 'A samovar', does: 'Pink Kashmiri chai with cream and nuts, for cold mornings and weddings.', kashmiri: 1, needs: 'pakka' },
  { id: 'tv', ch: 2, after: 12, rupees: 9000, name: 'A TV', does: 'For cricket and the news. People stop, and stay. It runs off a wire.', more: 1.06, patience: 4, needs: 'pakka' },
  { id: 'store', ch: 2, after: 15, rupees: 6000, name: 'A pantry', does: 'Room to buy wholesale: doodh, patti and cheeni cost a tenth less.', cheaper: 0.1, needs: 'pakka' },
  { id: 'tandoor', ch: 2, after: 18, rupees: 20000, name: 'A clay tandoor', does: 'Hot naan from your own oven. The smell does half the selling.', naan: 1, more: 1.02, needs: 'pakka' },
  { id: 'meter', ch: 2, after: 21, rupees: 10000, name: 'An electricity meter', does: 'Your own line and lamps over the yard, so you stay open till eleven at night. The bill is Rs 150 a day.', more: 1.04, needs: 'pakka' },
  { id: 'fridge', ch: 2, after: 24, rupees: 14000, name: 'A fridge', does: 'Keeps 10 litres of milk, or that much of anything cold, fresh overnight. It runs off a wire.', sours: 0, needs: 'pakka' },
  { id: 'freezer', ch: 2, after: 27, rupees: 8000, name: 'A deep freezer', does: 'Holds three times as much as the fridge, and makes two blocks of ice for the matka every night.', needs: 'fridge' },
  // training the hands: each has two steps, and a bigger wage with each
  { id: 'nasreen2', ch: 2, after: 16, rupees: 7500, name: 'A bigger karahi for Nasreen Apa', does: 'The smell carries further and more people stop, for Rs 100 more a day.', more: 1.04, wage: 100, needs: 'nasreen' },
  { id: 'bashir2', ch: 2, after: 18, rupees: 6000, name: 'A second kettle for Bashir Chacha', does: 'He keeps two on the boil and pours quicker, for Rs 150 more a day.', pour: 0.9, more: 1.03, wage: 150, needs: 'bashir' },
  { id: 'guddu2', ch: 2, after: 20, rupees: 6000, name: 'A proper tray for Guddu', does: 'Eight glasses at once. More people stop, wait longer and tip, for Rs 100 more a day.', more: 1.04, patience: 4, tip: 0.03, wage: 100, needs: 'guddu' },
  { id: 'kabab', ch: 2, after: 8, rupees: 5000, name: 'A flat pan for chapli kabab', does: 'Peshawar style, big as a plate, and the priciest thing on the road. Meat does not keep without a fridge.', serves: 'kabab', needs: 'nasreen' },
  { id: 'kulfi', ch: 2, after: 11, rupees: 4500, name: 'A matka of kulfi', does: 'Milk cooked down and frozen on a stick, for hot days. It melts overnight without a fridge.', serves: 'kulfi' },
  // and the third
  { id: 'hall', ch: 3, after: 0, rupees: 40000, name: 'A family hall upstairs', does: 'Families of three to six go up to sit, mostly later in the day, and order more food. A second stove pours quicker.', more: 1.1, tip: 0.03, patience: 6, families: true, needs: 'pakka' },
  { id: 'zafran', ch: 3, after: 2, rupees: 12000, name: 'A tin of zafran', does: 'Saffron for the pot. Costly, and welcome on any day.' },
  { id: 'nasreen3', ch: 3, after: 4, rupees: 15000, name: 'A kitchen of her own for Nasreen Apa', does: 'The bazaar comes for her cooking, for Rs 200 more a day.', more: 1.05, wage: 200, needs: 'nasreen2' },
  { id: 'bashir3', ch: 3, after: 7, rupees: 14000, name: 'The big samovar kettle for Bashir Chacha', does: 'The fastest hands on the GT Road, for Rs 200 more a day.', pour: 0.75, more: 1.04, wage: 200, needs: 'bashir2' },
  { id: 'guddu3', ch: 3, after: 8, rupees: 12000, name: 'A uniform and a whistle for Guddu', does: 'A head waiter now. More stop and tips are the best yet, for Rs 200 more a day.', more: 1.05, patience: 4, tip: 0.04, wage: 200, needs: 'guddu2' },
  { id: 'parking', ch: 3, after: 3, rupees: 25000, name: 'Truck parking', does: 'A place to pull in. The convoys have noticed.', more: 1.08 },
  { id: 'billboard', ch: 3, after: 6, rupees: 15000, name: 'A board up the road', does: 'Two miles before they reach you, they are already thinking of chai.', more: 1.05 },
  { id: 'mural', ch: 3, after: 9, rupees: 12000, name: 'A peacock on the wall', does: 'Ustaad work, and worth a photograph. People tip for it.', tip: 0.04, needs: 'pakka' },
  { id: 'generator', ch: 3, after: 12, rupees: 18000, name: 'A generator', does: 'When the light goes, yours stays. Nobody leaves in the dark.', patience: 6, more: 1.03, needs: 'pakka' },
] as const;

/**
 * Pakoray: what a plate is sold for, how many buyers of chai take one in each
 * weather, and what Nasreen Apa is paid for a day.
 */
export const PAKORA = { price: 80, odds: { clear: 0.18, fog: 0.3, rain: 0.5, heat: 0.06, dust: 0.12 }, wage: 200 } as const;

/** What is made beside the chai besides those: what each sells for, and how many buyers of chai take one in each weather. */
export const FOOD = {
  paratha: { price: 70, odds: { clear: 0.16, fog: 0.24, rain: 0.2, heat: 0.1, dust: 0.14 } },
  samosa: { price: 70, odds: { clear: 0.18, fog: 0.18, rain: 0.2, heat: 0.08, dust: 0.14 } },
  kabab: { price: 240, odds: { clear: 0.07, fog: 0.1, rain: 0.08, heat: 0.04, dust: 0.08 } },
  nimbu: { price: 50, odds: { clear: 0.06, fog: 0, rain: 0, heat: 0.35, dust: 0.18 } },
  qehwa: { price: 60, odds: { clear: 0.06, fog: 0.2, rain: 0.14, heat: 0, dust: 0.08 } },
  kulfi: { price: 120, odds: { clear: 0.1, fog: 0.02, rain: 0.03, heat: 0.3, dust: 0.15 } },
} as const;

/** Nobody eats everything: the most that the chance of a plate, or of a second drink, comes to for one buyer. */
export const APPETITE = { plate: 0.55, drink: 0.65 } as const;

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
export const LASSI = { price: 90, odds: { clear: 0.1, fog: 0, rain: 0, heat: 0.6, dust: 0.25 } } as const;

/** Pink chai from the samovar and naan from the tandoor: what is made on each, and how many buyers of chai take one. */
export const KASHMIRI = { price: 100, odds: { clear: 0.14, fog: 0.35, rain: 0.25, heat: 0, dust: 0.05 } } as const;
export const NAAN = { price: 60, odds: { clear: 0.22, fog: 0.26, rain: 0.24, heat: 0.14, dust: 0.14 } } as const;

/**
 * Ice for the matka, on a hot morning with no lassi to sell. A block keeps water cold for `cups` of those who would
 * have walked on in the heat. Sent for while the stall is open it costs `later` times as much. It all melts by night.
 */
export const ICE = { cups: 8, rupees: 100, later: 1.5, most: 8 } as const;

/** A rusk is sold for this. */
export const RUSK = { price: 15 } as const;

/** A packet off the strips is sold for this, its price printed on it, and this share of buyers take one. */
export const SNACK = { price: 30, odds: { clear: 0.26, rain: 0.3, fog: 0.26, heat: 0.18, dust: 0.2 } } as const;

/**
 * What the things on the stall are filled with. A thing comes filled with one pack; after that it is bought at the
 * market, so many servings at a time. `thing` is what it fills, and `sours` marks what goes off overnight as milk does.
 */
export const EXTRAS = {
  rusk: { name: 'Cake rusk', thing: 'rusks', pack: 10, rupees: 80, unit: 'rusk', units: 'rusks', sours: false },
  packet: { name: 'Snack packets', thing: 'packets', pack: 12, rupees: 216, unit: 'packet', units: 'packets', sours: false },
  besan: { name: 'Besan and oil', thing: 'nasreen', pack: 10, rupees: 350, unit: 'plate', units: 'plates', sours: false },
  dahi: { name: 'Dahi', thing: 'lassi', pack: 10, rupees: 400, unit: 'glass', units: 'glasses', sours: true },
  mewa: { name: 'Cream and nuts', thing: 'samovar', pack: 10, rupees: 200, unit: 'cup of pink chai', units: 'cups of pink chai', sours: false },
  atta: { name: 'Atta', thing: 'tandoor', pack: 10, rupees: 150, unit: 'naan', units: 'naan', sours: false },
  ghee: { name: 'Atta and ghee', thing: 'tawa', pack: 10, rupees: 250, unit: 'paratha', units: 'parathas', sours: false },
  lemon: { name: 'Nimbu', thing: 'nimbu', pack: 10, rupees: 200, unit: 'glass', units: 'glasses', sours: true },
  sabz: { name: 'Sabz chai', thing: 'qehwa', pack: 25, rupees: 250, unit: 'cup of qehwa', units: 'cups of qehwa', sours: false },
  aloo: { name: 'Potatoes and maida', thing: 'samosa', pack: 10, rupees: 300, unit: 'plate', units: 'plates', sours: false },
  qeema: { name: 'Qeema', thing: 'kabab', pack: 10, rupees: 1400, unit: 'kabab', units: 'kababs', sours: true },
  kulfi: { name: 'Kulfi', thing: 'kulfi', pack: 10, rupees: 500, unit: 'stick', units: 'sticks', sours: true },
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
 * long, brings `litCrowd` times the people and costs `power` rupees. `hurry` is how much faster the button runs.
 */
export const DAY = {
  opens: 6, closes: 19, night: 23, evening: 18,
  // [up to this day, seconds, share of a full day's people]
  first: [[1, 120, 0.6], [3, 180, 0.7], [7, 240, 0.85]] as readonly (readonly [number, number, number])[],
  seconds: [300, 390, 480],
  lit: 1.5, litCrowd: 1.25, power: 150, hurry: 3,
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
  /** When, in seconds of drinking, the glass is raised, and for how long. Nothing is said about a cup before the first. */
  sips: [2.2, 7, 11],
  sip: 1.1,
  walkOut: 5,
  /** How long someone waits in line before giving up. */
  patience: 24,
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

/** How many of the usual passers-by come in each weather. Cold brings people to the kettle, rain keeps them moving. */
export const WEATHER_PEOPLE = { clear: 1, fog: 1.15, rain: 0.7, heat: 0.7, dust: 0.7 } as const;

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
} as const;

export const NAME = {
  /** A new stall is not known to anyone. */
  start: 0,
  /** The most stars one morning can add or take while nobody knows the stall yet. */
  mostPerMorning: 0.1,
  /** How fast a name moves towards what people thought of the morning. */
  pace: 0.16,
} as const;

export const START_CASH = 1500;
