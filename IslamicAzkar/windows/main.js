// Islamic Azkar for Windows, made to match the Mac app:
//  - the reader in a window with the Mac app's sidebar, page bar and look (web/desktop/, added to the
//    reader by prepare-web.js), served from app://islamic-azkar/ and sandboxed, with no access to the
//    computer beyond the few actions in preload.js; links to other sites open in the browser;
//  - an icon in the taskbar's notification area (the Mac's menu bar item): the next prayer in its
//    tooltip and, on click, a panel with the azkar due now and today's prayer times;
//  - morning, evening and through-the-day reminders shown as a card at the top of the screen
//    (the Mac's ReminderBanner), while the app keeps running in the background;
//  - open at login, taskbar shortcuts, and an update check for the Windows app.
const { app, BrowserWindow, protocol, net, shell, session, dialog, Menu, Tray, ipcMain, nativeImage, screen } = require("electron");
const path = require("path");
const fs = require("fs");
const vm = require("vm");
const { pathToFileURL } = require("url");

const SCHEME = "app", HOST = "islamic-azkar", ORIGIN = `${SCHEME}://${HOST}`;
const WEB = path.join(__dirname, "web");
const PKG = require("./package.json");
/** The Windows app's own version: the apps' version plus a Windows build number (1.0.25.1). */
const VERSION = `${PKG.version}.${PKG.desktopBuild || 0}`;
const RELEASES = "https://api.github.com/repos/Mkuz1/islamic-azkar-releases/releases/latest";
const WINDOWS_LATEST = "https://islamicazkar.net/windows.json";
const SETUP_URL = "https://islamicazkar.net/download/windows";
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; " +
  "connect-src 'self' https://islamicazkar.net; media-src 'self' blob: https://islamicazkar.net; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".woff2": "font/woff2" };
const ICON = path.join(WEB, "img", "icon.png");
const PRELOAD = path.join(__dirname, "preload.js");

protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
app.setAppUserModelId("com.koussa.IslamicAzkar");
if (!app.requestSingleInstanceLock()) app.quit();

let win = null, tray = null, panel = null, banner = null, bannerTimer = null, quitting = false;

// ── Settings (reminders, open at login, background), kept beside the app's data ──
const SETTINGS_FILE = () => path.join(app.getPath("userData"), "desktop-settings.json");
const DEFAULTS = { morningOn: true, morningAt: 360, eveningOn: true, eveningAt: 1020, generalOn: false, generalEvery: 3,
  generalFrom: 540, generalTo: 1260, openAtLogin: false, background: true, trayHint: false, claimed: {} };
let settings = { ...DEFAULTS };
function loadSettings() {
  try { settings = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE(), "utf8")) }; } catch { settings = { ...DEFAULTS }; }
}
function saveSettings() {
  try { fs.writeFileSync(SETTINGS_FILE(), JSON.stringify(settings)); } catch { /* read-only profile */ }
}
const publicSettings = () => {
  const { claimed, trayHint, ...s } = settings;
  return { ...s, openAtLogin: app.getLoginItemSettings({ args: ["--hidden"] }).openAtLogin };
};
function applySettings(s) {
  const allowed = Object.keys(DEFAULTS).filter(k => !["claimed", "trayHint"].includes(k));
  for (const k of allowed) if (k in s) settings[k] = typeof DEFAULTS[k] === "number" ? Math.max(0, Math.min(1439, Math.round(+s[k] || 0))) : !!s[k];
  settings.generalEvery = Math.max(1, Math.min(12, settings.generalEvery || 3));
  app.setLoginItemSettings({ openAtLogin: settings.openAtLogin, args: ["--hidden"] });
  saveSettings();
}

/** app://islamic-azkar/<path> → a file in web/ (never outside it). */
async function serve(request) {
  const url = new URL(request.url);
  if (url.host !== HOST) return new Response("Not found", { status: 404 });
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.normalize(path.join(WEB, rel));
  if (!file.startsWith(WEB + path.sep)) return new Response("Not found", { status: 404 });
  const res = await net.fetch(pathToFileURL(file).toString()).catch(() => null);
  if (!res || !res.ok) return new Response("Not found", { status: 404 });
  return new Response(res.body, { status: 200, headers: {
    "content-type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
    "content-security-policy": CSP, "x-content-type-options": "nosniff" } });
}

function openOutside(url) {
  try { if (new URL(url).protocol === "https:") shell.openExternal(url); } catch { /* not a URL */ }
}

const webPreferences = { contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: false, spellcheck: false, preload: PRELOAD };

