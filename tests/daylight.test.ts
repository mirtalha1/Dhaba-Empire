import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atStall, azanAt, AZAN_SPAN, AZANS, calls, daylight, hourOf, roadGap, schoolAt, trainAt, type Call } from '../src/views/daylight.ts';
import { dayShape } from '../src/rules/day.ts';
import { Sound } from '../src/sound/sound.ts';

const WEATHERS = ['clear', 'fog', 'rain', 'heat', 'dust'] as const;
const apart = (a: number, b: number) => Math.hypot(((a >> 16) & 255) - ((b >> 16) & 255), ((a >> 8) & 255) - ((b >> 8) & 255), (a & 255) - (b & 255));

test('the light at six, at nine and at noon is plainly different', () => {
  const [six, nine, noon] = [0, 0.5, 1].map((k) => daylight(k, 'clear'));
  assert.ok(apart(six.tint, nine.tint) > 100, 'dawn is shaded');
  assert.ok(apart(six.top, noon.top) > 150, 'the sky turns over');
  assert.ok(six.lamps === 0 && nine.lamps === 0, 'the stall opens by daylight, with nothing lit');
  assert.ok(noon.glare > nine.glare + 0.15, 'noon glares');
  assert.ok(six.sun.y - noon.sun.y > 0.7, 'the sun climbs');
  for (const weather of WEATHERS) assert.ok(apart(daylight(0, weather).tint, daylight(1, weather).tint) > 80, `${weather} still goes from dim to bright`);
  assert.ok(apart(daylight(0, 'clear', true).tint, daylight(1, 'clear', true).tint) > 80, 'an evening goes dark');
});

test('nothing in the light jumps from one moment to the next', () => {
  for (const evening of [false, true]) for (const weather of WEATHERS) for (let i = 1; i <= 300; i++) {
    const a = daylight((i - 1) / 300, weather, evening), b = daylight(i / 300, weather, evening);
    assert.ok(apart(a.tint, b.tint) < 8 && Math.abs(a.lamps - b.lamps) < 0.05 && Math.abs(a.wash - b.wash) < 0.05, `${weather} at ${i}`);
  }
});

test('four azans pass through the day, each for a short while', () => {
  assert.equal(AZANS.length, 4);
  for (const at of AZANS) {
    assert.ok(azanAt(at), `azan at ${at}`);
    assert.equal(azanAt(at)!.p, 0);
    assert.ok(azanAt(at + AZAN_SPAN * 0.5));
    assert.equal(azanAt(at + AZAN_SPAN + 0.01), null);
  }
  assert.equal(azanAt(0.25), null);
});

test('who is about and what is heard change with the hours', () => {
  assert.equal(hourOf(0), 6);
  assert.equal(hourOf(1), 12);
  assert.ok(roadGap(0.05) > 3 * roadGap(0.4), 'the road is quiet at dawn and busy at eight');
  assert.ok(schoolAt(0.33, 'clear', false) !== null && schoolAt(0.8, 'clear', false) === null && schoolAt(0.33, 'rain', false) === null && schoolAt(0.33, 'clear', true) === null);
  assert.ok(trainAt(0.1) !== null && trainAt(0.4) === null);
  const heard = (k: number) => calls(k, 'clear').map(([c]) => c).join();
  assert.equal(new Set([0.05, 0.3, 0.6, 0.9].map(heard)).size, 4);
});

test('every sound of the day can be made', () => {
  const made: number[] = [];
  const param = () => ({ value: 0, setValueAtTime: (v: number) => made.push(v), linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: (v: number) => assert.ok(v > 0, 'a ramp to nothing is refused by the browser') });
  const node = () => ({ frequency: param(), gain: param(), Q: param(), connect: (to: unknown) => to, start: () => {}, stop: () => {} });
  const ac = { state: 'running', currentTime: 0, sampleRate: 100, destination: {}, createOscillator: node, createGain: node, createBiquadFilter: node, createBufferSource: node, createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }) };
  Object.assign(globalThis, { document: { hidden: false } });
  const sound = new Sound(null, () => {});
  Object.assign(sound, { ac });
  const all = new Set<Call>([false, true].flatMap((evening) => WEATHERS.flatMap((w) => [0.05, 0.3, 0.6, 0.9].flatMap((k) => calls(k, w, evening).map(([c]) => c)))));
  for (const call of all) {
    const before = made.length;
    for (let t = 0; t < 120; t += 10) {
      ac.currentTime = t;
      sound.around([[call, 1]]);
    }
    assert.ok(made.length > before, call);
    sound.around([]);
  }
  sound.whistle();
  for (const noise of ['tap', 'coin', 'buy', 'open', 'close', 'win', 'dhol', 'bleat', 'salute', 'call', 'dial', 'smash'] as const) sound.play(noise);
});

test('a whole day goes from dawn through noon to sunset, and on into the night, without a jump', () => {
  for (const until of [19, 23]) for (const weather of WEATHERS) for (let i = 1; i <= 600; i++) {
    const a = daylight((i - 1) / 600, weather, false, until), b = daylight(i / 600, weather, false, until);
    assert.ok(apart(a.tint, b.tint) < 8 && Math.abs(a.lamps - b.lamps) < 0.05 && Math.abs(a.wash - b.wash) < 0.06, `${weather} to ${until} at ${i}`);
  }
  const at = (hour: number) => daylight((hour - 6) / 17, 'clear', false, 23);
  assert.ok(at(9).lamps === 0 && at(15).lamps === 0 && at(19).lamps === 0 && at(20).lamps > 0.5 && at(22).lamps === 1, 'lamps come on after seven');
  assert.ok(apart(at(12).tint, at(19).tint) > 80 && apart(at(19).tint, at(22).tint) > 60, 'noon, sunset and night are plainly different');
  assert.equal(hourOf(1, false, 19), 19);
  assert.ok(roadGap((17 - 6) / 13, false, 19) < roadGap((15 - 6) / 13, false, 19), 'busier at five than at three');
});

// Mir has reported this more than once: a stall with no light of its own, still open in the dark.
test('a stall with no light of its own is only ever open by daylight', () => {
  const bright = (c: number) => (((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255)) / 3;
  for (let day = 1; day <= 60; day++) for (const chapter of [1, 2, 3]) {
    const { from, until } = dayShape(day, chapter, false, false);
    assert.ok(from >= 6 && until <= 19, `day ${day} runs ${from} to ${until}`);
  }
  for (const weather of WEATHERS) for (let i = 0; i <= 400; i++) {
    const light = daylight(i / 400, weather, false, 19), hour = hourOf(i / 400, false, 19).toFixed(1);
    assert.equal(light.lamps, 0, `${weather}: something is lit at ${hour}`);
    assert.ok(bright(light.tint) >= 170, `${weather}: too dark at ${hour}`);
  }
});

test('whoever trades after dark without a meter has a lantern', () => {
  assert.deepEqual(atStall([], true), ['laltain']);
  assert.deepEqual(atStall(['meter'], true), ['meter']);
  assert.deepEqual(atStall(['laltain'], true), ['laltain']);
  assert.deepEqual(atStall(['roof'], false), ['roof']);
});
