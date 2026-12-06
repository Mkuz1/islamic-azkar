# Google Play: apply for production access

Play Console → Islamic Azkar → **Dashboard** → "Apply for production" (shown once the closed test
has run 14 days with at least 12 testers). Google asks the questions below. Paste the answers and
replace everything in [brackets] with your own facts: Google reviews these answers, so they must be
true. Each answer box takes up to about 300 words.

---

## Part 1: About your closed test

### How did you recruit users for your closed test?
Through the app's website, islamicazkar.net: a "Join the testers" form there sends me each sign-up,
and I added those addresses to the closed testing list. I also invited [family, friends and members
of my local Muslim community / mosque / WhatsApp groups]. In total [N] testers joined.

### How easy was it to recruit testers?
Choose: [Very easy / Easy / Neither / Difficult / Very difficult]

### Describe the engagement you received from testers during your closed test
Testers used the app daily for the morning and evening azkar, which is its main purpose, and also
tried the prayer times, the home-screen widgets, the tasbih and the Android TV version. [About N
testers opened it every day / most testers kept it installed for the whole test.] During the test I
published [nine] updates (versions 1.0.17 to 1.0.25), and testers updated and reported back on each.

### Provide a summary of the feedback you received from testers and how you collected it
Feedback came by email (the address on the store listing and on islamicazkar.net/support), by
WhatsApp messages and in person. The main points were:
- A home-screen prayer widget sometimes did not refresh on time, and the round widget did not show
  the prayer's name.
- Ayat al-Kursi and the end of Surat al-Baqarah needed their transliteration, and some
  transliterations carried English notes that confused readers.
- The "azkar completed" message showed a wrong streak, and the "Now" suggestion did not always
  follow the time of day.
- Requests for more content: the 99 Names of Allah, ruqyah and more authentic duas.
- Requests to use the app on the TV.
[Add or remove points so they match what your testers actually told you.]

---

## Part 2: About your app

### Who is the intended audience of your app?
Muslims of all ages who want to read the daily azkar (remembrance of Allah) and supplications from
Hisn al-Muslim: Arabic speakers, and English and French speakers who need transliteration and
meaning. It is suitable for everyone; it has no ads, no account and collects no personal data.

### Describe how your app provides value to users
It puts the complete Hisn al-Muslim (448 azkar and duas in 144 chapters) in one free app, with the
source of every dhikr, a counter that keeps your place, and transliteration and meaning in English
and French. It adds prayer times with nine calculation methods, home-screen widgets in Arabic
calligraphy, an electronic tasbih, reminders, a calendar of the days you completed your azkar, the
99 Names of Allah, ruqyah and an Umrah guide. It works offline, has no ads or purchases, and runs on
phones, tablets, foldables and Android TV. It is a sadaqa jariyah (ongoing charity), free for everyone.

### How many installs do you expect your app to have in its first year?
Choose: [0 to 10K recommended for a new app / 10K to 100K / 100K to 1M / more than 1M]

---

## Part 3: Your production readiness

### What changes did you make to your app based on what you learned during your closed test?
- 1.0.18: the completion message now shows the correct streak, the "Now" suggestion follows the
  clock, and the opening page fits every screen size.
- 1.0.19: full Android TV and Google TV support, usable with the remote.
- 1.0.20: a new app icon.
- 1.0.21: widgets refresh steadily through the day.
- 1.0.22 and 1.0.23: Ayat al-Kursi and the end of Surat al-Baqarah with transliteration, and
  transliterations without English notes.
- 1.0.24: the round prayer widget shows the prayer's name.
- 1.0.25: the 99 Names of Allah with their meanings, a Ruqyah section, the authentic salawat and
  more authentic duas, all in Arabic, English and French.

### How did you decide that your app is ready for production?
Testers used it daily through [nine] updates, and every issue they reported is fixed. [Android
vitals in Play Console show no crashes or ANRs for the latest version: check Quality → Android
vitals before you send this.] The same app is already live on the App Store for iPhone and iPad,
and on the web at islamicazkar.net. The content is complete, every dhikr shows its source, and
the store listing, privacy policy (islamicazkar.net/privacy), data deletion page
(islamicazkar.net/delete) and support page (islamicazkar.net/support) are in place.

---

## After Google approves (usually within 7 days)

1. **Release** → **Production** → **Create new release** → "Add from library" → version **1.0.25 (25)**
   (the build your testers have).
2. Release notes: copy the three languages from `RELEASE_NOTES.md` (en-US, ar, fr-FR).
3. **Countries / regions**: add all countries.
4. **Save** → **Review release** → **Start rollout to Production**.

## Store listing (Grow → Store presence → Main store listing)

Texts: `store/listing.md` (English default, Arabic and French translations; all within Google's
limits). Graphics: `store/icon_512.png`, and in `store/en/`, `store/ar/`, `store/fr/` the feature
graphic (1024 × 500) and 8 phone screenshots. Contact email: the one on islamicazkar.net/support.
Website: https://islamicazkar.net. Privacy policy: https://islamicazkar.net/privacy/.

## App content (Policy → App content): answers to keep consistent

| Section | Answer |
|---|---|
| Privacy policy | https://islamicazkar.net/privacy/ |
| Ads | No, the app has no ads |
| App access | All functionality is available without special access |
| Content rating | Reference / education app: no violence, no sexual content, no profanity, no drugs, no gambling, no user interaction or sharing of location → rated for everyone (3+ / Everyone) |
| Target audience | 13 and over (not designed for children; if you choose to include under 13, the Families policy applies) |
| News app | No |
| Data safety | Data collected: only if the user turns on sync, "App activity → Other actions" (which azkar were completed on which days), not linked to identity, encrypted in transit, can be deleted (islamicazkar.net/delete), not shared. Location: used on the device only, not collected. |
| Government app | No |
| Financial features | None |
| Health | No health features |
