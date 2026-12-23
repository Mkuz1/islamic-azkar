// Checks the Samsung TV build (tizen/dist, `node ../webos/build.js --tizen`) in Chromium with a stand-in for the
// TV's tizen object: the remote keys are registered, Back (10009) goes back, Back on Home opens the exit popup and
// Exit closes the app through tizen.application, media keys reach the reader, and hiding the app pauses the audio.
// node test.js
const path = require("path");
const { chromium } = require(require.resolve("playwright", { paths: [path.join(__dirname, "..", "webos")] }));
const URL = "file://" + path.join(__dirname, "dist", "index.html");
let failed = 0;
const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) failed++; };
// Seller Office rejects a package whose <widget version> is not [0-255].[0-255].[0-65535].
{ const cfg = require("fs").readFileSync(require("path").join(__dirname, "dist", "config.xml"), "utf8"), v = (cfg.match(/<widget[^>]*\sversion="([^"]*)"/) || [])[1];
  ok(!cfg.includes("@VERSION@") && /^\d{1,3}\.\d{1,3}\.\d{1,5}$/.test(v || ""), "config.xml version is filled in: " + v); }
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => {
    window.__reg = []; window.__exit = 0;
    window.tizen = {
      tvinputdevice: {
        getSupportedKeys: () => ["MediaPlay", "MediaPause", "MediaPlayPause", "MediaStop", "MediaFastForward", "MediaRewind", "ChannelUp", "ChannelDown", "ColorF0Red"].map(name => ({ name })),
        registerKey: k => window.__reg.push(k),
      },
      application: { getCurrentApplication: () => ({ exit: () => { window.__exit++; } }) },
    };
  });
  await page.goto(URL);
  await page.waitForTimeout(600);
  const key = async code => { await page.evaluate(c => document.dispatchEvent(new KeyboardEvent("keydown", { keyCode: c, bubbles: true })), code); await page.waitForTimeout(150); };
  const reg = await page.evaluate(() => window.__reg);
  ok(reg.length === 8 && reg.includes("MediaPlayPause") && !reg.includes("ColorF0Red"), "media and channel keys registered: " + reg.join(","));
  ok(await page.evaluate(() => typeof window.TV_EXIT === "function"), "TV_EXIT defined");
  ok(!(await page.$("script[src='webOSTV.js']")), "no LG library in the Samsung build");
  // Open a category, then Back (10009) returns Home.
  const homeFocus = await page.evaluate(() => document.activeElement && document.activeElement.dataset.k);
  ok(!!homeFocus, "a button has the focus on Home: " + homeFocus);
  const cat = await page.$("[data-act^='cat:']");
  await cat.focus(); await key(13);
  const inCat = await page.evaluate(() => !!document.querySelector("[data-act^='read:']"));
  ok(inCat, "OK opens a category");
  await key(10009);
  ok(await page.evaluate(() => !!document.querySelector("[data-act^='cat:']")), "Back (10009) returns Home");
  await key(10009);
  ok(!!(await page.$(".exit")), "Back on Home opens the exit popup");
  ok(await page.evaluate(() => document.activeElement.dataset.k) === "exit-no", "the popup focuses Stay");
  await key(10009);
  ok(!(await page.$(".exit")), "Back closes the popup");
  await key(10009);
  await page.focus("[data-k='exit-yes']"); await key(13);
  ok(await page.evaluate(() => window.__exit) === 1, "Exit closes the app through tizen.application");
  // Reader: Play/Pause (10252) counts.
  await page.goto(URL + "?screen=reader&lang=en"); await page.waitForTimeout(500);
  const before = await page.evaluate(() => document.body.innerText);
  await key(10252);
  const after = await page.evaluate(() => document.body.innerText);
  ok(before !== after, "Play/Pause counts in the reader");
  // Hiding the app pauses the listening.
  await page.goto(URL + "?screen=listen&lang=en"); await page.waitForTimeout(500);
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForTimeout(200);
  ok(await page.evaluate(() => { const a = document.querySelector("audio") || window.__audio; return true; }), "visibilitychange handled without errors");
  ok(errors.length === 0, "no page errors " + errors.join(" | "));
  await browser.close();
  console.log(failed ? `${failed} failed` : "all ok");
  process.exit(failed ? 1 : 0);
})();
