// Islamic Azkar for LG TV (webOS): the same azkar, prayer times, tasbih, record, sync and recorded
// audio as the Apple TV app (IslamicAzkar/tv), with its screens and look, driven by the LG remote
// (arrows, OK, Back, play/pause) or the Magic Remote pointer. The data comes from the website
// (data.js, made by build.js from website/data/azkar.json), the prayer times from website/prayer.js.
(() => {
  "use strict";

  const D = window.TV_DATA, TX = window.TV_TEXTS, P = window.AzkarPrayer;
  const AZ = D.azkar;
  const chapterById = {};
  AZ.chapters.forEach(c => { chapterById[c.id] = c; });

  // ───────────── Storage (the website's keys, so the record and settings read the same) ─────────────
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no storage */ } },
  };
  const params = new URLSearchParams(location.search);
  const CI = params.get("screen");   // screenshots: ?screen=home|category|reader|done|listen|tasbih|record|settings&lang=ar
  const guessLang = () => { const l = (navigator.language || "ar").slice(0, 2); return l === "fr" ? "fr" : l === "en" ? "en" : "ar"; };
  let lang = params.get("lang") || store.get("lang", guessLang());
  if (!TX[lang] || !TX[lang].dir) lang = "ar";
  const prefs = Object.assign({ place: null, method: P.DUBAI, hanafi: false }, store.get("prefs", {}));
  if (!prefs.place) prefs.place = P.CITIES[0];   // Makkah until a city is chosen, as on Apple TV
  const tas = Object.assign({ phrase: 0, target: 33, count: 0, total: 0 }, store.get("tasbih", {}));

  const t = () => TX[lang];
  const num = n => lang === "ar" ? String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const icon = (name, cls) => (D.icons[name] || "").replace("<svg ", `<svg class="ic ${cls || ""}" aria-hidden="true" `);
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const catName = k => (D.cats[lang] || D.cats.en)[k] || k;
  const chapterTitle = c => c[lang] || c.en;
  const meaning = z => lang === "ar" ? (z.arm || "") : (z[lang] || "");

  const CAT_ICON = {
    prayer: "hands-praying", sleep: "moon-stars", home: "house", hardship: "shield-check", illness: "first-aid-kit",
    food: "fork-knife", family: "users-three", travel: "airplane-tilt", nature: "cloud-lightning", hajj: "compass",
    sunnah: "book", ruqyah: "hand-palm", names: "sparkle", quran: "book-open", praise: "sparkle",
  };

  function reading(key) {
    const s = t();
    if (key === "morning") return { key, title: s.morningAzkar, items: AZ.morning };
    if (key === "evening") return { key, title: s.eveningAzkar, items: AZ.evening };
    const c = chapterById[+String(key).replace(/^c/, "")];
    return c ? { key, title: chapterTitle(c), items: c.items } : null;
  }
  function recommended() {
    const h = new Date().getHours();
    return h >= 4 && h <= 11 ? "morning" : h <= 14 && h >= 12 ? "c25" : h >= 15 && h <= 19 ? "evening" : "c28";
  }

  // ───────────── Record and sync (the same private code and protocol as the apps) ─────────────
  const SYNC_URL = "https://islamicazkar.net/sync";
  const normCode = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const showCode = c => (c.match(/.{1,4}/g) || []).join("-");
  const history = () => store.get("history", {});
  function markReading(key) {
    const h = history(), k = dayKey(new Date()), list = h[k] || [];
    if (list.indexOf(key) < 0) list.push(key);
    h[k] = list; store.set("history", h);
    syncNow();
  }
  function streakOf(key) {
    const h = history(), d = new Date();
    if ((h[dayKey(d)] || []).indexOf(key) < 0) d.setDate(d.getDate() - 1);
    let n = 0;
    while ((h[dayKey(d)] || []).indexOf(key) >= 0) { n++; d.setDate(d.getDate() - 1); }
    return Math.max(n, 1);
  }
  function streakDays(h) {
    const d = new Date();
    if (!(h[dayKey(d)] || []).length) d.setDate(d.getDate() - 1);
    let n = 0;
    while ((h[dayKey(d)] || []).length) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  async function syncPost(path, body) {
    let r;
    try { r = await fetch(SYNC_URL + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }
    catch (e) { throw "offline"; }
    if (r.status === 404) throw "unknown";
    if (!r.ok) throw "offline";
    return r.json();
  }
  function takeIn(days) {
    const h = history();
    let changed = false;
    Object.keys(days || {}).forEach(k => {
      const have = h[k] || [];
      (days[k] || []).forEach(x => { if (have.indexOf(x) < 0) { have.push(x); changed = true; } });
      h[k] = have;
    });
    store.set("history", h); store.set("syncLast", Date.now());
    return changed;
  }
  let syncing = false;
  async function syncNow() {
    const code = store.get("syncCode", null);
    if (!code || syncing || CI) return;
    syncing = true;
    try {
      const r = await syncPost("", { code, days: history() });
      if (takeIn(r.days) && cur().type === "record") render();
    } catch (e) {
      if (e === "unknown") { store.set("syncCode", null); if (cur().type === "settings") render(); }
    } finally { syncing = false; }
  }

  // ───────────── Listening: the app's recorded audio (verses recited by Salah Bukhatir) ─────────────
  const AUDIO_BASE = "https://islamicazkar.net/audio/v1/";
  let AIDX = Object.assign({}, D.audioIndex || {}, store.get("audio-index", {}));
  if (!CI) {
    fetch("https://islamicazkar.net/audio-index.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
      if (j) { AIDX = j; store.set("audio-index", j); }
    }).catch(() => {});
  }
  const audio = new Audio();
  audio.preload = "auto";
  const L = { active: false, paused: false, all: false, items: [], i: 0, key: "", title: "", lang: "", gen: 0, failed: false };
  /** The recording of a dhikr: its meaning in English or French when it has one, otherwise the Arabic. */
  function audioURL(z, l) {
    const sl = l !== "ar" && z[l] ? l : "ar", k = `${sl}/${z.id}`, r = AIDX[k];
    return AUDIO_BASE + k + ".m4a" + (r ? "?r=" + r : "");
  }
  function play(items, from, all, key, title) {
    Object.assign(L, { active: true, paused: false, all, items, i: from, key, title, lang, failed: false });
    speakCurrent();
    listenChanged();
  }
  function speakCurrent() {
    const gen = ++L.gen, z = L.items[L.i];
    if (!z) return stopListening();
    audio.src = audioURL(z, L.lang);
    const p = audio.play();
    if (p && p.catch) p.catch(e => { if (gen === L.gen && e && e.name !== "AbortError") failed(gen); });
  }
  function failed(gen) {
    if (gen !== L.gen) return;
    stopListening();
    L.failed = true;
    listenChanged();
  }
  audio.addEventListener("error", () => { if (L.active && audio.getAttribute("src")) failed(L.gen); });
  audio.addEventListener("ended", () => {
    const gen = L.gen;
    if (!L.active || L.paused) return;
    setTimeout(() => {
      if (gen !== L.gen || !L.active || L.paused) return;
      if (L.all && L.i + 1 < L.items.length) { L.i++; speakCurrent(); listenChanged(); } else { stopListening(); listenChanged(); }
    }, 600);
  });
  function pauseListening() { if (!L.active) return; L.paused = true; audio.pause(); listenChanged(); }
  function resumeListening() {
    if (!L.active) return;
    L.paused = false;
    const p = audio.ended ? (speakCurrent(), null) : audio.play();
    if (p && p.catch) p.catch(() => speakCurrent());
    listenChanged();
  }
  function stopListening() {
    L.gen++; L.active = false; L.paused = false;
    audio.pause(); audio.removeAttribute("src");
    try { audio.load(); } catch (e) { /* nothing loaded */ }
  }
  function listenChanged() {
    const r = cur();
    // Reading them all: the card follows the dhikr being read.
    if (r.type === "reader" && L.active && L.key === r.key && r.index !== L.i) r.index = L.i;
    render();
  }

  // ───────────── Navigation ─────────────
  const TABS = ["home", "tasbih", "record", "settings"];
  let tab = "home";
  const stacks = { home: [], tasbih: [], record: [], settings: [] };
  // The tab screens keep their state (month shown, code typed, message) while the app runs.
  const tabRoutes = { home: { type: "home" }, tasbih: { type: "tasbih" }, record: { type: "record", month: 0 }, settings: { type: "settings" } };
  const cur = () => { const s = stacks[tab]; return s.length ? s[s.length - 1] : tabRoutes[tab]; };
  const focusMemory = {};   // the last focused element of each screen
  const screenId = r => r.type + ":" + (r.key || r.what || "");
  function push(route) { remember(); stacks[tab].push(route); render(true); }
  let exitAsk = false;
  function back() {
    if (exitAsk) { exitAsk = false; render(); return; }
    if (document.activeElement && document.activeElement.tagName === "INPUT" && !document.activeElement.readOnly) {
      document.activeElement.blur(); return;
    }
    remember();
    if (stacks[tab].length) { stacks[tab].pop(); render(); return; }
    if (tab !== "home") { tab = "home"; render(); return; }
    // On the home screen: the TV's own behaviour (webOSTV.js): its exit popup on webOS 6 and later,
    // the Home launcher before. Elsewhere (a browser, for testing) the app's own popup.
    if (window.PalmSystem && window.webOS && webOS.platformBack) { stopListening(); webOS.platformBack(); return; }
    // Samsung TVs (Tizen) and browsers: the app's own popup; Exit closes the app (tizen.js: TV_EXIT).
    exitAsk = true; render();
  }
  function setTab(next) { remember(); tab = next; render(); }
  function remember() {
    const a = document.activeElement;
    if (a && a.dataset && a.dataset.k) focusMemory[screenId(cur())] = a.dataset.k;
  }

  // ───────────── Screens ─────────────
  const app = document.getElementById("app");
  const btn = (k, act, inner, cls, extra) => `<button class="f ${cls || "btn"}" data-k="${esc(k)}" data-act="${esc(act)}" ${extra || ""}>${inner}</button>`;

  function tabBar() {
    const s = t(), names = { home: s.tabHome, tasbih: s.tabTasbih, record: s.record, settings: s.tabSettings };
    return `<nav class="tabs">${TABS.map(x => btn("tab-" + x, "tab:" + x, esc(names[x]), "tab" + (x === tab ? " on" : ""))).join("")}</nav>`;
  }

  function hijri() {
    try {
      const loc = lang === "ar" ? "ar-SA-u-ca-islamic-umalqura-nu-arab" : `${lang}-u-ca-islamic-umalqura`;
      return new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch (e) { return ""; }
  }
  const clock = m => { const h = Math.floor(m / 60) % 24, mi = m % 60; return num(String(h).padStart(2, "0")) + ":" + num(String(mi).padStart(2, "0")); };
  const placeName = p => lang === "ar" ? p.ar : p.name;

  function prayerCard() {
    const s = t(), p = prefs.place, n = P.next(p, prefs.method, prefs.hanafi);
    const left = `${num(Math.floor(n.inMinutes / 60))}:${num(String(n.inMinutes % 60).padStart(2, "0"))}`;
    const cells = n.times.map((m, i) => `<div class="pt${i === n.index ? " on" : ""}${i === 1 ? " sr" : ""}"><span>${esc(s.prayers[i])}</span><b>${clock(m)}</b></div>`).join("");
    return btn("prayer", "tab:settings", `<div class="pc-next"><small>${esc(s.nextPrayer)}</small><b class="pc-name">${esc(s.prayers[n.index])}</b>
        <small class="num">${esc(s.inTime(left))}</small><small class="pc-place">${icon("map-pin")}${esc(placeName(p))}</small></div>
      <div class="pt-row">${cells}</div>`, "card prayer-card", 'id="prayer-card"');
  }

  function home() {
    const s = t(), rec = recommended();
    const tiles = [
      ["morning", s.morningAzkar, "sun", "#ff9500", AZ.morning.length],
      ["evening", s.eveningAzkar, "moon-stars", "#5856d6", AZ.evening.length],
      ["c28", s.sleepAzkar, "bed", "#007aff", chapterById[28].items.length],
      ["c25", s.afterPrayer, "mosque", "#34c759", chapterById[25].items.length],
    ].map(([key, title, ic, col, n]) => btn("tile-" + key, "read:" + key, `<div class="tile-top"><span class="sym" style="background:${col}">${icon(ic)}</span>${key === rec ? `<span class="badge">${esc(s.now)}</span>` : ""}</div>
        <b>${esc(title)}</b><small>${esc(s.azkar(n))}</small>`, "card tile")).join("");
    const cats = AZ.categories.map(c => btn("cat-" + c.key, "cat:" + c.key, `<span class="sym em">${icon(CAT_ICON[c.key] || "sparkle")}</span>
        <span class="t"><b>${esc(catName(c.key))}</b><small>${esc(s.chapters(c.chapters.length))}</small></span>`, "card cat")).join("");
    return `${tabBar()}<div class="page">
      <div class="head"><small class="date">${esc(hijri())}</small><h1 class="app-name">${esc(s.appName)}</h1></div>
      ${prayerCard()}
      <h2 class="section">${esc(s.recommendedNow)}</h2><div class="tiles">${tiles}</div>
      <h2 class="section">${esc(s.categories)}</h2><div class="cats">${cats}</div></div>`;
  }

  function category(key) {
    const s = t(), c = AZ.categories.filter(x => x.key === key)[0];
    const rows = (c ? c.chapters : []).map(id => {
      const ch = chapterById[id];
      return ch ? btn("ch-" + id, "read:c" + id, `<b>${esc(chapterTitle(ch))}</b><span class="count">${num(ch.items.length)}</span>`, "card chapter") : "";
    }).join("");
    return `<div class="page"><h1 class="title">${esc(catName(key))}</h1><div class="chapters">${rows}</div></div>`;
  }

  function readerScreen(r) {
    const s = t(), rd = reading(r.key);
    if (!rd) return "";
    if (!r.counts || r.counts.length !== rd.items.length) r.counts = rd.items.map(() => 0);
    if (r.done) return doneScreen(r, rd);
    const z = rd.items[r.index], c = r.counts[r.index], n = z.n || 1;
    const mine = L.active && L.key === r.key;
    const tr = lang !== "ar" && z.tr ? `<p class="tr">${esc(z.tr)}</p>` : "";
    const m = meaning(z) ? `<p class="mean">${esc(meaning(z))}</p>` : "";
    return `<div class="reader">
      ${btn("card", "count", `<div class="rc-head"><b>${esc(rd.title)}</b><span class="num">${num(r.index + 1)} / ${num(rd.items.length)}</span></div>
        <div class="ar-box"><p class="ar" dir="rtl" lang="ar">${esc(z.ar)}</p></div>${tr}${m}
        <div class="rc-count"><span class="bar"><i style="width:${Math.round(100 * c / n)}%"></i></span><b class="num">${num(c)} / ${num(n)}</b></div>
        <small class="hint">${esc(s.pressToCount)} · ${esc(s.swipeHint)}</small>`, "card reader-card", 'id="card"')}
      <div class="listen">${mine ? wave() + playingControls() : btn("listen-all", "listen:all", `${icon("play")}<span>${esc(s.listenAll)}</span>`)
        + btn("listen-one", "listen:one", `${icon("speaker-high")}<span>${esc(s.listenThis)}</span>`)
        + (L.failed ? `<small class="muted">${esc(s.noVoice)}</small>` : "")}</div></div>`;
  }
  const wave = () => `<span class="wave${L.paused ? "" : " live"}">${icon("waveform")}</span>`;
  function playingControls() {
    const s = t();
    return `<b class="num">${num(L.i + 1)} / ${num(L.items.length)}</b>`
      + btn("pp", L.paused ? "resume" : "pause", `${icon(L.paused ? "play" : "pause")}<span>${esc(L.paused ? s.resume : s.pause)}</span>`)
      + btn("stop", "stop", `${icon("stop")}<span>${esc(s.stop)}</span>`);
  }
  function doneScreen(r, rd) {
    const s = t();
    return `<div class="done"><span class="seal">${icon("seal-check")}</span><h1>${esc(s.congratsTitle)}</h1>
      <p class="done-text">${esc(s.congratsDone(rd.title))}</p><p class="done-streak">${esc(s.streakOf(streakOf(r.key)))}</p>
      <p class="done-ar" lang="ar">${esc(TX.ar.alhamdulillah)}</p>
      <div class="row">${btn("again", "again", esc(s.readAgain))}${btn("home", "home", esc(s.backHome))}</div></div>`;
  }

  function nowPlaying() {
    if (!L.active || cur().type === "reader") return "";
    return `<div class="now-playing">${wave()}<b class="np-title">${esc(L.title)}</b>${playingControls()}</div>`;
  }

  function tasbih() {
    const s = t(), target = tas.target, count = tas.count;
    const inRound = target > 0 ? count % target : count, rounds = target > 0 ? Math.floor(count / target) : 0;
    const phrase = tas.phrase % TX.phrases.length, nextPhrase = (phrase + 1) % TX.phrases.length;
    const R = 190, C = 2 * Math.PI * R, f = target > 0 ? inRound / target : 1;
    const mean = lang === "ar" ? "" : TX.tasbihMeaning[lang][phrase];
    return `${tabBar()}<div class="page tasbih">
      ${btn("bead", "tap", `<b class="ph" lang="ar">${esc(TX.phrases[phrase])}</b>${mean ? `<small class="muted">${esc(mean)}</small>` : ""}
        <span class="ring"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="${R}" class="track"/>
          <circle cx="200" cy="200" r="${R}" class="fill" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}"/></svg>
          <span class="ring-in"><b class="big num">${num(inRound)}</b><span class="muted">${target > 0 ? "/ " + num(target) : "∞"}</span></span></span>
        <small class="muted">${esc(s.pressToCount)}</small>`, "card bead", 'id="bead"')}
      <div class="side"><h1 class="title">${esc(s.tasbih)}</h1>
        <div class="stat"><span>${esc(s.round)}</span><b class="num">${num(rounds)}</b></div>
        <div class="stat"><span>${esc(s.total)}</span><b class="num">${num(tas.total)}</b></div>
        <h3 class="label">${esc(s.phrase)}</h3>
        ${btn("phrase", "phrase", `${icon("arrows-clockwise")}<span lang="ar" class="amiri">${esc(TX.phrases[nextPhrase])}</span>`)}
        <h3 class="label">${esc(s.target)}</h3>
        <div class="row">${[33, 99, 100, 0].map(n => btn("t" + n, "target:" + n, n ? num(n) : "∞", "btn" + (n === target ? " on" : ""))).join("")}</div>
        ${btn("reset", "reset", esc(s.reset), "btn danger")}</div></div>`;
  }

  function record(r) {
    const s = t(), h = history(), now = new Date();
    const month = new Date(now.getFullYear(), now.getMonth() + (r.month || 0), 1);
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const firstWeekday = lang === "fr" ? 1 : 0, lead = (month.getDay() - firstWeekday + 7) % 7;
    const keys = [];
    for (let d = 1; d <= count; d++) keys.push(dayKey(new Date(month.getFullYear(), month.getMonth(), d)));
    const active = keys.filter(k => (h[k] || []).length).length, finished = keys.reduce((a, k) => a + (h[k] || []).length, 0);
    const todayK = dayKey(now), today = h[todayK] || [];
    const loc = lang === "ar" ? "ar-u-nu-arab" : lang;
    const wd = i => { const d = new Date(2024, 0, 7 + (i + firstWeekday) % 7); return new Intl.DateTimeFormat(loc, { weekday: lang === "ar" ? "long" : "short" }).format(d); };
    let cells = "";
    for (let i = 0; i < 7; i++) cells += `<span class="wd">${esc(wd(i))}</span>`;
    for (let i = 0; i < lead; i++) cells += `<span></span>`;
    keys.forEach((k, i) => {
      const n = (h[k] || []).length;
      const bg = n ? `background:rgba(12,138,105,${Math.min(0.35 + n * 0.15, 0.95)})` : "";
      cells += `<span class="day${k === todayK ? " today" : ""}" style="${bg}"><b class="num">${num(i + 1)}</b><small>${n ? num(n) : "&nbsp;"}</small></span>`;
    });
    const stat = (ic, v, label) => `<div class="rstat">${icon(ic, "em-bright")}<b class="num">${num(v)}</b><span class="muted">${esc(label)}</span></div>`;
    const list = today.length ? today.map(k => { const rd = reading(k); return rd ? `<div class="done-row">${icon("check-circle")}<span>${esc(rd.title)}</span></div>` : ""; }).join("")
      : `<p class="muted">${esc(s.nothing)}</p>`;
    const monthName = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }).format(month);
    const prev = icon(lang === "ar" ? "caret-right" : "caret-left"), next = icon(lang === "ar" ? "caret-left" : "caret-right");
    return `${tabBar()}<div class="page record">
      <div class="rec-side"><h1 class="title">${esc(s.record)}</h1><p class="muted">${esc(s.recordSubtitle)}</p>
        ${stat("flame", streakDays(h), s.streak)}${stat("calendar-check", active, s.activeDays)}${stat("check-circle", finished, s.finished)}
        <h3 class="label">${esc(s.today)}</h3>${list}</div>
      <div class="cal"><div class="cal-head">${btn("m-prev", "month:-1", prev, "btn icon")}<b>${esc(monthName)}</b>${btn("m-next", "month:1", next, "btn icon", (r.month || 0) >= 0 ? "disabled" : "")}</div>
        <div class="cal-grid">${cells}</div></div></div>`;
  }

  function settings(r) {
    const s = t(), code = store.get("syncCode", null);
    const names = { ar: "العربية", en: "English", fr: "Français" };
    const langs = ["ar", "en", "fr"].map(l => btn("lang-" + l, "lang:" + l, `${icon(l === lang ? "check" : "globe-simple")}<span>${names[l]}</span>`, "btn" + (l === lang ? " on" : ""))).join("");
    const row = (k, act, label, value) => btn(k, act, `<span>${esc(label)}</span><span class="muted">${esc(value)}</span>`, "card srow");
    const sync = code
      ? `<div class="code-box"><small class="muted">${esc(s.yourCode)}</small><b class="code" dir="ltr">${esc(showCode(code))}</b><small class="muted">${esc(s.codeHint)}</small></div>
         <div class="row">${btn("sync-now", "sync-now", esc(s.syncNow))}${btn("sync-stop", "sync-stop", esc(s.stopSync), "btn danger")}</div>`
      : `<div class="row">${btn("sync-on", "sync-on", esc(s.turnOn))}
          <input class="f code-in" data-k="code" id="code-in" dir="ltr" readonly maxlength="14" autocomplete="off" spellcheck="false" placeholder="${esc(s.enterCode)}" value="${esc(r.typed || "")}">
          ${btn("link", "link", esc(s.link), "btn", normCode(r.typed).length === 12 && !r.busy ? "" : "disabled")}</div>`;
    return `${tabBar()}<div class="page settings"><h1 class="title">${esc(s.settings)}</h1>
      <h3 class="label">${esc(s.language)}</h3><div class="row">${langs}</div>
      <h3 class="label">${esc(s.prayerTimes)}</h3>
      ${row("city", "pick:city", s.city, placeName(prefs.place))}${row("method", "pick:method", s.method, s.methods[prefs.method] || "")}
      <h3 class="label">${esc(s.syncTitle)}</h3><p class="muted intro">${esc(s.syncIntro)}</p>${sync}
      ${r.message ? `<p class="gold">${esc(r.message)}</p>` : ""}
      <h3 class="label">${esc(s.about)}</h3><p class="muted f text-stop" data-k="about" tabindex="-1">${esc(s.aboutText)}</p></div>`;
  }

  function picker(r) {
    const s = t();
    const items = r.what === "city" ? P.CITIES.map(placeName) : s.methods;
    const selected = r.what === "city" ? P.CITIES.map(c => c.name).indexOf(prefs.place.name) : prefs.method;
    return `<div class="page picker"><h1 class="title">${esc(r.what === "city" ? s.city : s.method)}</h1><div class="list">
      ${items.map((x, i) => btn("p" + i, "choose:" + i, `<span>${esc(x)}</span>${i === selected ? icon("check") : ""}`, "card prow")).join("")}</div></div>`;
  }

  function exitPopup() {
    const s = t();
    return `<div class="exit"><div class="exit-box"><img src="largeIcon.png" alt=""><h2>${esc(s.exitTitle)}</h2>
      <div class="row">${btn("exit-yes", "exit", esc(s.exitYes))}${btn("exit-no", "stay", esc(s.exitNo))}</div></div></div>`;
  }

  // ───────────── Rendering ─────────────
  function render(fresh) {
    const r = cur();
    document.documentElement.lang = lang;
    document.documentElement.dir = t().dir;
    document.body.className = "lang-" + lang + " screen-" + r.type;
    let html = "";
    switch (r.type) {
      case "home": html = home(); break;
      case "category": html = category(r.key); break;
      case "reader": html = readerScreen(r); break;
      case "tasbih": html = tasbih(); break;
      case "record": html = record(r); break;
      case "settings": html = settings(r); break;
      case "picker": html = picker(r); break;
    }
    const keep = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
    app.innerHTML = `<main id="main">${html}</main>${nowPlaying()}${exitAsk ? exitPopup() : ""}`;
    if (r.type === "reader") fitText();
    shrinkToFit(".tile b, .cat b, .pt span, .np-title");
    const want = (!fresh && keep && app.querySelector(`[data-k="${keep}"]`)) ? keep : focusMemory[screenId(r)];
    let el = exitAsk ? app.querySelector('[data-k="exit-no"]') : want && app.querySelector(`[data-k="${want}"]`);
    if (!el || el.disabled) el = app.querySelector(defaultFocus(r));
    if (!el || el.disabled) el = app.querySelector(".f:not([disabled])");
    if (el) focusEl(el, true);
  }
  function defaultFocus(r) {
    switch (r.type) {
      case "home": return `[data-k="tile-${recommended()}"]`;
      case "reader": return r.done ? '[data-k="again"]' : "#card";
      case "tasbih": return "#bead";
      case "record": return '[data-k="m-prev"]';
      case "settings": return `[data-k="lang-${lang}"]`;
      case "picker": return ".prow";
      default: return ".page .f";
    }
  }
  /** One-line labels made smaller until they fit (as SwiftUI's minimumScaleFactor 0.7). */
  function shrinkToFit(sel) {
    Array.prototype.forEach.call(app.querySelectorAll(sel), el => {
      const base = parseFloat(getComputedStyle(el).fontSize);
      let size = base;
      while (el.scrollWidth > el.clientWidth + 1 && size > base * 0.7) { size -= 1; el.style.fontSize = size + "px"; }
    });
  }
  /** The dhikr's Arabic as large as fits the card (as on Apple TV, down to 40% of its size). */
  function fitText() {
    const box = app.querySelector(".ar-box"), p = box && box.querySelector(".ar");
    if (!p) return;
    let size = 50;
    p.style.fontSize = size + "px";
    while (size > 20 && p.scrollHeight > box.clientHeight) { size -= 2; p.style.fontSize = size + "px"; }
  }

  // ───────────── Focus and the remote ─────────────
  const main = () => document.getElementById("main");
  function focusEl(el, instant) {
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    const m = main();
    if (!m || !m.contains(el)) return;
    // S: the screen's scale (2/3 in the Full HD package, where tv.css shrinks the 1920×1080 layout); the
    // rectangles are on screen, scrollTop is in layout pixels.
    const S = Math.min(1, (window.innerWidth || 1920) / 1920);
    const r = el.getBoundingClientRect(), top = 60 * S, bottom = innerHeight - (document.querySelector(".now-playing") ? 170 : 60) * S;
    let delta = 0;
    if (el.closest(".tabs")) delta = -m.scrollTop;
    else if (r.top < top) delta = (r.top - top) / S;
    else if (r.bottom > bottom) delta = Math.min(r.bottom - bottom, r.top - top) / S;
    if (delta) { if (instant) m.scrollTop += delta; else m.scrollBy({ top: delta, behavior: "smooth" }); }
  }
  function focusables() {
    return Array.prototype.filter.call(app.querySelectorAll(exitAsk ? ".exit .f" : ".f"), el => !el.disabled && el.offsetParent !== null);
  }
  /** Moves to the nearest element in that direction (the remote's arrows). */
  function move(dir) {
    const a = document.activeElement;
    const list = focusables();
    if (!a || list.indexOf(a) < 0) { if (list[0]) focusEl(list[0]); return; }
    const c = a.getBoundingClientRect();
    let best = null, bestScore = Infinity;
    list.forEach(el => {
      if (el === a) return;
      const r = el.getBoundingClientRect();
      let primary, ortho;
      // Centres, not edges: the focused item is scaled up (1.05), so its edges stick out past its row's.
      const ry = (r.top + r.bottom) / 2, cy = (c.top + c.bottom) / 2, rx = (r.left + r.right) / 2, cx = (c.left + c.right) / 2;
      if (dir === "down") { primary = r.top - c.bottom; ortho = gap(r.left, r.right, c.left, c.right); if (ry < cy + 4) return; }
      else if (dir === "up") { primary = c.top - r.bottom; ortho = gap(r.left, r.right, c.left, c.right); if (ry > cy - 4) return; }
      else if (dir === "right") { primary = r.left - c.right; ortho = gap(r.top, r.bottom, c.top, c.bottom); if (rx < cx + 4) return; }
      else { primary = c.left - r.right; ortho = gap(r.top, r.bottom, c.top, c.bottom); if (rx > cx - 4) return; }
      const score = Math.max(primary, 0) + ortho * 3;
      if (score < bestScore) { bestScore = score; best = el; }
    });
    if (best) focusEl(best);
  }
  const gap = (a1, a2, b1, b2) => a2 < b1 ? b1 - a2 : b2 < a1 ? a1 - b2 : 0;

  const KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, OK: 13, BACK: 461, BACK_TIZEN: 10009, ESC: 27, BACKSPACE: 8, PLAY: 415, PAUSE: 19, PLAYPAUSE: 10252, STOP: 413, FF: 417, RW: 412 };
  document.addEventListener("keydown", e => {
    const a = document.activeElement, r = cur(), k = e.keyCode;
    const typing = a && a.tagName === "INPUT" && !a.readOnly;
    if (k === KEY.BACK || k === KEY.BACK_TIZEN || k === KEY.ESC || (k === KEY.BACKSPACE && !typing)) { e.preventDefault(); back(); return; }
    if (typing) {
      if (k === KEY.OK) { e.preventDefault(); a.blur(); if (normCode(a.value).length === 12) act("link"); }
      if (k === KEY.UP || k === KEY.DOWN) { e.preventDefault(); a.blur(); move(k === KEY.UP ? "up" : "down"); }
      return;
    }
    // Media keys: they control the listening, or count (as the Apple TV remote's Play/Pause does).
    if (k === KEY.PLAY || k === KEY.PAUSE || k === KEY.PLAYPAUSE) {
      e.preventDefault();
      if (L.active) { if (k === KEY.PLAY) resumeListening(); else if (k === KEY.PAUSE) pauseListening(); else (L.paused ? resumeListening : pauseListening)(); }
      else if (r.type === "reader" && !r.done) act("count");
      else if (r.type === "tasbih") act("tap");
      return;
    }
    if (k === KEY.STOP) { e.preventDefault(); if (L.active) { stopListening(); listenChanged(); } return; }
    const dirs = { 37: "left", 38: "up", 39: "right", 40: "down" };
    if (dirs[k]) {
      e.preventDefault();
      let dir = dirs[k];
      // The reader: left and right go to the next or previous dhikr (towards the reading direction).
      if (r.type === "reader" && a && a.id === "card" && (dir === "left" || dir === "right")) {
        const forward = (dir === "right") !== (lang === "ar");
        go(forward ? 1 : -1);
        return;
      }
      if (r.type === "reader" && a && a.id === "card" && dir === "down") {
        const box = app.querySelector(".ar-box");
        if (box && box.scrollTop + box.clientHeight < box.scrollHeight - 2) { box.scrollTop += 120; return; }
      }
      if (r.type === "reader" && a && a.id === "card" && dir === "up") {
        const box = app.querySelector(".ar-box");
        if (box && box.scrollTop > 0) { box.scrollTop -= 120; return; }
      }
      move(dir);
      return;
    }
    if (k === KEY.OK && a && a.classList.contains("f")) {
      e.preventDefault();
      if (a.tagName === "INPUT") { a.readOnly = false; a.focus(); return; }
      if (!a.disabled && a.dataset.act) act(a.dataset.act);
    }
  });
  // The app goes to the background (Home, Source, another app): the listening pauses, as on the Apple TV.
  document.addEventListener("visibilitychange", () => { if (document.hidden && L.active && !L.paused) pauseListening(); });
  // The Magic Remote's pointer: hovering focuses, clicking presses.
  app.addEventListener("mouseover", e => {
    const el = e.target.closest && e.target.closest(".f");
    if (el && el !== document.activeElement && !el.disabled && (!exitAsk || el.closest(".exit"))) { try { el.focus({ preventScroll: true }); } catch (x) { el.focus(); } }
  });
  app.addEventListener("click", e => {
    const el = e.target.closest && e.target.closest(".f");
    if (!el || el.disabled) return;
    if (el.tagName === "INPUT") { el.readOnly = false; el.focus(); return; }
    if (el.dataset.act) act(el.dataset.act);
  });
  // The Magic Remote's wheel scrolls the page (or the dhikr's text), as a list scrolls.
  let wheelAt = 0;
  app.addEventListener("wheel", e => {
    e.preventDefault();
    const now = Date.now();
    if (now - wheelAt < 180 || exitAsk) return;
    wheelAt = now;
    const box = cur().type === "reader" && app.querySelector(".ar-box");
    if (box && box.scrollHeight > box.clientHeight) { box.scrollTop += e.deltaY > 0 ? 120 : -120; return; }
    const m = main();
    if (m) m.scrollBy({ top: e.deltaY > 0 ? 300 : -300, behavior: "smooth" });
  }, { passive: false });
  app.addEventListener("input", e => {
    if (e.target.id !== "code-in") return;
    const r = cur(); r.typed = e.target.value;
    const link = app.querySelector('[data-k="link"]');
    if (link) link.disabled = normCode(r.typed).length !== 12 || !!r.busy;
  });
  app.addEventListener("focusout", e => { if (e.target.id === "code-in") e.target.readOnly = true; });

  // ───────────── Actions ─────────────
  function act(a) {
    const [name, arg] = a.split(":");
    const r = cur();
    switch (name) {
      case "exit": stopListening(); if (window.TV_EXIT) window.TV_EXIT(); else window.close(); break;
      case "stay": exitAsk = false; render(); break;
      case "tab": stacks[arg] = []; if (arg === tab) render(); else setTab(arg); break;
      case "cat": push({ type: "category", key: arg }); break;
      case "read": push({ type: "reader", key: arg, index: 0, counts: null, done: false }); break;
      case "count": count(r); break;
      case "again": r.counts = null; r.index = 0; r.done = false; render(true); break;
      case "home": stacks.home = []; tab = "home"; render(); break;
      case "listen": {
        const rd = reading(r.key);
        if (arg === "all") play(rd.items, 0, true, r.key, rd.title); else play(rd.items, r.index, false, r.key, rd.title);
        break;
      }
      case "pause": pauseListening(); break;
      case "resume": resumeListening(); break;
      case "stop": stopListening(); listenChanged(); break;
      case "tap": tas.count++; tas.total++; store.set("tasbih", tas); updateBead(); break;
      case "phrase": tas.phrase = (tas.phrase + 1) % TX.phrases.length; tas.count = 0; store.set("tasbih", tas); render(); break;
      case "target": tas.target = +arg; tas.count = 0; store.set("tasbih", tas); render(); break;
      case "reset": tas.count = 0; store.set("tasbih", tas); render(); break;
      case "month": r.month = Math.min((r.month || 0) + +arg, 0); render(); break;
      case "lang": lang = arg; store.set("lang", lang); render(); break;
      case "pick": push({ type: "picker", what: arg }); break;
      case "choose":
        if (r.what === "city") prefs.place = P.CITIES[+arg]; else prefs.method = +arg;
        store.set("prefs", prefs);
        back();
        break;
      case "sync-on": syncStart(); break;
      case "link": syncLink(); break;
      case "sync-now": settingsRoute().message = null; syncNow().then(() => render()); break;
      case "sync-stop": store.set("syncCode", null); settingsRoute().message = null; render(); break;
    }
  }
  const settingsRoute = () => tabRoutes.settings;

  function count(r) {
    const rd = reading(r.key);
    const z = rd.items[r.index], n = z.n || 1;
    r.counts[r.index] = Math.min(r.counts[r.index] + 1, n);
    if (r.counts[r.index] < n) { updateCard(r, rd); return; }
    const open = r.counts.findIndex((c, i) => c < (rd.items[i].n || 1));
    if (open < 0) { markReading(r.key); r.done = true; render(true); return; }
    // On to the next dhikr, or back to one that was skipped.
    let target = open;
    for (let i = r.index + 1; i < rd.items.length; i++) if (r.counts[i] < (rd.items[i].n || 1)) { target = i; break; }
    updateCard(r, rd);
    setTimeout(() => { if (cur() === r && !r.done) { r.index = target; render(); } }, 350);
  }
  function updateCard(r, rd) {
    const z = rd.items[r.index], n = z.n || 1, c = r.counts[r.index];
    const bar = app.querySelector(".rc-count i"), lbl = app.querySelector(".rc-count b");
    if (bar) bar.style.width = Math.round(100 * c / n) + "%";
    if (lbl) lbl.textContent = `${num(c)} / ${num(n)}`;
  }
  function go(step) {
    const r = cur(), rd = reading(r.key), n = r.index + step;
    if (n < 0 || n >= rd.items.length) return;
    r.index = n;
    render();
  }
  function updateBead() {
    const target = tas.target, inRound = target > 0 ? tas.count % target : tas.count;
    if (target > 0 && inRound === 0) { render(); return; }   // a round completed: the stats change too
    const n = app.querySelector("#bead .big"), ring = app.querySelector("#bead .fill");
    if (n) n.textContent = num(inRound);
    if (ring) { const C = 2 * Math.PI * 190; ring.setAttribute("stroke-dashoffset", String(C * (1 - (target > 0 ? inRound / target : 1)))); }
    const total = app.querySelectorAll(".stat b")[1];
    if (total) total.textContent = num(tas.total);
  }
  async function syncStart() {
    const r = settingsRoute(), s = t();
    r.message = null; r.busy = true;
    try {
      const j = await syncPost("/new", { days: history() });
      store.set("syncCode", j.code); takeIn(j.days);
    } catch (e) { r.message = s.offline; }
    r.busy = false; render();
  }
  async function syncLink() {
    const r = settingsRoute(), s = t(), code = normCode(r.typed);
    if (code.length !== 12) return;
    r.message = null; r.busy = true; render();
    try {
      const j = await syncPost("", { code, days: history() });
      store.set("syncCode", code); takeIn(j.days); r.typed = ""; r.message = s.linked;
    } catch (e) { r.message = e === "unknown" ? s.badCode : s.offline; }
    r.busy = false; render();
  }

  // ───────────── Start ─────────────
  // Screenshots: the same screens and sample data as the Apple TV app's CI.
  if (CI) {
    prefs.place = P.CITIES[0];
    switch (CI) {
      case "reader": case "done": case "listen":
        stacks.home = [{ type: "reader", key: "morning", index: CI === "listen" ? 1 : 0, counts: null, done: CI === "done" }];
        if (CI === "listen") Object.assign(L, { active: true, paused: false, all: true, items: AZ.morning, i: 1, key: "morning", title: t().morningAzkar });
        if (CI === "done") markReading("morning");
        break;
      case "category": stacks.home = [{ type: "category", key: "hardship" }]; break;
      case "tasbih": tab = "tasbih"; Object.assign(tas, { count: 21, target: 33, total: 1250, phrase: 0 }); break;
      case "record": {
        tab = "record";
        const plan = [["morning", "evening", "c28"], ["morning", "evening"], ["morning", "c28", "c25"], ["morning", "evening", "c28", "c25"], ["morning", "evening"],
          ["morning", "evening", "c28"], ["morning", "c25"], ["morning", "evening"], ["evening", "c28"], ["morning", "evening", "c28"], ["morning"],
          ["morning", "evening", "c25"], ["morning", "evening"], ["morning", "evening", "c28"]];
        const h = {};
        plan.forEach((keys, i) => { const d = new Date(); d.setDate(d.getDate() - i); h[dayKey(d)] = keys; });
        store.set("history", h);
        break;
      }
      case "settings": tab = "settings"; break;
      case "exit": exitAsk = true; break;
    }
  }
  render(true);
  setInterval(() => { const c = document.getElementById("prayer-card"); if (c && cur().type === "home") render(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { syncNow(); if (cur().type === "home") render(); } });
  syncNow();
})();
