"use client";
// The visitor's region, shared by the header's menu and the home hero's row (owner, 2027-01-01), so a pick in one shows in the other.
// Read from <html data-mk> (set before paint by the head script), kept in this browser only.
import { useEffect, useState } from "react";
import { MARKETS, type Market } from "@/lib/types";

const EVENT = "trd-region";

export function pickRegion(r: Market) {
  document.documentElement.setAttribute("data-mk", r);
  try {
    localStorage.setItem("trd:mk", r);
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function useRegionPick(first: Market): Market {
  const [r, setR] = useState<Market>(first);
  useEffect(() => {
    const read = () => {
      const cur = document.documentElement.getAttribute("data-mk") as Market | null;
      if (cur && MARKETS.includes(cur)) setR(cur);
    };
    read();
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
  }, []);
  return r;
}
