// Chai Dhaba: the jantri, the calendar on the wall. What each day of the week is like in Lalamusa, in words. The numbers behind it are WEEK in sim.js.
const Jantri = (() => {
  const pc = x => Math.round(Math.abs(x - 1) * 100) + '%';
  // c.meat: something on the menu is made with qeema. Without it nothing is promised about dishes with meat. c.fridge: there is a fridge.
  const DAYS = {
    peer: () => 'Everybody is back at work. The morning is the busiest part of the day.',
    mangal: c => `Gosht ka nagha: no butcher opens today or tomorrow. More people eat out${c.meat ? `, and a dish with meat is worth ${pc(Sim.RARE)} more` : ''}.`,
    budh: c => `The second day of the nagha, and the quietest of the week. More people eat out${c.meat ? `, and a dish with meat is worth ${pc(Sim.RARE)} more` : ''}.`,
    jumerat: c => `People go to the darbar in the evening and stop here on the way back. They tip half as much again.${c.owed ? ' The shops of the bazaar pay what is in the khata.' : ''}`,
    juma: () => 'Around one everybody is at Juma prayers and the road is empty. Then they all come out at once.',
    hafta: () => 'Nobody has to get up early tomorrow, so the evening is long and busy.',
    itwaar: () => `A slow morning, then people on a day out. At the Itwaar bazaar dry goods are ${pc(Sim.BAZAAR)} cheaper.`,
  };
  // the same in one line for the plan, with what is worth doing today because of the days that follow
  const PLAN = {
    peer: c => 'The morning is the busiest part.' + (c.meat ? ` No butcher opens for the next two days, so buy qeema today.${c.fridge ? '' : ' Without a fridge half of it goes sour each night.'}` : ''),
    mangal: () => 'Gosht ka nagha: no butcher opens, and more people eat out.',
    budh: () => 'The nagha goes on, and it is the quietest day of the week.',
    jumerat: c => `Busy in the evening, and people tip well.${c.owed ? ' The bazaar pays its khata tonight.' : ''}`,
    juma: () => 'Empty during Juma prayers around one, then a rush.',
    hafta: () => 'A long, busy evening.',
    itwaar: () => `A slow morning. Dry goods are ${pc(Sim.BAZAAR)} cheaper.`,
  };
  const does = (id, c = {}) => DAYS[id](c), plan = (id, c = {}) => PLAN[id](c);
  return { does, plan };
})();
if (typeof module !== 'undefined') { globalThis.Sim = globalThis.Sim || require('./sim.js'); module.exports = Jantri; }
