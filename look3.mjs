// Quick view first screen: which buy buttons are WHOLE on screen when the quick view opens (read-only).
import { chromium } from "playwright";
import fs from "fs";
const S = {
  rift: { o: "https://riftcompare.com", lists: [["sealed", "/sealed", 'main a[href^="/sealed/"]:not([href*="#"])'], ["card", "/browse", 'main a[href^="/card/"]']] },
  dex: { o: "https://dexcompare.io", lists: [["sealed", "/us/sealed", "main a[data-qv]"]] },
  mtg: { o: "https://mtgcompare.app", lists: [["sealed", "/us/sealed", "main a[data-qv]"]] },
  op: { o: "https://opcompare.app", lists: [["sealed", "/sealed", 'main a[href^="/sealed/"]'], ["card", "/browse", 'main a[href^="/card/"]']] },
  tcgp: { o: "https://tcgprices.app", lists: [["sealed", "/sealed/booster-boxes", "main a[data-qv]"]] },
  lorcana: { o: "https://lorcanacompare.com", lists: [["sealed", "/sealed", "main a[data-qv]"]] },
  gundam: { o: "https://gundamcompare.com", lists: [["sealed", "/sealed", "main a[data-qv]"]] },
  cyberpunk: { o: "https://cyberpunkcompare.com", lists: [["sealed", "/sealed", "main a[data-qv]"]] },
  fab: { o: "https://fabcompare.app", lists: [["sealed", "/sealed", "main a[data-qv]"], ["home", "/", "main a[data-qv]"]] },
  swu: { o: "https://swucompare.com", lists: [["sealed", "/sealed", "main a[data-qv]"], ["home", "/", "main a[data-qv]"]] },
};
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const VP = {
  se: { viewport: { width: 375, height: 553 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA },
  iphone: { viewport: { width: 390, height: 664 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA },
  tablet: { viewport: { width: 768, height: 954 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: UA.replace("iPhone; CPU iPhone OS", "iPad; CPU OS") },
  laptop: { viewport: { width: 1366, height: 657 }, deviceScaleFactor: 1, userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" },
};
const key = process.argv[2], site = S[key];
fs.mkdirSync("out", { recursive: true });
const b = await chromium.launch();
const report = {};
const BLOCK = /_vercel\/(insights|speed-insights)\/(view|event|vitals)|google-analytics\.com|googletagmanager|\/api\/(track|beacon|click|view|demand)/;
const DLG = "dialog[open], [role=dialog], [aria-modal=true]";
for (const [vp, opt] of Object.entries(VP)) for (const [name, path, tile] of site.lists) {
  const id = `${vp}-${name}`; const R = (report[id] = {});
  const ctx = await b.newContext({ ...opt, locale: "en-US", timezoneId: "America/New_York" });
  await ctx.route(BLOCK, (r) => r.abort());
  await ctx.addInitScript(() => { try { localStorage.setItem("tko-hold", "1"); sessionStorage.setItem("tko-hold", "1"); } catch {} });
  const page = await ctx.newPage();
  try {
    await page.goto(site.o + path, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(5000);
    R.url = page.url();
    // close anything that opened by itself
    R.selfOpened = await page.evaluate((D) => { const c = document.querySelector(D); return c ? (c.getAttribute("aria-label") || c.innerText.slice(0, 80)) : null; }, DLG);
    if (R.selfOpened) { await page.keyboard.press("Escape"); await page.waitForTimeout(600); }
    const tiles = page.locator(tile + ":visible"); R.tiles = await tiles.count();
    // the 2nd and the 1st tile: two products
    for (const n of [0, 3]) {
      if (n >= R.tiles) continue;
      const t = tiles.nth(n); await t.scrollIntoViewIfNeeded(); const before = page.url();
      await t.click({ timeout: 6000 }); await page.waitForTimeout(6500);
      const r = (R["tile" + n] = {});
      r.urlNow = page.url() !== before ? page.url() : null;
      if (r.urlNow && !(await page.evaluate((D) => [...document.querySelectorAll(D)].some((e) => e.getBoundingClientRect().height > 100), DLG))) { r.navigated = true; await page.goBack(); await page.waitForTimeout(3000); continue; }
      await page.screenshot({ path: `out/${key}-${id}-${n}.jpg`, type: "jpeg", quality: 60 });
      Object.assign(r, await page.evaluate((D) => {
        const ds = [...document.querySelectorAll(D)].filter((e) => e.getBoundingClientRect().height > 100);
        if (!ds.length) return { noDialog: true }; const top = ds[ds.length - 1]; const c = { querySelectorAll: (q) => ds.flatMap((d) => [...d.querySelectorAll(q)]), getAttribute: (k) => top.getAttribute(k), getBoundingClientRect: () => top.getBoundingClientRect(), innerText: ds.map((d) => d.innerText).join(" ") };
        const W = innerWidth, H = innerHeight;
        const whole = (e) => { const q = e.getBoundingClientRect(); if (q.width < 30 || q.height < 16) return null; const inside = q.top >= 0 && q.left >= 0 && q.bottom <= H + 0.5 && q.right <= W + 0.5;
          const hit = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (e.contains(h) || h.contains(e) && h.closest("a,button") === e); };
          const clear = inside && hit(q.left + q.width / 2, q.top + 3) && hit(q.left + q.width / 2, q.bottom - 3) && hit(q.left + 4, q.top + q.height / 2) && hit(q.right - 4, q.top + q.height / 2);
          return { whole: clear, part: !clear && q.bottom > 0 && q.top < H, y: Math.round(q.top), b: Math.round(q.bottom), w: Math.round(q.width), h: Math.round(q.height) }; };
        const out = [];
        for (const a of c.querySelectorAll("a[href]")) {
          const u = new URL(a.href, location.href); const ext = u.host !== location.host || /^\/(out|go|api\/go|r|c)\b/.test(u.pathname);
          if (!ext) continue; const m = whole(a); if (!m) continue;
          out.push({ ...m, t: (a.innerText || a.getAttribute("aria-label") || "").replace(/\s+/g, " ").slice(0, 60), host: u.host.replace(/^www\./, "") });
        }
        const q = c.getBoundingClientRect();
        return { label: c.getAttribute("aria-label"), box: [Math.round(q.x), Math.round(q.y), Math.round(q.width), Math.round(q.height)], sw: document.documentElement.scrollWidth, W, H,
          wholeBuy: out.filter((o) => o.whole).map((o) => `${o.t} [${o.host}] y${o.y}-${o.b} ${o.w}x${o.h}`), cutBuy: out.filter((o) => o.part).map((o) => `${o.t} [${o.host}] y${o.y}-${o.b}`), below: out.filter((o) => !o.whole && !o.part).length,
          text: c.innerText.replace(/\n+/g, " | ").slice(0, 500) };
      }, DLG));
      await page.keyboard.press("Escape"); await page.waitForTimeout(700);
      if (await page.evaluate((D) => !!document.querySelector(D), DLG)) { await page.goto(site.o + path); await page.waitForTimeout(4000); }
    }
  } catch (e) { R.err = String(e).slice(0, 300); }
  await ctx.close(); fs.writeFileSync(`out/report3-${key}.json`, JSON.stringify(report, null, 1));
}
await b.close();
