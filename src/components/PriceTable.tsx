import { BuyLink } from "./BuyLink";
import { ebaySearchUrl, rowUrl, subId } from "@/lib/affiliate";
import { money } from "@/lib/format";
import { storeName } from "@/lib/data";
import { MARKETS, MARKET_LABEL, type Market, type ReleaseProduct } from "@/lib/types";



function status(flags: number): { text: string; cls: string } {
  if (flags & 2) return { text: "Pre-order", cls: "st pre" };
  if (flags & 1) return { text: "In stock", cls: "st in" };
  return { text: "Sold out", cls: "st out" };
}

/** One product's price rows for every market (CSS shows the visitor's). TCGplayer first when it prices the product, then
 *  a tagged eBay search (no eBay price is ever claimed), then the stores by price. Sold-out rows go last. */
export function PriceTable({ product, ebayQuery, placement, limit, moreHref }: { product: ReleaseProduct; ebayQuery: string; placement: string; limit: number; moreHref?: string }) {
  return (
    <>
      {MARKETS.map((m) => (
        <MarketRows key={m} m={m} product={product} ebayQuery={ebayQuery} placement={placement} limit={limit} moreHref={moreHref} />
      ))}
    </>
  );
}

function MarketRows({ m, product, ebayQuery, placement, limit, moreHref }: { m: Market; product: ReleaseProduct; ebayQuery: string; placement: string; limit: number; moreHref?: string }) {
  const rows = product.offers.filter((o) => o[4] === m);
  const live = rows.filter((o) => (o[2] & 3) !== 0).sort((a, b) => a[1] - b[1]);
  const tcg = live.find((o) => o[0] === "tcgplayer");
  const stores = live.filter((o) => o[0] !== "tcgplayer");
  const lowest = live[0]?.[1];
  const sub = subId(m, placement, product.id);
  const ebay = ebaySearchUrl(ebayQuery, m, sub);
  const ordered = [...(tcg ? [tcg] : []), ...stores];
  const head = ordered.slice(0, limit);
  const rest = ordered.length - head.length;
  const row = (o: (typeof rows)[number], i: number) => {
    const s = status(o[2]);
    const paid = o[0] === "tcgplayer";
    return (
      <li key={`${o[0]}-${i}`} className="row">
        <span className="who">
          {storeName(o[0])}
          {o[1] === lowest && (o[2] & 3) !== 0 ? <span className="low">Lowest price</span> : null}
        </span>
        <span className={s.cls}>{s.text}</span>
        <span className="amt">{money(o[1], m)}</span>
        <BuyLink href={rowUrl(o[0], o[3], sub)} source={o[0]} market={m} placement={placement} paid={paid} className="go">
          link
        </BuyLink>
      </li>
    );
  };
  return (
    <div className={`mk mk-${m}`}>
      {live.length === 0 ? <p className="none">No store in {MARKET_LABEL[m]} lists it in stock or on pre-order right now.</p> : null}
      <ul className="rows">
        {head.slice(0, tcg ? 1 : 0).map(row)}
        {ebay ? (
          <li className="row">
            <span className="who">
              eBay <span className="ad">Ad</span>
            </span>
            <span className="st">Search listings</span>
            <span className="amt muted">See eBay</span>
            <BuyLink href={ebay} source="ebay" market={m} placement={placement} paid className="go">
              link
            </BuyLink>
          </li>
        ) : null}
        {head.slice(tcg ? 1 : 0).map(row)}
      </ul>
      {rest > 0 ? (
        moreHref ? (
          <a className="morelink" href={moreHref}>
            {rest} more {rest === 1 ? "store" : "stores"} in {MARKET_LABEL[m]}
          </a>
        ) : (
          <p className="none">{rest} more {rest === 1 ? "store" : "stores"} at higher prices.</p>
        )
      ) : null}
    </div>
  );
}

/** "from $X" in every market a product (or a set) has a live price, one shown. */
export function FromPrice({ cents }: { cents: Partial<Record<Market, number>> }) {
  return (
    <>
      {MARKETS.map((m) => (
        <span key={m} className={`mk mk-${m} from`}>
          {cents[m] != null ? <>from {money(cents[m]!, m)}</> : <span className="muted">no price yet</span>}
        </span>
      ))}
    </>
  );
}
