"use client";
import { pickRegion, useRegionPick } from "@/lib/use-region-pick";
import { MARKETS, MARKET_LABEL, type Market } from "@/lib/types";

/** The visitor's market: chosen in the browser (their pick, else their time zone; layout.tsx's head script), never by
 *  the server, so every page stays one static file. Every market's prices are in the HTML; CSS shows one. */
export function MarketSelect() {
  const mk = useRegionPick("US");
  return (
    <label className="mksel">
      <span className="sr">Your market</span>
      <select
        id="market"
        value={mk}
        onChange={(e) => pickRegion(e.target.value as Market)}
      >
        {MARKETS.map((m) => (
          <option key={m} value={m}>
            {m === "US" || m === "UK" || m === "EU" ? m : MARKET_LABEL[m]}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Runs before paint: the saved market, else one guessed from the time zone, else the US. */
export const MARKET_SCRIPT = `(function(){try{var m=localStorage.getItem("trd:mk");if(!m){var z=Intl.DateTimeFormat().resolvedOptions().timeZone||"";m=/^Australia\\//.test(z)?"AU":z==="Europe/London"?"UK":/^Europe\\//.test(z)?"EU":z==="Asia/Singapore"?"SG":/^America\\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal)/.test(z)?"CA":"US"}document.documentElement.dataset.mk=m}catch(e){}})()`;
