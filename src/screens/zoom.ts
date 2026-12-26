// The things on the stall that come up close when tapped: the price slate, the matka and the rest.
import { EXTRAS, GOODS, LASSI, PAKORA, PRICE, RUSK, SNACK } from '../content/economy.ts';
import { keeps, servings } from '../rules/larder.ts';
import { cupCostOf, eventOf, iceDay, larderNow, shelfNow, weatherOf, type Game } from '../rules/game.ts';
import { amount, cupsFrom, GOOD_IDS } from '../rules/stock.ts';
import { picture, iceLive, iceLater, iceRow, TODAY } from './panel.ts';

/** What can be tapped, apart from the stall itself and the milestone. The radio opens the sound box instead. */
export type Thing = 'slate' | 'matka' | 'rusks' | 'packets' | 'radio' | 'mitthu' | 'tv' | 'fridge' | 'store' | 'shelf';
/** The ones that stand on the street and can be tapped there. Your shelf is opened from the market. */
export type OnStreet = Exclude<Thing, 'shelf'>;

const rupees = (n: number) => `Rs ${n.toLocaleString('en-US')}`;
const shut = '<button class="go" data-do="zoom-close">Done</button>';

/** The slate as it is chalked: what is sold, and for how much. The price of chai is changed right on it. */
function slate(g: Game): string {
  const price = g.settings.price, line = (name: string, value: number) => `<div class="ln"><span>${name}</span><output>${rupees(value)}</output></div>`;
  return `<h2>Chai Dhaba</h2>
    <div class="ln chai"><span>Chai</span><button data-price="-1" aria-label="Lower the price"${price <= PRICE.min ? ' disabled' : ''}>−</button><output>${rupees(price)}</output><button data-price="1" aria-label="Raise the price"${price >= PRICE.max ? ' disabled' : ''}>+</button></div>
    ${g.things.includes('rusks') ? line('Cake rusk', RUSK.price) : ''}
    ${g.things.includes('packets') ? line('Snack packets', SNACK.price) : ''}
    ${g.things.includes('nasreen') ? line('Pakoray', PAKORA.price) : ''}
    ${g.things.includes('lassi') ? line('Lassi', LASSI.price) : ''}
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
  if (what === 'rusks') return `<h2>Cake rusk</h2><p>${rupees(RUSK.price)} each, and about one buyer in four takes one. There ${larderNow(g).rusk === 1 ? 'is' : 'are'} ${servings('rusk', larderNow(g).rusk ?? 0)} in the jar. The market sells ${EXTRAS.rusk.pack} for ${rupees(EXTRAS.rusk.rupees)}.</p>${shut}`;
  if (what === 'mitthu') return `<h2>Mitthu</h2><p class="say">“${['Mithu ko chai do!', 'Chai! Chai!', 'Khush aamdeed!'][g.saves % 3]}”</p>${shut}`;
  if (what === 'tv') {
    const event = eventOf(g);
    return `<h2>Khabrain, the news</h2><div class="screen"><p>${TODAY[weatherOf(g)][1]}</p>${event ? `<p>${event.name}.</p>` : ''}</div><p class="soft">The dramas and matches of the first game are not on this TV yet.</p>${shut}`;
  }
  const left = cupsFrom(shelfNow(g), g.settings.recipe, g.settings.sweet), title = what === 'fridge' ? 'The fridge' : what === 'store' ? 'The pantry' : 'Your shelf';
  const about = what === 'fridge' ? 'No milk ever turns in here. ' : what === 'store' ? 'Bought by the sack, so doodh, patti and cheeni cost a tenth less. ' : '';
  const jars = keeps(g.things).map((id) => `${EXTRAS[id].name}: ${larderNow(g)[id] ? servings(id, larderNow(g)[id]!) : 'none'}.`).join(' ');
  const goods = GOOD_IDS.filter((id) => id !== 'gur' || g.things.includes('gur')).map((id) => `${GOODS[id].name}: ${amount(id, shelfNow(g)[id])}.`).join(' ');
  return `<h2>${title}</h2>${picture('shelf')}<p>${about}There is enough for ${left} ${left === 1 ? 'cup' : 'cups'}.</p><p class="soft">${goods} ${jars}</p>${shut}`;
}
