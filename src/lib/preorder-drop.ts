// What a box cost on pre-order against after it came out (guide of 2026-12-29). Read from TCG Prices' own daily record of TCGplayer's
// market price (Specifxx/tcgcompare data/history, which starts on 14 November 2026): every booster box released from 20 November to
// 18 December 2026 that had a price more than three days before its release day. First price on record, and the price on 29 December, US cents.
export interface Drop { id: number; line: string; name: string; released: string; first: number; now: number }

export const DROPS: Drop[] = [
  { id: 714370, line: "ua", name: "My Hero Academia Special Booster", released: "2026-12-11", first: 29966, now: 7237 },
  { id: 710675, line: "dbs", name: "Chromatic Ascension", released: "2026-11-27", first: 52729, now: 17072 },
  { id: 710648, line: "cfv", name: "Persona 30th Anniversary", released: "2026-12-11", first: 9998, now: 4774 },
  { id: 714850, line: "dg", name: "Ignition of X", released: "2026-12-11", first: 11781, now: 6183 },
  { id: 709423, line: "holo", name: "Diva Fever", released: "2026-11-20", first: 6617, now: 3625 },
  { id: 707521, line: "fw", name: "Reach the God", released: "2026-12-11", first: 30067, now: 16901 },
  { id: 719671, line: "swu", name: "Icons 2027 Edition", released: "2026-11-20", first: 11769, now: 6804 },
  { id: 723027, line: "ga", name: ".asphodel/cantabile", released: "2026-12-11", first: 11000, now: 7315 },
  { id: 713238, line: "ygo", name: "Glorious Victors", released: "2026-12-04", first: 7731, now: 5233 },
  { id: 735932, line: "gz", name: "Overlord Zero", released: "2026-12-18", first: 8999, now: 6503 },
  { id: 712901, line: "op", name: "The Dominance of God", released: "2026-11-20", first: 21924, now: 16453 },
];

export const fall = (d: Drop) => Math.round((1 - d.now / d.first) * 100);
/** The middle fall of the list. */
export const middleFall = () => DROPS.map(fall).sort((a, b) => a - b)[Math.floor(DROPS.length / 2)];
