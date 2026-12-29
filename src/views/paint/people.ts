// Who people are: their clothes and faces, and the box each is drawn in. The drawing is in fine/people.ts.
import { C } from './draw.ts';
import { makeRng } from '../../rules/rng.ts';

export interface Look {
  skin: string;
  top: string;
  f?: boolean;
  dup?: string;
  hat?: number;
  beard?: boolean;
  grey?: boolean;
  shawl?: string | false;
  mush?: boolean;
  vest?: string | false;
  shal?: string;
  apron?: string;
  specs?: boolean;
  /** A folded newspaper under the far arm. */
  paper?: boolean;
  /** A milk can carried in the far hand. */
  can?: boolean;
  /** What they have against the rain. The umbrella's handle is in the far hand; its top is drawn on its own. */
  rain?: 'umbrella' | 'coat' | 'bag';
  /** The colour of a raincoat, a shopping bag or an umbrella. */
  wet?: string;
}

/** 'carry' is walking with a glass in hand. 'pawa' is the chai maker with the full measure raised, 'pour' and 'pour2' tipping it. 'whold' and 'wsip' are the steel tumbler at the matka. */
export type Pose = 'stand' | 'walk0' | 'walk1' | 'walk2' | 'walk3' | 'carry0' | 'carry1' | 'carry2' | 'carry3' | 'sit' | 'hold' | 'sip' | 'sithold' | 'sitsip' | 'whold' | 'wsip' | 'pawa' | 'pour' | 'pour2' | 'give' | 'wash' | 'wash2';

export const SPRITE = { w: 36, h: 38, footX: 15, footY: 35 } as const;
const KURTA = ['#e9e2cf', '#7fa6c9', '#5d8a62', '#b9a5d6', '#c98f4e', '#6d7886', '#d5c7a1', '#3f6d8c', '#d9738d', '#e2a23b'];

/** The same number always gives the same person. */
export function lookFor(seed: number, f: boolean): Look {
  const r = makeRng(seed);
  const pickOf = <T>(list: readonly T[]): T => list[Math.floor(r() * list.length)];
  return {
    skin: pickOf(C.skin), top: pickOf(KURTA), f,
    dup: pickOf([C.pink, C.gold, C.teal, C.red, '#8e5bd0']),
    hat: f ? 0 : r() < 0.45 ? 1 + Math.floor(r() * 3) : 0,
    beard: !f && r() < 0.5, grey: r() < 0.2,
    shawl: !f && r() < 0.45 && pickOf([C.dred, '#54607a', '#4b6b44']),
    mush: r() < 0.6,
    vest: !f && r() < 0.35 && pickOf(['#4a3550', '#5a3a24', '#26485a', '#6b2a3a']),
    shal: r() < 0.5 ? '#f3ead6' : undefined,
  };
}

const COATS = ['#e9c23c', '#3f6d8c', '#4f7a58', '#8a5a3a', '#b8485a'];
const BAGS = ['#f4f7f8', '#f4f7f8', '#c4e6f4', '#f6efc4'];
const BROLLIES = ['#2b2a36', '#2b2a36', '#3f6d8c', '#6b2a3a', '#4f7a58'];

/** The same person, caught in the rain: with an umbrella, in a raincoat or under a shopping bag. */
export function inRain(look: Look, seed: number): Look {
  const r = makeRng(seed + 911), pickOf = (list: readonly string[]): string => list[Math.floor(r() * list.length)];
  const throwOf = r();
  // a hand that already carries something cannot hold an umbrella too
  const rain = look.rain ?? (throwOf < 0.4 && !look.can ? 'umbrella' : throwOf < 0.7 ? 'coat' : 'bag');
  return { ...look, rain, wet: look.wet ?? pickOf(rain === 'coat' ? COATS : rain === 'bag' ? BAGS : BROLLIES), paper: look.paper && rain !== 'umbrella' };
}

export const KEEPER: Look = { skin: C.skin[0], top: '#fff3df', apron: C.red, hat: 0, mush: true };
