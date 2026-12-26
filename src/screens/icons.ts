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
