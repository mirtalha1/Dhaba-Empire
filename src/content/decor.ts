// What the player may choose for the look of the stall. Unlike the things, one piece of each kind is up at a time,
// and whatever is owned can be changed for another whenever the stall is shut.

export const DECOR_KINDS = [
  { id: 'cloth', name: 'Cloth on the table', bare: 'Bare wood' },
  { id: 'floor', name: 'The ground in front', bare: 'Swept earth' },
  { id: 'seat', name: 'On the charpai', bare: 'Plain string', needs: 'charpai' },
  { id: 'wall', name: 'The walls', bare: 'Brick', needs: 'pakka' },
  { id: 'roof', name: 'Up on the roof', bare: 'Nothing', needs: 'roof' },
  { id: 'keep', name: 'A keepsake by the table', bare: 'Nothing' },
  { id: 'pic', name: 'A picture by the stall', bare: 'Nothing' },
  { id: 'hang', name: 'Hanging from the roof', bare: 'Nothing', needs: 'roof' },
] as const;
export type DecorKind = (typeof DECOR_KINDS)[number]['id'];

export interface Piece {
  id: string;
  kind: DecorKind;
  name: string;
  /** How much life it brings to the place. */
  life: number;
  rupees?: number;
  /** The morning it comes on sale, counted as the stall's things are. */
  day?: number;
  ch?: 2 | 3;
  after?: number;
  /** Given for something done, and never sold. */
  earn?: string;
}

export const PIECES: readonly Piece[] = [
  { id: 'patti', kind: 'cloth', name: 'Phool patti', rupees: 500, life: 1, day: 6 },
  { id: 'ajrak', kind: 'cloth', name: 'Ajrak', rupees: 1200, life: 2, day: 14 },
  { id: 'phulkari', kind: 'cloth', name: 'Phulkari', rupees: 2400, life: 3, ch: 2, after: 3 },
  { id: 'chamak', kind: 'cloth', name: 'Chamak patti', rupees: 7500, life: 5, ch: 3, after: 1 },
  { id: 'eent', kind: 'floor', name: 'Brick paving', rupees: 1400, life: 2, day: 18 },
  { id: 'tiles', kind: 'floor', name: 'Coloured tiles', rupees: 6000, life: 4, ch: 2, after: 8 },
  { id: 'khes', kind: 'seat', name: 'Blue khes', rupees: 700, life: 1, day: 16 },
  { id: 'ralli', kind: 'seat', name: 'Ralli quilt', rupees: 2600, life: 2, ch: 2, after: 5 },
  { id: 'takiya', kind: 'seat', name: 'Gao takiya', rupees: 6000, life: 3, ch: 3, after: 2 },
  { id: 'gulabi', kind: 'wall', name: 'Gulabi paint', rupees: 900, life: 2, ch: 2, after: 3 },
  { id: 'basanti', kind: 'wall', name: 'Basanti paint', rupees: 900, life: 2, ch: 2, after: 3 },
  { id: 'feroza', kind: 'wall', name: 'Feroza tiles', rupees: 3000, life: 3, ch: 2, after: 7 },
  { id: 'multani', kind: 'wall', name: 'Multani tiles', rupees: 4500, life: 4, ch: 2, after: 11 },
  { id: 'sheesh', kind: 'wall', name: 'Sheesh mahal', rupees: 18000, life: 6, ch: 3, after: 4 },
  { id: 'patang', kind: 'roof', name: 'Patang', rupees: 450, life: 1, day: 19 },
  { id: 'kabootar', kind: 'roof', name: 'Pigeon loft', rupees: 3800, life: 3, ch: 2, after: 10 },
  { id: 'taj', kind: 'roof', name: 'Truck crown', rupees: 9000, life: 5, ch: 3, after: 0 },
  { id: 'calendar', kind: 'pic', name: 'Sugar mill calendar', rupees: 250, life: 1, day: 2 },
  { id: 'pahar', kind: 'pic', name: 'Hunza poster', rupees: 600, life: 1, day: 5 },
  { id: 'tasveer', kind: 'pic', name: 'Truck painting', rupees: 1800, life: 2, day: 11 },
  { id: 'masjid', kind: 'pic', name: 'Badshahi Masjid painting', rupees: 3200, life: 3, ch: 2, after: 4 },
  { id: 'note', kind: 'pic', name: 'Pehla note, framed', life: 2, earn: 'Grow into a pakka dhaba' },
  { id: 'ghungru', kind: 'hang', name: 'Ghungru bells', rupees: 700, life: 1, day: 20 },
  { id: 'jhalar', kind: 'hang', name: 'Fairy lights', rupees: 2800, life: 2, ch: 2, after: 9 },
  { id: 'parcham', kind: 'keep', name: 'Little parcham', life: 2, earn: 'Raise the flag at your stall on 14 August' },
  { id: 'guddi', kind: 'keep', name: 'The kite you won', life: 2, earn: 'Cut a kite at Basant' },
  { id: 'ketli', kind: 'keep', name: 'Dada’s kettle', life: 3, earn: 'Answer every page of Dada’s copy' },
  { id: 'haar', kind: 'keep', name: 'Bakray ka haar', life: 2, earn: 'Share or keep a bakra at Bari Eid' },
  { id: 'sehra', kind: 'keep', name: 'The groom’s sehra', life: 3, earn: 'Serve all three days of one wedding' },
];

/** A place with this much life in it draws as many as looks ever will. */
export const LIFE_FULL = 20;
/** How many more stop for the best-looking stall. */
export const LIFE_MORE = 0.1;
