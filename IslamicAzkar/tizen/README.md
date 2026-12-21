# Islamic Azkar for Samsung TV (Tizen)

The LG TV app's screens and features (`../webos/src`, the Apple TV app's design) for Samsung TVs from 2018 on
(Tizen 4.0+, `required_version="4.0"`), 1920x1080: home with the next prayer and today's times, the azkar of the day
and every category, the reader with its counter and the recorded audio, the completion screen, tasbih, record, settings
and sync by private code. One package for every Samsung TV (Tizen draws web apps at 1920x1080 on 4K and Full HD sets).

- `node ../webos/build.js --tizen` makes `dist/`: the same app as LG with `tizen.js` (registers the media and channel
  keys with `tizen.tvinputdevice`, `TV_EXIT` closes the app with `tizen.application`) in place of LG's `webOSTV.js`, and
  `config.xml` (from `config.xml.in`, version from `../webos/package.json`) in place of `appinfo.json`.
- Remote: arrows, OK, Back (10009: back; on Home the app's exit popup, Exit closes the app), Play/Pause/Stop. Leaving the
  app (Home, Source) pauses the listening.
- `node test.js`: the Samsung-specific checks in Chromium with a stand-in `tizen` object (keys registered, Back, exit
  popup and exit, Play/Pause counting).
- `node shots.js`: the 4 Seller Office screenshots (1920x1080 JPG < 500 KB) in `store/samsung/screenshots/`.
- `python3 make_assets.py`: the package icon (`assets/icon-512x423.png`) and the Seller Office images in `store/samsung/`.
- `./package.sh`: signs `dist/` into `out/IsAzkarMK1.IslamicAzkar_<version>.wgt` with Tizen Studio's CLI and the MK
  Apps Samsung TV author certificate (security profile `mkapps`; kept with the other signing keys, never in the repo).
  Every update must use the same certificate and a higher version.
- Tizen app ID `IsAzkarMK1.IslamicAzkar` (package `IsAzkarMK1`): keep it, updates must have the same ID.
- Store listing: `store/samsung/listing.json` (EN/AR/FR, category, rating, image list).
