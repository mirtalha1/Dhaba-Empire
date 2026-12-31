// The picture review register. Every thing, decoration, work, roof, cot, helper, season, event and festival that
// can be drawn is listed here with where it is drawn and what checks it. `tests/review.test.ts` fails when a new
// item is not registered, when a fixture name has no owner, or when a standing piece is sorted on the wrong side
// of a person's feet. New items belong in this list, and a new standing piece belongs in its own fixture on the
// line its feet stand on.
import { THINGS } from '../content/economy.ts';
import { LAYER } from './layers.ts';
import { petrolAt, shamianaX } from './paint/fine/happening.ts';
import { PIECES } from '../content/decor.ts';
import { WORKS } from '../content/town.ts';
import { FESTIVALS, SEASONS } from '../content/calendar.ts';
import { EVENTS } from '../content/events.ts';
import { thelaAt } from './paint/fine/thela.ts';
import type { Layout } from './layout.ts';

export type ReviewKind = 'thing' | 'piece' | 'work' | 'event' | 'festival' | 'season' | 'helper' | 'fixture' | 'prop' | 'extra';

/** The geometry the order check needs: the feet line, the x extents of the painted body, and its vertical extent. */
export interface Grounded {
  ground: (l: Layout) => number;
  span: (l: Layout) => readonly [number, number][];
  top: (l: Layout) => number;
  bottom: (l: Layout) => number;
}

export interface ReviewEntry {
  id: string;
  kind: ReviewKind;
  what: string;
  where: string;
  checks: readonly string[];
  /** For a fixture from `fixtures()`: the longest matching prefix (or the exact name) owns it. */
  fixture?: string;
  /** The x/y geometry for the order check. Fixtures may put it here; props carry their own depth. */
  ground?: (l: Layout) => number;
  span?: (l: Layout) => readonly [number, number][];
  top?: (l: Layout) => number;
  bottom?: (l: Layout) => number;
  /** The depth a fixture should be drawn at, or the depth a prop is drawn at. */
  depth?: (l: Layout) => number;
}

const base = (l: Layout): number => l.stall.base;
const x0 = (l: Layout): number => l.stall.x;
const w = (l: Layout): number => l.stall.width;
const seen = (l: Layout): number => l.stone.x + 16;
const road = (l: Layout): number => l.road;
const yard = (l: Layout): number => l.yard;
const horizon = (l: Layout): number => l.horizon;

const item = (kind: ReviewKind, ids: readonly string[], where: string, checks: readonly string[] = ['rules', 'picture']): ReviewEntry[] =>
  ids.map((id) => ({ id, kind, what: id, where, checks }));

