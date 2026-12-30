# LG Content Store (LG Seller Lounge)

Everything the submission asks for, for app ID `com.koussa.islamicazkar`:

- **Packages:** two `.ipk` files of the same version from the "webOS" GitHub Actions run (artifact "webos"),
  or `cd IslamicAzkar/webos && npm install && npm run package && npm run package:fhd`: `out/` is
  1920×1080 (4K TVs), `out-fhd/` is 1280×720 (Full HD TVs). Upload both in File Upload, one row per resolution.
- **Title and description** (English, Arabic, French, and Russian for the LG store only: LG asks for it to
  sell in Russia; the app itself stays ar/en/fr): `listing.json`.
- **Store icon** 400×400: `icon_400x400.png` (square, opaque, square corners). LG wants ONE solid background
  colour, the same as the app's tile colour: `#0c2f27` (the 80/130 px package icons in `IslamicAzkar/webos/assets/`
  use it too). The 1.0.30 icon was rejected for its patterned background (QA, 30 Dec 2026). The package carries
  its own 80×80 and 130×130 icons and the 1920×1080 splash screen.
- **Screenshots** 1920×1080, eight screens per language: `screenshots/`.
- **UX scenario document:** `ux_scenario.pdf` (every screen, its buttons and the remote keys).
- **Self-checklist:** `self_evaluation_checklist.xlsx` (LG's Ver. 5.0), every item Pass or N/A. The items
  that need a TV say in their comment that they were checked in a browser at 1920×1080, not yet on
  an LG TV.
- Privacy policy: https://islamicazkar.net/privacy/ · Support: https://islamicazkar.net/support/

Each new version needs a higher `version` in `IslamicAzkar/webos/package.json` (LG refuses the same
version twice).
