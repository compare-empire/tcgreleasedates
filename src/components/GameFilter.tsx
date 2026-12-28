"use client";
import { MoreRow } from "@/components/MoreRow";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";

const KEY = "trd:games";

/** "Show only my games" on the home calendar. Every release stays in the HTML; the choice is a style rule in this browser,
 *  remembered in localStorage. */
export function GameFilter({ games }: { games: { id: string; short: string }[] }) {
  const [on, setOn] = useState<string[]>([]);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(v)) setOn(v.filter((x) => games.some((g) => g.id === x)));
    } catch { /* first visit */ }
  }, [games]);
  const set = (next: string[]) => {
    setOn(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private window */ }
  };
  const mine = on.map((id) => `[data-g="${id}"]`).join(",");
  return (
    <>
      {on.length > 0 && <style>{`#releases li[data-g]:not(${mine}){display:none}#releases section:not(:has(:is(${mine}))){display:none}`}</style>}
      <MoreRow>
        <div className="filter" role="group" aria-label="Show only these games">
          <button type="button" aria-pressed={!on.length} onClick={() => set([])}>All games</button>
          {games.map((g) => {
            const is = on.includes(g.id);
            return (
              <button key={g.id} type="button" aria-pressed={is} onClick={() => { set(is ? on.filter((x) => x !== g.id) : [...on, g.id]); try { track("my_games", { game: g.id, on: !is }); } catch { /* fine */ } }}>
                {g.short}
              </button>
            );
          })}
        </div>
      </MoreRow>
    </>
  );
}
