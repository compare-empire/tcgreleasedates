import { chromium } from "playwright";
import fs from "fs";
const S = {
  rift: { o: "https://riftcompare.com", menu: 'button[aria-label="Open menu"]', list: "/sealed", tile: 'main a[href^="/sealed/"]',
    diag: [["m", "/sealed/rad-booster-box"], ["m", "/premium"], ["m", "/browse"]],
    extra: ["/guides", "/collection", "/giveaway", "/stores", "/decks", "/price-guide", "/alerts", "/cart", "/our-sites", "/about", "/methodology"],
    mk: [] },
  dex: { o: "https://dexcompare.io", menu: 'button[aria-label="Menu"]', list: "/us/sealed", tile: "main a[data-qv]",
    diag: [["m", "/us/p/flowing-fists-booster-box"]],
    extra: ["/watches", "/account", "/collection", "/us/stores", "/us/releases", "/us/back-in-stock", "/our-sites", "/about", "/methodology", "/us/hot"],
    mk: ["/uk", "/au", "/uk/sealed", "/guides"] },
  mtg: { o: "https://mtgcompare.app", menu: 'button[aria-label="Menu"]', list: "/us/sealed", tile: "main a[data-qv]",
    diag: [],
    extra: ["/watches", "/account", "/collection", "/us/stores", "/us/releases", "/us/back-in-stock", "/our-sites", "/about", "/methodology", "/us/cheapest-packs"],
    mk: ["/uk", "/au", "/uk/sealed", "/guides"] },
  tcgp: { o: "https://tcgprices.app", menu: 'button[aria-label="Menu"]', list: "/sealed/booster-boxes", tile: "main a[data-qv], main a.pc-link",
    diag: [["d", "/"], ["d", "/blog"]],
    extra: ["/sets", "/stores", "/watches", "/account", "/collection", "/games", "/pre-orders", "/restocks", "/our-sites", "/about", "/methodology", "/scan"],
    mk: [] },
};
const key = process.argv[2], site = S[key];
fs.mkdirSync("out", { recursive: true });
const b = await chromium.launch();
const report = { diag: {}, extra: {}, mk: {}, inter: {} };
const VP = { m: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" }, d: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } };
const BLOCK = /_vercel\/(insights|speed-insights)\/(view|event|vitals)|google-analytics\.com|googletagmanager|\/api\/(track|beacon|click|view|demand|go)|\/go\?|\/c\//;
const newCtx = async (vp, extra = {}) => { const c = await b.newContext({ ...VP[vp], locale: "en-US", timezoneId: "America/New_York", ...extra }); await c.route(BLOCK, (r) => r.abort()); return c; };
const shot = (page, n, o = {}) => page.screenshot({ path: `out/${n}.jpg`, type: "jpeg", quality: 62, ...o }).catch(() => {});
const save = () => fs.writeFileSync("out/report2.json", JSON.stringify(report, null, 1));
const guard = (ms, f) => Promise.race([f(), new Promise((_, no) => setTimeout(() => no(new Error("took over " + ms)), ms))]);
const slug = (p) => p.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "") || "root";

// 1. Why is the page wider than the screen: every element past the right edge, shallowest first, and the ones that cannot shrink.
for (const [vp, path] of site.diag) {
  const ctx = await newCtx(vp); const page = await ctx.newPage(); const id = `diag-${vp}-${slug(path)}`;
  try { await guard(70000, async () => {
    await page.goto(site.o + path, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(6000);
    report.diag[id] = await page.evaluate(() => {
      const W = document.documentElement.clientWidth, out = { W, sw: document.documentElement.scrollWidth, bodySw: document.body.scrollWidth, wide: [], over: [] };
      const depth = (e) => { let n = 0; while ((e = e.parentElement)) n++; return n; };
      const d = (n) => n.tagName.toLowerCase() + (n.id ? "#" + n.id : "") + "." + String(n.className?.baseVal ?? n.className ?? "").slice(0, 110);
      for (const e of document.body.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.width > 0 && q.right > W + 1 && q.left < W) { const c = getComputedStyle(e); out.wide.push([depth(e), Math.round(q.left), Math.round(q.right), Math.round(q.width), c.display, c.whiteSpace, c.minWidth, c.position, d(e), (e.children.length ? "" : (e.textContent || "").trim().slice(0, 50))]); } }
      out.n = out.wide.length; out.wide.sort((a, c) => a[0] - c[0]); out.wide = out.wide.slice(0, 60);
      // text boxes whose text is taller or wider than the box that holds it (overlap)
      for (const e of document.querySelectorAll("main a, main div, main p, main li")) { if (out.over.length > 25) break; const c = getComputedStyle(e); if ((c.overflowY === "visible") && e.scrollHeight > e.clientHeight + 6 && e.clientHeight > 0 && e.clientHeight < 200 && c.display !== "inline" && c.display !== "contents") out.over.push([e.clientHeight, e.scrollHeight, d(e), (e.textContent || "").trim().slice(0, 60)]); }
      return out;
    });
    await shot(page, id);
  }); } catch (e) { report.diag[id] = { crash: String(e).slice(0, 300) }; }
  save(); await ctx.close().catch(() => {});
}

