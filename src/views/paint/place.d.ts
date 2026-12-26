export interface Ware { id: string; /** How full it is, 0 to 1. */ full: number; /** What the paper tag under it says. */ tag: string; low?: boolean }
export declare function paintPlace(el: HTMLCanvasElement, what: { market: boolean; wares: readonly Ware[]; keeper: HTMLCanvasElement | null; built?: boolean; cold?: boolean }): void;
