// The jantri on the wall: the seven days of the week in Lalamusa, and what each does to trade. Day 1 is a Peer.
export interface Weekday {
  name: string;
  english: string;
  /** How many times the usual come by, and how freely they tip. */
  people: number;
  tips: number;
  /** What it is like, and in a line what is worth knowing this morning. */
  about: string;
  today: string;
  /** No butcher opens. */
  nagha?: boolean;
  /** More people eat out beside the tea, as at the meat holiday. */
  food?: number;
  /** The road empties for Friday prayers and fills after. */
  prayer?: boolean;
  /** Dry goods are cheaper at the weekly bazaar. */
  cheap?: number;
}

export const WEEK: readonly Weekday[] = [
  { name: 'Peer', english: 'Monday', people: 1, tips: 1, about: 'Everybody is back at work.', today: 'Everybody is back at work.' },
  { name: 'Mangal', english: 'Tuesday', people: 1.02, tips: 1, nagha: true, food: 1.12, about: 'Meat holiday: no butcher opens today or tomorrow, so more people eat out.', today: 'Meat holiday: no butcher opens, and more people eat out.' },
  { name: 'Budh', english: 'Wednesday', people: 0.95, tips: 1, nagha: true, food: 1.12, about: 'The second day of the meat holiday, and the quietest of the week.', today: 'The meat holiday goes on, and it is the quietest day of the week.' },
  { name: 'Jumerat', english: 'Thursday', people: 1.03, tips: 1.5, about: 'People go to the shrine and stop on the way back. They tip half as much again, and the bazaar pays its account.', today: 'People tip well today, and the bazaar pays its account tonight.' },
  { name: 'Juma', english: 'Friday', people: 1, tips: 1, prayer: true, about: 'The road empties for prayers, and then everybody comes out at once.', today: 'Prayer day. The road empties and fills again.' },
  { name: 'Hafta', english: 'Saturday', people: 1.05, tips: 1, about: 'Nobody has to get up early tomorrow, so it is busy.', today: 'A busy day: nobody has to get up early tomorrow.' },
  { name: 'Itwaar', english: 'Sunday', people: 0.97, tips: 1, cheap: 0.12, about: 'A slower day. At the Sunday bazaar patti (tea), cheeni (sugar) and gur (jaggery) are cheaper.', today: 'Sunday bazaar: patti (tea), cheeni (sugar) and gur (jaggery) are cheaper.' },
];

export const dayOfWeek = (day: number): number => (((day - 1) % 7) + 7) % 7;
export const weekday = (day: number): Weekday => WEEK[dayOfWeek(day)];
/** The day the bazaar pays. */
export const PAYDAY = 3;
export const daysToPayday = (day: number): number => (PAYDAY - dayOfWeek(day) + 7) % 7;
