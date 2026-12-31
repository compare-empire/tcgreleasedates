export const SITE = {
  key: "trd",
  name: "TCG Release Dates",
  domain: "tcgreleasedates.com",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://tcgreleasedates.com").replace(/\/+$/, ""),
  // The company inbox, already public on BrickCompare /list-your-store.
  email: "compareempire@gmail.com",
  tagline: "Every trading card game release, and every store's price to pre-order it.",
};
