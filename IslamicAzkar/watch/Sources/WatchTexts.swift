import Foundation

/// Texts of the watch app's own screens. Prayer names, method names, reading titles and reminder
/// texts come from the shared L10n and More, as in the other apps.
struct WatchTexts {
    let now, today, azkar, settings, inTime, setPlace, useLocation, locating, locationFailed, cities, myLocation: String
    let language, prayerMethod, hanafiAsr, reminders, prayerAlerts, prayerAlertsNote: String
    let morningAfter, eveningAfter, sleepAfter, afterFajr, afterAsr, afterIsha, minutes: String
    let tapToCount, doneTitle, doneBody, again, doneToday, notYet, beforeSleep, ofTotal: String
    let prayerTime: (String) -> String
    let streak: (Int) -> String

    static func of(_ lang: Lang) -> WatchTexts {
        switch lang {
        case .ar: return WatchTexts(
            now: "الآن", today: "مواقيت اليوم", azkar: "الأذكار", settings: "الإعدادات", inTime: "بعد",
            setPlace: "اختر مدينتك", useLocation: "استخدم موقعي", locating: "جارٍ تحديد الموقع…", locationFailed: "تعذّر تحديد الموقع",
            cities: "المدن", myLocation: "موقعي",
            language: "اللغة", prayerMethod: "طريقة الحساب", hanafiAsr: "العصر على المذهب الحنفي", reminders: "التذكير",
            prayerAlerts: "تنبيه عند كل صلاة", prayerAlertsNote: "تنبيه لطيف على معصمك عند دخول وقت الصلاة",
            morningAfter: "أذكار الصباح", eveningAfter: "أذكار المساء", sleepAfter: "أذكار النوم",
            afterFajr: "بعد الفجر", afterAsr: "بعد العصر", afterIsha: "بعد العشاء", minutes: "دقيقة",
            tapToCount: "اضغط للعدّ", doneTitle: "تقبّل الله منك", doneBody: "أتممت الأذكار", again: "اقرأ مرة أخرى",
            doneToday: "قرأتها اليوم", notYet: "لم تُقرأ بعد", beforeSleep: "أذكار النوم", ofTotal: "من",
            prayerTime: { "حان وقت صلاة \($0)" }, streak: { "\(Lang.ar.num($0)) أيام متتالية" })
        case .en: return WatchTexts(
            now: "Now", today: "Today", azkar: "Azkar", settings: "Settings", inTime: "in",
            setPlace: "Choose your city", useLocation: "Use my location", locating: "Finding your location…", locationFailed: "Couldn't find your location",
            cities: "Cities", myLocation: "My location",
            language: "Language", prayerMethod: "Calculation method", hanafiAsr: "Hanafi Asr", reminders: "Reminders",
            prayerAlerts: "Alert at each prayer", prayerAlertsNote: "A gentle tap on your wrist when each prayer time begins",
            morningAfter: "Morning azkar", eveningAfter: "Evening azkar", sleepAfter: "Before sleep",
            afterFajr: "after Fajr", afterAsr: "after Asr", afterIsha: "after Isha", minutes: "min",
            tapToCount: "Tap to count", doneTitle: "May Allah accept from you", doneBody: "Azkar completed", again: "Read again",
            doneToday: "Read today", notYet: "Not read yet", beforeSleep: "Before sleep", ofTotal: "of",
            prayerTime: { "It's time for \($0)" }, streak: { "\($0)-day streak" })
        case .fr: return WatchTexts(
            now: "Maintenant", today: "Aujourd'hui", azkar: "Adhkar", settings: "Réglages", inTime: "dans",
            setPlace: "Choisissez votre ville", useLocation: "Utiliser ma position", locating: "Recherche de la position…", locationFailed: "Position introuvable",
            cities: "Villes", myLocation: "Ma position",
            language: "Langue", prayerMethod: "Méthode de calcul", hanafiAsr: "Asr hanafite", reminders: "Rappels",
            prayerAlerts: "Alerte à chaque prière", prayerAlertsNote: "Une légère vibration au poignet à l'heure de chaque prière",
            morningAfter: "Adhkar du matin", eveningAfter: "Adhkar du soir", sleepAfter: "Avant de dormir",
            afterFajr: "après Fajr", afterAsr: "après Asr", afterIsha: "après Icha", minutes: "min",
            tapToCount: "Touchez pour compter", doneTitle: "Qu'Allah accepte de vous", doneBody: "Adhkar terminés", again: "Relire",
            doneToday: "Lus aujourd'hui", notYet: "Pas encore lus", beforeSleep: "Avant de dormir", ofTotal: "sur",
            prayerTime: { "C'est l'heure de \($0)" }, streak: { "\($0) jours d'affilée" })
        }
    }
}
