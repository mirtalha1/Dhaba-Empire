// Going back to see the first stall: what it costs, what can be done there, and what old friends have to say.
import type { Who } from './characters.ts';

export const VISIT = {
  fare: 300,
  /** Mornings between one visit and the next. */
  every: 5,
  /** What the tin holds for you, in mornings' shares. */
  tin: 3,
  /** An hour at the kettle yourself adds this much to every morning's share, up to so many times. */
  kettle: 100,
  kettles: 10,
} as const;

/** `met` for anyone who knows you; `yes` and `no` follow what you answered when they asked for something. */
export const BACK_HOME: Partial<Record<Who, { asked?: string; met: string; yes?: string; no?: string }>> = {
  master: {
    asked: 'slates',
    met: 'Master Akram folds his newspaper. “Lahore ki chai? Yahan wali yaad nahi aati, beta?”',
    yes: 'Master Akram brings two of his children in school uniform. “Inhon ne salaam karna tha.”',
    no: 'Master Akram is on his way to the station. “Darakht ke neeche ab nau bachay hain. Kabhi aa ke dekhna.”',
  },
  amma: {
    asked: 'vet',
    met: 'Amma Sakina pats your head as if you were gone a year. “Kamzor ho gaye ho. Lahore mein doodh nahi milta?”',
    yes: 'Amma Sakina has brought Chai the calf to see you. It eats your sleeve. “Dekho, pehchanta hai!”',
    no: 'Amma Sakina pours you milk from her own can. “Moti ab theek hai. Allah ne sun li.”',
  },
  painter: {
    asked: 'glasses',
    met: 'Ustaad Yaqub squints at you, then at your shoes. “Lahore walay joote. Achay hain.”',
    yes: 'Ustaad Yaqub lifts his new glasses to get a better look. “Zoya ab truck khud paint karti hai.”',
    no: 'Ustaad Yaqub holds his cup very close. “Aankhein wahi hain, ustaad. Haath abhi chalta hai.”',
  },
  shabana: {
    asked: 'team',
    met: 'Baji Shabana stops with her blue box. “Lahore mein bhi bachon ko qatre pilwana.”',
    yes: 'Baji Shabana’s whole team waves. “Hum ab bhi yahin chai peetay hain.”',
    no: 'Baji Shabana nods over her register. “Kaam chal raha hai. Aap sunao.”',
  },
  gul: {
    asked: 'bag',
    met: 'Gul Khan’s truck brakes hard. “Ustaad! Main ne socha Lahore ne tumhein kha liya.”',
    yes: 'Gul Khan shows you a photograph from his brother’s wedding. “Tumhari chai ka poochte thay.”',
    no: 'Gul Khan looks at your pockets and laughs. “Ab Lahore walay ho. Udhaar mat maangna!”',
  },
  bilal: {
    asked: 'fee',
    met: 'Bilal runs across from the station. “Lahore wali gaari se aaye? Kitni late thi?”',
    yes: 'Bilal salutes in his uniform. “Har platform ko bata diya hai, ustaad.”',
    no: 'Bilal takes off his porter’s band to shake your hand. “Agle saal imtihan. Pakka.”',
  },
};

export const MANAGER_SAYS = {
  bashir: 'Bashir Chacha pours without looking up. “Sab theek hai. Patti mehngi ho gayi, baaqi wahi.”',
  nasreen: 'Nasreen Apa wipes her hands and shows you the account book, every line of it. “Gin lo.”',
  cousin: 'Your cousin jumps up from the stool. “Main bilkul nahi so raha tha!”',
} as const;