// ── The main window ──
function createWindow(show) {
  win = new BrowserWindow({
    width: 1240, height: 860, minWidth: 860, minHeight: 600,
    backgroundColor: "#151716", title: "Islamic Azkar", autoHideMenuBar: true, show: false, icon: ICON,
    // backgroundThrottling off: "Play all" goes on to the next dhikr while the window is minimised or
    // hidden in the notification area (Chromium would otherwise throttle the page there).
    webPreferences: { ...webPreferences, backgroundThrottling: false },
  });
  if (show) win.once("ready-to-show", () => win.show());
  win.on("close", e => {
    // As on the Mac: closing the window keeps the app in the notification area for its reminders.
    if (!quitting && settings.background) {
      e.preventDefault();
      win.hide();
      if (!settings.trayHint && tray) {
        settings.trayHint = true; saveSettings();
        tray.displayBalloon({ iconType: "info", title: "Islamic Azkar", content: hint() });
      }
    }
  });
  win.loadURL(`${ORIGIN}/app/index.html`);
}

function showMain(route) {
  if (!win || win.isDestroyed()) createWindow(true);
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
  if (route) {
    const go = () => win.webContents.send("desk:navigate", route);
    if (win.webContents.isLoading()) win.webContents.once("did-finish-load", go); else go();
  }
}

/** Reads the reader's stored data (localStorage of the main window). */
async function stored(key, fallback) {
  try {
    if (!win || win.isDestroyed() || win.webContents.isLoading()) return fallback;
    const v = await win.webContents.executeJavaScript(`localStorage.getItem(${JSON.stringify(key)})`, true);
    return v === null ? fallback : JSON.parse(v);
  } catch { return fallback; }
}
const appLang = async () => { const l = await stored("lang", null); return ["ar", "en", "fr"].includes(l) ? l : (app.getLocale() || "en").slice(0, 2) === "ar" ? "ar" : (app.getLocale() || "").startsWith("fr") ? "fr" : "en"; };
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const doneToday = async key => ((await stored("history", {}))[dayKey(new Date())] || []).includes(key);