export const REVIEW: readonly ReviewEntry[] = [
  // ---- THINGS: all 66, grouped by where they are drawn ----
  ...item('thing', ['garland', 'rusks', 'packets', 'slate', 'matka', 'sacking', 'radio', 'board', 'gulab', 'kettle', 'burner', 'paint',
    'elaichi', 'adrak', 'gur', 'laltain', 'tawa', 'nimbu', 'qehwa', 'samosa', 'diya', 'pudina', 'malai', 'dalcheeni', 'kabab', 'kulfi',
    'lassi', 'zafran'], 'on or beside the table, inside the stall piece at b+2; all people at b+4 or more are in front',
    ['stall', 'fixture:stall-']),
  ...item('thing', ['charpai', 'charpai2', 'charpai3'], 'its own cot fixture on the front-leg line (b+21 dry, b+2.5 stood)',
    ['fixture:charpai', 'place-order']),
  ...item('thing', ['bench', 'bench2'], 'its own fixture, in front of the table or to its right, on the front-leg line b+21; under one sheet against the table in rain; gone once a charpai stands there',
    ['fixture:bench', 'place-order']),
  ...item('thing', ['mez'], 'its own fixture right of the bench, front legs b+21; under a sheet where it stands in rain', ['fixture:mez', 'place-order']),
  ...item('thing', ['tarpal'], 'a tarpal overhead at b+5 on its own bamboos, until there is a roof', ['fixture:tarpal', 'place-order']),
  ...item('thing', ['chhappar', 'tin', 'pakka'], 'roof canopy at b+5; posts on their own lines; the brick room is the backdrop at b-12',
    ['fixture:thatch', 'fixture:tin', 'fixture:room-', 'pixel:roof']),
  ...item('thing', ['nasreen', 'bashir', 'guddu'], 'a helper actor behind the table (b-3 cook, b-5 hands); Guddu also serves and runs errands',
    ['actor', 'helper-overlap']),
  ...item('thing', ['jhandi'], 'two poles on their ground line when there is no roof; flags under the eaves once there is a roof, including the room',
    ['fixture:jhandi', 'review:pixel-or-order']),
  ...item('thing', ['tarp'], 'a tarpaulin over the first two cots, posts on the cot front line b+21', ['fixture:charpai-tarp', 'place-order']),
  ...item('thing', ['dari'], 'a flat mat in front of the table at depth 3 (rolled at b+2.5 in rain)', ['fixture:dari', 'flat']),
  ...item('thing', ['tandoor', 'meter', 'parking', 'billboard'], 'its own fixture (tandoor b-4, meter overhead b+5.6, parking road-1, billboard far layer)',
    ['fixture-depth', 'far-or-overhead']),
  ...item('thing', ['mitthu', 'parandi', 'ghari', 'plant', 'bulbs', 'aina'], 'hanging from the roof: high line at b+5.2, or the low line at the front post line (aina, plant)',
    ['fixture:hung-', 'place-order']),
  ...item('thing', ['signboard', 'samovar', 'tv', 'store', 'fridge', 'freezer', 'mural', 'generator', 'hall'],
    'painted on the brick room or the hall above it (b-76..b-32); overhead or backdrop, above people', ['fixture:room-', 'fixture:upper-']),
  ...item('thing', ['slate2'], 'the big road slate at the road edge, drawn outside the fixtures list; two units back so the front waiter is in front',
    ['extra:slate2', 'place-order']),
  ...item('thing', ['nasreen2', 'nasreen3', 'bashir2', 'bashir3', 'guddu2', 'guddu3'],
    'upgrades: they change speed, wages, trays and the portrait, and paint no new street object (rules only; no street fixture)',
    ['rules', 'portrait']),

  // ---- DECOR: all 29 pieces by kind ----
  ...item('piece', ['patti', 'ajrak', 'phulkari', 'chamak'], 'cloth on the table, inside the stall piece', ['stall']),
  ...item('piece', ['eent', 'tiles'], 'flat ground in front of the table, fixture floor at depth 2.6', ['fixture:floor', 'flat']),
  ...item('piece', ['khes', 'ralli', 'takiya'], 'cloth on a cot or a stood cot', ['fixture:charpai', 'fixture:charpai-stood']),
  ...item('piece', ['gulabi', 'basanti', 'feroza', 'multani', 'sheesh'], 'the wall of the brick room, backdrop at b-12', ['fixture:room-']),
  ...item('piece', ['patang', 'kabootar', 'taj'], 'on the roof ridge, above the hall or the roof (b-49 / b-74.4)', ['fixture:crest', 'overhead']),
  ...item('piece', ['calendar', 'pahar', 'tasveer', 'masjid', 'note'], 'the picture stand at b-6 (covered at b-6 in rain)', ['fixture:pic', 'place-order']),
  ...item('piece', ['ghungru', 'jhalar'], 'hanging high from the roof at b+5.3, above head height', ['fixture:hang', 'overhead']),
  ...item('piece', ['parcham', 'guddi', 'ketli', 'haar', 'sehra'], 'keepsake stand by the table, on its feet line b', ['fixture:keepsake', 'place-order']),

  // ---- WORKS: all 6, and their bricks ----
  { id: 'nal', kind: 'work', what: 'Thanda pani cooler', where: 'by the road, x 4..18', checks: ['work', 'place-order'],
    ground: (l) => road(l) - 3, depth: (l) => road(l) - 3, span: () => [[4, 18]], top: (l) => road(l) - 19, bottom: (l) => road(l) - 3 },
  { id: 'shajar', kind: 'work', what: 'Darakht trees', where: 'field line, four trees', checks: ['work', 'place-order'],
    ground: (l) => yard(l) + 3, depth: (l) => yard(l) + 3, span: (l) => [[22, 38], [42, 58], [seen(l) - 58, seen(l) - 42], [seen(l) - 38, seen(l) - 22]],
    top: (l) => yard(l) - 23, bottom: (l) => yard(l) + 3 },
  { id: 'batti', kind: 'work', what: 'Raah ki batti lamps', where: 'two lamp posts, x 16 and w-44', checks: ['work', 'place-order'],
    ground: (l) => yard(l) + 6, depth: (l) => yard(l) + 6, span: (l) => [[8, 19], [l.w - 52, l.w - 36]], top: (l) => yard(l) - 38, bottom: (l) => yard(l) + 6 },
  { id: 'van', kind: 'work', what: 'School van', where: 'a moving ride in the far lane on the road, 60 wide by 34 tall (the first game\'s size); no fixed piece', checks: ['work', 'vehicle', 'ride-size'] },
  { id: 'pul', kind: 'work', what: 'Nehar ka pul bridge', where: 'across the canal at the horizon line', checks: ['work', 'place-order'],
    ground: (l) => horizon(l) + 12, depth: (l) => horizon(l) + 12, span: (l) => [[0, l.w]], top: (l) => horizon(l) + 3, bottom: (l) => horizon(l) + 12 },
  { id: 'gaari', kind: 'work', what: 'Ambulance', where: 'a moving ride in the near lane on the road, 62 wide by 36 tall (the first game\'s size), below the feet of everyone at the stall; no fixed piece', checks: ['work', 'vehicle', 'ride-size'] },
  { id: 'prop:bricks', kind: 'prop', what: 'Bricks for a work being built', where: 'a heap on the work\'s ground line (bridge bricks at yard+6)', checks: ['bricks'] },

  // ---- SEASONS: Baba's cart load, and the covered cart before he is welcomed ----
  ...SEASONS.map((s): ReviewEntry => ({ id: `thela:${s.id}`, kind: 'season', what: `Baba Karam Din's ${s.name} cart`, where: 'behind the table at the far right, b-1', checks: ['fixture:thela:', 'place-order'] })),
  { id: 'thela:cover', kind: 'extra', what: 'Baba Karam Din\'s covered cart', where: 'far right, b-1', checks: ['fixture:thela:', 'place-order'] },

  // ---- HELPERS: the people behind the stall ----
  { id: 'helper:keeper', kind: 'helper', what: 'The chai maker', where: 'behind the table; moves between the kettle, the tub and the two ends', checks: ['actor'] },
  { id: 'helper:cook', kind: 'helper', what: 'Nasreen Apa', where: 'beside the stove at x0-36, b-3', checks: ['actor', 'helper-overlap'] },
  { id: 'helper:bashir', kind: 'helper', what: 'Bashir Chacha', where: 'behind the table at x0+17, b-5', checks: ['actor', 'helper-overlap'] },
  { id: 'helper:guddu', kind: 'helper', what: 'Guddu', where: 'home at x0+56, b-5; serves beside a customer and runs errands behind the table', checks: ['actor', 'helper-overlap', 'beside-spot'] },
  { id: 'helper:baba', kind: 'helper', what: 'Baba Karam Din', where: 'behind his cart at x0+118, b-4', checks: ['actor', 'helper-overlap'] },

  // ---- EVENTS, FESTIVALS: the things that stand or hang for them ----
  ...EVENTS.map((e): ReviewEntry => ({ id: e.id, kind: 'event', what: e.name, where: e.id === 'convoy' ? 'traffic only; no fixed piece' : e.id === 'bijli' ? 'nothing put out: a lantern there would look like the one the Shop sells' : e.id === 'shaadi' ? 'shamiana next door, clear of the stall' : 'happening piece as below', checks: ['event', 'props'] })),
  ...FESTIVALS.map((f): ReviewEntry => ({ id: f.id, kind: 'festival', what: f.name, where: 'bunting overhead; prepared goods on a stool beside the right end; props as below', checks: ['festival', 'props'] })),
  { id: 'prop:bunting', kind: 'prop', what: 'Festival bunting', where: 'strings across the road overhead, depth b+6; above head height', checks: ['overhead'],
    depth: (l) => base(l) + 6, top: (l) => base(l) - 62, bottom: (l) => base(l) - 45 },
  { id: 'prop:prep', kind: 'prop', what: 'Prepared festival goods on a stool', where: 'beside the right end of the table, feet base+3 (behind a customer at base+4)', checks: ['place-order'],
    ground: (l) => base(l) + 3, depth: (l) => base(l) + 3, span: (l) => [[x0(l) + 52, x0(l) + 67]], top: (l) => base(l) - 15, bottom: (l) => base(l) + 3 },
  { id: 'prop:happening-cricket', kind: 'prop', what: 'Match day flags', where: 'strung between the electricity poles, behind the stall', checks: ['far-or-overhead', 'not-yours'],
    depth: () => LAYER.near + 0.1 },
  { id: 'prop:happening-petrol', kind: 'prop', what: 'Petrol price board', where: 'at the far left of the yard, feet base-2, well clear of the stall', checks: ['place-order', 'not-yours'],
    ground: (l) => petrolAt(l).y, depth: (l) => petrolAt(l).y, span: (l) => [[petrolAt(l).x, petrolAt(l).x + 13]], top: (l) => petrolAt(l).y - 26, bottom: (l) => petrolAt(l).y },
  { id: 'prop:shamiana', kind: 'prop', what: 'Wedding shamiana', where: 'next door on the left, feet base-14, clear of the stall', checks: ['place-order', 'not-yours'],
    ground: (l) => base(l) - 14, depth: (l) => base(l) - 14, span: (l) => [[shamianaX(l), shamianaX(l) + 45]], top: (l) => base(l) - 44, bottom: (l) => base(l) - 14 },
  { id: 'prop:goat', kind: 'prop', what: 'Bakra goat', where: 'left field, feet base+4 (behind the waiting line)', checks: ['place-order'],
    ground: (l) => base(l) + 4, depth: (l) => base(l) + 4, span: () => [[4, 24]], top: (l) => base(l) - 12, bottom: (l) => base(l) + 4 },
  { id: 'prop:mandi-1', kind: 'prop', what: 'Mandi animal 1', where: 'by the right of the stall, feet base+2', checks: ['place-order'],
    ground: (l) => base(l) + 2, depth: (l) => base(l) + 2, span: (l) => [[x0(l) + 70, x0(l) + 80]], top: (l) => base(l) - 14, bottom: (l) => base(l) + 2 },
  { id: 'prop:mandi-2', kind: 'prop', what: 'Mandi animal 2', where: 'by the right waiting side, feet base+4 (behind the queue)', checks: ['place-order'],
    ground: (l) => base(l) + 4, depth: (l) => base(l) + 4, span: (l) => [[x0(l) + 90, x0(l) + 101]], top: (l) => base(l) - 12, bottom: (l) => base(l) + 4 },
  { id: 'prop:mandi-3', kind: 'prop', what: 'Mandi animal 3', where: 'left of the table, feet base+4 (behind the queue)', checks: ['place-order'],
    ground: (l) => base(l) + 4, depth: (l) => base(l) + 4, span: (l) => [[x0(l) - 38, x0(l) - 27]], top: (l) => base(l) - 14, bottom: (l) => base(l) + 4 },
  { id: 'prop:table', kind: 'prop', what: 'Free table on the ground', where: 'left of the table, feet base+16', checks: ['place-order'],
    ground: (l) => base(l) + 16, depth: (l) => base(l) + 16, span: (l) => [[x0(l) - 44, x0(l) - 6]], top: (l) => base(l) + 10, bottom: (l) => base(l) + 16 },
  { id: 'prop:balloons', kind: 'prop', what: 'Balloon seller', where: 'beside the first right waiter, feet base+8 (behind them)', checks: ['place-order'],
    ground: (l) => base(l) + 8, depth: (l) => base(l) + 8, span: (l) => [[x0(l) + 76, x0(l) + 89]], top: (l) => base(l) - 37, bottom: (l) => base(l) + 8 },
  { id: 'prop:flag', kind: 'prop', what: 'Flag pole', where: 'right of the stall, feet base+3', checks: ['place-order'],
    ground: (l) => base(l) + 3, depth: (l) => base(l) + 3, span: (l) => [[x0(l) + 71.4, x0(l) + 86]], top: (l) => base(l) - 59, bottom: (l) => base(l) + 3 },
  { id: 'prop:slate2', kind: 'prop', what: 'Big road slate', where: 'road edge, left; two units back from the road line', checks: ['place-order'],
    ground: (l) => road(l) - 2, depth: (l) => road(l) - 2, span: (l) => [[Math.max(9.5, x0(l) - 49) - 8.5, Math.max(9.5, x0(l) - 49) + 8.5]],
    top: (l) => road(l) - 20, bottom: (l) => road(l) - 2 },
  { id: 'prop:slate', kind: 'prop', what: 'Small price slate on the table', where: 'on the table, depth b+3.3; drawn outside the fixtures list', checks: ['slate'] },

  // ---- FIXTURES: every name `fixtures()` can produce, with the line it stands on and what it owns ----
  { id: 'fixture:stall-', kind: 'fixture', fixture: 'stall-', what: 'the stall, table and all its tabletop things', where: 'table front at b+2; every customer at b+4 or more is in front',
    checks: ['fixture-name', 'place-order'], ground: (l) => base(l), span: (l) => [[x0(l) - 57, x0(l) + w(l) + 45]], top: (l) => base(l) - 45, bottom: (l) => base(l) + 2 },
  { id: 'fixture:room-', kind: 'fixture', fixture: 'room-', what: 'brick room and wall', where: 'backdrop behind the helpers at b-12', checks: ['fixture-name', 'backdrop'],
    depth: (l) => base(l) - 12 },
  { id: 'fixture:upper-', kind: 'fixture', fixture: 'upper-', what: 'hall, signboard, meter, generator above the room', where: 'overhead at b+5.6; bottom lamp at b-33, above heads', checks: ['fixture-name', 'overhead'],
    depth: (l) => base(l) + 5.6 },
  { id: 'fixture:meter', kind: 'fixture', fixture: 'meter', what: 'the meter box and lamps on the front posts', where: 'overhead at b+5.6', checks: ['fixture-name', 'overhead'], depth: (l) => base(l) + 5.6 },
  { id: 'fixture:thela:', kind: 'fixture', fixture: 'thela:', what: 'Baba Karam Din\'s cart', where: 'far right; cart wheels on b-1, Baba behind it at b-4', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) - 1, span: (l) => { const at = thelaAt(l); return [[at.x, at.x + at.w]]; }, top: (l) => base(l) - 35, bottom: (l) => base(l) - 1 },
  { id: 'fixture:tandoor', kind: 'fixture', fixture: 'tandoor', what: 'clay tandoor', where: 'left of the stall, feet b-4; cook at b-3 is in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) - 4, span: (l) => [[x0(l) - 47, x0(l) - 34]], top: (l) => base(l) - 15, bottom: (l) => base(l) - 4 },
  { id: 'fixture:parking', kind: 'fixture', fixture: 'parking', what: 'truck parking sign', where: 'road edge, feet road-1', checks: ['fixture-name', 'place-order'],
    ground: (l) => road(l) - 1, span: () => [[3, 13]], top: (l) => road(l) - 26, bottom: (l) => road(l) - 1 },
  { id: 'fixture:billboard', kind: 'fixture', fixture: 'billboard', what: 'board up the road', where: 'far layer at depth 2.5, behind the near poles', checks: ['fixture-name', 'far-layer'], depth: () => 2.5 },
  { id: 'fixture:jhandi', kind: 'fixture', fixture: 'jhandi', what: 'jhandi poles and flags without a roof', where: 'two poles, feet b-2; Guddu at b-5 is behind them', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) - 2, span: (l) => [[x0(l) - 13.2, x0(l) - 12], [x0(l) + 57.4, x0(l) + 58.6]], top: (l) => base(l) - 42, bottom: (l) => base(l) - 2 },
  { id: 'fixture:jhandi-under', kind: 'fixture', fixture: 'jhandi-under', what: 'jhandi flags under the eaves', where: 'overhead at b-8; flags at b-36..b-31, above heads; no poles', checks: ['fixture-name', 'overhead'], depth: (l) => base(l) - 8 },
  { id: 'fixture:floor', kind: 'fixture', fixture: 'floor', what: 'paving or tiles in front', where: 'flat at depth 2.6, under everyone', checks: ['fixture-name', 'flat'], depth: () => 2.6 },
  { id: 'fixture:crest', kind: 'fixture', fixture: 'crest', what: 'roof decoration', where: 'overhead at b+5.7', checks: ['fixture-name', 'overhead'], depth: (l) => base(l) + 5.7 },
  { id: 'fixture:keepsake', kind: 'fixture', fixture: 'keepsake', what: 'keepsake stand', where: 'left of the table, pole on b; customer at the left end passes in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l), span: (l) => [[x0(l) - 13.6, x0(l) + 3]], top: (l) => base(l) - 32, bottom: (l) => base(l) },
  { id: 'fixture:pic', kind: 'fixture', fixture: 'pic', what: 'picture stand', where: 'right of the stall, legs on b-6', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) - 6, span: (l) => [[x0(l) + 85, x0(l) + 102]], top: (l) => base(l) - 31, bottom: (l) => base(l) - 6 },
  { id: 'fixture:pic-covered', kind: 'fixture', fixture: 'pic-covered', what: 'picture under a cover in rain', where: 'right of the stall, legs on b-6', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) - 6, span: (l) => [[x0(l) + 84, x0(l) + 104]], top: (l) => base(l) - 32, bottom: (l) => base(l) - 6 },
  { id: 'fixture:dari', kind: 'fixture', fixture: 'dari', what: 'striped mat', where: 'flat at depth 3, under the people at the front', checks: ['fixture-name', 'flat'], depth: () => 3 },
  { id: 'fixture:dari-rolled', kind: 'fixture', fixture: 'dari-rolled', what: 'rolled mat in rain', where: 'under the table, depth b+2.5', checks: ['fixture-name', 'flat'], depth: (l) => base(l) + 2.5 },
  { id: 'fixture:thatch', kind: 'fixture', fixture: 'thatch', what: 'thatch canopy', where: 'overhead at b+5; posts are separate', checks: ['fixture-name', 'overhead', 'pixel:roof'], depth: (l) => base(l) + 5 },
  { id: 'fixture:tin', kind: 'fixture', fixture: 'tin', what: 'tin canopy', where: 'overhead at b+5; posts are separate', checks: ['fixture-name', 'overhead', 'pixel:roof'], depth: (l) => base(l) + 5 },
  { id: 'fixture:roof-posts-back', kind: 'fixture', fixture: 'roof-posts-back', what: 'roof back posts', where: 'back feet on b-6', checks: ['fixture-name', 'place-order', 'pixel:roof'],
    ground: (l) => base(l) - 6, span: (l) => [[x0(l) - 9.5, x0(l) - 8.5], [x0(l) + 53.5, x0(l) + 54.5]], top: (l) => base(l) - 40, bottom: (l) => base(l) - 6 },
  { id: 'fixture:roof-posts-front', kind: 'fixture', fixture: 'roof-posts-front', what: 'roof front posts', where: 'front feet on b; customers at the ends are in front', checks: ['fixture-name', 'place-order', 'pixel:roof'],
    ground: (l) => base(l), span: (l) => [[x0(l) - 14, x0(l) - 12], [x0(l) + 57.8, x0(l) + 59.4]], top: (l) => base(l) - 40, bottom: (l) => base(l) },
  { id: 'fixture:tarpal', kind: 'fixture', fixture: 'tarpal', what: 'tarpal over the stall', where: 'overhead at b+5; its bamboos are separate', checks: ['fixture-name', 'overhead'], depth: (l) => base(l) + 5 },
  { id: 'fixture:tarpal-poles-back', kind: 'fixture', fixture: 'tarpal-poles-back', what: 'tarpal back bamboos', where: 'back feet on b-6', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) - 6, span: (l) => [[x0(l) - 8.5, x0(l) - 7], [x0(l) + 53.5, x0(l) + 55]], top: (l) => base(l) - 40, bottom: (l) => base(l) - 6 },
  { id: 'fixture:tarpal-poles-front', kind: 'fixture', fixture: 'tarpal-poles-front', what: 'tarpal front bamboos', where: 'front feet on b; customers at the ends are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l), span: (l) => [[x0(l) - 14, x0(l) - 11], [x0(l) + 57.8, x0(l) + 60.4]], top: (l) => base(l) - 40, bottom: (l) => base(l) },
  { id: 'fixture:hung-', kind: 'fixture', fixture: 'hung-', what: 'high decorations hanging from the roof', where: 'overhead at b+5.2; lowest (mitthu) is b-28.4, above heads', checks: ['fixture-name', 'overhead'], depth: (l) => base(l) + 5.2 },
  { id: 'fixture:hung-low-', kind: 'fixture', fixture: 'hung-low-', what: 'the mirror and money plant at head height', where: 'on the roof\'s front line b; a customer at either counter end passes in front', checks: ['fixture-name', 'place-order', 'pixel:hang'],
    ground: (l) => base(l), span: (l) => [[x0(l) + 55.8, x0(l) + 63], [x0(l) - 13.6, x0(l) - 6.2]], top: (l) => base(l) - 33, bottom: (l) => base(l) - 19 },
  { id: 'fixture:hang', kind: 'fixture', fixture: 'hang', what: 'hanging bells or fairy lights', where: 'overhead at b+5.3; lowest b-29, above heads', checks: ['fixture-name', 'overhead'], depth: (l) => base(l) + 5.3 },
  { id: 'fixture:charpai', kind: 'fixture', fixture: 'charpai', what: 'first charpai', where: 'front legs b+21; sitters at b+22 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) - 48, x0(l) - 14]], top: (l) => base(l) - 12, bottom: (l) => base(l) + 21 },
  { id: 'fixture:charpai2', kind: 'fixture', fixture: 'charpai2', what: 'second charpai', where: 'front legs b+21; sitters at b+22 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 62, x0(l) + 96]], top: (l) => base(l) - 12, bottom: (l) => base(l) + 21 },
  { id: 'fixture:charpai3', kind: 'fixture', fixture: 'charpai3', what: 'third charpai', where: 'front legs b+21; sitters at b+22 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 1, x0(l) + 31]], top: (l) => base(l) - 12, bottom: (l) => base(l) + 21 },
  { id: 'fixture:bench', kind: 'fixture', fixture: 'bench', what: 'wooden bench', where: 'front legs b+21; sitters at b+23 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 1, x0(l) + 31]], top: (l) => base(l) + 11, bottom: (l) => base(l) + 21 },
  { id: 'fixture:bench-covered', kind: 'fixture', fixture: 'bench-covered', what: 'the bench under a sheet in rain', where: 'against the front of the table, b+2.7', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.7, span: (l) => [[x0(l) + 9, x0(l) + 39]], top: (l) => base(l) - 5.3, bottom: (l) => base(l) + 2.7 },
  { id: 'fixture:mez', kind: 'fixture', fixture: 'mez', what: 'low table by the bench', where: 'right of the bench, front legs b+21', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 33, x0(l) + 45]], top: (l) => base(l) + 7, bottom: (l) => base(l) + 21 },
  { id: 'fixture:mez-covered', kind: 'fixture', fixture: 'mez-covered', what: 'the low table under a sheet in rain', where: 'where it stands, b+21', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 34, x0(l) + 44]], top: (l) => base(l) + 11, bottom: (l) => base(l) + 21 },
  { id: 'fixture:bench2', kind: 'fixture', fixture: 'bench2', what: 'second wooden bench', where: 'right of the table, front legs b+21; sitters at b+22 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 62, x0(l) + 96]], top: (l) => base(l) + 11, bottom: (l) => base(l) + 21 },
  { id: 'fixture:bench2-covered', kind: 'fixture', fixture: 'bench2-covered', what: 'the second bench alone under a sheet in rain', where: 'against the front of the table, b+2.7', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.7, span: (l) => [[x0(l) + 9, x0(l) + 39]], top: (l) => base(l) - 5.3, bottom: (l) => base(l) + 2.7 },
  { id: 'fixture:benches-covered', kind: 'fixture', fixture: 'benches-covered', what: 'both benches under one sheet in rain', where: 'against the front of the table, b+2.7', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.7, span: (l) => [[x0(l) + 9, x0(l) + 39]], top: (l) => base(l) - 9.3, bottom: (l) => base(l) + 2.7 },
  { id: 'fixture:charpai-tarp', kind: 'fixture', fixture: 'charpai-tarp', what: 'tarpaulin over the first charpai', where: 'posts on b+21; sitters at b+22 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) - 52, x0(l) - 9.4]], top: (l) => base(l) - 40, bottom: (l) => base(l) + 21 },
  { id: 'fixture:charpai2-tarp', kind: 'fixture', fixture: 'charpai2-tarp', what: 'tarpaulin over the second charpai', where: 'posts on b+21; sitters at b+22 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 21, span: (l) => [[x0(l) + 58, x0(l) + 100.6]], top: (l) => base(l) - 40, bottom: (l) => base(l) + 21 },
  { id: 'fixture:charpai-stood', kind: 'fixture', fixture: 'charpai-stood', what: 'first charpai stood up in rain', where: 'right of the table, feet b+2.5; counter customers at b+4 are in front', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.5, span: (l) => [[x0(l) + 50, x0(l) + 64]], top: (l) => base(l) - 26.5, bottom: (l) => base(l) + 2.5 },
  { id: 'fixture:charpai2-stood', kind: 'fixture', fixture: 'charpai2-stood', what: 'second charpai stood up in rain', where: 'left of the table, feet b+2.5', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.5, span: (l) => [[x0(l) - 14.5, x0(l) - 0.5]], top: (l) => base(l) - 26.5, bottom: (l) => base(l) + 2.5 },
  { id: 'fixture:charpai3-stood', kind: 'fixture', fixture: 'charpai3-stood', what: 'third charpai stood up in rain without a tarpaulin', where: 'beside the first at the right, feet b+2.5, 15 units over so they do not overlap', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.5, span: (l) => [[x0(l) + 65, x0(l) + 79]], top: (l) => base(l) - 26.5, bottom: (l) => base(l) + 2.5 },
  { id: 'fixture:charpai3-stood-in', kind: 'fixture', fixture: 'charpai3-stood-in', what: 'third charpai stood up in rain with a tarpaulin', where: 'right of the table, feet b+2.5', checks: ['fixture-name', 'place-order'],
    ground: (l) => base(l) + 2.5, span: (l) => [[x0(l) + 50, x0(l) + 64]], top: (l) => base(l) - 26.5, bottom: (l) => base(l) + 2.5 },
];

/** The actor feet the order check tests against: the places people wait, stand, take a cup and put one down, and the helpers' homes. */
export function reviewPlaces(l: Layout): { name: string; x: number; y: number }[] {
  const { x, base } = l.stall, at = thelaAt(l);
  const places = [
    ...l.waiting.map((p, i) => ({ name: `wait${i}`, x: p.x, y: p.y })),
    ...l.standing.map((p, i) => ({ name: `stand${i}`, x: p.x, y: p.y })),
    { name: 'ends.left', x: l.ends.left.x, y: l.ends.left.y },
    { name: 'ends.right', x: l.ends.right.x, y: l.ends.right.y },
    { name: 'keeper', x: l.keeper.x, y: l.keeper.y },
    { name: 'cook', x: x - 36, y: base - 3 },
    { name: 'bashir', x: x + 17, y: base - 5 },
    { name: 'guddu', x: x + 56, y: base - 5 },
    { name: 'baba', x: at.x + at.w / 2 + 1, y: base - 4 },
  ];
  return places;
}

/** Every content list the register must cover, for the completeness test. */
export const REVIEW_REQUIRED = {
  things: THINGS.map((t) => t.id),
  pieces: PIECES.map((p) => p.id),
  works: WORKS.map((w) => w.id),
  events: EVENTS.map((e) => e.id),
  festivals: FESTIVALS.map((f) => f.id),
  seasons: SEASONS.map((s) => `thela:${s.id}`),
  helpers: ['helper:keeper', 'helper:cook', 'helper:bashir', 'helper:guddu', 'helper:baba'],
};
