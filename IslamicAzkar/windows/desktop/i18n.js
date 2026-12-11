// Texts of the Windows-only parts (sidebar, tray panel, reminder banner, reminder settings), in the
// wording of the Mac app (mac/Sources/MenuBar.swift, ReminderBanner.swift, ios/Shared/L10n.swift).
window.DESK_T = {
  en: {
    app: "Islamic Azkar", back: "Back", sidebar: "Show or hide the sidebar",
    home: "Home", favorites: "Favorites", tasbih: "Tasbih", record: "Azkar record", settings: "Settings",
    reminders: "Reminders", categories: "Categories", guide: "Guide",
    remindNow: "Azkar reminder", doneToday: "Read today, may Allah accept it", notYet: "Not read yet today",
    readNow: "Read now", readAgain: "Read again", later: "Later", close: "Close",
    nextPrayer: "Next prayer", todayTimes: "Today's prayer times",
    noPlace: "Choose your city or location in Settings to see the prayer times.", setPlace: "Set location",
    openApp: "Open Islamic Azkar", openAtLogin: "Open at login", quit: "Quit",
    inTime: x => `in ${x}`, streak: n => `${n}-day streak`, hm: (h, m) => h ? `${h} h ${m} min` : `${m} min`,
    morning: "Morning Azkar", evening: "Evening Azkar",
    morningBody: "Begin your day with the remembrance of Allah ☀️", eveningBody: "Protect your evening with the remembrance of Allah 🌙",
    generalTitle: "Hearts find rest in the remembrance of Allah",
    remTitle: "Reminders", remSub: "A gentle card at the top of the screen, even while you work. Islamic Azkar keeps running in the taskbar's notification area when you close its window.",
    remMorning: "Morning azkar", remEvening: "Evening azkar", remAt: "at",
    remGeneral: "Dhikr through the day", remEvery: "every", remHours: n => n === 1 ? "hour" : "hours", remFrom: "from", remTo: "to",
    remTest: "Show a reminder now", remBackground: "Keep running in the background when the window is closed",
    prayers: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
    update: v => `Version ${v} of Islamic Azkar for Windows is available.`, updateTitle: "Update available", download: "Download",
  },
  ar: {
    app: "أذكار إسلامية", back: "رجوع", sidebar: "إظهار الشريط الجانبي أو إخفاؤه",
    home: "الرئيسية", favorites: "المفضّلة", tasbih: "المسبحة", record: "سجلّ الأذكار", settings: "الإعدادات",
    reminders: "التذكيرات", categories: "الأقسام", guide: "الدليل",
    remindNow: "تذكير بالأذكار", doneToday: "قرأتها اليوم، تقبّل الله منك", notYet: "لم تقرأها بعد اليوم",
    readNow: "اقرأ الآن", readAgain: "اقرأ مرة أخرى", later: "لاحقًا", close: "إغلاق",
    nextPrayer: "الصلاة القادمة", todayTimes: "مواقيت اليوم",
    noPlace: "اختر مدينتك أو موقعك في الإعدادات لعرض مواقيت الصلاة.", setPlace: "تحديد الموقع",
    openApp: "فتح أذكار إسلامية", openAtLogin: "التشغيل عند بدء الجهاز", quit: "إنهاء",
    inTime: x => `بعد ${x}`, streak: n => `${n} أيام متتالية`, hm: (h, m) => h ? `${h} س ${m} د` : `${m} د`,
    morning: "أذكار الصباح", evening: "أذكار المساء",
    morningBody: "ابدأ يومك بذكر الله ☀️", eveningBody: "حصّن مساءك بذكر الله 🌙",
    generalTitle: "ألا بذكر الله تطمئن القلوب",
    remTitle: "التذكيرات", remSub: "بطاقة لطيفة أعلى الشاشة، حتى أثناء عملك. يبقى «أذكار إسلامية» يعمل في منطقة الإشعارات بشريط المهام عند إغلاق نافذته.",
    remMorning: "أذكار الصباح", remEvening: "أذكار المساء", remAt: "عند",
    remGeneral: "الذكر خلال اليوم", remEvery: "كل", remHours: n => n === 1 ? "ساعة" : n === 2 ? "ساعتين" : "ساعات", remFrom: "من", remTo: "إلى",
    remTest: "اعرض تذكيرًا الآن", remBackground: "يبقى يعمل في الخلفية عند إغلاق النافذة",
    prayers: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"],
    update: v => `الإصدار ${v} من أذكار إسلامية لويندوز متاح.`, updateTitle: "تحديث متاح", download: "تنزيل",
  },
  fr: {
    app: "Islamic Azkar", back: "Retour", sidebar: "Afficher ou masquer la barre latérale",
    home: "Accueil", favorites: "Favoris", tasbih: "Tasbih", record: "Historique", settings: "Réglages",
    reminders: "Rappels", categories: "Catégories", guide: "Guide",
    remindNow: "Rappel des adhkar", doneToday: "Lus aujourd'hui, qu'Allah les accepte", notYet: "Pas encore lus aujourd'hui",
    readNow: "Lire maintenant", readAgain: "Relire", later: "Plus tard", close: "Fermer",
    nextPrayer: "Prochaine prière", todayTimes: "Horaires du jour",
    noPlace: "Choisissez votre ville ou position dans les Réglages pour voir les horaires de prière.", setPlace: "Choisir le lieu",
    openApp: "Ouvrir Islamic Azkar", openAtLogin: "Ouvrir à la connexion", quit: "Quitter",
    inTime: x => `dans ${x}`, streak: n => `${n} jours d'affilée`, hm: (h, m) => h ? `${h} h ${m} min` : `${m} min`,
    morning: "Adhkar du matin", evening: "Adhkar du soir",
    morningBody: "Commencez votre journée par le rappel d'Allah ☀️", eveningBody: "Protégez votre soirée par le rappel d'Allah 🌙",
    generalTitle: "C'est par le rappel d'Allah que les cœurs s'apaisent",
    remTitle: "Rappels", remSub: "Une carte discrète en haut de l'écran, même pendant que vous travaillez. Islamic Azkar reste dans la zone de notification de la barre des tâches quand vous fermez sa fenêtre.",
    remMorning: "Adhkar du matin", remEvening: "Adhkar du soir", remAt: "à",
    remGeneral: "Le dhikr dans la journée", remEvery: "toutes les", remHours: n => n === 1 ? "heure" : "heures", remFrom: "de", remTo: "à",
    remTest: "Afficher un rappel maintenant", remBackground: "Continuer en arrière-plan quand la fenêtre est fermée",
    prayers: ["Fajr", "Lever du soleil", "Dhohr", "Asr", "Maghrib", "Icha"],
    update: v => `La version ${v} d'Islamic Azkar pour Windows est disponible.`, updateTitle: "Mise à jour disponible", download: "Télécharger",
  },
};

