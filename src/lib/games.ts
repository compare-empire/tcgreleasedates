// The games this site covers, copied from TCG Prices (Specifxx/tcgcompare src/site.config.ts `SITE.lines`).
// `id` is the line id the price data carries; `slug` is this site's URL segment (frozen once live).
export interface Game { id: string; name: string; short: string; slug: string; color: string; ebay: string }

export const GAMES: Game[] = [
  { id: "mtg", name: "Magic: The Gathering", short: "Magic", slug: "magic-the-gathering", color: "#b8742a", ebay: "magic the gathering" },
  { id: "pkm", name: "Pokémon", short: "Pokémon", slug: "pokemon", color: "#d9a514", ebay: "pokemon" },
  { id: "op", name: "One Piece Card Game", short: "One Piece", slug: "one-piece", color: "#c2453c", ebay: "one piece card game" },
  { id: "ygo", name: "Yu-Gi-Oh!", short: "Yu-Gi-Oh!", slug: "yugioh", color: "#7a5cc2", ebay: "yugioh" },
  { id: "rb", name: "Riftbound", short: "Riftbound", slug: "riftbound", color: "#2f8fb3", ebay: "riftbound" },
  { id: "lor", name: "Disney Lorcana", short: "Lorcana", slug: "disney-lorcana", color: "#6a57b8", ebay: "disney lorcana" },
  { id: "gun", name: "Gundam Card Game", short: "Gundam", slug: "gundam-card-game", color: "#3f6fb5", ebay: "gundam card game" },
  { id: "pkj", name: "Pokémon Japan", short: "Pokémon JP", slug: "pokemon-japan", color: "#c9652b", ebay: "pokemon japanese" },
  { id: "ua", name: "Union Arena", short: "Union Arena", slug: "union-arena", color: "#c2557f", ebay: "union arena" },
  { id: "fw", name: "Dragon Ball Super Fusion World", short: "Fusion World", slug: "dragon-ball-super-fusion-world", color: "#d07a2c", ebay: "dragon ball super fusion world" },
  { id: "dg", name: "Digimon Card Game", short: "Digimon", slug: "digimon-card-game", color: "#3d86c9", ebay: "digimon card game" },
  { id: "swu", name: "Star Wars: Unlimited", short: "Star Wars", slug: "star-wars-unlimited", color: "#55606e", ebay: "star wars unlimited" },
  { id: "fab", name: "Flesh and Blood", short: "Flesh and Blood", slug: "flesh-and-blood", color: "#a8323a", ebay: "flesh and blood tcg" },
  { id: "ws", name: "Weiß Schwarz", short: "Weiß Schwarz", slug: "weiss-schwarz", color: "#4a4f8f", ebay: "weiss schwarz" },
  { id: "cfv", name: "Cardfight!! Vanguard", short: "Vanguard", slug: "cardfight-vanguard", color: "#b33a5b", ebay: "cardfight vanguard" },
  { id: "sor", name: "Sorcery: Contested Realm", short: "Sorcery", slug: "sorcery-contested-realm", color: "#7d6a45", ebay: "sorcery contested realm" },
  { id: "ga", name: "Grand Archive", short: "Grand Archive", slug: "grand-archive", color: "#3e8f8a", ebay: "grand archive tcg" },
  { id: "holo", name: "hololive OFFICIAL CARD GAME", short: "hololive", slug: "hololive", color: "#3ba3c9", ebay: "hololive official card game" },
  { id: "gz", name: "Godzilla Card Game", short: "Godzilla", slug: "godzilla-card-game", color: "#4f7d55", ebay: "godzilla card game" },
  { id: "cp", name: "Cyberpunk TCG", short: "Cyberpunk", slug: "cyberpunk-tcg", color: "#c9b020", ebay: "cyberpunk tcg" },
  { id: "ff", name: "Final Fantasy TCG", short: "Final Fantasy", slug: "final-fantasy-tcg", color: "#5a78a8", ebay: "final fantasy tcg" },
  { id: "dbs", name: "Dragon Ball Super Masters", short: "DBS Masters", slug: "dragon-ball-super-masters", color: "#c98a2c", ebay: "dragon ball super card game" },
  { id: "sve", name: "Shadowverse: Evolve", short: "Shadowverse", slug: "shadowverse-evolve", color: "#5b6bb5", ebay: "shadowverse evolve" },
  { id: "uvs", name: "UniVersus", short: "UniVersus", slug: "universus", color: "#8a5aa8", ebay: "universus ccg" },
  { id: "nar", name: "Naruto Card Game", short: "Naruto", slug: "naruto-card-game", color: "#d1802a", ebay: "naruto card game" },
  { id: "ele", name: "Elestrals", short: "Elestrals", slug: "elestrals", color: "#4f9a6b", ebay: "elestrals" },
  { id: "cr", name: "CookieRun: Braverse", short: "CookieRun", slug: "cookierun-braverse", color: "#c9744a", ebay: "cookierun braverse" },
  { id: "pal", name: "Palworld Card Game", short: "Palworld", slug: "palworld", color: "#4a9fb0", ebay: "palworld card game" },
  { id: "wx", name: "WIXOSS", short: "WIXOSS", slug: "wixoss", color: "#9a5a9a", ebay: "wixoss" },
  { id: "bss", name: "Battle Spirits Saga", short: "Battle Spirits", slug: "battle-spirits-saga", color: "#b0553c", ebay: "battle spirits saga" },
  { id: "ac", name: "Alpha Clash", short: "Alpha Clash", slug: "alpha-clash", color: "#5a8a4a", ebay: "alpha clash tcg" },
];

export const gameById = (id: string): Game | undefined => GAMES.find((g) => g.id === id);
export const gameBySlug = (slug: string): Game | undefined => GAMES.find((g) => g.slug === slug);
