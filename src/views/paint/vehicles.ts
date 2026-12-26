// Road traffic: how big each one is and how fast it goes. They are drawn in fine/vehicles.ts.
export type Ride = 'truck0' | 'truck1' | 'truck2' | 'truck3' | 'rickshaw' | 'bike' | 'van';
/** w and h of each picture, and how many logical pixels it covers in a second. */
export const RIDES: Record<Ride, { w: number; h: number; speed: number }> = {
  truck0: { w: 82, h: 60, speed: 26 }, truck1: { w: 82, h: 60, speed: 24 }, truck2: { w: 82, h: 60, speed: 28 }, truck3: { w: 82, h: 60, speed: 22 },
  rickshaw: { w: 40, h: 34, speed: 34 }, bike: { w: 36, h: 34, speed: 46 }, van: { w: 31, h: 17, speed: 30 },
};