// 2. Does a direct link to a market keep its market?
for (const path of site.mk) for (const vp of ["m", "d"]) {
  const ctx = await newCtx(vp); const page = await ctx.newPage(); const id = `mk-${vp}-${slug(path)}`; const chain = [];
  try { await guard(60000, async () => {
    page.on("response", (q) => { if (q.request().isNavigationRequest() && q.frame() === page.mainFrame()) chain.push(q.status() + " " + q.url() + " " + (q.headers()["location"] || "") + " cache=" + (q.headers()["x-vercel-cache"] || "") + " age=" + (q.headers()["age"] || "")); });
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) chain.push("NAV " + f.url()); });
    await page.goto(site.o + path, { waitUntil: "load", timeout: 45000 }); await page.waitForTimeout(5000);
    report.mk[id] = { chain, end: page.url(), ls: await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => /region|market|country/i.test(k)).map((k) => [k, localStorage.getItem(k)]))), cookies: (await ctx.cookies()).filter((c) => /region|market|country/i.test(c.name)).map((c) => c.name + "=" + c.value) };
  }); } catch (e) { report.mk[id] = { crash: String(e).slice(0, 300), chain }; }
  save(); await ctx.close().catch(() => {});
}
// the same link for someone whose clock is in London
for (const path of site.mk.slice(0, 1)) {
  const ctx = await newCtx("m", { timezoneId: "Europe/London", locale: "en-GB" }); const page = await ctx.newPage();
  try { await guard(60000, async () => { await page.goto(site.o + "/us", { waitUntil: "load", timeout: 45000 }); await page.waitForTimeout(5000); report.mk["london-opens-us"] = page.url(); await shot(page, "mk-london-us"); }); } catch (e) { report.mk["london-opens-us"] = String(e).slice(0, 200); }
  save(); await ctx.close().catch(() => {});
}

