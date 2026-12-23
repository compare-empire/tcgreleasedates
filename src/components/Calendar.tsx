import Link from "next/link";
import { FromPrice } from "./PriceTable";
import { gameOf } from "@/lib/data";
import { fromCents, headlineProduct } from "@/lib/headline";
import { daysFrom } from "@/lib/window";
import { monthSlug, plural } from "@/lib/format";
import type { ReleaseSet } from "@/lib/types";

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function when(s: ReleaseSet, today: string): string {
  if (!s.releasedOn) return "Date not announced";
  const d = daysFrom(today, s.releasedOn);
  if (d > 1) return `in ${d} days`;
  if (d === 1) return "tomorrow";
  if (d === 0) return "out today";
  return `out ${-d} ${-d === 1 ? "day" : "days"} ago`;
}

/** The release list: one ruled line per set, its date hanging on the left. `byMonth` adds month headings. */
export function Calendar({ sets, today, byMonth = false, showGame = true, limit }: { sets: ReleaseSet[]; today: string; byMonth?: boolean; showGame?: boolean; limit?: number }) {
  // A long list folds after `limit` rows; the rest stay in the page (and in Google's copy) behind one tap.
  if (limit && sets.length > limit + 2) {
    return (
      <>
        <Calendar sets={sets.slice(0, limit)} today={today} byMonth={byMonth} showGame={showGame} />
        <details className="fold">
          <summary>Show {sets.length - limit} more</summary>
          <Calendar sets={sets.slice(limit)} today={today} byMonth={byMonth} showGame={showGame} />
        </details>
      </>
    );
  }
  const groups: { label: string | null; sets: ReleaseSet[] }[] = [];
  for (const s of sets) {
    const label = byMonth ? (s.releasedOn ? `${MONTH[Number(s.releasedOn.slice(5, 7)) - 1]} ${s.releasedOn.slice(0, 4)}` : "Date not announced") : null;
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.sets.push(s);
    else groups.push({ label, sets: [s] });
  }
  return (
    <>
      {groups.map((g, i) => (
        <section key={i}>
          {g.label ? (
            <div className="month">
              {g.sets[0].releasedOn ? (
                <Link href={`/calendar/${monthSlug(g.sets[0].releasedOn)}`} prefetch={false}>
                  {g.label}
                </Link>
              ) : (
                g.label
              )}
            </div>
          ) : null}
          <ul className="cal">
            {g.sets.map((s) => {
              const game = gameOf(s);
              const head = headlineProduct(s);
              const photo = head.image ?? s.products.find((p) => p.image)?.image;
              return (
                <li key={s.slug} data-g={game.id}>
                  <div className={s.releasedOn ? "day" : "day tba"}>
                    {s.releasedOn ? (
                      <>
                        <b>{Number(s.releasedOn.slice(8, 10))}</b>
                        <span>
                          {MON[Number(s.releasedOn.slice(5, 7)) - 1]} {s.releasedOn.slice(0, 4)}
                        </span>
                      </>
                    ) : (
                      <b>TBA</b>
                    )}
                  </div>
                  <span className="shot" aria-hidden>
                    {photo ? <img src={photo} alt="" width={64} height={64} loading="lazy" /> : null}
                  </span>
                  <div className="what">
                    <Link className="t" href={`/${game.slug}/${s.slug}`} prefetch={false}>
                      {s.name}
                    </Link>
                    <div className="sub">
                      {showGame ? (
                        <Link className="chip" style={{ background: game.color }} href={`/${game.slug}`} prefetch={false}>
                          {game.short}
                        </Link>
                      ) : null}
                      <span>{when(s, today)}</span>
                      <span className="cnt">· {plural(s.products.length, "product")}</span>
                    </div>
                  </div>
                  <div className="price">
                    <FromPrice cents={fromCents(head)} />
                    <small>{head.type ?? "Sealed"}</small>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
