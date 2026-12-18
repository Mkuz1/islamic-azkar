# LG Content Store (LG Seller Lounge)

Everything the submission asks for, for app ID `com.koussa.islamicazkar`:

- **Package:** the `.ipk` from the "webOS" GitHub Actions run (artifact "webos"), or
  `cd IslamicAzkar/webos && npm install && npm run package` (out/).
- **Title and description** (English, Arabic, French): `listing.json`.
- **Store icon** 400×400: `icon_400x400.png` (square, opaque, square corners). The package carries
  its own 80×80 and 130×130 icons and the 1920×1080 splash screen.
- **Screenshots** 1920×1080, eight screens per language: `screenshots/`.
- **UX scenario document:** `ux_scenario.pdf` (every screen, its buttons and the remote keys).
- **Self-checklist:** `self_evaluation_checklist.xlsx` (LG's Ver. 5.0), every item Pass or N/A. The items
  that need a TV say in their comment that they were checked in a browser at 1920×1080, not yet on
  an LG TV.
- Privacy policy: https://islamicazkar.net/privacy/ · Support: https://islamicazkar.net/support/

Each new version needs a higher `version` in `IslamicAzkar/webos/package.json` (LG refuses the same
version twice).
