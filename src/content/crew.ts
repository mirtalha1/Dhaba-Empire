// The small lives of the three who work for you: a story in four parts each, days off they ask for, and who stands in.
// Brought over from the first game's hazri register. Everyone here is invented.
export type Crew = 'bashir' | 'nasreen' | 'guddu';
export const CREW_IDS: readonly Crew[] = ['bashir', 'nasreen', 'guddu'];
export const CREW_NAMES: Record<Crew, string> = { bashir: 'Bashir Chacha', nasreen: 'Nasreen Apa', guddu: 'Guddu' };

/** Days worked before each part is told, the least days between two parts, and the part that asks something. */
export const TOLD = [1, 4, 8, 12] as const, APART = 3, ASKS = 2;
/** What a yes to the question costs, over how many days an advance comes back, how long they are away, and the share of the work the relative does. */
export const LIFE: Record<Crew, { cost: number; back?: number; days?: number; stand: number; gain: number }> = {
  bashir: { cost: 0, days: 7, stand: 0.75, gain: 0.15 },
  nasreen: { cost: 3000, back: 15, stand: 0.5, gain: 0.15 },
  guddu: { cost: 1200, days: 1, stand: 0.5, gain: 0.15 },
};
/** The share of the gain that a no still brings. */
export const SOFT = 0.5;
/**
 * What the end of Bashir Chacha's or Guddu's story does for your name: the stars it adds that evening after a yes and after a
 * no, and how much higher they settle for good after a yes. Quicker hands are worth little once the stall keeps up.
 */
export const NAMED: Partial<Record<Crew, { yes: number; no: number; settles: number }>> = { bashir: { yes: 0.25, no: 0.1, settles: 0.05 }, guddu: { yes: 0.25, no: 0.1, settles: 0.05 } };
/** Days off: asked for after this many days worked, this often, to be given within a few days. Given, they work better for a week; never given, slower for a few days. */
export const LEAVE = { from: 6, every: 6, days: 4, glad: 7, happy: 1.1, sulk: 3, slow: 0.9 } as const;

