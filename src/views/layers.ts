// The fixed pictures on the street, in the order they stand in front of one another. Small numbers are far off;
// everything that stands on the street itself is sorted by the line it stands on, as its own piece.
export const LAYER = {
  /** The sky and the sun. */
  sky: 0,
  sun: 1,
  /** Hills, the town and the village behind it, the far tree line, the fields, the yard and the road. */
  land: 2,
  /** The train far off across the fields: over the land, under everything that stands on the road's edge. */
  train: 2.2,
  /** The electricity poles and wires, and the shisham trees at the road's edge: in front of the train. */
  near: 3,
} as const;
