/** One throw of a seeded die: the number, and the state to throw again from. Kept as plain numbers so it can be saved. */
export function roll(state: number): [value: number, next: number] {
  const s = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}

/** A small seeded random source, so that the same morning can be replayed and tested. */
export function makeRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    const [value, next] = roll(s);
    s = next;
    return value;
  };
}