export const STORIES = {
    bashir: {
      by: { name: 'Shahid', who: 'His nephew Shahid', does: 'makes three kettles where he makes four', look: { skin: '#c98a5b', top: '#7a8f6b', apron: '#1f6b45', hat: 0, mush: true } },
      away: 'He is on Umrah', sign: 'Bashir Ahmed', later: { skin: '#c98a5b', top: '#fffaf0', apron: '#1f6b45', grey: true, beard: true, hat: 3 },
      story: [
        { text: 'For thirty-one years Bashir Chacha sold chai on platform 1 of Lalamusa Junction. When a horn blows he still looks up, and tells you which train it is and how late. The big kettle he pours from is the one he carried along the windows.', quote: 'Do minute ka stop, chalees cup. Haath kabhi nahi ruka, beta.' },
        { text: 'When the stove is off he counts his notes into a biscuit tin. It is for Umrah. The tin has been full twice. The first time it became his daughter’s wedding, the second time a new roof after the rain.', quote: 'Dabba bharta hai, khaali hota hai. Jab Allah bulaye ga, tab jaun ga.' },
        { text: 'The tin is full for the third time, and the group leaves for Lahore airport in the morning. He would be gone for seven days. For a month he has been showing his nephew Shahid the stove, and he has not dared to ask you.', a: 'Go, Chacha. We will manage', b: 'We need you here', yes: 'Half the bazaar walks him to the bus with garlands. He turns round three times: about the milk, about the patti, and about the milk again.', no: 'He nods, and puts the tin back behind the patti. The chai is as good as ever. He only talks a little less.' },
        { yes: 'He is home. There are dates from Madina and a sip of Zamzam for everybody who comes to shake his hand, and half the town comes. In front of the Kaaba, he says, he prayed for his family, for the country, and for your dhaba by name. He hangs up his old brass badge from platform 1. This is his place now.', no: 'The group is back without him. The tin has become school books and a uniform for his grandson. He laughs about it, and starts again from the bottom.', quote: 'Tumhara naam le kar dua ki, beta. Kettle ke liye bhi.', quoteNo: 'Allah ne kaam le liya paison se. Phir bhar jaye ga.' },
      ],
      brings: ['The whole bazaar talks of who sent him: your stars go up by 0.25, and settle a little higher for good. He is quicker at the stove too.', 'People like how he took it: your stars go up by 0.1. He is a little quicker at the stove too.'],
      wish: [
        { ask: 'An old friend is about to drive his last train. He has put it off until Bashir Chacha can sit beside him in the engine, as far as Jhelum.', quote: 'Us ki pehli gaari bhi main ne dekhi thi, beta.', did: 'He rode in the engine as far as Jhelum and was allowed to blow the horn. Twice.', miss: 'His friend drove the last train without him.' },
        { ask: 'His new grandson in Kharian is to be named after him, and the aqiqa waits until he can come.', quote: 'Naam Bashir rakh rahe hain. Bechara!', did: 'The boy is called Bashir. He is three weeks old and bald, and he already has the temper.', miss: 'They held the aqiqa without the older Bashir.' },
        { ask: 'His knees have had enough of standing, and there is a hakeem in Dinga he believes in.', quote: 'Ghutne kehte hain chhutti do. Main kehta hoon ustaad se pucho.', did: 'The hakeem gave him an oil that smells of old goat. The knees are better. The stove is suffering.', miss: 'His knees never saw the hakeem.' },
        { ask: 'There is kabaddi in his village every afternoon this week. He used to play himself, when he had other knees.', quote: 'Bas dekhna hai, beta. Khelna nahi. Wada.', did: 'His village won. He showed everybody the move he was known for in 1979, and now his back hurts too.', miss: 'His village won, and he heard it from a bus conductor.' },
      ],
    },
    nasreen: {
      by: { name: 'Shamim', who: 'Her sister Shamim', does: 'cooks about half as many plates', look: { skin: '#c98a5b', top: '#a8436e', f: true, dup: '#e7d28a', apron: '#6b7a3a' } },
      away: '', sign: 'Nasreen',
      story: [
        { text: 'Nasreen Apa came with her own long spoon, wrapped in a dupatta. It was her mother’s. She looked at the new karahi, sighed, and scrubbed it for an hour before she would put any oil in it.', quote: 'Karahi saaf ho to pakora khud karak hota hai, beta.' },
        { text: 'In the evenings a girl with a school bag stands at the end of the counter and does chemistry. That is Iqra, her daughter. She checks Nasreen Apa’s shopping sums as well. Nasreen Apa cannot read them, so she signs the register with her thumb.', quote: 'Main ne belna seekha, yeh kitabein seekhe gi.' },
        { text: 'Iqra has a place at the nursing college in Gujrat! The fee is due this week, and there is less under the flour tin than there should be. Nasreen Apa does not want a present. She wants an advance, and to pay it back out of her wage.', a: 'Give the advance', b: 'I cannot, Apa', yes: 'She counts it twice, folds it into her dupatta and ties a knot. Then she makes you a paratha with so much ghee that you have to sit down.', no: 'She says it does not matter. In the evening her two gold bangles are gone, and the fee is paid. She keeps her sleeves pulled down.' },
        { yes: 'Iqra came in her white uniform to show you. She took Nasreen Apa’s blood pressure, twice, and told her to eat less ghee. Every customer has heard about it. And look at the register: there is no thumbprint tonight. Iqra has taught her to write her name.', no: 'Iqra came by in her white uniform and took everybody’s blood pressure. The bangles are still at the jeweller’s, and Nasreen Apa says she never liked them. But look at the register: there is no thumbprint tonight. Iqra has taught her to write her name.', quote: 'Meri beti ka blood pressure wala aala dekha hai?' },
      ],
      brings: ['She sings while she works, and gets a good deal more plates out of the kitchen, for good.', 'She gets a few more plates out of the kitchen, for good.'],
      wish: [
        { ask: 'She wants to take a chadar to Khari Sharif, as she has done every year since she was a girl.', quote: 'Dhaba ke liye bhi dua karun gi, beta.', did: 'She came back with sweets from the shrine, and a thread for every wrist in the dhaba.', miss: 'The chadar for Khari Sharif is still folded in her bag.' },
        { ask: 'Her cousin in Gujrat has had a baby, and somebody has to make the panjeeri.', quote: 'Bazaar ki panjeeri? Tauba!', did: 'A girl, three kilos, with a voice like a railway horn. The panjeeri is finished, and so is Nasreen Apa.', miss: 'Her cousin was given panjeeri out of a box. It is not spoken of.' },
        { ask: 'The women of her street make achar together on one roof. The recipe is hers, so they wait for her day.', quote: 'Mere baghair namak kaun dale ga?', did: 'Forty kilos of achar in one day. She has brought you a jar, and you are not to open it for three weeks.', miss: 'The achar was made without her, and has too much salt.' },
        { ask: 'Her brother is moving house, and she trusts nobody else with the good plates.', quote: 'Woh jahez wali plates hain. Bhai se tootein gi.', did: 'Every plate arrived whole. Her brother dropped the clock.', miss: 'Four of the good plates were broken in the move.' },
      ],
    },
    guddu: {
      by: { name: 'Bobby', who: 'His cousin Bobby', does: 'carries about half as much', look: { skin: '#a96c42', top: '#3f6d8c', shal: '#e6dcc4', hat: 0 } },
      away: 'He is at the trial in Gujranwala', sign: 'Guddu 10',
      story: [
        { text: 'Guddu is nineteen and never walks if he can run. He says he is the fastest tape-ball bowler between Jhelum and Gujrat. A tray with eight cups is nothing, he says. It is all in the wrist.', quote: 'Ustaad, yorker dekhi hai kabhi?' },
        { text: 'There is a wicket on the back wall now, in chalk. Two kettle lids have a dent in them, and so has the milkman’s motorcycle. Guddu says it was the wind.', quote: 'Hawa tez thi, ustaad. Qasam se.' },
        { text: 'Somebody has put his name down for the trial of the district team in Gujranwala, with a hard ball and real grass. He needs one day, and shoes with spikes. He has only ever bowled in chappals.', a: 'Go, and buy the shoes', b: 'I need you here', yes: 'In the morning he is at the bus stop before sunrise, with the new shoes round his neck.', no: 'He says ‘Koi baat nahi, ustaad’ and picks up the tray. At three o’clock, when the trial starts, he looks at the road for a while.' },
        { yes: 'They have picked him! He is twelfth man, which means that he carries the drinks. He has never been so proud of a tray. The cap hangs at the dhaba, where everybody can see it.', no: 'On the ground behind the station he took six wickets on Itwaar, with tape on the ball and chappals on his feet. The bazaar’s team has made him captain, and he has forgiven you. Mostly.', quote: 'Ustaad, wahan bhi chai main hi le ke jata hoon!', quoteNo: 'Agle saal phir trial hai, ustaad. Bas bata raha hoon.' },
      ],
      brings: ['Everybody wants chai from the twelfth man: your stars go up by 0.25, and settle a little higher for good. He runs faster than ever too.', 'The bazaar’s team drinks at your stall now: your stars go up by 0.1. He carries a little more too.'],
      wish: [
        { ask: 'The tape-ball final in Dinga waits for him. They have nobody else who can bowl at the end.', quote: 'Aakhri over mera hai, ustaad!', did: 'They lost by two runs. The ball was wet, the light was bad, and the umpire is the batsman’s uncle.', miss: 'They lost the final without him, and he tells everybody by how much.' },
        { ask: 'A friend in Kharian gets married this week, with a dhol every evening. He has promised to dance at least once.', quote: 'Bhangra ke baghair shaadi kaisi?', did: 'He danced until the dhol player gave up. He cannot lift his left arm, so he carries the tray with the right.', miss: 'The dhol played all week without him.' },
        { ask: 'He has had a toothache for three days, and is more afraid of the dentist than of the tooth.', quote: 'Dard nahi hai, ustaad. Bilkul nahi. Aah!', did: 'The tooth is out. He carries it about in a matchbox and shows people.', miss: 'He still has the tooth, and holds his cheek when he thinks you are not looking.' },
        { ask: 'He has bought a third of a motorcycle with two friends, and wants one whole day with it.', quote: 'Teesra hissa hai, ustaad. Agla pahiya mera!', did: 'He rode it as far as the canal and pushed it back. A third of a motorcycle comes with a third of a tank.', miss: 'His two friends rode the motorcycle all week. His third stood still.' },
      ],
    },
} as const;