const TEXT = {
  en: { hint: "Islamic Azkar keeps running here for your reminders. Right-click the icon to quit.", next: "Next prayer", in: "in",
        morning: "Morning Azkar", evening: "Evening Azkar", open: "Open Islamic Azkar", reminders: "Reminders", quit: "Quit",
        tasks: ["Morning azkar", "Evening azkar", "Tasbih"],
        prayers: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"], update: v => `Version ${v} of Islamic Azkar for Windows is available.`, updateTitle: "Update available", download: "Download", later: "Later" },
  ar: { hint: "يبقى أذكار إسلامية يعمل هنا من أجل التذكيرات. انقر بزر الفأرة الأيمن على الأيقونة للإنهاء.", next: "الصلاة القادمة", in: "بعد",
        morning: "أذكار الصباح", evening: "أذكار المساء", open: "فتح أذكار إسلامية", reminders: "التذكيرات", quit: "إنهاء",
        tasks: ["أذكار الصباح", "أذكار المساء", "المسبحة"],
        prayers: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"], update: v => `الإصدار ${v} من أذكار إسلامية لويندوز متاح.`, updateTitle: "تحديث متاح", download: "تنزيل", later: "لاحقًا" },
  fr: { hint: "Islamic Azkar reste ici pour vos rappels. Clic droit sur l'icône pour quitter.", next: "Prochaine prière", in: "dans",
        morning: "Adhkar du matin", evening: "Adhkar du soir", open: "Ouvrir Islamic Azkar", reminders: "Rappels", quit: "Quitter",
        tasks: ["Adhkar du matin", "Adhkar du soir", "Tasbih"],
        prayers: ["Fajr", "Lever du soleil", "Dhohr", "Asr", "Maghrib", "Icha"], update: v => `La version ${v} d'Islamic Azkar pour Windows est disponible.`, updateTitle: "Mise à jour disponible", download: "Télécharger", later: "Plus tard" },
};
let lastLang = "en";
const hint = () => TEXT[lastLang].hint;

// ── Prayer times for the tooltip: the reader's own calculation (web/prayer.js) ──
let Prayer = null;
function loadPrayer() {
  try {
    const sandbox = { window: {}, Intl, Date, Math, Number, String, Array, Object, JSON };
    vm.runInNewContext(fs.readFileSync(path.join(WEB, "prayer.js"), "utf8"), sandbox, { timeout: 2000 });
    Prayer = sandbox.window.AzkarPrayer || null;
  } catch { Prayer = null; }
}

// ── The notification area icon (the Mac's menu bar item) ──
function trayIcon() {
  const img = nativeImage.createFromPath(ICON);
  return img.isEmpty() ? img : img.resize({ width: 32, height: 32, quality: "best" });
}
function createTray() {
  tray = new Tray(trayIcon());
  tray.setToolTip("Islamic Azkar");
  tray.on("click", togglePanel);
  tray.on("right-click", () => tray.popUpContextMenu(trayMenu()));
}
function trayMenu() {
  const t = TEXT[lastLang];
  return Menu.buildFromTemplate([
    { label: t.open, click: () => showMain() },
    { label: t.morning, click: () => showMain("read/morning") },
    { label: t.evening, click: () => showMain("read/evening") },
    { label: t.reminders, click: () => showMain("reminders") },
    { type: "separator" },
    { label: t.quit, click: quitApp },
  ]);
}
async function updateTray() {
  if (!tray) return;
  lastLang = await appLang();
  const t = TEXT[lastLang], prefs = await stored("prefs", {});
  let tip = "Islamic Azkar";
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes();
  const due = [["morning", settings.morningOn, settings.morningAt], ["evening", settings.eveningOn, settings.eveningAt]]
    .find(([, on, at]) => on && at <= m && m - at < 360);
  if (due && !(await doneToday(due[0]))) tip = `🔔 ${t[due[0]]}`;
  if (Prayer && prefs && prefs.place) {
    try {
      const n = Prayer.next(prefs.place, prefs.method ?? 6, !!prefs.hanafi);
      const at = n.times[n.index] ?? 0, h = Math.floor(n.inMinutes / 60), mm = n.inMinutes % 60;
      tip += `\n${t.next}: ${t.prayers[n.index]} ${String(Math.floor(at / 60) % 24).padStart(2, "0")}:${String(at % 60).padStart(2, "0")} (${t.in} ${h ? `${h} h ` : ""}${mm} min)`;
    } catch { /* no place yet */ }
  }
  tray.setToolTip(tip.slice(0, 127));
  app.setUserTasks(t.tasks.map((title, i) => ({
    program: process.execPath, arguments: `--open=${["read/morning", "read/evening", "tasbih"][i]}`,
    iconPath: process.execPath, iconIndex: 0, title, description: title,
  })));
}

// ── The tray panel ──
function togglePanel() {
  if (panel && !panel.isDestroyed() && panel.isVisible()) { panel.hide(); return; }
  if (!panel || panel.isDestroyed()) {
    panel = new BrowserWindow({ width: 340, height: 560, frame: false, resizable: false, show: false, skipTaskbar: true,
      alwaysOnTop: true, transparent: true, backgroundColor: "#00000000", webPreferences });
    panel.loadURL(`${ORIGIN}/desktop/panel.html`);
    panel.on("blur", () => { if (panel && !panel.isDestroyed()) panel.hide(); });
  }
  const b = tray.getBounds(), wa = screen.getDisplayNearestPoint({ x: b.x, y: b.y }).workArea, [w, h] = panel.getSize();
  const x = Math.round(Math.min(Math.max(b.x + b.width / 2 - w / 2, wa.x + 8), wa.x + wa.width - w - 8));
  const y = b.y > wa.y + wa.height / 2 ? wa.y + wa.height - h - 8 : wa.y + 8;
  panel.setPosition(x, Math.round(y));
  const show = () => { panel.show(); panel.focus(); };
  if (panel.webContents.isLoading()) panel.webContents.once("did-finish-load", show); else { panel.webContents.reload(); show(); }
}

// ── The reminder card at the top of the screen ──
function showBanner(kind) {
  closeBanner();
  const wa = screen.getPrimaryDisplay().workArea, w = 460;
  banner = new BrowserWindow({ width: w, height: 240, x: Math.round(wa.x + (wa.width - w) / 2), y: wa.y + 6,
    frame: false, resizable: false, movable: false, minimizable: false, maximizable: false, show: false, skipTaskbar: true,
    alwaysOnTop: true, transparent: true, backgroundColor: "#00000000", focusable: true, webPreferences });
  banner.setAlwaysOnTop(true, "screen-saver");
  banner.loadURL(`${ORIGIN}/desktop/banner.html?kind=${encodeURIComponent(kind)}`);
  banner.once("ready-to-show", () => banner && !banner.isDestroyed() && banner.showInactive());
  bannerTimer = setTimeout(closeBanner, 10 * 60 * 1000);   // as on the Mac: 10 minutes at most
}
function closeBanner() {
  clearTimeout(bannerTimer);
  if (banner && !banner.isDestroyed()) banner.destroy();
  banner = null;
}

/** Each reminder is shown once a day (ids as on the Mac: azkar.morning, azkar.general.540…). */
function claim(id) {
  const today = dayKey(new Date());
  const list = (settings.claimed && settings.claimed[today]) || [];
  if (list.includes(id)) return false;
  settings.claimed = { [today]: [...list, id] };
  saveSettings();
  return true;
}
async function checkReminders() {
  const now = new Date(), m = now.getHours() * 60 + now.getMinutes();
  for (const [kind, on, at] of [["morning", settings.morningOn, settings.morningAt], ["evening", settings.eveningOn, settings.eveningAt]]) {
    if (on && m >= at && m - at < 30 && claim(`azkar.${kind}`) && !(await doneToday(kind))) { showBanner(kind); return; }
  }
  if (settings.generalOn) {
    const from = settings.generalFrom, to = Math.max(settings.generalTo, from);
    for (let slot = from; slot <= to; slot += settings.generalEvery * 60) {
      if (m >= slot && m - slot < 10 && claim(`azkar.general.${slot}`)) { showBanner("general"); return; }
    }
  }
}

// ── Update check: the Windows app's own version against GitHub and islamicazkar.net/windows.json ──
const newer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function checkForUpdate() {
  try {
    const found = [];
    const r1 = await net.fetch(RELEASES, { headers: { "User-Agent": "IslamicAzkar-Windows", Accept: "application/vnd.github+json" } }).catch(() => null);
    if (r1 && r1.ok) found.push(String((await r1.json()).tag_name || "").replace(/^v/, ""));
    const r2 = await net.fetch(WINDOWS_LATEST, { headers: { "User-Agent": "IslamicAzkar-Windows" } }).catch(() => null);
    if (r2 && r2.ok) found.push(String((await r2.json()).version || ""));
    const latest = found.filter(v => /^\d+(\.\d+)*$/.test(v)).sort((a, b) => newer(a, b) ? -1 : 1)[0];
    if (!latest || !newer(latest, VERSION)) return;
    const t = TEXT[await appLang()];
    const { response } = await dialog.showMessageBox(win && win.isVisible() ? win : null,
      { type: "info", title: t.updateTitle, message: t.update(latest), buttons: [t.download, t.later], defaultId: 0, cancelId: 1 });
    if (response === 0) shell.openExternal(SETUP_URL);
  } catch { /* offline */ }
}

function quitApp() { quitting = true; closeBanner(); app.quit(); }
const routeArg = argv => { const a = argv.find(x => x.startsWith("--open=")); return a ? a.slice(7).replace(/[^a-z0-9/]/gi, "") : null; };

app.on("second-instance", (_e, argv) => showMain(routeArg(argv)));
app.on("before-quit", () => { quitting = true; });
app.on("window-all-closed", () => { if (!settings.background) quitApp(); });
app.on("web-contents-created", (_, contents) => {
  contents.on("will-attach-webview", e => e.preventDefault());
  // Only the app's own pages load in its windows; anything else (store links, downloads) opens in the browser.
  contents.on("will-navigate", (e, url) => { if (!url.startsWith(ORIGIN + "/")) { e.preventDefault(); openOutside(url); } });
  contents.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: "deny" }; });
});

