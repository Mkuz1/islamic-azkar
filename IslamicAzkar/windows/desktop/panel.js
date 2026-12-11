// The tray panel: the azkar due now, the next prayer with a countdown and today's times for the place
// chosen in the reader's Settings, and Open at login / Open / Quit. Same data as the main window
// (same origin, same storage).
(() => {
  const desk = window.azkarDesktop, panel = document.getElementById("panel");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let settings = { openAtLogin: false };

  const prefs = () => { try { return Object.assign({ method: 6, hanafi: false, place: null }, JSON.parse(localStorage.getItem("prefs")) || {}); } catch { return { method: 6, hanafi: false, place: null }; } };
  const clock = (lang, m) => deskNum(lang, `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);

  function render() {
    const lang = deskLang(), t = DESK_T[lang], p = prefs();
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    // The reading of the moment: morning until the afternoon, then evening.
    const h = new Date().getHours(), key = h >= 4 && h < 15 ? "morning" : "evening";
    const done = deskDone(key), streak = deskStreak(key);
    let prayer = `<div class="card empty">${esc(t.noPlace)}<div style="margin-top:8px"><button class="btn" data-a="settings">${esc(t.setPlace)}</button></div></div>`;
    const P = window.AzkarPrayer;
    if (P && p.place) {
      const n = P.next(p.place, p.method, p.hanafi);
      const left = t.inTime(deskNum(lang, t.hm(Math.floor(n.inMinutes / 60), n.inMinutes % 60)));
      const rows = n.times.map((m, i) => `<div class="${i === n.index ? "on" : ""} ${i === 1 ? "sr" : ""}"><span>${esc(t.prayers[i])}</span><span>${clock(lang, m)}</span></div>`).join("");
      const place = lang === "ar" ? (p.place.ar || p.place.name || "") : (p.place.name || "");
      prayer = `<div class="card">
        <div class="next"><div><div class="cap">${esc(t.nextPrayer)}</div><div class="big">${esc(t.prayers[n.index])}</div></div>
          <div><div class="time">${clock(lang, n.times[n.index] ?? 0)}</div><small>${esc(left)}</small></div></div>
        <div class="times">${rows}</div>
        ${place ? `<div class="place">${esc(place)}</div>` : ""}</div>`;
    }
    panel.innerHTML = `
      <div class="head"><img src="/img/icon.png" alt=""><div><b>${esc(t.app)}</b><small>${esc(deskHijri(lang))}</small></div></div>
      <div class="card"><div class="cap">${esc(t.remindNow)}</div>
        <div class="rem"><span class="sym" style="background:${key === "morning" ? "#ff9500" : "#5856d6"}">${key === "morning" ? "☀" : "☾"}</span>
          <div class="t"><b>${esc(t[key])}</b><small class="${done ? "ok" : ""}">${esc(done ? t.doneToday : t.notYet)}</small>
            ${streak ? `<small>${esc(t.streak(deskNum(lang, streak)))}</small>` : ""}</div>
          <button class="btn ${done ? "" : "primary"}" data-a="read/${key}">${esc(done ? t.readAgain : t.readNow)}</button></div></div>
      ${prayer}
      <div class="opts">
        <label><input type="checkbox" id="login" ${settings.openAtLogin ? "checked" : ""}>${esc(t.openAtLogin)}</label>
        <a href="#" class="link" data-a="reminders">${esc(t.reminders)}…</a>
      </div>
      <div class="foot"><button class="btn" data-a="open">${esc(t.openApp)}</button><button class="btn" data-a="quit">${esc(t.quit)}</button></div>`;
  }

  panel.addEventListener("click", ev => {
    const a = ev.target.closest("[data-a]");
    if (!a || !desk) return;
    ev.preventDefault();
    const what = a.dataset.a;
    if (what === "quit") desk.quit();
    else if (what === "open") desk.open("");
    else desk.open(what);
  });
  panel.addEventListener("change", ev => {
    if (ev.target.id === "login" && desk) { settings.openAtLogin = ev.target.checked; desk.setSettings({ openAtLogin: ev.target.checked }); }
  });

  async function refresh() { if (desk) settings = await desk.getSettings(); render(); }
  refresh();
  setInterval(render, 30000);
  window.addEventListener("focus", refresh);
  window.addEventListener("storage", render);
})();
