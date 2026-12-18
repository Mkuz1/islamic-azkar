// The UX scenario document LG asks for with a submission (store/lgstore/ux_scenario.pdf): every screen
// (English screenshots from shots.js), what each button does and the remote's keys.
// node ux-doc.js <shots dir> <out.pdf>
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const [dir, out] = [path.resolve(process.argv[2] || "shots"), path.resolve(process.argv[3] || "ux_scenario.pdf")];
const version = require("./package.json").version;
const img = n => "data:image/png;base64," + fs.readFileSync(path.join(dir, `en-${n}.png`)).toString("base64");
const S = [
  ["home", "1. Home (entry page)", ["Tab bar: Home, Tasbih, Record, Settings. OK opens the tab.", "Prayer card: the next prayer, the time left and today's six times for the chosen city. OK opens Settings.", "Recommended now: Morning, Evening, Before Sleep, Prayer. The one for this time of day is marked \"Now\". OK opens the reader.", "Categories: 15 categories of Hisn al-Muslim. OK opens the category.", "Back: the TV's exit behaviour (webOS.platformBack()): its exit popup on webOS 6 and later, the Home launcher on webOS 5 and earlier."]],
  ["category", "2. Category", ["The category's chapters, with the number of azkar in each. OK opens the reader.", "Back: Home."]],
  ["reader", "3. Reader", ["One dhikr at a time: the Arabic, the transliteration and the meaning (English or French), the counter.", "OK (or Play/Pause): count. When a dhikr reaches its count the next one comes by itself.", "Left / Right: previous / next dhikr (reversed in Arabic, right-to-left).", "Up / Down: scroll a long dhikr; Down then reaches the listening buttons.", "Play all: the recordings of the whole reading one after another, the card following. Listen to this dhikr: this one only.", "Back: the category or Home."]],
  ["listen", "4. Listening", ["While the recordings play: the dhikr's number, Pause / Resume and Stop.", "Remote keys: Play, Pause, Stop. On other screens a bar at the bottom shows what plays, with the same buttons.", "Recordings: islamicazkar.net (AAC .m4a). Without network a message says the audio couldn't be played."]],
  ["done", "5. Reading completed", ["Shown when every dhikr of the reading is counted: a short prayer and the streak. The day is added to the Record.", "Read again: starts the reading again. Home: back to Home."]],
  ["tasbih", "6. Tasbih", ["OK (or Play/Pause) on the counter: count. The ring fills to the target, then a new round starts.", "Next dhikr: changes the phrase (8 phrases). Target: 33, 99, 100 or unlimited. Reset: the count back to 0.", "Back: Home."]],
  ["record", "7. Record", ["The streak, the days with azkar and the azkar completed this month, today's completed readings.", "Calendar: the month, each day shaded by the number of readings completed; arrows show the previous months.", "Back: Home."]],
  ["settings", "8. Settings", ["Language: Arabic, English, French (the whole app changes at once).", "City (31 cities) and calculation method (9 methods): OK opens a list; OK on an item chooses it and goes back.", "Sync: Turn on sync gives a private code; or OK on the code field opens the TV keyboard to enter a code from another device, then Link. With a code: Sync now, Stop syncing.", "Back: Home."]],
];
const keys = [["Arrows", "Move the focus (every item shows a focused state)."], ["OK", "Press the focused item; count in the reader and the tasbih."], ["Back", "Previous screen; on Home, the TV's exit behaviour."], ["Play / Pause / Stop", "Control the listening; with nothing playing, Play/Pause counts in the reader and the tasbih."], ["Magic Remote", "The pointer focuses items, OK (click) presses them, the wheel scrolls the page and long azkar."], ["Other keys", "Number and colour keys are not used; HOME, EXIT and volume are left to the TV."]];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: A4 landscape; margin: 14mm; }
body { font: 11pt/1.45 Helvetica, Arial, sans-serif; color: #111; }
h1 { font-size: 22pt; margin: 0 0 4pt; } h2 { font-size: 15pt; margin: 0 0 8pt; color: #0c6b52; }
.page { page-break-after: always; display: flex; gap: 14pt; align-items: flex-start; }
.page img { width: 62%; border-radius: 6pt; box-shadow: 0 0 0 1px #ccc; } ul { margin: 0; padding-left: 16pt; } li { margin-bottom: 5pt; }
table { border-collapse: collapse; width: 100%; } td { border: 1px solid #ccc; padding: 5pt 8pt; vertical-align: top; } td:first-child { font-weight: bold; width: 22%; }
.cover { page-break-after: always; }
</style></head><body>
<div class="cover"><h1>Islamic Azkar for LG TV: UX scenario</h1><p>App ID com.koussa.islamicazkar · version ${version} · webOS web app, 1920×1080 · languages: Arabic, English, French · free, no account, no ads.</p>
<p>The complete Hisn al-Muslim (Fortress of the Muslim) azkar to read and count with the remote, the app's recorded audio, prayer times, a tasbih, and a record of completed azkar that can sync with the person's other devices by a private code.</p>
<h2>Screen flow</h2><p>Home → Category → Reader → Reading completed · Home → Reader (Recommended now) · Tab bar → Tasbih, Record, Settings → City / Method lists. Back always returns one level; on Home it calls webOS.platformBack().</p>
<h2>Remote control</h2><table>${keys.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}</table></div>
${S.map(([n, h, items]) => `<div class="page"><img src="${img(n)}"><div><h2>${h}</h2><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul></div></div>`).join("")}
</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent(html, { waitUntil: "load" });
  await p.pdf({ path: out, format: "A4", landscape: true, printBackground: true });
  await b.close(); console.log("written", out);
})();
