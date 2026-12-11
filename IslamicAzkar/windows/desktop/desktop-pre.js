// Runs before the reader (app.js) in the Windows app: dark like the Mac app the first time, until
// the person picks a theme in Settings.
(() => {
  try {
    if (localStorage.getItem("prefs") === null) localStorage.setItem("prefs", JSON.stringify({ theme: "dark" }));
  } catch { /* storage off */ }
  document.documentElement.classList.add("desktop");
})();
