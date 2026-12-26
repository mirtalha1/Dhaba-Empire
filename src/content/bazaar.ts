// Chai for the shops of the bazaar: who orders, when the tray goes out, and what they say of it. Everyone is invented,
// and brought over from the first game.
export type ShopId = 'darzi' | 'hajjam' | 'school' | 'station' | 'adda';

export interface Shop {
  name: string;
  job: string;
  when: string;
  /** How far into the day their tray goes out. */
  at: number;
  cups: number;
  /** Of the price on the slate. It is bought by the tray and on account, so the quiet ones pay a bit less. */
  pay: number;
  /** The stars it takes for them to send word. */
  stars: number;
  ask: string;
  /** What they say: of a very good tray, a good one, a poor cup, a dear one, too few cups, and none at all. */
  says: { best: readonly string[]; good: readonly string[]; off: readonly string[]; dear: readonly string[]; few: readonly string[]; none: readonly string[] };
}

export const SHOPS: Record<ShopId, Shop> = {
  darzi: {
    name: 'Rafiq Darzi', job: 'Two sewing machines and a radio with one station', when: 'late in the morning', at: 0.27, cups: 6, pay: 0.9, stars: 2.4,
    ask: 'The boy who sews on the buttons brings a message. Could somebody bring chai to the shop every day? Uncle will pay at the end of the week.',
    says: { best: ['Aisi chai ho to sui khud chalti hai.', 'Is chai pe to sherwani muft si doon.'], good: ['Achi hai. Do kaaj ban gaye ek ghoont mein.', 'Theek hai, ustaad. Kal bhi bhejna.'], off: ['Chai ka naap theek nahi aaya aaj.', 'Yeh to udhar ke dobara seeni paregi.'], dear: ['Itne mein to main shalwar si deta hoon.'], few: ['Shagird muun dekhtay reh gaye. Cup kam thay.'], none: ['Aaj tray khali aayi, ustaad.'] },
  },
  hajjam: {
    name: 'Shabbir Hajjam', job: 'Two chairs, one mirror and all the news in town', when: 'after midday', at: 0.44, cups: 5, pay: 0.9, stars: 2.8,
    ask: 'Shabbir comes over himself, with foam on one hand. Men wait longer for a shave when there is chai, he says. He would take it every day.',
    says: { best: ['Gahak shave ke baad bhi nahi uthtay!', 'Chai aisi ke ustra ruk gaya.'], good: ['Achi hai. Khabrein bhi garam, chai bhi.', 'Chalay gi, bhai. Bohat achi.'], off: ['Aaj chai ki cutting theek nahi hui.', 'Gahak ne poocha, yeh kya hai?'], dear: ['Bhai, itne mein to main do shave karta hoon.'], few: ['Do gahak ne aik cup baant ke piya.'], none: ['Gahak baithay rahe, chai nahi aayi.'] },
  },
  school: {
    name: 'School staff room', job: 'Miss Rubina, eight teachers, one table and a pile of homework', when: 'at the morning break', at: 0.19, cups: 10, pay: 0.95, stars: 3.2,
    ask: 'A girl with two plaits puts a folded note on your counter. The staff room would like chai at the break. It is signed, and underlined twice.',
    says: { best: ['Dus mein se dus. Aur main dus nahi deti.', 'Is chai ke baad to class eight bhi seedhi lagti hai.'], good: ['Achi koshish. Isi tarah mehnat karein.', 'Staff room khush hai, shukriya.'], off: ['Chai ko dobara karne ki zaroorat hai.', 'Aaj ki chai fail hai, maazrat.'], dear: ['Teacher ki tankhwah dekhi hai aap ne?'], few: ['Teen teachers bina chai ke class mein gaye.'], none: ['Break khatam ho gayi, chai nahi aayi.'] },
  },
  station: {
    name: 'Station master', job: 'Latif Sahib, who knows when the train will really come', when: 'in the afternoon, before the evening train', at: 0.52, cups: 8, pay: 1, stars: 3.6,
    ask: 'A porter in a red shirt comes in from the junction. The station master has a flask that leaks and a train that is late. Chai every day, he asks, before the evening train.',
    says: { best: ['Aisi chai pe to train bhi ruk jaye.', 'Chai time pe, train late. Yeh Lalamusa hai.'], good: ['Achi hai. Hari jhandi.', 'Theek hai bhai, signal down.'], off: ['Aaj ki chai patri se utar gayi.', 'Laal jhandi, bhai. Laal jhandi.'], dear: ['Itne mein to Gujrat ka ticket aa jata hai.'], few: ['Kuli bechare reh gaye. Cup kam thay.'], none: ['Train aa gayi, chai nahi aayi. Kamaal hai.'] },
  },
  adda: {
    name: 'Bus adda', job: 'Munshi Akbar, conductors, drivers, and one man shouting Lahore, Lahore, Lahore', when: 'in the evening', at: 0.69, cups: 14, pay: 1.1, stars: 4,
    ask: 'Munshi Akbar runs the bus stand and does not say please. Chai for all his drivers, every evening, whether you are full or not. He pays more than your usual price.',
    says: { best: ['Driver kehte hain, pehlay chai, phir Lahore!', 'Horn se tareef kar rahe hain, sun lo.'], good: ['Theek hai. Gaari time pe niklay gi.', 'Drivers khush. Main bhi.'], off: ['Aik driver ne chai tyre pe daal di.', 'Yeh pi ke to neend aa jaye gi.'], dear: ['Mehngi hai. Diesel hai ya chai?'], few: ['Aadhe drivers reh gaye, bhai!'], none: ['Paanch bussein khari hain. Chai kahan hai?'] },
  },
};
export const SHOP_IDS = Object.keys(SHOPS) as ShopId[];
