import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TRAIN, TRAINS, trainAt, trainHead, trainKForPole } from '../src/views/daylight.ts';
import { LAYER } from '../src/views/layers.ts';
import { poleXs } from '../src/views/paint/fine/ground.ts';
import { fixtures } from '../src/views/fixtures.ts';
import { layout } from '../src/views/layout.ts';
import { ENDS, WAIT } from '../src/rules/places.ts';
import { ROOF_BACK_LINE, ROOF_FRONT_LINE, roofPosts } from '../src/views/paint/fine/stall.ts';

// Mir: "the train seems to be magically in front of poles when tracks are behind".
test('the train is drawn over the land and under the poles and trees', () => {
  assert.ok(LAYER.train > LAYER.land, 'the train is over the fields and town behind it');
  assert.ok(LAYER.near > LAYER.train, 'the poles and roadside trees are in front of the train');
  assert.ok(LAYER.land > LAYER.sun, 'the land is in front of the sun');
});

test('there is a moment in the morning when a carriage passes in front of a pole and behind it', () => {
  for (const w of [160, 180, 195, 240, 320]) {
    for (const poleX of poleXs(w)) {
      const k = trainKForPole(w, poleX);
      assert.ok(k > TRAINS[0][0] && k < TRAINS[0][1], `the train is in its first run at ${w} wide`);
      assert.ok(trainAt(k) !== null);
      const head = trainHead(k, w)!;
      const under = [0, 1, 2, 3, 4, 5, 6].some((i) => { const from = head - (i + 1) * TRAIN.car; return poleX >= from && poleX <= from + TRAIN.car - 1; });
      assert.ok(under, `a carriage covers the pole at ${poleX} when ${w} wide`);
    }
  }
});

// Mir: "when thatched roof is bought people pass through its pillars".
test('the roof posts are their own pieces, behind a customer at the counter and in the yard', () => {
  const l = layout(195, 180), base = l.stall.base, posts = roofPosts(l);
  // a customer taking or returning a cup stands in front of the right front and back posts
  const end = { x: l.stall.x + ENDS.right.x, y: base + ENDS.right.y };
  for (const x of [posts.front[1], posts.back[1]]) {
    assert.ok(Math.abs(end.x - x) < 6, `a counter-end customer overlaps the post at ${x}`);
  }
  assert.ok(posts.front[1] > end.x - 6 && posts.front[1] < end.x + 6, 'the right front post is inside a customer\'s body');
  assert.ok(posts.back[1] > end.x - 6 && posts.back[1] < end.x + 6, 'the right back post is inside a customer\'s body');
  for (const things of [['chhappar'], ['tin'], ['pakka']] as const) {
    const list = fixtures(l, [...things], {}, false);
    const depth = (name: string): number => { const f = list.find((x) => x.name === name); assert.ok(f, `${things[0]}: ${name} is drawn`); return f.depth; };
    const front = depth('roof-posts-front'), back = depth('roof-posts-back'), top = depth(things[0] === 'chhappar' ? 'thatch' : 'tin');
    assert.equal(front, base + ROOF_FRONT_LINE, `${things[0]}: front posts stand on the table's front line`);
    assert.equal(back, base + ROOF_BACK_LINE, `${things[0]}: back posts stand on the table's back line`);
    assert.ok(front < end.y, `${things[0]}: a customer at the counter end draws over the front posts`);
    assert.ok(back < end.y, `${things[0]}: a customer at the counter end draws over the back posts`);
    assert.ok(top > front && top > back, `${things[0]}: the canopy is still over the posts`);
    assert.ok(front < top && back < top, `${things[0]}: the posts are under the canopy`);
    // every waiting place is in front of the front posts too
    for (const w of WAIT) assert.ok(base + w.y > front, `${things[0]}: waiting place ${JSON.stringify(w)} is behind the roof posts`);
  }
  assert.ok(posts.front.length === 2 && posts.back.length === 2, 'a roof has four posts');
});
