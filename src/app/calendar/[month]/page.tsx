import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Calendar } from "@/components/Calendar";
import { buildToday, gameOf, monthDates, setsInMonth } from "@/lib/data";
import { monthFromSlug, monthSlug, longDate } from "@/lib/format";
import { RegionLine } from "@/components/RegionLine";

export const dynamicParams = false;
export function generateStaticParams() {
  return [...new Set(monthDates().map(monthSlug))].map((month) => ({ month }));
}

/** A month page is indexable from the month before it until the month ends (it lists live sets then). */
function current(prefix: string): boolean {
  return prefix >= buildToday().slice(0, 7);
}

export function generateMetadata({ params }: { params: { month: string } }): Metadata {
  const m = monthFromSlug(params.month);
  if (!m) return {};
  const { live } = setsInMonth(m.prefix);
  return {
    title: `TCG Releases in ${m.label}: Every Card Game Set`,
    description: `${live.length} trading card game ${live.length === 1 ? "set releases" : "sets release"} in ${m.label}. Dates and the cheapest pre-order for each.`,
    alternates: { canonical: `/calendar/${params.month}` },
    robots: current(m.prefix) && live.length ? undefined : { index: false, follow: true },
  };
}

export default function MonthPage({ params }: { params: { month: string } }) {
  const m = monthFromSlug(params.month);
  if (!m) notFound();
  const { live, archived } = setsInMonth(m.prefix);
  return (
    <>
      <div className="crumbs">
        <Link href="/" prefetch={false}>Home</Link> › {m.label}
      </div>
      <h1>TCG releases in {m.label}</h1>
      <p className="lede">Every trading card game set we follow that releases in {m.label}, by date.</p>
      <RegionLine />
      {live.length ? <Calendar sets={live} today={buildToday()} /> : null}
      {archived.length ? (
        <>
          <h2>Also released that month</h2>
          <ul className="plainlist">
            {archived.map((s) => (
              <li key={s.slug}>
                <Link href={`/${gameOf(s).slug}/${s.slug}`} prefetch={false}>{s.name}</Link>{" "}
                <span className="muted">{gameOf(s).short} · {s.releasedOn ? longDate(s.releasedOn) : ""}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </>
  );
}
