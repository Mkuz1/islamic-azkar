# Islamic Azkar: project status

_Source of truth for this app's claude.ai chat. As of 2026-12-18._

Hisn al-Muslim in Arabic, English and French, MK Glass design, prayer times and home-screen widgets. صدقة جارية عن محمد الكوسا وديمة غنوم وعائلاتهم.

## Current state

| | |
|---|---|
| Version | **1.0.25** |
| Live branch | **`main-d0fcuk`** is where the current app and website live; `main` is far behind. This status file is kept on `main` (the default branch, which claude.ai reads) |
| Platforms | **Android (Google Play)**, **iPhone/iPad** (+ widgets), **Mac (Mac App Store)**, **Apple TV**, **Apple Vision Pro**, **Windows (Microsoft Store)**, web reader |
| App Store | **iPhone, iPad, Mac, Apple TV and Apple Vision Pro are live**: id6835170109 (iPhone/iPad since 2026-12-01; visionOS 1.0.29 approved and Ready for Sale 2026-12-16; native Mac app 1.0.25 approved and live on the Mac App Store, verified on the store page 2026-12-11: "View in Mac App Store", Mac screenshots). The Developer ID DMG stays as a direct-download alternative |
| Google Play | **Live in production since 2026-12-08**: https://play.google.com/store/apps/details?id=com.koussa.islamicazkar (all countries; store page verified 2026-12-08). **1.0.29 (build 29) live since 2026-12-15** (checked in Play Console 2026-12-17). **1.0.31 (build 31) published 2026-12-18** (Play Console: production release completed, last published Dec 18). **Google TV: opted in and sent for Google's TV review 2026-12-18** (same production track and bundle as phones; TV banner + 6 TV screenshots in EN/AR/FR). Until Google approves TV, Google TV users keep the direct APK |
| Microsoft Store | **Live since 2026-12-16**: https://apps.microsoft.com/detail/9P7TPSXP9PXX (1.0.29 package, publisher MKOUSSA; store page verified 2026-12-16). Updates: `windows-store.yml` on `main-d0fcuk` with "submit" ticked. The direct Windows installer stays on the site for people who don't use the Store |
| Downloads | Public repo **Mkuz1/islamic-azkar-releases** (`v1.0.25`, 2026-11-19) |
| Website | **https://islamicazkar.net** (EN/AR/FR landing + **web reader** at `/app/`), deploys from `main-d0fcuk` via `website.yml` to Pages project `islamic-azkar` |

## Rules specific to this app

- Landing pages are **generated** by `tools/build_landing.py` (EN/AR/FR, on `main-d0fcuk`). Edit its `T` dict / template, never only `website/*.html`. The koussa.net invite (`more` key) lives there.
- On `main-d0fcuk`, pushes that touch `RELEASE` or `store/*/SUBMIT|UPLOAD|SIGN` fire releases and App Store / Mac / TV submissions. Don't touch those files unless a release is intended.

## Recent changes

