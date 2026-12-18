// For the browsers of older LG TVs (webOS 4: Chromium 53), what website/prayer.js and tv.js use.
if (!Object.fromEntries) {
  Object.fromEntries = function (it) { var o = {}; Array.from(it).forEach(function (p) { o[p[0]] = p[1]; }); return o; };
}
// prayer.js reads the date and time in a city's time zone with formatToParts (Chromium 57).
if (window.Intl && Intl.DateTimeFormat && !Intl.DateTimeFormat.prototype.formatToParts) {
  Intl.DateTimeFormat.prototype.formatToParts = function (date) {
    var o = this.resolvedOptions();
    var s = new Intl.DateTimeFormat("en-US", { timeZone: o.timeZone, hour12: false, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).format(date);
    var m = s.match(/(\d+)\/(\d+)\/(\d+),?\s+(\d+):(\d+)/) || [];
    return [["month", m[1]], ["day", m[2]], ["year", m[3]], ["hour", String((+m[4] || 0) % 24)], ["minute", m[5]]]
      .map(function (p) { return { type: p[0], value: p[1] || "0" }; });
  };
}