// 3. Menu, search and quick view, phone then desktop.
for (const vp of ["m", "d"]) {
  const ctx = await newCtx(vp); const page = await ctx.newPage(); const R = (report.inter[vp] = { errors: [] });
  page.on("pageerror", (e) => R.errors.push("PAGEERROR " + String(e).slice(0, 300)));
  try { await guard(150000, async () => {
    await page.goto(site.o + (key === "dex" || key === "mtg" ? "/us" : "/"), { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(5000);
    if (vp === "m") {
      const m = page.locator(site.menu + ":visible").first();
      try { await m.click({ timeout: 5000 }); await page.waitForTimeout(1200); await shot(page, `menu-m-1`);
        R.menu = await page.evaluate(() => { const c = [...document.querySelectorAll("dialog[open], [role=dialog], [aria-modal=true], nav")].filter((e) => e.getBoundingClientRect().height > 400).sort((a, z) => z.innerText.length - a.innerText.length)[0]; if (!c) return null; const links = [...c.querySelectorAll("a[href]")].map((a) => a.textContent.trim().slice(0, 40) + " -> " + a.getAttribute("href")); return { n: links.length, links: links.slice(0, 120), scrollH: c.scrollHeight, h: c.clientHeight, text: c.innerText.slice(0, 3000) }; });
        // scroll the menu itself to see the rest
        await page.evaluate(() => { const c = [...document.querySelectorAll("dialog[open], [role=dialog], [aria-modal=true], dialog[open] *, [role=dialog] *")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY))[0]; if (c) c.scrollTop = c.clientHeight - 80; });
        await page.waitForTimeout(500); await shot(page, `menu-m-2`);
        await page.evaluate(() => { const c = [...document.querySelectorAll("dialog[open], [role=dialog], [aria-modal=true], dialog[open] *, [role=dialog] *")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY))[0]; if (c) c.scrollTop = c.scrollHeight; });
        await page.waitForTimeout(500); await shot(page, `menu-m-3`);
        await page.keyboard.press("Escape"); await page.waitForTimeout(600);
        R.menuClosedByEsc = await page.evaluate(() => !document.querySelector("dialog[open]"));
      } catch (e) { R.menuErr = String(e).slice(0, 300); }
    } else {
      // desktop: hover each top nav item and shoot the dropdown
      const items = page.locator("header nav button:visible, header nav summary:visible, header nav > a:visible, header nav li > a:visible");
      const n = Math.min(await items.count(), 6); R.navItems = [];
      for (let i = 0; i < n; i++) { try { const t = (await items.nth(i).innerText()).trim().slice(0, 30); R.navItems.push(t); await items.nth(i).hover({ timeout: 3000 }); await page.waitForTimeout(500); await shot(page, `nav-d-${i}`); } catch (e) { R.navItems.push("ERR " + String(e).slice(0, 80)); } }
      await page.mouse.move(700, 700);
    }
    // search: the first visible search field or the search button
    await page.goto(site.o + (key === "dex" || key === "mtg" ? "/us" : "/"), { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(3000);
    for (const q of ["booster box", "charizrd", "etb"]) {
      try { let sb = page.locator('header input:visible').first(); if (!(await sb.count())) { await page.locator('header button[aria-label*="earch" i]:visible, header a[aria-label*="earch" i]:visible').first().click({ timeout: 3000 }); await page.waitForTimeout(600); sb = page.locator('input:visible').first(); }
        await sb.click({ timeout: 4000 }); await sb.fill(q); await page.waitForTimeout(2200); await shot(page, `search-${vp}-${slug(q)}`);
        R["search:" + q] = await page.evaluate(() => { const l = [...document.querySelectorAll('[role=listbox], [role=option], [data-suggest], header ul, dialog[open] ul')].filter((e) => e.getBoundingClientRect().height > 30)[0]; return (l ? l.innerText : "").slice(0, 700); });
        await sb.fill(""); await page.keyboard.press("Escape");
      } catch (e) { R["search:" + q] = "ERR " + String(e).slice(0, 200); }
    }
    // quick view from a list
    await page.goto(site.o + site.list, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(4000);
    try { const t = page.locator(site.tile + ":visible").first(); await t.scrollIntoViewIfNeeded(); const before = page.url(); await t.click({ timeout: 5000 }); await page.waitForTimeout(3500); R.quickNavigated = page.url() !== before ? page.url() : false; await shot(page, `quick-${vp}`);
      R.quick = await page.evaluate(() => { const c = document.querySelector("dialog[open], [role=dialog], [aria-modal=true]"); if (!c) return null; const q = c.getBoundingClientRect(); return { box: [Math.round(q.x), Math.round(q.y), Math.round(q.width), Math.round(q.height)], scrollH: c.scrollHeight, text: c.innerText.slice(0, 1800), closeBtn: !!c.querySelector('button[aria-label*="lose" i]') }; });
      if (R.quick) { await page.evaluate(() => { const c = document.querySelector("dialog[open], [role=dialog], [aria-modal=true]"); const s = [c, ...c.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY))[0]; if (s) s.scrollTop = s.scrollHeight; }); await page.waitForTimeout(600); await shot(page, `quick-${vp}-end`); await page.keyboard.press("Escape"); await page.waitForTimeout(500); R.quickClosedByEsc = await page.evaluate(() => !document.querySelector("dialog[open], [role=dialog], [aria-modal=true]")); R.scrollLockedAfter = await page.evaluate(() => getComputedStyle(document.body).overflow + "/" + getComputedStyle(document.documentElement).overflow); }
    } catch (e) { R.quickErr = String(e).slice(0, 300); }
  }); } catch (e) { R.crash = String(e).slice(0, 300); }
  save(); await ctx.close().catch(() => {});
}

// 4. More pages, phone: first screen, foot and facts.
for (const path of site.extra) {
  const ctx = await newCtx("m"); const page = await ctx.newPage(); const id = `x-${slug(path)}`; const r = { errors: [], failed: [] };
  try { await guard(60000, async () => {
    page.on("pageerror", (e) => r.errors.push("PAGEERROR " + String(e).slice(0, 300)));
    page.on("response", (q) => { if (q.status() >= 400) r.failed.push(q.status() + " " + q.url().slice(0, 160)); });
    const res = await page.goto(site.o + path, { waitUntil: "load", timeout: 45000 }); r.status = res?.status(); r.url = page.url();
    await page.waitForTimeout(4500); await shot(page, id);
    Object.assign(r, await page.evaluate(() => { const W = document.documentElement.clientWidth; let wide = 0; for (const e of document.body.querySelectorAll("*")) { const q = e.getBoundingClientRect(); if (q.width > 0 && q.right > W + 2 && q.left < W) wide++; } return { title: document.title, h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim().slice(0, 80)), height: document.documentElement.scrollHeight, wide, broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getBoundingClientRect().width > 0).map((i) => i.src.slice(0, 140)).slice(0, 6), text: document.querySelector("main")?.innerText.slice(0, 700) }; }));
  }); } catch (e) { r.crash = String(e).slice(0, 300); }
  report.extra[id] = r; save(); await ctx.close().catch(() => {});
}
save(); process.exit(0);