- 2026-12-18: **Store listings refreshed for reach** (Mohamad's ask: all features, catchy, fresh screenshots, better search). Google Play (EN/AR/FR): new short + full descriptions covering audio listening, recording your own voice, Umrah guide, prayer times and widgets, sync and Google TV, plus 8 fresh phone screenshots (home, morning adhkar, listen, prayer times, record, Quran and Sunnah, tasbih, Umrah), drawn by the new `store-graphics.yml` workflow from `StoreGraphicsTest` (Robolectric) and copied to `store/{en,ar,fr}/`. Pushed through the Play API (mk-analyst `listing-push`), now in Google's review. App Store keywords (EN/AR/FR) no longer repeat words of the name and add Umrah, Ramadan, ruqyah, Hijri, widget, audio; they go out with the next App Store version (1.0.31 is in review, so its text is locked). Changes on `main-d0fcuk` (PR).
- 2026-12-18: **Google TV on Google Play: sent for review.** The Play bundle already has the TV layout (tab bar on top, D-pad focus, `LEANBACK_LAUNCHER`, `tv_banner`, touch not required), so no new build: the Android TV form factor (added earlier, never opted in) now uses the same release track as phones, so TV gets 1.0.31 with all current features. Added the TV banner and 6 TV screenshots for the Arabic and French listings (English had them since 2026-11-17; files in `store/tv/` on `main-d0fcuk`) via a one-off Play API job on mk-analyst, then opted in to Android TV and sent the change for review in Play Console. Google checks it against the Android TV quality guidelines. Once approved: switch the Google TV row on islamicazkar.net and koussa.net from the APK to Google Play.
- 2026-12-18: **Google Play 1.0.31 (build 31) sent for review**: `IslamicAzkar-play.aab` from the v1.0.31 release, production, 100% rollout, release notes from `store/play/WHATS_NEW.md` (en-US, ar, fr-FR). Same route as 1.0.29: Play API draft with the ushaf-play2 service account, then checked and sent in Play Console (only warning: no native debug symbols). 1.0.29 stays live until Google approves.
- 2026-12-17: Play Console shows **1.0.29 (build 29) available on Google Play** in production, released 2026-12-15 10:06 (Dubai), 178 countries.
- 2026-12-18: **Build files (GitHub Actions artifacts) now expire sooner** (PR #33 on `main-d0fcuk`): 3 days for builds and screenshots, 7 days for Microsoft Store packages, so the account's artifact storage stops filling up and blocking builds. Old artifacts across all MK repos were deleted the same day.
- 2026-12-18: The design is now called **MK Glass** (its old name was another company's design term) in all text, site, store copy and comments (Mohamad's choice). Code identifiers unchanged; no change to how the app looks or works.
- 2026-12-18: QA notes moved from `replica/` to `qa/` (the screen map is now `qa/screen-map.md`), and the README and design comments describe the look in our own words instead of comparing it to another company's style. No app change. The live branch `main-d0fcuk` has the same README wording still to change.
- 2026-12-18: **Website SEO** (islamicazkar.net, on main-d0fcuk): English and French meta descriptions cut to 152/154 chars; sitemap lastmod dates.
- 2026-12-16: **Live on Apple Vision Pro** (Apple approved visionOS 1.0.29; App Store Connect shows VISION_OS 1.0.29 Ready for Sale). islamicazkar.net (EN/AR/FR, generated by `tools/build_landing.py` on `main-d0fcuk`): new "Apple Vision Pro, free on the App Store" tile (Phosphor virtual-reality icon), Vision Pro in the proof line and JSON-LD `operatingSystem` (visionOS); support page lists Apple Vision Pro. koussa.net Azkar row added (MK-APPS).
- 2026-12-16: **Live on the Microsoft Store** (Microsoft's "submission processed" email; store page checked): https://apps.microsoft.com/detail/9P7TPSXP9PXX. islamicazkar.net (EN/AR/FR) gets a "Windows 10 and 11, free on the Microsoft Store" tile next to the direct-download installer tile (PR into `main-d0fcuk`, made with `tools/build_landing.py`); koussa.net's Windows row gets a Microsoft Store button before Installer (MK-APPS PR).
- 2026-12-15: **Google Play 1.0.29 (build 29) sent for review**: `IslamicAzkar-play.aab` from the v1.0.29 release, production, 100% rollout in all countries, release notes from `store/play/WHATS_NEW.md` (en-US, ar, fr-FR; on `main-d0fcuk`). Uploaded through the Play API with the ushaf-play2 service account (admin in Play Console) as a draft, then checked and sent for review in Play Console (only warning: no native debug symbols). 1.0.25 stays live until Google approves. Store listing text not changed.
- 2026-12-13: New workflow `keep-latest-build.yml`: after each build it deletes older copies of the build files (GitHub Actions artifacts) and keeps only the newest of each, so the account's artifact storage quota doesn't fill up again (it was full on 2026-12-13 and blocked uploads; 803 old artifacts, about 22 GB, were deleted across all repos). Also runs weekly and by hand. GitHub releases are not affected.
- 2026-12-11: **Live on the Mac App Store** (Mohamad: approved and sent for distribution; store page checked in a live browser). islamicazkar.net (EN/AR/FR) gets Apple's official "Download on the App Store" and "Download on the Mac App Store" badges plus the Google Play badge in the download section, and a Mac App Store row; the DMG row is kept (PR into `main-d0fcuk`). koussa.net's Mac row shows the official Mac App Store badge plus the DMG (MK-APPS PR). Badge art is Apple's own file from developer.apple.com/app-store/marketing/guidelines (checksum-verified).
- 2026-12-09: French site wording, Salma's FR batch 2 last fix: "Reprend là où vous vous étiez arrêté" (PR into `main-d0fcuk`, built by tools/build_landing.py). Checked: the new-version notice already exists in every direct-download build (Android APK `github` flavor, Windows `main.js`, Mac Developer ID DMG and sideloaded IPA via `UpdateChecker.swift`), reading `Mkuz1/islamic-azkar-releases`; App Store and Play builds don't check.
- 2026-12-08: **Live on Google Play** (production, verified on the store page). islamicazkar.net (EN/AR/FR) gets a Google Play row for Android phones and tablets, with the direct APK kept for Google TV (PR into `main-d0fcuk`); koussa.net shows the Google Play badge plus the APK (MK-APPS PR). WhatsApp launch broadcast drafted in EN/AR/FR (project file social/whatsapp-azkar-play-2026-12/broadcasts.md).
- 2026-12-07: Google Play granted production access after the closed test. Production release 1.0.25 (same bundle and notes as the closed test), full rollout in all countries, submitted for review in Play Console. Add a Google Play badge only once the store page is live.
- 2026-12-07: **Follow MK Apps** row on islamicazkar.net (EN/AR/FR, built by tools/build_landing.py on `main-d0fcuk`): icon buttons for the official MK Apps Instagram, Facebook, Threads and TikTok (the accounts connected in MK Publish), plus `sameAs` on the MK Apps author in the JSON-LD.
- 2026-12-05: App Store page re-checked in a live browser: iPhone, iPad and Apple TV live (the web page shows no version number; App Store Connect says 1.0.25). French site wording fixed (chapelet → tasbih and 3 more, PR into `main-d0fcuk`). `ios.yml` on `main` gets a `contents: read` permissions block.
- 2026-12-01: iPhone/iPad app live on the App Store. islamicazkar.net (EN/AR/FR) links the iPhone and iPad row to the App Store (PR into `main-d0fcuk`); koussa.net shows an App Store badge for iPhone and iPad instead of the IPA (MK-APPS PR).
- 2026-11-26: Website reader available again from the landing page; Apple TV live badge (PR #4); koussa.net invite (PR #3); SEO per language (PR #6); app's dark green / gold redesign; dedication on the landing page; iPhone Duo App Store screenshots; local QA notes added (PR #1, device IDs removed).
- 2026-11-21: Mac App Store 1.0.25 submitted; support page islamicazkar.net/support; all three Apple platforms resubmitted.

## Open items

- **Google TV review on Play** (sent 2026-12-18): when Google approves, change the Google TV download rows on islamicazkar.net (`tools/build_landing.py` on `main-d0fcuk`) and koussa.net (`MK-APPS/build.py`) to Google Play. If Google rejects, fix from its TV quality report.
- **PR #2** (deploy from main) and **PR #5** (main-d0fcuk → main) left open on purpose: #2 would deploy main's old site over the live one; #5 would fire App Store/Mac/TV submissions and a release. Recommended: close both.
- Merge the Microsoft Store site PRs (islamic-azkar into `main-d0fcuk`, MK-APPS), then check the live sites.

## Rules for every MK app (decided in the MK APPS project)

- **This file is the hand-off to the app's own Claude chat.** That chat reads it from GitHub through Project knowledge. Every change to this app (code, release, store, website, decision) must also update this file in the same PR or commit.
- **Nothing local-only.** Every asset, store file and site file lives in the app's GitHub repo. Signing keys and passwords are the only exception and are never committed (they stay in `~/keys` on the Mac).
- **Websites deploy themselves** to Cloudflare Pages from GitHub Actions on push (secrets `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` are set on the repo). No manual or terminal deploys.
- **Every app site invites visitors to https://www.koussa.net** (the MK Apps showcase, source in `Mkuz1/MK-APPS`, served by Cloudflare project `mkuzapps`). Keep that card when editing the site, and update the app's row in `MK-APPS/build.py` when platforms, versions or store links change.
- **SEO and share previews (done 2026-11-26):** keep the OG + Twitter tags with an absolute 1200x630 image under 300 KB, canonical, favicon.ico + 192/512 icons + 180 px touch icon, web manifest, robots.txt, sitemap.xml and SoftwareApplication JSON-LD. When replacing a share image, give it a new file name so WhatsApp refreshes its cache.
- **Store badges only for what is really live.** Re-check the App Store / Play page before adding a badge.
- **Mohamad merges pull requests himself** (Claude Code's auto mode on the Mac blocks `gh pr merge`).

---
_Last updated 2026-12-11. Update this file with every change to the app._
