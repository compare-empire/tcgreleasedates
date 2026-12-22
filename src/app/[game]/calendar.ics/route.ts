// One game's releases as a calendar to subscribe to. Static, one file per game with a page.
import { gamesWithPages, setsOfGame } from "@/lib/data";
import { gameBySlug } from "@/lib/games";
import { calendarFeed } from "@/lib/release-share";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return gamesWithPages().map((g) => ({ game: g.slug }));
}

export function GET(_: Request, { params }: { params: { game: string } }) {
  const g = gameBySlug(params.game);
  if (!g) return new Response("Not found", { status: 404 });
  const events = setsOfGame(g).map((s) => ({ name: `${g.short}: ${s.name}`, day: s.releasedOn, path: `/${g.slug}/${s.slug}` }));
  return new Response(calendarFeed(`${g.name} releases`, events), { headers: { "content-type": "text/calendar; charset=utf-8" } });
}
