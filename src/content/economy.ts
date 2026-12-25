// Every number that decides money, pace and how many people come. Nothing else in the game holds one.

/** What is kept on the shelf. A cup uses as many steps of each as its recipe says. */
export const GOODS = {
  milk: { name: 'Doodh (milk)', step: 20, unit: 'ml', pack: 25, rupees: 100, swing: [0.9, 1.15] },
  patti: { name: 'Patti (tea)', step: 1, unit: 'g', pack: 50, rupees: 100, swing: [0.9, 1.1] },
  sugar: { name: 'Cheeni (sugar)', step: 6.25, unit: 'g', pack: 40, rupees: 40, swing: [0.85, 1.25] },
} as const;

/** Gas for one cup, paid out of the takings. */
export const GAS = 5;

/** The shelf of a brand new stall, in steps: enough for a few cups, not for a whole morning. */
export const FIRST_SHELF = { milk: 50, patti: 50, sugar: 80 } as const;

/** What share of the milk left over has turned by the next morning. */
export const SOURS = 0.5;

/** When the money will not stretch to this many cups, the shopkeeper lends the rest. */
export const UDHAAR_CUPS = 10;

/**
 * Small things for the stall, a new one on offer each morning, each priced so that a day's takings cover it.
 * `day` is the first morning it is offered. The rest says what it does: more people stopping (a share), longer
 * patience in the line (seconds), more tips (added chance), a quicker pour (seconds it takes), less milk turning
 * (the share that still does), less gas a cup (rupees), and buyers who add a rusk (chance).
 */
export const THINGS = [
  { id: 'garland', day: 1, rupees: 150, name: 'Genda garland', does: 'Marigolds along the table. A few more people stop.', more: 1.03 },
  { id: 'rusks', day: 2, rupees: 350, name: 'Jar of cake rusk', does: 'Some buyers take one with their chai, and you keep the difference.', rusk: 0.25 },
  { id: 'slate', day: 3, rupees: 500, name: 'Price slate', does: 'People see the price as they come up, so more stop.', more: 1.05 },
  { id: 'matka', day: 4, rupees: 400, name: 'Matka of cool water', does: 'A free drink of water, so people wait longer in the line.', patience: 6 },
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
  { id: 'gur', day: 15, rupees: 800, name: 'Lump of gur', does: 'Jaggery for the pot. Best on foggy mornings, and it costs more a cup.' },
  { id: 'charpai', day: 16, rupees: 2000, name: 'A charpai', does: 'People sit down to drink. More stop, and some tip for the rest.', more: 1.06, tip: 0.04 },
  { id: 'chhappar', day: 17, rupees: 2500, name: 'Thatch roof on four posts', does: 'Far fewer people stay away when it rains.', rain: 0.9 },
  { id: 'nasreen', day: 18, rupees: 1500, name: 'Nasreen Apa and her karahi', does: 'She fries pakoray beside you for Rs 200 a morning. They sell best in rain and fog.', pakora: 1, more: 1.03 },
  { id: 'laltain', day: 19, rupees: 900, name: 'A laltain on a stick', does: 'Lit before sunrise, so the early ones see you. More stop.', more: 1.03 },
  { id: 'charpai2', day: 20, rupees: 1500, name: 'A second charpai', does: 'Room for two more to sit, and more stop.', more: 1.05, tip: 0.04 },
  { id: 'dari', day: 21, rupees: 600, name: 'A striped dari', does: 'Spread in front of the table, off the dust. People tip for it.', tip: 0.04 },
  { id: 'tin', day: 22, rupees: 8000, name: 'Tin roof', does: 'Tin sheets in place of the thatch, worth saving for. Nothing drips, and more people stop.', rain: 1, more: 1.05 },
  { id: 'mitthu', day: 23, rupees: 800, name: 'Mitthu in a cage', does: 'A green parrot who has learned to say chai. People stop to hear him.', more: 1.04, needs: 'roof' },
  { id: 'parandi', day: 24, rupees: 300, name: 'Parandi tassels', does: 'Bright tassels along the eaves. A few more stop.', more: 1.02, needs: 'roof' },
  { id: 'ghari', day: 25, rupees: 400, name: 'An old clock', does: 'People with a bus to catch can see they have time, and wait longer.', patience: 4, needs: 'roof' },
  { id: 'plant', day: 26, rupees: 500, name: 'Money plant in a bottle', does: 'For barkat, as everyone says. People tip for it.', tip: 0.03, needs: 'roof' },
  { id: 'diya', day: 27, rupees: 400, name: 'Clay lamps', does: 'Little lamps along the front, lit at dusk. It looks cared for, and people tip.', tip: 0.02 },
  { id: 'pudina', day: 28, rupees: 500, name: 'A bunch of pudina', does: 'Mint for the pot. It is what people want in the heat.' },
  { id: 'bulbs', day: 29, rupees: 1200, name: 'Coloured bulbs', does: 'A string of bulbs along the roof. Seen from far off, above all at night.', more: 1.04, needs: 'roof' },
  { id: 'aina', day: 30, rupees: 700, name: 'A truck-art mirror', does: 'For a man to set his turban, or a woman her dupatta. A few more stop.', more: 1.03, needs: 'roof' },
  { id: 'lassi', day: 31, rupees: 2000, name: 'A lassi matka and dahi', does: 'Lassi for the hot days: fewer people stay away, and many take a glass.', lassi: 1 },
] as const;

/**
 * Pakoray: what a plate is sold for, what the besan and oil in it cost, how many buyers of chai take one in each
 * weather, and what Nasreen Apa is paid for a morning.
 */
export const PAKORA = { price: 80, cost: 35, odds: { clear: 0.18, fog: 0.3, rain: 0.5, heat: 0.06, dust: 0.12 }, wage: 200 } as const;

/**
 * What can go in the pot, one at a time. `cup` is what it adds to the cost of a cup. `love` is how much more the cup
 * is worth to people in each weather: more of them pay the price, and they go away happier.
 */
export const SPICES = {
  elaichi: { name: 'Elaichi', cup: 2, love: { clear: 0.07, fog: 0.05, rain: 0.05, heat: 0.04, dust: 0.05 } },
  adrak: { name: 'Adrak', cup: 2, love: { clear: 0.02, fog: 0.11, rain: 0.13, heat: -0.08, dust: 0.05 } },
  gur: { name: 'Gur', cup: 4, love: { clear: 0.02, fog: 0.16, rain: 0.07, heat: -0.07, dust: 0.03 } },
  pudina: { name: 'Pudina', cup: 2, love: { clear: 0.04, fog: -0.05, rain: -0.04, heat: 0.15, dust: 0.08 } },
} as const;

/** A glass of lassi: what it sells for, what the dahi and sugar in it cost, and how many buyers take one too. */
export const LASSI = { price: 90, cost: 40, odds: { clear: 0.1, fog: 0, rain: 0, heat: 0.6, dust: 0.25 } } as const;

/** A rusk is sold for this and costs this from the baker. */
export const RUSK = { price: 15, cost: 8 } as const;

/** While you are away a cousin minds the stall, brings his own milk and keeps half. */
export const AWAY = { hours: 2, most: 4, cups: 8 } as const;

/** What this road likes: [milk, patti, sugar], each 1 to 5. */
export const ROAD_LIKES = [3, 4, 3] as const;

export const PRICE = { min: 35, max: 90, step: 5, start: 50, fair: 60 } as const;

export const MORNING = {
  /** Length of the morning in seconds. Five minutes is the shortest day Mir wants. */
  seconds: 300,
  /** How many people come by wanting chai, before price and name are counted. */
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
