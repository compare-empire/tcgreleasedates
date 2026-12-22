import { chromium } from "playwright";
import fs from "fs";
const S = {
  rift: { o: "https://riftcompare.com", p: { home: "/", browse: "/browse", sealed: "/sealed", card: ["/browse", /^\/card\/[^/]+$/], product: ["/sealed", /^\/sealed\/[^/]+$/], sets: "/sets", set: ["/sets", /^\/sets\/[^/]+$/], movers: "/movers", deals: "/deals", premium: "/premium", login: "/login", e404: "/nope-xyz" } },
  dex: { o: "https://dexcompare.io", p: { home: "/us", sealed: "/us/sealed", product: ["/us/sealed", /^\/us\/p\/[^/]+$/], sets: "/us/sets", set: ["/us/sets", /^\/us\/sets\/[^/]+$/], moves: "/us/price-moves", deals: "/us/deals", guides: "/guides", premium: "/premium", stores: "/us/stores", cart: "/cart", e404: "/us/nope-xyz", uk: "/uk", au: "/au" } },
  mtg: { o: "https://mtgcompare.app", p: { home: "/us", sealed: "/us/sealed", product: ["/us/sealed", /^\/us\/p\/[^/]+$/], sets: "/us/sets", set: ["/us/sets", /^\/us\/sets\/[^/]+$/], moves: "/us/price-moves", deals: "/us/deals", cards: "/card-prices", guides: "/guides", premium: "/premium", cart: "/cart", e404: "/us/nope-xyz", uk: "/uk" } },
  tcgp: { o: "https://tcgprices.app", p: { home: "/", sealed: "/sealed", product: ["/sealed", /^\/card\/[^/]+$/], game: "/games/pokemon", search: "/search?q=booster+box", searchnone: "/search?q=zzzxqv", movers: "/movers", deals: "/deals", singles: "/singles", guides: "/blog", premium: "/premium", cart: "/cart", e404: "/nope-xyz" } },
};
const key = process.argv[2], vp = process.argv[3], site = S[key];
fs.mkdirSync("out", { recursive: true });
const b = await chromium.launch();
const report = {}, resolved = {};
const VP = { m: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" }, d: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
const BLOCK = /_vercel\/(insights|speed-insights)\/(view|event|vitals)|google-analytics\.com|googletagmanager|\/api\/(track|beacon|click|view|demand|go)/;
const newCtx = async () => { const c = await b.newContext({ ...VP[vp], locale: "en-US", timezoneId: "America/New_York" }); await c.route(BLOCK, (r) => r.abort()); return c; };
const shot = (page, n, o = {}) => page.screenshot({ path: `out/${n}.jpg`, type: "jpeg", quality: 62, ...o }).catch(() => {});
const domRead = () => {
  const vis = (e) => { const c = getComputedStyle(e), q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && c.visibility !== "hidden" && +c.opacity > 0.05; };
  const d = (n) => n.tagName.toLowerCase() + (n.id ? "#" + n.id : "") + "." + String(n.className?.baseVal ?? n.className ?? "").slice(0, 80) + " «" + (n.getAttribute("aria-label") || n.textContent || "").trim().slice(0, 40) + "»";
  const W = document.documentElement.clientWidth;
  const out = { title: document.title, height: document.documentElement.scrollHeight, overflow: document.documentElement.scrollWidth - W, wide: [], small: {}, broken: [], clipped: [], dupIds: [] };
  if (out.overflow > 1) for (const e of document.body.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.right > W + 2 && vis(e) && out.wide.length < 8) out.wide.push(d(e) + ` r${Math.round(q.right)}`); }
  let sn = 0;
  for (const e of document.querySelectorAll("a[href],button,select,input:not([type=hidden]),summary,[role=button]")) { if (!vis(e)) continue; const q = e.getBoundingClientRect(); if (getComputedStyle(e).display === "inline" && e.closest("p,li,td,dd")) continue; if (q.height < 28 || q.width < 28) { sn++; const k = d(e).replace(/«.*/, ""); (out.small[k] ??= []).push(`${Math.round(q.width)}x${Math.round(q.height)} ${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 25)}`); } }
  out.smallN = sn; for (const k in out.small) out.small[k] = [out.small[k].length, out.small[k][0]]; out.small = Object.fromEntries(Object.entries(out.small).sort((a, c) => c[1][0] - a[1][0]).slice(0, 10));
  for (const i of document.images) if (vis(i) && i.complete && !i.naturalWidth) out.broken.push(i.src.slice(0, 160));
  // text cut off with no ellipsis: element narrower than its text, overflow hidden, not a scroller
  for (const e of document.querySelectorAll("h1,h2,h3,button,a,span,p,div")) { if (out.clipped.length > 14) break; if (e.children.length || !vis(e)) continue; const c = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 3 && c.overflowX === "hidden" && c.textOverflow !== "ellipsis" && e.clientWidth > 0) out.clipped.push(d(e) + ` ${e.clientWidth}<${e.scrollWidth}`); }
  const ids = {}; for (const e of document.querySelectorAll("[id]")) ids[e.id] = (ids[e.id] || 0) + 1; out.dupIds = Object.entries(ids).filter((x) => x[1] > 1).map((x) => x[0] + "x" + x[1]).slice(0, 10);
  out.h = [...document.querySelectorAll("h1,h2")].filter(vis).map((h) => h.tagName + " " + Math.round(h.getBoundingClientRect().y + scrollY) + " " + h.textContent.trim().slice(0, 70)).slice(0, 40);
  out.h1n = document.querySelectorAll("h1").length;
  out.fixed = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); return (c.position === "fixed" || c.position === "sticky") && vis(e); }).map((e) => { const q = e.getBoundingClientRect(); return getComputedStyle(e).position[0] + " " + d(e).slice(0, 90) + ` @${Math.round(q.x)},${Math.round(q.y)} ${Math.round(q.width)}x${Math.round(q.height)}`; }).slice(0, 14);
  out.text = document.body.innerText.replace(/\n{2,}/g, "\n").slice(0, 2500);
  return out;
};
for (const [name, spec] of Object.entries(site.p)) {
  const ctx = await newCtx(); const page = await ctx.newPage();
  const r = { errors: [], failed: [] }; const id = `${name}-${vp}`;
  try { await Promise.race([new Promise((_, no) => setTimeout(() => no(new Error("page took over 100 s")), 100000)), (async () => {
    let path = typeof spec === "string" ? spec : resolved[name];
    if (!path) {
      await page.goto(site.o + spec[0], { waitUntil: "domcontentloaded", timeout: 45000 });
      path = await page.evaluate((re) => { const x = new RegExp(re); for (const a of document.querySelectorAll("main a[href]")) { const u = new URL(a.href); if (u.origin === location.origin && x.test(u.pathname)) return u.pathname; } return null; }, spec[1].source);
      resolved[name] = path; if (!path) throw new Error("no link found");
    }
    page.on("console", (m) => { if (m.type() === "error") r.errors.push(m.text().slice(0, 300)); });
    page.on("pageerror", (e) => r.errors.push("PAGEERROR " + String(e).slice(0, 400)));
    page.on("response", (q) => { if (q.status() >= 400) r.failed.push(q.status() + " " + q.url().slice(0, 200)); });
    await page.addInitScript(() => { window.__cls = 0; window.__sh = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; if (e.value > 0.01) window.__sh.push(+e.value.toFixed(3) + " " + (e.sources || []).slice(0, 2).map((s) => (s.node?.tagName || "?") + "." + String(s.node?.className || "").slice(0, 60)).join(" | ")); } }).observe({ type: "layout-shift", buffered: true }); });
    const res = await page.goto(site.o + path, { waitUntil: "load", timeout: 60000 });
    r.status = res?.status(); r.url = page.url();
    await page.waitForTimeout(1200);
    await shot(page, id + "-early");               // what a visitor sees first (before late pop-ups)
    await page.waitForTimeout(7000);
    await shot(page, id);                           // after pop-ups, bubbles and docks arrive
    r.dom = await page.evaluate(domRead);
    // scroll for lazy content, then the whole page
    await page.evaluate(async () => { const H = Math.min(document.documentElement.scrollHeight, 12000); for (let y = 0; y < H; y += 600) { scrollTo(0, y); await new Promise((k) => setTimeout(k, 120)); } });
    await page.waitForTimeout(500);
    await shot(page, id + "-foot");
    r.brokenAfterScroll = await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().width > 0).map((i) => i.src.slice(0, 160)).slice(0, 12));
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
    r.cls = await page.evaluate(() => ({ cls: +window.__cls.toFixed(3), sh: window.__sh.slice(0, 6) }));
    await page.screenshot({ path: `out/${id}-full.jpg`, type: "jpeg", quality: 50, fullPage: true, scale: "css" }).catch(() => {});
    // mid-page shots (2nd and 3rd screens)
    for (const k of [1, 2]) { await page.evaluate((y) => scrollTo(0, y), k * VPH()); await page.waitForTimeout(350); await shot(page, `${id}-s${k + 1}`); }
    await page.evaluate(() => scrollTo(0, 0));
    if (name === "home") {
      // every same-site link on the home page: does it resolve?
      const links = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")].map((a) => { try { const u = new URL(a.href); return u.origin === location.origin ? u.pathname + u.search : null; } catch { return null; } }).filter((x) => x && !/^\/(c|go|out|api)\//.test(x)))].slice(0, 140));
      r.links = {};
      for (const l of links) { try { const q = await ctx.request.get(site.o + l, { maxRedirects: 0, timeout: 20000 }); if (q.status() !== 200) r.links[l] = q.status() + " " + (q.headers()["location"] || ""); } catch (e) { r.links[l] = "ERR " + String(e).slice(0, 80); } }
      r.linkN = links.length;
      // the menu
      const menu = page.locator('button[aria-label*="menu" i], button[aria-controls*="menu" i], summary[aria-label*="menu" i], button[aria-label*="Browse" i]').first();
      if (await menu.count()) { try { await menu.click({ timeout: 4000 }); await page.waitForTimeout(900); await shot(page, id + "-menu"); r.menuText = await page.evaluate(() => { const d = document.querySelector("dialog[open], [role=dialog], [data-menu-open], nav[aria-label*=menu i]"); return (d ? d.innerText : "").slice(0, 2500); }); await page.evaluate(() => scrollTo(0, 0)); await page.keyboard.press("Escape"); await page.waitForTimeout(500); } catch (e) { r.menuErr = String(e).slice(0, 200); } } else r.menuErr = "no menu button found";
      // the search
      const sb = page.locator('input[type=search], input[placeholder*="Search" i]').first();
      if (await sb.count()) { try { await sb.click({ timeout: 4000 }); await sb.fill("booster"); await page.waitForTimeout(2500); await shot(page, id + "-search"); } catch (e) { r.searchErr = String(e).slice(0, 200); } }
    }
    if (name === "sealed" || name === "browse") {
      // the quick view: first button on a tile that is not a link
      const qb = page.locator('main button[aria-label*="quick" i], main [data-quick], main button:has-text("Quick view"), main button:has-text("Compare prices")').first();
      if (await qb.count()) { try { await qb.scrollIntoViewIfNeeded(); await qb.click({ timeout: 4000 }); await page.waitForTimeout(2500); await shot(page, id + "-quick"); r.quickText = await page.evaluate(() => (document.querySelector("dialog[open], [role=dialog]")?.innerText || "").slice(0, 1500)); } catch (e) { r.quickErr = String(e).slice(0, 200); } } else r.quickErr = "no quick view button found";
    }
  })()]); } catch (e) { r.crash = String(e).slice(0, 300); }
  report[id] = r; fs.writeFileSync("out/report.json", JSON.stringify(report, null, 1));
  console.log(id, r.status, r.url, "cls", r.cls?.cls, "err", r.errors.length, "fail", r.failed.length, r.crash || "");
  await Promise.race([ctx.close(), new Promise((k) => setTimeout(k, 5000))]);
}
function VPH() { return VP[vp].viewport.height; }
process.exit(0);
