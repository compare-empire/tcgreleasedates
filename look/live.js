// The live home pages as a visitor sees them. Only GETs to the site itself and pictures: no analytics, no clicks, no affiliate host.
const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [, , list, out] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const log = [];
  for (const line of fs.readFileSync(list, "utf8").trim().split("\n")) {
    const [name, url, vp] = line.split("|"); const phone = vp === "p"; const host = new URL(url).host;
    const c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1.5, timezoneId: "America/New_York", locale: "en-US",
      userAgent: phone ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36" });
    await c.route(/.*/, (r) => { const q = r.request(), u = new URL(q.url()); return (q.method() === "GET" && !/_vercel|\/go\//.test(u.pathname) && u.host === host) || q.resourceType() === "image" && !/google|doubleclick|clarity/.test(u.host) ? r.continue() : r.abort(); });
    const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));
    try {
      const res = await p.goto(url, { waitUntil: "load", timeout: 90000 }); await p.waitForTimeout(3000);
      await p.screenshot({ path: `${out}/${name}-top.jpg`, type: "jpeg", quality: 78 });
      const H = await p.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < H; y += 500) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(120); }
      await p.waitForTimeout(1500);
      const info = await p.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 20 && r.height > 8 && s.visibility !== "hidden" && s.display !== "none"; };
        const at = (e) => Math.round(e.getBoundingClientRect().top + scrollY);
        const out = {}; const mark = (k, es) => { out[k] = [...es].filter(vis).map(at).slice(0, 8); };
        mark("showStage", document.querySelectorAll(".show-stage"));
        mark("showCards", document.querySelectorAll(".show-card"));
        mark("adLabels", [...document.querySelectorAll("span,p,small,div")].filter((e) => !e.children.length && /^(ad|ads)$/i.test(e.textContent.trim())));
        mark("paidLinks", document.querySelectorAll('a[rel*="sponsored"]'));
        mark("premium", document.querySelectorAll('main a[href*="/premium"]'));
        mark("giveaway", document.querySelectorAll('main a[href*="giveaway"]'));
        out.h2 = [...document.querySelectorAll("main h2, #main h2")].filter(vis).map((e) => at(e) + " " + e.textContent.trim().slice(0, 60));
        out.broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && vis(i)).length; out.images = document.images.length;
        out.width = document.documentElement.scrollWidth + "/" + innerWidth; out.height = document.documentElement.scrollHeight; return out;
      });
      log.push(JSON.stringify({ name, status: res.status(), at: p.url(), errs, ...info }));
      await p.evaluate(() => [...document.querySelectorAll("h2")].find((h) => /Most popular/.test(h.textContent))?.scrollIntoView({ block: "center" })); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${name}-shelf.jpg`, type: "jpeg", quality: 78 });
      await p.evaluate(() => window.scrollTo(0, 0)); await p.emulateMedia({ reducedMotion: "reduce" }); await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}/${name}-full.jpg`, type: "jpeg", quality: 70, fullPage: true, scale: "css" });
    } catch (e) { log.push(name + " FAILED " + String(e).slice(0, 200)); }
    await c.close();
  }
  fs.writeFileSync(`${out}/log.txt`, log.join("\n")); await b.close();
})();
