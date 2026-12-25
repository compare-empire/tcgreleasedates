"use client";

import { useEffect, useState } from "react";
import { ToolPage } from "@/components/plans/ToolPage";
import type { ToolId, ToolView } from "@/lib/gold-tools";
import { MARKET_LABEL, MARKETS, type Market } from "@/lib/types";

/** The market on <html data-mk>, which the header's picker and the script before paint write (MarketSelect.tsx). */
function useMarket(): Market {
  const [m, setM] = useState<Market>("US");
  useEffect(() => {
    const read = () => {
      const v = document.documentElement.dataset.mk as Market;
      if (MARKETS.includes(v)) setM(v);
    };
    read();
    const o = new MutationObserver(read);
    o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mk"] });
    return () => o.disconnect();
  }, []);
  return m;
}

/** One tool for the visitor's own market: the page is one static file carrying every market's first rows, the browser picks. */
export function ToolSwitch({ id, markets }: { id: ToolId; markets: Partial<Record<Market, { preview: ToolView; through: string }>> }) {
  const m = useMarket();
  const mine = markets[m];
  return <ToolPage key={`${id}-${m}`} id={id} market={m} marketLabel={MARKET_LABEL[m]} region={m} preview={mine?.preview ?? null} through={mine?.through ?? null} />;
}
