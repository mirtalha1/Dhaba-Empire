export interface TvNow {
  day: number; sky: string; event: string | null; odds: number; phase: 'plan' | 'day' | 'result';
  /** Hours since opening, and how much of the day has gone, 0 to 1. */
  hour: number; p: number; fast: boolean; chan: string; feast: string; stars: number; town: string; dear: string; cheap: string; lit: boolean; show?: string;
}
export declare const Tele: {
  CHAN: Record<string, string>;
  show(o: TvNow): string;
  title(k: string, o: TvNow): [string, string];
  words(k: string, o: TvNow, now: number): [string, string];
};
export declare const tele: { set(canvas: HTMLCanvasElement, k: string, o: TvNow, now: number, moving: boolean, heads: readonly object[]): void };
export declare const CREW: Record<'me' | 'bashir' | 'nasreen' | 'guddu', object>;