// ── What the pages may ask for ──
const fromApp = e => (e.senderFrame && e.senderFrame.url || "").startsWith(ORIGIN + "/");
ipcMain.handle("desk:get-settings", e => fromApp(e) ? publicSettings() : null);
ipcMain.handle("desk:set-settings", (e, s) => { if (fromApp(e) && s && typeof s === "object") { applySettings(s); updateTray(); } return publicSettings(); });
ipcMain.handle("desk:test-reminder", e => { if (fromApp(e)) { const h = new Date().getHours(); showBanner(h >= 4 && h < 15 ? "morning" : "evening"); } });
ipcMain.handle("desk:open", (e, route) => { if (fromApp(e)) { if (panel && !panel.isDestroyed()) panel.hide(); showMain(String(route).replace(/[^a-z0-9/]/gi, "")); } });
ipcMain.handle("desk:quit", e => { if (fromApp(e)) quitApp(); });
ipcMain.handle("desk:banner", (e, action) => {
  if (!fromApp(e)) return;
  closeBanner();
  if (action !== "close") showMain(String(action).replace(/[^a-z0-9/]/gi, ""));
  updateTray();
});
ipcMain.handle("desk:banner-size", (e, height) => {
  if (fromApp(e) && banner && !banner.isDestroyed()) banner.setSize(460, Math.max(120, Math.min(400, Math.round(height))));
});

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  protocol.handle(SCHEME, serve);
  // The page may ask for the location (prayer times) and write to the clipboard (copy a dhikr); nothing else.
  session.defaultSession.setPermissionRequestHandler((wc, permission, done) =>
    done(["geolocation", "clipboard-sanitized-write", "notifications"].includes(permission) && wc.getURL().startsWith(ORIGIN + "/")));
  loadSettings();
  loadPrayer();
  // Opened at login: straight to the notification area, as the Mac app starts in the menu bar.
  const hidden = process.argv.includes("--hidden");
  createWindow(!hidden);
  createTray();
  const route = routeArg(process.argv);
  if (route) showMain(route);
  win.webContents.once("did-finish-load", () => { updateTray(); checkReminders(); });
  setInterval(() => { updateTray(); checkReminders(); }, 30000);
  // The Microsoft Store copy is updated by the Store, so it never offers the installer.
  if (!process.windowsStore) setTimeout(checkForUpdate, 8000);
});
