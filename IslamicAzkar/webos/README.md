# Islamic Azkar for LG TV (webOS)

The Apple TV app's screens and features for LG TVs (written for webOS 4 and later, the 2018 TVs on; not yet tried on a TV): the home with
the next prayer and today's times, the four azkar of the day and every category; the reader, one
dhikr at a time with its counter and the app's recorded audio (Play all, Listen to this dhikr); the
completion screen; the tasbih; the record calendar; settings (language, city, calculation method,
sync with the other devices by private code).

- `src/`: the app (`tv.js`, `texts.js`, `tv.css`, `index.html`, `polyfills.js`).
- `build.js`: makes `dist/` with the website's latest azkar (`website/data/azkar.json`), category names
  (`website/app.js`), prayer times (`website/prayer.js`) and fonts, the code brought down to
  Chromium 53 (esbuild).
- `npm run package`: `out/com.koussa.islamicazkar_<version>_all.ipk` (ares-package), the 1920×1080 package
  for 4K TVs. `npm run package:fhd`: `out-fhd/…ipk`, the 1280×720 package for Full HD TVs (same version;
  `build.js --fhd` sets the viewport and appinfo to 1280×720 and `tv.css` scales the 1920×1080 layout to 2/3).
  LG serves each TV the package for its screen, so upload both.
- `node shots.js [dir]`: 1920×1080 screenshots of every screen in ar/en/fr (`?screen=…&lang=…`).
- Remote: arrows move, OK presses, Back goes back (exits on the home screen), Play/Pause controls the
  listening or counts; the Magic Remote pointer focuses and clicks.
- CI: `.github/workflows/webos.yml` (artifact "webos": the .ipk and the screenshots).
- Back on the home screen: `webOS.platformBack()` (LG's webOSTV.js 1.2.13 in `lib/`, Apache 2.0): the TV's
  exit popup on webOS 6 and later, the Home launcher before; in a browser, the app's own popup.
- Icons: Phosphor (MIT, `icons/LICENSE`).
