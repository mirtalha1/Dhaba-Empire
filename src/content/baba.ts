// Baba Karam Din and his cart. He has his own goods and his own way of cooking, so none of it is the player's to set.
// What the player decides is whether he has his old place back, and whether to go halves on his sacks each season.
import type { Weather } from '../rules/weather.ts';

/**
 * `from` is the first morning word of him can come: after Dada's notebook has. His cart stops a few more people.
 * Going halves on the season's sacks costs `stake`, and his share of each plate is that many times bigger while the season lasts.
 */
export const BABA = { from: 8, more: 1.04, stake: 1000, halves: 1.75 } as const;

export interface Dish { name: string; does: string; /** Paid to you on each plate he sells. */ share: number; odds: Readonly<Record<Weather, number>>; calls: readonly [string, string] }

/** What the fields give in each season. */
export const MAUSAM = {
  khizan: { name: 'Shakarkandi', does: 'Sweet potato roasted in hot sand, cut open with nimbu and masala.', share: 25, odds: { clear: 0.18, rain: 0.2, fog: 0.28, heat: 0.07, dust: 0.14 }, calls: ['Garam shakarkandi! Ret mein bhuni hui!', 'Shakarkandi le lo, meethi hai shehad jaisi!'] },
  sardi: { name: 'Gajar ka halwa', does: 'Red winter carrots cooked for hours in milk, sugar and ghee.', share: 40, odds: { clear: 0.18, rain: 0.2, fog: 0.26, heat: 0.05, dust: 0.09 }, calls: ['Gajar ka halwa! Desi ghee ka, garma garam!', 'Laal gajar, khalis doodh. Aa jao!'] },
  basant: { name: 'Sarson ka saag', does: 'Mustard greens cooked slowly, with a hot roti and makhan on top.', share: 40, odds: { clear: 0.18, rain: 0.2, fog: 0.25, heat: 0.05, dust: 0.11 }, calls: ['Sarson ka saag! Upar se makhan!', 'Saag tayyar hai, roti garam hai!'] },
  bahar: { name: 'Tarbooz', does: 'The first watermelons of the year, cut to order with kala namak.', share: 20, odds: { clear: 0.2, rain: 0.07, fog: 0.04, heat: 0.36, dust: 0.28 }, calls: ['Laal laal tarbooz! Thanda meetha!', 'Kaat ke dikhata hoon, laal na ho to paise wapas!'] },
  garmi: { name: 'Falsay ka sharbat', does: 'Pressed by hand, for people who do not want chai in the heat.', share: 25, odds: { clear: 0.18, rain: 0.08, fog: 0.04, heat: 0.36, dust: 0.26 }, calls: ['Falsay ka sharbat! Garmi ka dushman!', 'Thanda thanda falsa! Bas chand din!'] },
  barsaat: { name: 'Bhutta', does: 'Corn turned over the coals and rubbed with nimbu and masala.', share: 20, odds: { clear: 0.18, rain: 0.34, fog: 0.2, heat: 0.12, dust: 0.1 }, calls: ['Garam bhutta! Nimbu masala laga ke!', 'Koylay pe bhuna bhutta! Baarish ka maza!'] },
} as const satisfies Record<string, Dish>;

export const WORDS = {
  rumour: 'The milkman says an old man with a cart was asking about you at the bus stop. “He wanted to know if it is true that there is chai on this corner again.”',
  hello: '“Salam, ustaad. Thirty-six years I stood beside your Dada’s stall, every season with whatever the fields gave.”',
  story: 'When the road was widened and the khokha came down, Baba Karam Din took his cart to Kharian. Now he has heard about yours.',
  deal: 'He buys his own goods and cooks his own way. All he asks is his old place beside you, and he pays for it as he paid your Dada: a little from every plate. His cart will stop a few more people, though some will eat his plate instead of yours.',
  yes: '“Shukriya, ustaad. Aap ka kona, mera haath.”',
  no: '“Koi baat nahi. Main yahin hoon.” His cart waits under a cloth. Tap it when you want him.',
  halves: '“Naya mausam, ustaad. The first sacks cost a lot. If you go halves with me on them, you go halves on what they earn.”',
} as const;
