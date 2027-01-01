"use client";
import { MARKETS, MARKET_LABEL } from "@/lib/types";
import { pickRegion, useRegionPick } from "@/lib/use-region-pick";
import { Flag } from "./Flag";

/** The home hero's region row on phones (owner, 2027-01-01): the same choice as the header's menu, in plain sight. */
export function RegionStrip() {
  const region = useRegionPick("US");
  return (
    <div className="region-strip">
      <div role="group" aria-label="Choose your region">
        {MARKETS.map((r) => (
          <button key={r} type="button" aria-pressed={r === region} onClick={() => pickRegion(r)} title={MARKET_LABEL[r]}>
            <Flag code={r} />
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}
