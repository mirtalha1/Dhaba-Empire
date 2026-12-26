// The town's own days: now and then a morning is not like the others, and asks for a different cup or plan.

/**
 * `people` and `fair` are how much busier the road is and what a cup seems worth. `likes` is how far everyone's
 * taste in milk, patti and sugar moves that day. `slow` is how much longer a pour takes, and `goods` what the
 * market does to its prices. `helps` names a thing on the stall that makes more of the day.
 */
export const EVENTS = [
  { id: 'cricket', name: 'Cricket match', hint: 'Pakistan is playing. It fills up as the match goes on, and they like it sweeter.', people: 1.3, fair: 1.05, tips: 0.05, likes: [0, 0, 1], slow: 1, goods: 1, road: false, late: true,
    helps: [{ thing: 'radio', people: 1.08, text: 'Your radio will hold more of them.' }, { thing: 'tv', people: 1.2, text: 'Your TV will pull a far bigger crowd.' }] },
  { id: 'convoy', name: 'Truck convoy', hint: 'Truckers are coming through all morning. They like it stronger and sweeter.', people: 1.3, fair: 1.05, tips: 0, likes: [0, 1, 1], slow: 1, goods: 1, road: true, late: false,
    helps: [{ thing: 'parking', people: 1.2, text: 'With room to park, many more will pull in.' }] },
  { id: 'shaadi', name: 'Shaadi next door', hint: 'Wedding guests pay more without a murmur, and like extra milk.', people: 1.2, fair: 1.15, tips: 0.15, likes: [1, 0, 0], slow: 1, goods: 1, road: false, late: false,
    helps: [] },
  { id: 'bijli', name: 'Load-shedding', hint: 'No power for hours. Everything takes longer, and a few more stop to get out of their dark houses.', people: 1.1, fair: 1, tips: 0, likes: [0, 0, 0], slow: 1.35, goods: 1, road: false, late: false,
    helps: [{ thing: 'generator', people: 1.1, text: 'Your generator keeps you quick, and lit.' }] },
  { id: 'petrol', name: 'Petrol price jump', hint: 'Less traffic, everyone is counting rupees, and the market has put its prices up.', people: 0.8, fair: 0.9, tips: 0, likes: [0, 0, 0], slow: 1, goods: 1.12, road: false, late: false,
    helps: [] },
] as const;

/** How busy each tenth of a morning is when a match is on: more as it goes. */
export const MATCH_RUSH = [0.6, 0.7, 0.7, 0.8, 0.9, 1, 1.2, 1.5, 1.7, 1.8] as const;
