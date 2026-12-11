// Launches the installed Windows app and checks that it works: the Mac-style window (sidebar, page
// bar), the azkar and a reader, the bridge to Windows (reminder settings), the reminder card and the
// tray panel, that the pages can't reach Node, and that no security policy error appears.
// Saves screenshots to shots/. Usage: node smoke.js "<path to Islamic Azkar.exe>"
const { _electron } = require("playwright-core");
const fs = require("fs");
(async () => {
  fs.mkdirSync("shots", { recursive: true });
  const app = await _electron.launch({ executablePath: process.argv[2], timeout: 60000 });
  const page = await app.firstWindow();
  const problems = [], fails = [];
  const pass = (ok, msg) => { console.log((ok ? "PASS " : "FAIL ") + msg); if (!ok) fails.push(msg); };
  page.on("console", m => { if (m.type() === "error") problems.push(m.text()); });
  page.on("pageerror", e => problems.push(String(e)));
  await page.setViewportSize({ width: 1240, height: 860 }).catch(() => {});
  await page.waitForSelector("#home-body .tiles a, #home-body .tile", { timeout: 30000 });
  console.log("title:", await page.title(), "| url:", page.url());
  await page.waitForTimeout(800);
  await page.screenshot({ path: "shots/home.png" });

  pass(!(await page.evaluate(() => typeof require !== "undefined" || typeof process !== "undefined")), "page has no Node access");
  pass(await page.locator(".desk-side a").count() > 15, "Mac-style sidebar with the sections, categories and guide");
  pass(await page.locator(".desk-home-head h1").count() === 1, "home header with the title and Hijri date");
  pass(!(await page.locator(".topbar").isVisible().catch(() => false)), "the website's header is hidden");

  await page.click('.desk-side a[href="#/read/morning"], #home-body .tile >> nth=0');
  await page.waitForSelector("article.zikr", { timeout: 15000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: "shots/reader.png" });
  pass(await page.locator("article.zikr").count() > 10, `morning azkar open (${await page.locator("article.zikr").count()} items)`);
  pass(await page.locator(".desk-back:visible").count() === 1 && await page.locator("main a.back:visible").count() === 0, "one Back button, in the page bar");
  await page.click(".desk-back");
  await page.waitForTimeout(400);
  pass(await page.evaluate(() => !location.hash.replace(/^#\/?/, "")), "Back returns to Home");

  // The bridge to Windows: the reminder settings.
  const s = await page.evaluate(() => window.azkarDesktop && window.azkarDesktop.getSettings());
  pass(s && typeof s.morningOn === "boolean" && typeof s.eveningAt === "number", `reminder settings from Windows: ${JSON.stringify(s)}`);
  await page.click('.desk-side [data-desk="reminders"]');
  await page.waitForSelector(".desk-sheet", { timeout: 5000 });
  await page.screenshot({ path: "shots/reminders.png" });
  await page.click("#rem-close");

  // The reminder card at the top of the screen.
  await page.evaluate(() => window.azkarDesktop.testReminder());
  await page.waitForTimeout(3000);
  const urls = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map(w => w.webContents.getURL()));
  pass(urls.some(u => u.includes("/desktop/banner.html")), "reminder card shown");
  const bannerPage = app.windows().find(w => w.url().includes("banner.html"));
  if (bannerPage) {
    await bannerPage.waitForSelector(".acts button", { timeout: 10000 });
    await bannerPage.screenshot({ path: "shots/banner.png" });
    pass(await bannerPage.locator(".dhikr").count() === 1, "the card shows a dhikr from the reading");
  }

  // The tray panel's page.
  const panelOk = await app.evaluate(async ({ BrowserWindow }) => {
    const w = new BrowserWindow({ width: 340, height: 560, show: false, webPreferences: { sandbox: true, contextIsolation: true } });
    await w.loadURL("app://islamic-azkar/desktop/panel.html");
    await new Promise(r => setTimeout(r, 1200));
    const n = await w.webContents.executeJavaScript('document.querySelectorAll(".card").length');
    const png = (await w.webContents.capturePage()).toPNG().toString("base64");
    w.destroy();
    return { n, png };
  }).catch(e => ({ n: "error " + e }));
  if (panelOk.png) fs.writeFileSync("shots/panel.png", Buffer.from(panelOk.png, "base64"));
  pass(typeof panelOk.n === "number" && panelOk.n >= 2, `tray panel shows the reminder and prayer cards (${panelOk.n})`);

  // The sync server accepts the app (CORS): an unknown code answers 404, not a network error.
  const sync = await page.evaluate(() => fetch("https://islamicazkar.net/sync", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ code: "AAAAAAAAAAAA", days: {} }) }).then(r => r.status, e => "error " + e));
  console.log(sync === 404 ? "PASS sync server reachable from the app" : `INFO sync answered ${sync}`);
  const csp = problems.filter(p => /Content Security Policy|Refused to/.test(p));
  pass(!csp.length, "no security policy errors" + (csp.length ? ": " + csp.join(" | ") : ""));
  if (problems.length) console.log("console errors:", problems);
  await app.close();
  if (fails.length) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