/** The app's language, as the reader stores it. */
window.deskLang = () => {
  try { const l = JSON.parse(localStorage.getItem("lang")); if (DESK_T[l]) return l; } catch { /* none yet */ }
  const n = (navigator.language || "en").slice(0, 2);
  return DESK_T[n] ? n : "en";
};

/** Arabic digits in Arabic, as the apps show them. */
window.deskNum = (lang, s) => lang === "ar" ? String(s).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(s);

/** Day key of the azkar record ("2026-11-06"), as the reader writes it. */
window.deskDayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Readings completed on a day, from the reader's record. */
window.deskDone = (key, d = new Date()) => {
  try { return (JSON.parse(localStorage.getItem("history")) || {})[deskDayKey(d)]?.includes(key) || false; } catch { return false; }
};

/** Days in a row a reading was completed, ending today (or yesterday if not yet today). */
window.deskStreak = key => {
  let h = {}; try { h = JSON.parse(localStorage.getItem("history")) || {}; } catch { /* empty */ }
  const d = new Date(); if (!h[deskDayKey(d)]?.includes(key)) d.setDate(d.getDate() - 1);
  let n = 0; while (h[deskDayKey(d)]?.includes(key)) { n++; d.setDate(d.getDate() - 1); }
  return n;
};

/** The Hijri date in the app's language. */
window.deskHijri = lang => {
  try {
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-islamic-umalqura-nu-arab" : `${lang}-u-ca-islamic-umalqura`,
      { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  } catch { return ""; }
};
