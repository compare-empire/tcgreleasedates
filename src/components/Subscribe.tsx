"use client";
import { track } from "@vercel/analytics";
import { subscribeLinks } from "@/lib/release-share";

/** "Keep these dates in your own calendar": the app then follows date changes by itself. */
export function Subscribe({ feed, what }: { feed: string; what: string }) {
  const { webcal, google } = subscribeLinks(feed);
  const went = (app: string) => { try { track("calendar_subscribe", { app, feed }); } catch { /* fine */ } };
  return (
    <aside className="subscribe">
      <p>
        <b>Get {what} in your calendar</b>
        <span className="muted">New sets and moved dates update by themselves.</span>
      </p>
      <span className="subs-go">
        <a className="btn ghost" href={google} target="_blank" rel="noopener nofollow" onClick={() => went("google")}>Google Calendar</a>
        <a className="btn ghost" href={webcal} rel="nofollow" onClick={() => went("apple")}>Apple or Outlook</a>
      </span>
    </aside>
  );
}