/** What they say when you tap them, a set for each part of their story that has been told (from the first). */

export const SAY: Record<Crew, readonly (readonly string[])[]> = {
    bashir: [['Tezgam hai. Das minute late.', 'Platform par itna araam kahan tha!'], ['Dabba phir bhar raha hai, beta.', 'Do minute, chalees cup. Yaad hai mujhe.'], ['Shahid theek seekh raha hai. Theek theek.', 'Doodh pe nazar rakhna, beta.'], ['Madine ki khajoor lo, beta.', 'Dua karta hoon tumhare liye.']],
    nasreen: [['Meri maa ka chamcha hai yeh.', 'Karahi phir se saaf karun?'], ['Iqra kehti hai hisaab theek hai.', 'Chemistry kya hoti hai, beta?'], ['Iqra kal bhi college gayi, bus se!', 'Gujrat door hai. Magar itna bhi nahi.'], ['Dekho, naam main ne khud likha!', 'Sister Iqra ki ammi hoon main!']],
    guddu: [['Yorker dekhi hai, ustaad?', 'Tray ghumana kalai ka kaam hai!'], ['Dhakkan? Kaunsa dhakkan, ustaad?', 'Wicket chalk ki hai, ball asli.'], ['Is baar inswing bhi dalun ga!', 'Bas thori si practice, ustaad.'], ['Drinks aa gaye! Yaani, chai aa gayi!', 'Meri topi dekhi, ustaad?']],
};
/** What the relative who stands in for them says. */
export const STANDS: Record<Crew, readonly string[]> = { bashir: ['Main Shahid hoon, Chacha ka bhatija.', 'Chacha ne kaha tha, doodh pe nazar.', 'Do kettle ek saath? Abhi seekh raha hoon.'], nasreen: ['Main Shamim hoon, Nasreen ki behen.', 'Meri roti gol nahi, magar garam hai.', 'Itne pakoray? Apa kaise karti hai?'], guddu: ['Main Bobby hoon. Guddu ka cousin.', 'Kaunsi tray? Woh wali?', 'Guddu bhai kab wapas aayein ge?'] };
