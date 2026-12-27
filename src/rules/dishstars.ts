// Dishes win stars by how many well-made servings come out of the kitchen: chai is held to a higher bar than the rest.
export const NEEDS = { chai: [150, 600, 2000], other: [40, 150, 500] } as const;

// How much more people pay for a dish by its stars: none, one, two, three.
export const LIFT = [0, 0.02, 0.05, 0.08] as const;

// The taste a serving must reach to count as well made.
export const GOOD_CUP = 0.8;

// Earning star number n adds NAME * n to the stall's name.
export const NAME = 0.02;

// Well-made servings by dish id, chai being 'chai'.
export type Made = Record<string, number>;

// Chai's list for 'chai', otherwise the other list.
export const needs = (id: string): readonly number[] => (id === 'chai' ? NEEDS.chai : NEEDS.other);

// How many stars a dish has earned, from none to three; reaching a number exactly earns the star.
export const starsOf = (made: Made | undefined, id: string): number => {
  const have = made?.[id] ?? 0, list = needs(id);
  let stars = 0;
  while (stars < list.length && have >= list[stars]) stars++;
  return stars;
};

// What people pay for the dish: one plus the lift for its stars.
export const liftOf = (made: Made | undefined, id: string): number => 1 + LIFT[starsOf(made, id)];

// The next star to earn: none at three stars, otherwise the count so far and the numbers it sits between.
export const toNext = (made: Made | undefined, id: string): { stars: number; have: number; from: number; need: number } | null => {
  const stars = starsOf(made, id), list = needs(id);
  if (stars >= list.length) return null;
  return { stars, have: made?.[id] ?? 0, from: stars === 0 ? 0 : list[stars - 1], need: list[stars] };
};

// A new day's servings added to the old tally, the stars that were passed today in order, and the name they add.
export const practise = (made: Made, today: Made): { made: Made; earned: { id: string; star: number }[]; name: number } => {
  const out: Made = { ...made }, earned: { id: string; star: number }[] = [];
  let name = 0;
  for (const [id, n] of Object.entries(today)) {
    if (n <= 0) continue;
    const before = starsOf(made, id), after = starsOf({ ...out, [id]: (out[id] ?? 0) + n }, id);
    out[id] = (out[id] ?? 0) + n;
    for (let star = before + 1; star <= after; star++) {
      earned.push({ id, star });
      name += NAME * star;
    }
  }
  return { made: out, earned, name };
};
