// The three parts of the climb from a bare stall. Each ends when its goals are met and the player says so.
export const CHAPTERS = [
  { name: 'Naya khokha', english: 'A new stall', next: 'Make it a pakka dhaba', goals: { cups: 1200, stars: 2.4, things: 18, needs: [] as readonly string[] } },
  { name: 'Pakka dhaba', english: 'A proper dhaba', next: 'Become famous on the GT Road', cityNext: 'Become famous in Lahore', goals: { cups: 3400, stars: 3.9, things: 0, needs: ['bashir', 'guddu'] as readonly string[] }, begins: 'The bazaar knows your name now. There is money to build with, and more hands than your own to hire.', built: 'The mason has put up a brick room behind your table, with a wall of your own to paint. The khokha is a dhaba now.', gift: 'A brick room goes up behind the stall, free.' },
  { name: 'Mashhoor dhaba', english: 'A famous dhaba', next: null, goals: { cups: 6000, stars: 4.2, things: 0, needs: ['hall'] as readonly string[] }, begins: 'Drivers plan their stops around you. A dhaba this well known could carry its name to Lahore.', cityBegins: 'People cross the city for your chai now. Drivers from home ask for you by name.' },
] as const;
