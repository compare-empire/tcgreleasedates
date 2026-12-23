// Every upcoming and just-released set, as one calendar to subscribe to. A static file, rebuilt by the daily release.
import { gameOf, releasedSets, upcomingSets } from "@/lib/data";
import { calendarFeed } from "@/lib/release-share";

export const dynamic = "force-static";

export function GET() {
  const events = [...upcomingSets(), ...releasedSets()].map((s) => ({ name: `${gameOf(s).short}: ${s.name}`, day: s.releasedOn, path: `/${gameOf(s).slug}/${s.slug}` }));
  return new Response(calendarFeed("TCG release dates", events), { headers: { "content-type": "text/calendar; charset=utf-8" } });
}
