// Every number that decides money, pace and how many people come. Nothing else in the game holds one.

export const CUP = {
  // what one step of each costs for one cup, in rupees (from today's bazaar prices)
  milk: 4,
  patti: 2,
  sugar: 1,
  gas: 5,
} as const;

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
  walkOut: 5,
  /** How long someone waits in line before giving up. */
  patience: 24,
  /** How many men can stand by the stall with a glass. There is nowhere to sit yet. */
  standingPlaces: 4,
  queuePlaces: 4,
  /** How many women can wait at their own end of the counter. They take their chai with them. */
  apartPlaces: 3,
  /** How many of those who come by are women. */
  women: 0.3,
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
