import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planVisits, type Festive, type Visit } from '../src/rules/visits.ts';
import { festivalOn } from '../src/rules/calendar.ts';

const ORDER = ['faqir', 'milkman', 'bus', 'credit', 'family', 'friend', 'inspector', 'sipahi', 'wallet', 'kettle', 'vlogger', 'qawwal', 'rival'];
const days = Array.from({ length: 30 }, (_, i) => i + 1);
const callers = (seed: number, festive: (d: number) => Festive | null): Visit[][] =>
  days.map((d) => planVisits(seed, d, 240, d < 3 ? [] : ['master'], festive(d), (x) => !!festive(x)));

test('callers take turns, two a day and no one twice running', () => {
  for (const seed of [1, 7, 99]) {
    const plan = callers(seed, () => null);
    for (const [i, day] of plan.entries()) {
      assert.equal(day.length, 2, `day ${i + 1}`);
      assert.notEqual(day[0].id, day[1].id, `day ${i + 1}`);
      if (i) assert.ok(day.every((v) => v.id !== plan[i - 1][0].id && v.id !== plan[i - 1][1].id), `day ${i + 1} repeats day ${i}`);
    }
    assert.deepEqual([...new Set(plan.flat().map((v) => v.id))].sort(), [...ORDER].sort());
  }
});

test('festival days still keep nobody coming two days running', () => {
  for (const seed of [1, 7, 99]) {
    const on = (d: number): Festive | null => {
      const f = festivalOn(d);
      if (f?.festival.id === 'azadi') return 'bikers';
      if (f?.festival.id === 'basant' && f.n === 1) return 'dor';
      if (f?.festival.id === 'azha' && f.n === 2) return 'gosht';
      return d === 8 ? 'salis' : null;
    };
    const plan = callers(seed, on);
    for (const [i, day] of plan.entries()) {
      assert.equal(day.length, 2, `day ${i + 1}`);
      assert.notEqual(day[0].id, day[1].id, `day ${i + 1}`);
      if (on(i + 1)) assert.equal(day[0].id, on(i + 1), `day ${i + 1}`);
      if (i) assert.ok(day.every((v) => v.id !== plan[i - 1][0].id && v.id !== plan[i - 1][1].id), `day ${i + 1} repeats day ${i}`);
    }
  }
});
