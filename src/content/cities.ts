// The towns a stall can stand in. Each has its own taste, its own prices and its own hours of the rush.
export const TOWNS = {
  lalamusa: { name: 'Lalamusa', place: 'the GT Road', likes: [3, 4, 3], fair: 1, goods: 1, crowd: 1, evening: false, rush: [1.15, 1.35, 1.2, 1, 0.9, 0.75, 0.75, 0.8, 0.85, 0.7] },
  shahdara: { name: 'Shahdara', place: 'where the GT Road enters Lahore', is: 'Drivers and men on their way to work. They want it strong and they want it early.', likes: [3, 5, 4], fair: 1.2, goods: 1.12, crowd: 1.2, evening: false, rush: [1.8, 1.7, 1.3, 0.9, 0.7, 0.6, 0.6, 0.8, 0.9, 0.7] },
  anarkali: { name: 'Anarkali', place: 'the old bazaar', is: 'Shoppers and students all day. Milky and sweet is how they like it.', likes: [4, 3, 4], fair: 1.3, goods: 1.18, crowd: 1.3, evening: false, rush: [0.6, 0.8, 1, 1.2, 1.4, 1.4, 1.2, 1.1, 0.8, 0.5] },
  lakshmi: { name: 'Lakshmi Chowk', place: 'among the cinemas', is: 'Lights and karahi until late. The stall opens in the evening.', likes: [4, 4, 4], fair: 1.25, goods: 1.15, crowd: 1.25, evening: true, rush: [0.7, 0.9, 1.1, 1.2, 1.1, 1, 1.2, 1.3, 1, 0.5] },
} as const;

export type CityId = keyof typeof TOWNS;
export const SPOTS = ['shahdara', 'anarkali', 'lakshmi'] as const;
export type Spot = (typeof SPOTS)[number];

/** How much of the key money each star of your chai takes off. */
export const KNOWN = 0.05;

/** A place in Lahore is taken in four parts, as shops really are, and each asks for a better name than the last. */
export const PARTS_OF_LAHORE = [
  { id: 'bayana', name: 'Bayana', is: 'token money', cost: 30000, stars: 3.8 },
  { id: 'pagri', name: 'Pagri', is: 'key money', cost: 110000, stars: 3.9 },
  { id: 'saman', name: 'Saman', is: 'stoves, benches and a sign', cost: 160000, stars: 4 },
  { id: 'iftitah', name: 'Iftitah', is: 'the opening day', cost: 200000, stars: 4.1 },
] as const;

/** How much of the money in the box can go to Lahore. The rest stays with the old stall. */
export const TAKE = [10000, 25000, 50000] as const;
/** The share of what the old stall takes in a morning that is sent on, after its own costs and the manager. */
export const SENT = 0.25;
