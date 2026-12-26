export type CopyScene =
  /** The parcel as it comes, the empty last page, or a part of the letter. */
  | { scene: 'parcel' | 'last' | number; t?: number; pair?: string[] }
  /** The page for one kind of weather. */
  | { scene: 'rain' | 'fog' | 'heat' | 'dust' | 'clear'; pair: string[]; done: boolean; t?: number; steam?: boolean };
export declare function paintCopy(c: CanvasRenderingContext2D, scene: CopyScene): void;
export declare const COPY: { w: number; h: number };
