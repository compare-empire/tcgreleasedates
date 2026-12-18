import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact TCG Release Dates",
  description: "How to reach the people behind TCG Release Dates: a wrong date, a missing release, a store to add or a partnership.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <>
      <h1>Contact TCG Release Dates</h1>
      <p className="lede">
        Email <a href={`mailto:${SITE.email}?subject=TCG%20Release%20Dates`}>{SITE.email}</a>. We read every message, usually within a
        few days.
      </p>
      <h2>Good reasons to write</h2>
      <ul>
        <li>A release date or a price looks wrong (tell us the set and the product).</li>
        <li>A release is missing from the calendar.</li>
        <li>You run a store and want your pre-orders compared.</li>
        <li>You want to work with us.</li>
      </ul>
      <p>
        Where dates and prices come from is on <Link href="/about" prefetch={false}>How this site works</Link>.
      </p>
    </>
  );
}
