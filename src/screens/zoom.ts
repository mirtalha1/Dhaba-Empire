// The things on the stall that come up close when tapped: the price slate, the matka and the rest.
import { roomOf, wireOf } from '../rules/power.ts';
import { babaWords } from './baba.ts';
import { tvHtml } from './tv.ts';
import { EXTRAS, GOODS, PRICE, SNACK } from '../content/economy.ts';
import { DISHES } from '../content/dishes.ts';
import { serves, sidePrice } from '../rules/sides.ts';
import { keeps, servings } from '../rules/larder.ts';
import { cupCostOf, iceDay, larderNow, shelfNow, type Game } from '../rules/game.ts';
import { amount, cupsFrom, GOOD_IDS } from '../rules/stock.ts';
import { picture, iceLive, iceLater, iceRow } from './panel.ts';

/** What can be tapped, apart from the stall itself and the milestone. The radio opens the sound box instead. */
export type Thing = 'slate' | 'matka' | 'rusks' | 'packets' | 'radio' | 'mitthu' | 'tv' | 'fridge' | 'store' | 'shelf' | 'thela';
/** The ones that stand on the street and can be tapped there. Your shelf is opened from the market. */
export type OnStreet = Exclude<Thing, 'shelf'>;

const rupees = (n: number) => `Rs ${n.toLocaleString('en-US')}`;
const shut = '<button class="go" data-do="zoom-close">Done</button>';

/** The slate as it is chalked: what is sold, and for how much. The price of chai is changed right on it. */
function slate(g: Game): string {
  const price = g.settings.price, line = (name: string, value: number) => `<div class="ln"><span>${name}</span><output>${rupees(value)}</output></div>`;
  return `<h2>Chai Dhaba</h2>
    <div class="ln chai"><span>Chai</span><button data-price="-1" aria-label="Lower the price"${price <= PRICE.min ? ' disabled' : ''}>−</button><output>${rupees(price)}</output><button data-price="1" aria-label="Raise the price"${price >= PRICE.max ? ' disabled' : ''}>+</button></div>
    ${g.things.includes('packets') ? line('Snack packets', SNACK.price) : ''}
    ${serves(g.things).map((id) => line(DISHES[id].name, sidePrice(id, g.settings))).join('')}
    <p>A cup costs you ${rupees(cupCostOf(g))} to make. ${g.phase === 'open' ? 'A new price counts from the next cup you pour.' : 'People see this price as they walk up.'}</p>
    ${shut}`;
}

function matka(g: Game): string {
  const ice = g.phase === 'open' ? iceLive(g) : g.phase === 'before' ? iceRow(g) + iceLater(g) : '';
  return `<h2>The matka</h2><p>A free drink of cool water, so people wait longer in the line.</p>
    ${ice || (iceDay(g) ? '' : '<p class="soft">Ice for it is sold on hot mornings, when there is no lassi on the stall.</p>')}${shut}`;
}

/** What the card says of this thing just now. */
export function zoomHtml(g: Game, what: Thing): string {
  if (what === 'slate') return slate(g);
  if (what === 'matka') return matka(g);
  if (what === 'packets') return `<h2>Nimko, paapar and biscuits</h2><p>${rupees(SNACK.price)} a packet, printed on each one. About one buyer in four takes one, and they never spoil. There ${larderNow(g).packet === 1 ? 'is' : 'are'} ${servings('packet', larderNow(g).packet ?? 0)} on the strips. The market sells ${EXTRAS.packet.pack} for ${rupees(EXTRAS.packet.rupees)}.</p>${shut}`;
  if (what === 'rusks') return `<h2>Cake rusk</h2><p>${rupees(sidePrice('rusk', g.settings))} each, and about one buyer in four takes one. There ${larderNow(g).rusk === 1 ? 'is' : 'are'} ${servings('rusk', larderNow(g).rusk ?? 0)} in the jar. The market sells ${EXTRAS.rusk.pack} for ${rupees(EXTRAS.rusk.rupees)}.</p>${shut}`;
  if (what === 'mitthu') return `<h2>Mitthu</h2><p class="say">“${['Mithu ko chai do!', 'Chai! Chai!', 'Khush aamdeed!'][g.saves % 3]}”</p>${shut}`;
  if (what === 'thela') return `<div class="note story">${babaWords(g)}</div>${shut}`;
  if (what === 'tv') return wireOf(g.things, g.wire).resting === 'tv' ? `<h2>The TV is off</h2><p>The neighbour’s wire is carrying your bulbs. It runs only two things at once: choose on Plan, or buy your own meter.</p>${shut}` : `${tvHtml()}${shut}`;
  const left = cupsFrom(shelfNow(g), g.settings.recipe, g.settings.sweet), title = what === 'fridge' ? 'The fridge' : what === 'store' ? 'The pantry' : 'Your shelf';
  const about = what === 'fridge' ? `It keeps ${roomOf(g.things)} litres of anything cold fresh overnight. ` : what === 'store' ? 'Bought by the sack, so doodh (milk), patti (tea) and cheeni (sugar) cost 15% less. ' : '';
  const jars = keeps(g.things).map((id) => `${EXTRAS[id].name}: ${larderNow(g)[id] ? servings(id, larderNow(g)[id]!) : 'none'}.`).join(' ');
  const goods = GOOD_IDS.filter((id) => id !== 'gur' || g.things.includes('gur')).map((id) => `${GOODS[id].name}: ${amount(id, shelfNow(g)[id])}.`).join(' ');
  return `<h2>${title}</h2>${picture('shelf')}<p>${about}There is enough for ${left} ${left === 1 ? 'cup' : 'cups'}.</p><p class="soft">${goods} ${jars}</p>${shut}`;
}
