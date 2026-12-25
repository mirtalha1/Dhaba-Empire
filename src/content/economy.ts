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

/** A thing to save for: a black slate with the price chalked on it. */
export const SLATE = { rupees: 2500, day: 3, more: 1.05 } as const;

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
export const WEATHER_PEOPLE = { clear: 1, fog: 1.15, rain: 0.7 } as const;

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
