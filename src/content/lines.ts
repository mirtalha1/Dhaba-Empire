// What customers say. Roman Urdu, carried over from the current game. Each line says something true.

/** For milk, patti and sugar: [when there is too little, when there is too much]. */
export const CUP_LINES: readonly (readonly [readonly string[], readonly string[]])[] = [
  [
    ['Doodh to daalo, ustaad!', 'Pani wali chai hai.', 'Doodh thora aur hota!'],
    ['Yeh chai hai ya doodh?', 'Doodh zyada ho gaya.', 'Bachon wali chai lagti hai.'],
  ],
  [
    ['Patti zyada daalo!', 'Karak banao, ustaad!', 'Itni halki? Neend nahi khulegi.'],
    ['Bohat karvi hai!', 'Patti kam karo, bhai.', 'Karvi hai, ustaad. Patti kam.'],
  ],
  [
    ['Cheeni kam hai.', 'Thori meethi karo!', 'Pheeki hai yaar.'],
    ['Itni meethi? Tauba!', 'Cheeni kam, ustaad!', 'Chai hai ya sharbat?'],
  ],
];

export const HAPPY_LINES = ['Wah, maza aa gaya!', 'Kya baat hai, ustaad!', 'Ek aur cup!', 'Dil khush ho gaya.'] as const;
export const FINE_LINES = ['Theek hai chai.', 'Achi hai, bhai.'] as const;
/** {p} is the price asked. */
export const DEAR_LINES = ['{p} rupay? Rehne do.', 'Itna mehnga? Na bhai.', 'Thora kam karo na, ustaad.'] as const;
/** Said by someone who would have bought a good cup at this price. */
export const POOR_CUP_LINES = ['Suna hai chai mein dam nahi.', 'Is se achi ghar pe bana lun.', 'Recipe theek karo, phir aate hain.'] as const;
export const WAIT_LINES = ['Bohat der lagti hai.', 'Phir aaun ga.'] as const;
