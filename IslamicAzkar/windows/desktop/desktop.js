// Islamic Azkar for Windows: the Mac app's sidebar, page bar and home header around the reader
// (website/app.js), and the reminder settings. Runs after app.js, only in the Windows app.
(() => {
  const root = document.documentElement, appEl = document.getElementById("app");
  const D = window.DESK_DATA, desk = window.azkarDesktop;   // desk: the preload bridge (null in a browser)
  const T = () => DESK_T[deskLang()];
  const ic = name => D.icons[name] || "";
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } },
  };

  // ── Sidebar ──
  const side = document.createElement("aside");
  side.className = "desk-side";
  document.body.appendChild(side);
  const bar = document.createElement("div");
  bar.className = "desk-bar";
  document.body.appendChild(bar);
  if (store.get("desk_side_off", false)) root.classList.add("side-off");

  const toggleSide = () => { root.classList.toggle("side-off"); store.set("desk_side_off", root.classList.contains("side-off")); };

  function renderSide() {
    const t = T(), lang = deskLang(), names = D.cats[lang] || D.cats.en;
    const links = [["#/", "house", t.home], ["#/fav", "heart", t.favorites], ["#/tasbih", "dots-nine", t.tasbih], ["#/record", "calendar-check", t.record]];
    const cats = D.categories.map(k => `<a href="#/cat/${k}" data-key="cat/${k}"><span class="dot" style="background:${D.colors[k] || "#8e8e93"}"><i></i></span><span>${esc(names[k] || k)}</span></a>`).join("");
    side.innerHTML = `
      <div class="head"><img src="/img/icon.png" alt=""><div class="grow"><b>${esc(t.app)}</b><small>${esc(deskHijri(lang))}</small></div>
        <button class="desk-icon-btn" data-desk="side" title="${esc(t.sidebar)}">${ic("sidebar-simple")}</button></div>
      <nav>
        ${links.map(([h, i, l]) => `<a href="${h}" data-key="${h.slice(2)}">${ic(i)}<span>${esc(l)}</span></a>`).join("")}
        <button class="item" data-desk="reminders">${ic("bell-simple")}<span>${esc(t.reminders)}</span></button>
        <button class="item" data-desk="settings">${ic("gear-six")}<span>${esc(t.settings)}</span></button>
        <div class="label">${esc(t.categories)}</div>
        ${cats}
        ${D.guide ? `<div class="label">${esc(t.guide)}</div><a href="#/umrah" data-key="umrah">${ic("mosque")}<span>${esc(D.guide[lang] || D.guide.en)}</span></a>` : ""}
      </nav>
      <div class="foot"><div class="seg" role="group" aria-label="Language">${["ar", "en", "fr"].map(l =>
        `<button data-desk-lang="${l}" class="${l === lang ? "on" : ""}">${l === "ar" ? "ع" : l.toUpperCase()}</button>`).join("")}</div></div>`;
    bar.innerHTML = `<button class="desk-icon-btn" data-desk="side" title="${esc(t.sidebar)}">${ic("sidebar-simple")}</button>
      <button class="desk-back" data-desk="back" title="${esc(t.back)} (Esc)">${ic("caret-left")}<span>${esc(t.back)}</span></button>`;
    mark();
  }

  // The section being shown is highlighted; Home's first page has no Back.
  function mark() {
    const h = location.hash.replace(/^#\/?/, "");
    const key = h.startsWith("read/c") ? "" : h.split("/").slice(0, 2).join("/");
    root.classList.toggle("at-home", !h);
    side.querySelectorAll("a[data-key]").forEach(a => {
      const k = a.dataset.key;
      a.classList.toggle("on", k === "" ? !h : key === k || (k.startsWith("cat/") && key === k));
    });
  }

  // Back one page; from the first page of a section, back to Home. The trail of pages visited is
  // kept here (the reader only changes the address's #fragment).
  const trail = [location.hash || "#/"];
  window.addEventListener("hashchange", () => {
    const h = location.hash || "#/";
    if (trail[trail.length - 2] === h) trail.pop(); else if (trail[trail.length - 1] !== h) trail.push(h);
  });
  function back() {
    if (!location.hash.replace(/^#\/?/, "")) return;
    trail.pop();
    location.hash = trail[trail.length - 1] || "#/";
  }

  side.addEventListener("click", ev => {
    const b = ev.target.closest("[data-desk],[data-desk-lang]");
    if (!b) return;
    if (b.dataset.deskLang) { const hidden = appEl.querySelector(`.topbar [data-lang="${b.dataset.deskLang}"]`); if (hidden) hidden.click(); return; }
    const a = b.dataset.desk;
    if (a === "side") toggleSide();
    else if (a === "settings") { const s = document.getElementById("open-settings"); if (s) s.click(); }
    else if (a === "reminders") openReminders();
  });
  bar.addEventListener("click", ev => {
    const b = ev.target.closest("[data-desk]");
    if (!b) return;
    if (b.dataset.desk === "side") toggleSide();
    else if (b.dataset.desk === "back") back();
  });
  document.addEventListener("keydown", ev => {
    if (ev.defaultPrevented) return;
    const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if (ev.key === "Escape" && !document.querySelector(".scrim, .desk-scrim") && !inField) back();
    if ((ev.altKey && ev.key === "ArrowLeft") || (ev.ctrlKey && ev.key === "[")) { ev.preventDefault(); back(); }
    if (ev.ctrlKey && (ev.key === "\\" || ev.key === "b")) { ev.preventDefault(); toggleSide(); }
    if (ev.ctrlKey && ev.key === ",") { ev.preventDefault(); const s = document.getElementById("open-settings"); if (s) s.click(); }
  });

  // ── Each page the reader draws: the Mac home header, and no website-only blocks ──
  function decorate() {
    mark();
    const h = location.hash.replace(/^#\/?/, "");
    if (!h) {
      const wrap = appEl.querySelector("main .wrap");
      if (wrap && !wrap.querySelector(".desk-home-head")) {
        const t = T(), lang = deskLang();
        const head = document.createElement("div");
        head.className = "desk-home-head";
        head.innerHTML = `<div class="t"><small>${esc(deskHijri(lang))}</small><h1>${esc(t.app)}</h1></div>
          <div class="seg" role="group" aria-label="Language">${["ar", "en", "fr"].map(l => `<button data-lang="${l}" class="${l === lang ? "on" : ""}">${l === "ar" ? "ع" : l.toUpperCase()}</button>`).join("")}</div>`;
        wrap.prepend(head);
      }
      // The website's "get the app" and Mushaf blocks: this is the app.
      const promo = appEl.querySelector("#home-body .promo");
      const cols = promo && promo.closest(".cols");
      if (cols) { cols.classList.add("desk-hide"); const sec = cols.previousElementSibling; if (sec && sec.classList.contains("section")) sec.classList.add("desk-hide"); }
    }
  }
  new MutationObserver(decorate).observe(appEl, { childList: true });
  window.addEventListener("hashchange", mark);
  new MutationObserver(() => { renderSide(); decorate(); }).observe(root, { attributes: true, attributeFilter: ["lang"] });

  // ── Reminders (kept by the app, see main.js) ──
  async function openReminders() {
    const t = T();
    const s = desk ? await desk.getSettings() : { morningOn: true, morningAt: 360, eveningOn: true, eveningAt: 1020, generalOn: false, generalEvery: 3, generalFrom: 540, generalTo: 1260, openAtLogin: false, background: true };
    const hm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    const mins = v => { const [h, m] = String(v || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
    const scrim = document.createElement("div");
    scrim.className = "desk-scrim";
    scrim.innerHTML = `<div class="desk-sheet" role="dialog" aria-modal="true" aria-labelledby="rem-title">
      <h2 id="rem-title">${esc(t.remTitle)}</h2>
      <p class="sub">${esc(t.remSub)}</p>
      <div class="grp">
        <label class="r"><input type="checkbox" class="desk-switch" id="rem-m" ${s.morningOn ? "checked" : ""}><span class="grow">${esc(t.remMorning)}</span><span class="muted">${esc(t.remAt)}</span><input type="time" id="rem-m-at" value="${hm(s.morningAt)}"></label>
        <label class="r"><input type="checkbox" class="desk-switch" id="rem-e" ${s.eveningOn ? "checked" : ""}><span class="grow">${esc(t.remEvening)}</span><span class="muted">${esc(t.remAt)}</span><input type="time" id="rem-e-at" value="${hm(s.eveningAt)}"></label>
      </div>
      <div class="grp">
        <label class="r"><input type="checkbox" class="desk-switch" id="rem-g" ${s.generalOn ? "checked" : ""}><span class="grow">${esc(t.remGeneral)}</span></label>
        <div class="r"><span class="muted">${esc(t.remEvery)}</span><select id="rem-g-every">${[1, 2, 3, 4, 6].map(n => `<option value="${n}" ${n === s.generalEvery ? "selected" : ""}>${n} ${esc(t.remHours(n))}</option>`).join("")}</select>
          <span class="muted">${esc(t.remFrom)}</span><input type="time" id="rem-g-from" value="${hm(s.generalFrom)}"><span class="muted">${esc(t.remTo)}</span><input type="time" id="rem-g-to" value="${hm(s.generalTo)}"></div>
      </div>
      <div class="grp">
        <label class="r"><input type="checkbox" class="desk-switch" id="rem-login" ${s.openAtLogin ? "checked" : ""}><span class="grow">${esc(t.openAtLogin)}</span></label>
        <label class="r"><input type="checkbox" class="desk-switch" id="rem-bg" ${s.background ? "checked" : ""}><span class="grow">${esc(t.remBackground)}</span></label>
      </div>
      <div class="acts"><button class="desk-btn" id="rem-test">${ic("bell-simple")} ${esc(t.remTest)}</button><button class="desk-btn primary" id="rem-close">${esc(t.close)}</button></div>
    </div>`;
    const read = () => ({
      morningOn: scrim.querySelector("#rem-m").checked, morningAt: mins(scrim.querySelector("#rem-m-at").value),
      eveningOn: scrim.querySelector("#rem-e").checked, eveningAt: mins(scrim.querySelector("#rem-e-at").value),
      generalOn: scrim.querySelector("#rem-g").checked, generalEvery: +scrim.querySelector("#rem-g-every").value,
      generalFrom: mins(scrim.querySelector("#rem-g-from").value), generalTo: mins(scrim.querySelector("#rem-g-to").value),
      openAtLogin: scrim.querySelector("#rem-login").checked, background: scrim.querySelector("#rem-bg").checked,
    });
    const save = () => desk && desk.setSettings(read());
    scrim.addEventListener("change", save);
    const close = () => { save(); scrim.remove(); };
    scrim.addEventListener("click", ev => {
      if (ev.target === scrim || ev.target.closest("#rem-close")) close();
      else if (ev.target.closest("#rem-test")) { save(); desk && desk.testReminder(); }
    });
    scrim.addEventListener("keydown", ev => { if (ev.key === "Escape") { ev.stopPropagation(); close(); } });
    document.body.appendChild(scrim);
    scrim.querySelector("#rem-close").focus();
  }

  // The tray panel and the reminder card open pages here ("read/morning") and the reminders.
  if (desk) {
    desk.onNavigate(route => {
      if (route === "reminders") openReminders();
      else if (route === "settings") { const s = document.getElementById("open-settings"); if (s) s.click(); }
      else location.hash = "#/" + route;
    });
  }

  root.classList.add("desktop");
  renderSide();
  decorate();
})();
