// The reminder card: banner.html?kind=morning|evening|general. Read now opens the reading in the main
// window; Later or × closes it (main.js also closes it after 10 minutes).
(async () => {
  const desk = window.azkarDesktop, card = document.getElementById("card");
  const kind = new URLSearchParams(location.search).get("kind") || "morning";
  const lang = deskLang(), t = DESK_T[lang];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  // A short dhikr: from the reading, or from all the azkar for a reminder through the day.
  let z = null;
  try {
    const d = await (await fetch("/data/azkar.json")).json();
    const pool = kind === "general" ? d.chapters.flatMap(c => c.items) : (d[kind] || []);
    const short = pool.filter(x => x.ar && x.ar.length < 110);
    z = kind === "general" ? short[Math.floor(Math.random() * short.length)] : short[0];
  } catch { /* the card still works without it */ }
  const meaning = z ? (lang === "ar" ? (z.arm || "") : (z[lang] || z.en || "")) : "";
  const time = deskNum(lang, new Date().toLocaleTimeString(lang === "ar" ? "ar" : lang, { hour: "2-digit", minute: "2-digit" }));
  const title = kind === "general" ? t.generalTitle : t[kind];
  const body = kind === "morning" ? t.morningBody : kind === "evening" ? t.eveningBody : "";
  card.innerHTML = `
    <div class="top"><img src="/img/icon.png" alt=""><div class="t"><small>${esc(t.app)} · ${esc(time)}</small><b>${esc(title)}</b>${body ? `<p>${esc(body)}</p>` : ""}</div>
      <button class="x" data-a="later" aria-label="${esc(t.close)}">✕</button></div>
    ${z ? `<div class="dhikr" lang="ar">${esc(z.ar)}</div>` : ""}
    ${kind === "general" && meaning ? `<div class="mean">${esc(meaning)}</div>` : ""}
    <div class="acts">
      <button data-a="later">${esc(kind === "general" ? t.close : t.later)}</button>
      ${kind === "general" ? "" : `<button class="primary" data-a="read">${esc(t.readNow)}</button>`}
    </div>`;
  card.addEventListener("click", ev => {
    const a = ev.target.closest("[data-a]");
    if (!a || !desk) return;
    desk.bannerAction(a.dataset.a === "read" ? `read/${kind}` : "close");
  });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && desk) desk.bannerAction("close"); });
  // The window fits the card.
  if (desk) desk.bannerSize(Math.ceil(document.body.scrollHeight));
})();
