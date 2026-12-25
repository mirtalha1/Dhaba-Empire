// The colours, and blank sheets to paint on.
export type Ctx = CanvasRenderingContext2D;

export const C = {
  red: '#c4142d', dred: '#8c0f26', gold: '#ffc21a', dgold: '#d98a0b', teal: '#0aa3a0', dteal: '#04686c', pink: '#ff4f8b',
  green: '#2f9e44', blue: '#2456c7', white: '#fff8ec', ink: '#1c1226', wood: '#8a5229', dwood: '#5d3318', lwood: '#b97a40',
  steel: '#d5dee3', tea: '#b8713a', outline: '#2a1430',
  skin: ['#c98a5b', '#a96c42', '#dda873', '#8d5633'],
} as const;

export const mix = (a: string, b: string, k: number): string => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('');
};

/** A blank sheet. A drawing need not come to a whole number of pixels, so the sheet is rounded up. */
export const sheet = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  return c;
};
