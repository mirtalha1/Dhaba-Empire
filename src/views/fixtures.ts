// What stands at the stall and on it, for a given set of things and decorations, with how far forward each is. The
// street draws these, and the shop takes its pictures from the same list, so a picture shows what you will get.
import { paintFineThela } from './paint/fine/thela.ts';
import { benchGone, MEZ, COTS, COVERED } from '../rules/places.ts';
import type { DecorKind } from '../content/decor.ts';
import type { Ctx } from './paint/draw.ts';
import type { Layout } from './layout.ts';
import { paintFloor, paintHang, paintKeepsake, paintPictureStand, paintRoofPiece } from './paint/fine/decor.ts';
import { paintFineBillboard, paintFineParking, paintFineRoom, paintFineTandoor, paintFineUpper } from './paint/fine/grow.ts';
import { paintFineHanging } from './paint/fine/festive.ts';
import { paintFineBench, paintFineMez, paintFineCharpai, paintFineCover, paintFineDari, paintFineJhandi, paintFineRolledDari, paintFineRoof, paintFineTarpal, paintFineTarpalPoles, paintFineRoofPosts, paintFineStall, paintFineStoodCot, paintFineTarp, ROOF_BACK_LINE, ROOF_FRONT_LINE } from './paint/fine/stall.ts';

export interface Fixture { name: string; depth: number; paint(c: Ctx, d: number): void }

