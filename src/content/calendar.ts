// The year: six seasons of a week each, starting in autumn, and five festivals.

export const SEASON_DAYS = 7;

/**
 * `weather` is how often each kind of morning comes, in shares of one. `crop` is what stands in the fields.
 * `clear` is what a clear morning is like at that time of year.
 */
export const SEASONS = [
  { id: 'khizan', name: 'Khizan', english: 'autumn', crop: 'stubble', weather: { clear: 0.6, rain: 0.1, fog: 0.15, heat: 0.15 }, clear: 'A mild autumn morning.' },
  { id: 'sardi', name: 'Sardi', english: 'winter', crop: 'mustard', weather: { clear: 0.55, fog: 0.3, rain: 0.15 }, clear: 'A cold, clear morning on the GT Road.' },
  { id: 'basant', name: 'Basant', english: 'late winter', crop: 'mustard', weather: { clear: 0.65, fog: 0.15, rain: 0.2 }, clear: 'The mustard is out and the air is soft.' },
  { id: 'bahar', name: 'Bahar', english: 'spring', crop: 'wheat', weather: { clear: 0.6, rain: 0.15, dust: 0.25 }, clear: 'A warm, bright spring morning.' },
  { id: 'garmi', name: 'Garmi', english: 'summer', crop: 'gold', weather: { heat: 0.65, clear: 0.15, dust: 0.2 }, clear: 'A summer morning, not yet hot.' },
  { id: 'barsaat', name: 'Barsaat', english: 'the rains', crop: 'paddy', weather: { rain: 0.5, clear: 0.2, heat: 0.3 }, clear: 'The rains have washed the road clean.' },
] as const;

/**
 * `days` is how long it lasts. `people` and `tips` are how much busier and
 * freer with money the road is. `prep` is the one thing that can be made ready for it each day, if there is one: what it costs, how
 * many buyers of chai take one, and what is made on each.
 */
export const FESTIVALS = [
  { id: 'basant', days: 2, name: 'Basant', intro: 'Kites over every roof, and the whole road is out.', people: 1.35, tips: 0.1, prep: { name: 'A bundle of kites to sell', row: 'Kites', cost: 600, odds: 0.35, gain: 60 } },
  { id: 'ramzan', days: 7, name: 'Ramzan', intro: 'Everyone is fasting, so the stall opens at sunset, for iftar.', people: 1, tips: 0.1, prep: { name: 'Iftari plates of khajoor and chaat', row: 'Iftari', cost: 500, odds: 0.5, gain: 40 } },
  { id: 'eid', days: 3, name: 'Choti Eid', intro: 'Eid Mubarak! New clothes, full pockets and open hands.', people: 1.25, tips: 0.25, prep: { name: 'A pot of sewaiyan', row: 'Sewaiyan', cost: 600, odds: 0.45, gain: 45 } },
  { id: 'azadi', days: 1, name: '14 August', intro: 'Green and white all the way down the road.', people: 1.3, tips: 0.1, prep: null },
  { id: 'azha', days: 3, name: 'Bari Eid', intro: 'Eid Mubarak! Meat on every stove and guests on every road.', people: 1.15, tips: 0.2, prep: { name: 'Tikka over the coals', row: 'Tikka', cost: 900, odds: 0.35, gain: 75 } },
] as const;

/**
 * The moon's year is shorter than the farmer's, so Ramzan comes a week earlier in it each time round: first on
 * morning `first`, and again every `moon`. Its last night is Chand raat, and the rest are counted from its first morning.
 */
export const MOON = { first: 22, moon: 35, eid: 7, mandi: 11, azha: 14 } as const;
/** Three days of the bakra mandi on the open ground, before Bari Eid. */
export const MANDI_DAYS = 3;
/** Morning of the year on which the flags go up. */
export const AZADI = 39;
/** Basant is the weekend that ends its season, or the nearest one that the moon has left free. */
export const KITES = { from: 20, move: [0, -7, 7, -14, 14] } as const;

/** How busy each tenth of an evening in Ramzan is: the rush at iftar, a lull for prayers, and on into the night. */
export const IFTAR_RUSH = [2.2, 1.9, 0.9, 0.5, 0.8, 1.1, 1.2, 1, 0.8, 0.6] as const;
