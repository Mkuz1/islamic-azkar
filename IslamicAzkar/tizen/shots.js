// The 4 screenshots Samsung's Seller Office takes (1920x1080 JPG under 500 KB, one set for every language):
// node shots.js [out dir], from tizen/dist. Default out: store/samsung/screenshots.
const path = require("path"), fs = require("fs");
const { chromium } = require(require.resolve("playwright", { paths: [path.join(__dirname, "..", "webos")] }));
const OUT = path.resolve(process.argv[2] || path.join(__dirname, "..", "..", "store", "samsung", "screenshots"));
const SHOTS = [["1-home", "home"], ["2-reader", "reader"], ["3-listen", "listen"], ["4-tasbih", "tasbih"]];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, screen] of SHOTS) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto("file://" + path.join(__dirname, "dist", "index.html") + `?screen=${screen}&lang=en`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const file = path.join(OUT, `${name}.jpg`);
    await page.screenshot({ path: file, type: "jpeg", quality: 85 });
    if (fs.statSync(file).size > 500000) await page.screenshot({ path: file, type: "jpeg", quality: 70 });
    console.log(file, Math.round(fs.statSync(file).size / 1024) + " KB");
    await page.close();
  }
  await browser.close();
})();
