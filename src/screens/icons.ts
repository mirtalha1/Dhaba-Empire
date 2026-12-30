// The small pixel pictures of the menus, the same ones the first game drew.
import type { Weather } from '../rules/weather.ts';

type Paint = (r: (x: number, y: number, w: number, h: number, k: string) => void) => void;
const GOLD = '#ffc21a', DGOLD = '#d98a0b';

const made = new Map<string, string>();
function paint(key: string, size: number, f: Paint): string {
  let url = made.get(key);
  if (url) return url;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  f((x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); });
  url = canvas.toDataURL();
  made.set(key, url);
  return url;
}

type Rect = Parameters<Paint>[0];
/** A round thing, row by row, so its edge stays in whole pixels. */
function disc(r: Rect, x: number, y: number, radius: number, colour: string): void {
  for (let j = -radius; j < radius; j++) {
    const q = Math.round(Math.sqrt(radius * radius - (j + 0.5) ** 2));
    r(x - q, y + j, q * 2, 1, colour);
  }
}

const SKY: Record<Weather, Paint> = {
  clear: (r) => { for (const [x, y] of [[9, 0], [9, 17], [0, 9], [17, 9], [3, 3], [15, 3], [3, 15], [15, 15]]) r(x, y, 2, 2, GOLD); disc(r, 10, 10, 6, GOLD); disc(r, 9, 9, 4, '#ffe58a'); },
  rain: (r) => { disc(r, 6, 6, 4, '#dfe9ef'); disc(r, 11, 4, 5, '#dfe9ef'); disc(r, 15, 7, 3, '#dfe9ef'); r(3, 7, 14, 3, '#a9bccb'); for (const [x, y] of [[4, 12], [9, 14], [14, 12], [6, 16], [12, 17]]) r(x, y, 1, 3, '#7fd4ff'); },
  fog: (r) => { for (let i = 0; i < 5; i++) r([3, 1, 5, 2, 6][i], 3 + i * 3, [12, 17, 13, 15, 10][i], 2, i % 2 ? '#b9c6cd' : '#eef3f5'); },
  heat: (r) => { disc(r, 10, 8, 7, '#ff8a1c'); disc(r, 10, 8, 5, GOLD); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r(3 + i * 5 + (j % 2), 15 + j, 2, 1, '#ff8a1c'); },
  dust: (r) => { for (let i = 0; i < 8; i++) r(10 - (8 - i) + Math.round(Math.sin(i) * 2), 2 + i * 2, (8 - i) * 2, 1, i % 2 ? '#e8b36c' : '#f5d6a0'); },
};

export const skyIcon = (weather: Weather): string => paint(weather, 20, SKY[weather]);
export const coinIcon = (): string => paint('coin', 12, (r) => { disc(r, 6, 6, 6, DGOLD); disc(r, 6, 6, 5, GOLD); r(4, 3, 1, 6, '#fff3b0'); });

const CREAM = '#eef3f5', SKIN = '#c98b5e', TEAL = '#7fc9bd', RED = '#e2352f', WOOD = '#c9853f', DWOOD = '#8a5226';
/** The small pictures of the plan and the open stall: who is coming, what can be served, the day's goal, something new, and who walked off. */
const MARKS = {
  people: (r) => { r(5, 1, 4, 1, '#3a2a30'); r(4, 2, 6, 2, '#3a2a30'); r(4, 4, 6, 3, SKIN); r(5, 7, 4, 1, SKIN); r(3, 8, 8, 1, TEAL); r(2, 9, 10, 4, TEAL); r(6, 9, 2, 4, CREAM); },
  cup: (r) => { r(4, 0, 1, 2, '#b9c6cd'); r(7, 1, 1, 2, '#b9c6cd'); r(2, 4, 8, 7, CREAM); r(3, 5, 6, 2, WOOD); r(10, 5, 2, 1, CREAM); r(11, 6, 1, 2, CREAM); r(10, 8, 2, 1, CREAM); r(3, 11, 6, 1, CREAM); r(1, 12, 10, 1, '#a9bccb'); },
  flag: (r) => { r(3, 1, 1, 12, DWOOD); r(2, 0, 3, 1, GOLD); r(4, 2, 8, 5, RED); r(10, 4, 2, 1, '#12494b'); r(4, 6, 8, 1, '#a81f2a'); r(1, 13, 5, 1, DWOOD); },
  box: (r) => { r(1, 4, 12, 9, WOOD); r(1, 4, 12, 2, '#e0a35c'); r(1, 12, 12, 1, DWOOD); r(6, 4, 2, 9, RED); r(4, 1, 2, 3, RED); r(8, 1, 2, 3, RED); r(6, 2, 2, 2, GOLD); },
  gone: (r) => { r(6, 0, 4, 3, '#3a2a30'); r(8, 2, 2, 2, SKIN); r(5, 4, 5, 5, TEAL); r(3, 5, 2, 1, SKIN); r(10, 6, 2, 1, SKIN); r(5, 9, 2, 3, CREAM); r(8, 9, 2, 2, CREAM); r(3, 12, 3, 1, DWOOD); r(9, 11, 3, 1, DWOOD); },
  star: (r) => { r(6, 0, 2, 4, GOLD); r(0, 4, 14, 2, GOLD); r(2, 6, 10, 2, GOLD); r(3, 8, 8, 2, GOLD); r(2, 10, 4, 2, GOLD); r(8, 10, 4, 2, GOLD); r(1, 12, 3, 1, DGOLD); r(10, 12, 3, 1, DGOLD); r(6, 2, 1, 5, '#fff3b0'); },
} satisfies Record<string, Paint>;
export type Mark = keyof typeof MARKS;
export const markIcon = (mark: Mark): string => paint(`mark-${mark}`, 14, MARKS[mark]);
