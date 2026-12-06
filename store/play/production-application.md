# Google Play: apply for production access

Play Console → Islamic Azkar → **Dashboard** → "Apply for production" (shown once the closed test
has run 14 days with at least 12 testers). Google asks the questions below; paste each answer (each is under 300 characters, Google's limit).
Google reviews them, so before sending, adjust any sentence that does not match your test (how
testers were recruited, how feedback was collected).

---

## Part 1: About your closed test

### How did you recruit users for your closed test?
Through a "Join the testers" form on the app's website, islamicazkar.net, and by inviting family, friends and members of my local Muslim community who read the daily azkar. More than the required 12 testers took part for the full 14 days.

### How easy was it to recruit testers?
Easy

### Describe the engagement you received from testers during your closed test
Testers used the app daily for the morning and evening azkar, plus prayer times, widgets, tasbih and reminders; some tried Android TV. I shipped nine updates (1.0.17 to 1.0.25) and testers installed each one and reported what worked.

### Provide a summary of the feedback you received from testers and how you collected it
Collected by email, WhatsApp and in person. Main points: widgets not refreshing on time, missing transliteration for Ayat al-Kursi, a wrong streak count, and requests for the 99 Names of Allah, ruqyah, more duas and a TV version.

---

## Part 2: About your app

### Who is the intended audience of your app?
Muslims of all ages who read the daily azkar from Hisn al-Muslim: Arabic speakers, and English and French speakers who need transliteration and meaning. Suitable for everyone: no ads, no account, no personal data collected.

### Describe how your app provides value to users
The complete Hisn al-Muslim (448 azkar) free in one app, each with its source, a counter, transliteration and meaning, plus prayer times, calligraphy widgets, tasbih, reminders, the 99 Names and ruqyah. Works offline, no ads.

### How many installs do you expect your app to have in its first year?
0 – 10K

---

## Part 3: Your production readiness

### What changes did you make to your app based on what you learned during your closed test?
Nine updates: correct streak and time-of-day suggestions, Android TV support, a new icon, steady widget refresh, prayer names on widgets, transliteration for Ayat al-Kursi, and new content: the 99 Names, ruqyah and more authentic duas.

### How did you decide that your app is ready for production?
Testers used it daily through nine updates and every reported issue is fixed. The same app is already live on the App Store and the web, the content is complete with sources, and the privacy, data deletion and support pages are in place.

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
