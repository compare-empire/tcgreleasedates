// Pictures and same-site requests only: no analytics, ads or affiliate hosts are ever called.
const { chromium } = require("playwright"); const fs = require("fs");
(async () => {
  const [, , list, out] = process.argv; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const log = [];
  for (const line of fs.readFileSync(list, "utf8").trim().split("\n")) {
    const [name, path, vp, y, theme, still] = line.split("|");
    const c = await b.newContext({ viewport: vp === "p" ? { width: 390, height: 844 } : { width: 1440, height: 900 }, isMobile: vp === "p", hasTouch: vp === "p", deviceScaleFactor: 2, reducedMotion: still ? "reduce" : "no-preference", timezoneId: "America/New_York",
      userAgent: vp === "p" ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36" });
    if (theme) { await c.addCookies([{ name: "theme", value: theme, url: "http://localhost:3100" }]); await c.addInitScript((t) => localStorage.setItem("theme", t), theme); }
    await c.route(/.*/, (r) => (r.request().url().startsWith("http://localhost") || r.request().resourceType() === "image" ? r.continue() : r.abort()));
    const p = await c.newPage(); const got = []; p.on("response", async (r) => { if (r.request().resourceType() === "image") { const h = r.headers()["content-length"]; const n = h ? +h : (await r.body().catch(() => "")).length; got.push([n, r.url()]); } });
    try {
      await p.goto("http://localhost:3100" + path, { waitUntil: "load", timeout: 120000 }); await p.waitForTimeout(3000); const first = got.slice().sort((a, b) => b[0] - a[0]);
      log.push(`${name} first screen: ${first.length} pictures, ${Math.round(first.reduce((n, g) => n + g[0], 0) / 1024)} KB; width ${await p.evaluate(() => document.documentElement.scrollWidth + "/" + innerWidth)}; moving ${await p.evaluate(() => document.getAnimations().length)}; biggest ${first.slice(0, 4).map((g) => Math.round(g[0] / 1024) + "KB " + g[1].slice(0, 110)).join(" , ")}`);
      for (let i = 1; i <= 8; i++) { await p.evaluate((v) => window.scrollTo(0, v), (+y * i) / 8); await p.waitForTimeout(60); }
      await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 82 });
    } catch (e) { console.log(name, String(e).slice(0, 200)); }
    await c.close();
  }
  fs.writeFileSync(`${out}/log.txt`, log.join("\n")); await b.close();
})();