export function fixtures(l: Layout, things: readonly string[], dress: Partial<Record<DecorKind, string>>, rain: boolean): Fixture[] {
  const has = (id: string) => things.includes(id);
  const b = l.stall.base;
  const list: Fixture[] = [];
  const add = (name: string, depth: number, paint: Fixture['paint']) => list.push({ name, depth, paint });
  // the stall sorts by the line it stands on, so people in front are drawn over it, and not behind
  add(`stall-${rain ? 'wet-' : ''}${things.join('+')}`, b + 2, (c, d) => paintFineStall(c, l, d, things, dress.cloth, rain));
  // a brick room comes with a roof of its own, of tin
  const tin = has('tin') || has('pakka'), roof = has('chhappar') || tin;
  if (has('pakka')) {
    add(`room-${things.join('+')}`, b - 12, (c, d) => paintFineRoom(c, l, d, has, dress.wall));
    add(`upper-${things.join('+')}`, b + 5.6, (c, d) => paintFineUpper(c, l, d, has));
  } else if (has('meter') && roof) add('meter', b + 5.6, (c, d) => paintFineUpper(c, l, d, (id) => id === 'meter')); // the box and the lamps go on the front posts
  // Baba Karam Din's cart goes in the list of things as what is on it just now
  const thela = things.find((t) => t.startsWith('thela:'));
  if (thela) add(`${thela}-${rain ? 'wet' : 'dry'}`, b - 1, (c, d) => paintFineThela(c, l, d, thela.slice(6), rain));
  if (has('tandoor')) add('tandoor', b - 4, (c, d) => paintFineTandoor(c, l, d));
  if (has('parking')) add('parking', l.road - 1, (c, d) => paintFineParking(c, l, d));
  if (has('billboard')) add('billboard', 2.5, (c, d) => paintFineBillboard(c, l, d));
  // the flags hang under the eaves once there is a roof (the brick room's tin roof included); without one their
  // two poles stand on the ground at b - 2, so they sort by that line and Guddu (at b - 5) passes behind them
  if (has('jhandi')) add(roof ? 'jhandi-under' : 'jhandi', roof ? b - 8 : b - 2, (c, d) => paintFineJhandi(c, l, d, roof));
  const { floor, roof: crest, keep, pic, hang } = dress;
  if (floor) add('floor', 2.6, (c, d) => paintFloor(c, l, d, floor));
  if (crest && roof) add('crest', b + 5.7, (c, d) => paintRoofPiece(c, l, d, b - (has('hall') ? 74.4 : 49), crest));
  // rain takes in the paper kite, covers the picture and rolls up the mat
  if (keep && !(rain && keep === 'guddi')) add('keepsake', b, (c, d) => paintKeepsake(c, l, d, keep));
  if (pic && rain) add('pic-covered', b - 6, (c, d) => paintFineCover(c, l.stall.x + l.stall.width + 39, b - 6, 14, 26, d));
  else if (pic) add('pic', b - 6, (c, d) => paintPictureStand(c, l, d, pic));
  if (has('dari') && rain) add('dari-rolled', b + 2.5, (c, d) => paintFineRolledDari(c, l, d));
  else if (has('dari')) add('dari', 3, (c, d) => paintFineDari(c, l, d));
  if (roof) {
    add(tin ? 'tin' : 'thatch', b + 5, (c, d) => paintFineRoof(c, l, d, tin));
    // the posts are their own pieces on the lines they stand on, so people at the counter pass in front of them
    add('roof-posts-back', b + ROOF_BACK_LINE, (c, d) => paintFineRoofPosts(c, l, d, true));
    add('roof-posts-front', b + ROOF_FRONT_LINE, (c, d) => paintFineRoofPosts(c, l, d, false));
  }
  if (!roof && has('tarpal')) {
    add('tarpal', b + 5, (c, d) => paintFineTarpal(c, l, d));
    add('tarpal-poles-back', b + ROOF_BACK_LINE, (c, d) => paintFineTarpalPoles(c, l, d, true));
    add('tarpal-poles-front', b + ROOF_FRONT_LINE, (c, d) => paintFineTarpalPoles(c, l, d, false));
  }
  // the brick room leaves no space for the clock
  // the high line hangs over everyone's head; the mirror and the money plant reach down to head height at the
  // ends of the counter, so they hang on the roof's front line and a customer at the end passes in front of them
  const hanging = ['parandi', 'mitthu', 'ghari', 'plant', 'aina', 'bulbs'].filter((id) => has(id) && !(id === 'ghari' && has('pakka')));
  const hung: string[] = hanging.filter((id) => id !== 'aina' && id !== 'plant'), low: string[] = hanging.filter((id) => id === 'aina' || id === 'plant');
  if (roof && hung.length) add(`hung-${hung.join('+')}`, b + 5.2, (c, d) => paintFineHanging(c, l, d, (id) => hung.includes(id)));
  if (roof && low.length) add(`hung-low-${low.join('+')}`, b, (c, d) => paintFineHanging(c, l, d, (id) => low.includes(id)));
  if (roof && hang) add('hang', b + 5.3, (c, d) => paintHang(c, l, d, hang));
  // a cot sorts by the line of its front legs, so those behind it are behind it and whoever sits on it is on it. In the
  // rain they are stood on end against the table: the first at its right end, the second at its left. The third, which
  // the tarpaulin does not reach, leans beside the first
  const tarp = has('tarp'), right = l.stall.x + l.stall.width + 2, stand = { bench: 0, bench2: 0, charpai: right, charpai2: l.stall.x - 14.5, charpai3: tarp ? right : right + 15 };
  if (has('mez')) add(rain ? 'mez-covered' : 'mez', b + MEZ.front!, (c, d) => (rain ? paintFineCover(c, l.stall.x + MEZ.from + 1, b + MEZ.front!, MEZ.to - MEZ.from - 2, 10, d) : paintFineMez(c, l.stall.x + MEZ.from, MEZ.to - MEZ.from, b + MEZ.front!, d)));
  const benches = ['bench', 'bench2'].filter((id) => has(id) && !benchGone(id, things));
  COTS.filter((cot) => has(cot.thing) && !benchGone(cot.thing, things)).forEach((cot) => {
    // the plain bench is set out on dry days, and goes under a sheet against the table on wet ones
    if (cot.thing === 'bench' || cot.thing === 'bench2') {
      // two of them go under one sheet, one on the other
      if (rain) { if (cot.thing === 'bench' || !benches.includes('bench')) add(`${benches.length > 1 ? 'benches' : cot.thing}-covered`, b + 2.7, (c, d) => paintFineCover(c, l.stall.x + 9, b + 2.7, 30, benches.length > 1 ? 12 : 8, d)); }
      else add(cot.thing, b + 21, (c, d) => paintFineBench(c, l.stall.x + cot.from, cot.to - cot.from, b + 21, d));
      return;
    }
    const front = b + 21, dry = tarp && COVERED.includes(cot.thing);
    if (dry) add(`${cot.thing}-tarp`, front, (c, d) => paintFineTarp(c, l.stall.x + cot.from, cot.to - cot.from, front, d));
    if (rain && !dry) add(`${cot.thing}-stood${tarp ? '-in' : ''}`, b + 2.5, (c, d) => paintFineStoodCot(c, stand[cot.thing], b + 2.5, d, dress.seat));
    else add(cot.thing, front, (c, d) => paintFineCharpai(c, l.stall.x + cot.from, cot.to - cot.from, front, d, dress.seat));
  });
  return list;
}
