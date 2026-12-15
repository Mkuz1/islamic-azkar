// Microsoft Store screenshots, step 1: the Windows app's main screens at 2x (window 1280 x 800),
// in English, Arabic and French, dark theme. Saves raw/<lang>-<screen>.png; tools/winstore_screens.py
// then frames them with the headlines. Usage: node store-shots.js "<path to Islamic Azkar.exe>"
const { _electron } = require("playwright-core");
const fs = require("fs");

const SCREENS = [["home", "#/"], ["reader", "#/read/morning"], ["record", "#/record"], ["tasbih", "#/tasbih"], ["guide", "#/umrah"]];

(async () => {
  fs.mkdirSync("raw", { recursive: true });
  const app = await _electron.launch({ executablePath: process.argv[2], timeout: 60000 });
  const page = await app.firstWindow();
  const hiDpi = async p => {
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] });
    return cdp;
  };
  const cdp = await hiDpi(page);
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 2, mobile: false });
  await page.waitForSelector("#home-body .tiles a, #home-body .tile", { timeout: 30000 });
  let count = 0;
  for (const lang of ["en", "ar", "fr"]) {
    await page.click(`[data-desk-lang="${lang}"]`).catch(() => {});
    await page.waitForTimeout(800);
    for (const [name, hash] of SCREENS) {
      await page.evaluate(h => { location.hash = h; }, hash);
      await page.waitForTimeout(name === "home" ? 1500 : 1200);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `raw/${lang}-${name}.png` });
      count++;
    }
    // The reminder card at the top of the screen (shown over Home in the store image).
    await page.evaluate(() => { location.hash = "#/"; });
    await page.evaluate(() => window.azkarDesktop.testReminder());
    await page.waitForTimeout(2500);
    const card = app.windows().find(w => w.url().includes("banner.html"));
    if (card) {
      const c = await hiDpi(card);
      const size = await card.evaluate(() => ({ w: innerWidth, h: innerHeight }));
      await c.send("Emulation.setDeviceMetricsOverride", { width: size.w, height: size.h, deviceScaleFactor: 2, mobile: false });
      await card.waitForSelector(".acts button", { timeout: 10000 });
      await card.waitForTimeout(500);
      await card.screenshot({ path: `raw/${lang}-banner.png` });
      count++;
      await card.evaluate(() => window.close()).catch(() => {});
    } else console.log(`::warning::${lang}: no reminder card`);
  }
  console.log(`${count} raw screenshots`);
  await app.close().catch(() => {});
})().catch(e => { console.error(e); process.exit(1); });
