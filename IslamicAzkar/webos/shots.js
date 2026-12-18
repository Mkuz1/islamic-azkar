// Screenshots of the LG TV app (1920×1080, as the TV shows it) for review and the LG Content Store:
// node shots.js [out dir] — every screen in Arabic, English and French, from dist/ (npm run build).
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] || "shots");
const SCREENS = ["home", "category", "reader", "listen", "done", "tasbih", "record", "settings", "exit"];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const lang of ["ar", "en", "fr"]) {
    for (const screen of SCREENS) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.goto("file://" + path.join(__dirname, "dist", "index.html") + `?screen=${screen}&lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(OUT, `${lang}-${screen}.png`) });
      if (errors.length) { console.error(lang, screen, errors); process.exitCode = 1; }
      await page.close();
    }
  }
  await browser.close();
  console.log("screenshots in", OUT);
})();
