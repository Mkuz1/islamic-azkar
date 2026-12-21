// Islamic Azkar — website. A small hash-routed app over the same azkar data as the Android app.
(() => {
  "use strict";

  // ───────────── Texts ─────────────
  const T = {
    ar: {
      dir: "rtl", appName: "أذكار إسلامية", tagline: "حصن المسلم بحُلّةٍ زجاجية أنيقة: أذكار اليوم والليلة مع العدّاد والترجمة.",
      home: "الرئيسية", favorites: "المفضّلة", tasbih: "المسبحة", settings: "الإعدادات",
      now: "الآن", recommended: "مقترح الآن", categories: "الأقسام", search: "ابحث في الأذكار والأدعية",
      morning: "أذكار الصباح", evening: "أذكار المساء", sleep: "أذكار النوم", prayer: "أذكار الصلاة",
      azkar: n => arCount(n, "ذكر واحد", "ذكران", "أذكار", "ذكرًا"), chapters: n => arCount(n, "باب واحد", "بابان", "أبواب", "بابًا"),
      of: (a, b) => `${num(a)} من ${num(b)}`, times: n => n === 1 ? "مرة" : arCount(n, "مرة", "مرتان", "مرات", "مرة"), done: "تمّ",
      back: "رجوع", hisn: "حصن المسلم", noResults: "لا نتائج", results: "نتائج البحث",
      noFav: "لم تُضِف أي ذكر إلى المفضّلة بعد. اضغط على القلب في أي ذكر لحفظه هنا.",
      copied: "تم النسخ", added: "أُضيف إلى المفضّلة", removed: "أُزيل من المفضّلة",
      congrats: "تقبّل الله منك", completed: t => `أتممتَ ${t}`, prayerFor: "دعاء لك", streak: n => `${num(n)} ${n === 1 ? "يوم" : n === 2 ? "يومان" : n <= 10 ? "أيام" : "يومًا"} متتالية`,
      seeEvening: "نلقاك في أذكار المساء إن شاء الله", seeMorning: "نلقاك في أذكار الصباح إن شاء الله", alhamdulillah: "الحمد لله",
      reps: n => arCount(n, "تكرار واحد", "تكراران", "تكرارات", "تكرارًا"),
      textSize: "حجم الخط", showTr: "إظهار النطق", showMean: "إظهار المعنى", theme: "المظهر", system: "تلقائي", light: "فاتح", dark: "داكن", close: "إغلاق",
      tapCount: "اضغط للعدّ", reset: "تصفير", total: n => `المجموع: ${num(n)}`, target: "العدد",
      getApp: "التطبيقات", appText: "أدوات للشاشة الرئيسية بخطٍّ عربيٍّ أصيل، مواقيت الصلاة، تذكيرات، مسبحة، وسجلّ يومي بالأذكار التي أتممتها.",
      record: "سجلّي", recTitle: "سجلّ الأذكار", recSub: "الأذكار التي أتممتها كل يوم", activeDays: "أيام الذكر هذا الشهر", monthDone: "أذكار أتممتها هذا الشهر", inRow: "أيام متتالية",
      nothingDay: "لم تُتمّ أذكارًا في هذا اليوم.", dayDone: "الأذكار المكتملة", today: "اليوم",       prayerTimes: "مواقيت الصلاة", prayerNames: ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"], nextPrayer: "الصلاة القادمة", inTime: x => `بعد ${x}`, setPlace: "اختر مدينتك لعرض مواقيت الصلاة", useLoc: "استخدام موقعي الحالي", locating: "جارٍ تحديد الموقع…", locFail: "تعذّر تحديد الموقع، اختر مدينة من القائمة", orCity: "أو اختر مدينة", myLoc: "موقعي", method: "طريقة الحساب", hanafi: "العصر على المذهب الحنفي", change: "تغيير", methods: ["رابطة العالم الإسلامي", "أم القرى (مكة)", "الهيئة المصرية العامة للمساحة", "أمريكا الشمالية (ISNA)", "جامعة العلوم الإسلامية، كراتشي", "الخليج", "دبي · دلوك (الشؤون الإسلامية بدبي)", "فرنسا (١٢°)", "تركيا (ديانت)"],
      prevMonth: "الشهر السابق", nextMonth: "الشهر التالي",
      syncTitle: "المزامنة بين الأجهزة", syncIntro: "اعرض سجلّ أذكارك على كل أجهزتك: آيفون وآيباد وماك وأندرويد والموقع. بلا حساب ولا بريد: رمز خاص يربط أجهزتك، ثم تتم المزامنة تلقائيًا.", syncOn: "تفعيل المزامنة", syncHave: "أو أدخل رمزًا من جهاز آخر", syncLink: "ربط", syncCode: "رمز المزامنة", syncHint: "أدخل هذا الرمز على أجهزتك الأخرى: الإعدادات ← المزامنة في التطبيق، أو سجلّي ← المزامنة هنا. احتفظ به لنفسك.", syncNow: "زامن الآن", syncLast: "آخر مزامنة", syncNever: "لم تتم بعد", syncStop: "إيقاف المزامنة في هذا المتصفح", syncStopQ: "إيقاف المزامنة هنا؟ يبقى سجلّك في هذا المتصفح وعلى أجهزتك الأخرى.", syncBad: "الرمز غير صحيح. تأكد منه وحاول مرة أخرى.", syncOff: "تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.", syncLinked: "تم ربط هذا المتصفح", week: ["أحد", "اثن", "ثلا", "أرب", "خمي", "جمع", "سبت"],
      apk: "تنزيل التطبيق", apkNote: "ملف APK · أندرويد ٨ أو أحدث", mac: "نسخة ماك", macNote: "ملف DMG · macOS 15 أو أحدث: مواقيت الصلاة في شريط القوائم، وتذكير يظهر أعلى الشاشة", win: "نسخة ويندوز", winNote: "مثبّت لويندوز 10 و11 · لا يحتاج صلاحيات المسؤول", join: "انضم إلى المختبِرين",
      joinText: "التطبيق في مرحلة الاختبار على Google Play. سجّل بريد Gmail المرتبط بمتجرك لنضيفك إلى المختبِرين ونرسل لك رابط التثبيت.",
      emailPh: "name@gmail.com", send: "سجّلني", sending: "جارٍ الإرسال…", badEmail: "أدخل عنوان بريد صحيحًا",
      thanks: "جزاك الله خيرًا! وصلنا بريدك وسنضيفك إلى المختبِرين قريبًا إن شاء الله.", failed: "تعذّر الإرسال، حاول مرة أخرى.",
      mushaf: "تطبيق المصحف", mushafText: "اقرأ القرآن الكريم بخط المصحف الشريف، صدقة جارية من فريقنا.", mushafCta: "حمّله من mushafapp.com",
      privacy: "سياسة الخصوصية", sunnahSrc: "من كتب السنة", quranSrc: "من القرآن الكريم", guide: "الدليل", guideCta: "خطوات العمرة من الإحرام إلى التقصير", readDuas: "أذكار هذه الخطوة", sources: "المصادر", dedication: "صدقة جارية عن محمد الكوسا وديمة غنوم وعائلاتهم",
      download: "تنزيل صوت الأذكار", downloadHint: "للاستماع إلى كل الأذكار دون إنترنت", downloading: "جارٍ التنزيل", downloaded: "تم التنزيل، الاستماع يعمل دون إنترنت", cancel: "إلغاء", removeDl: "حذف الملفات", downloadFailed: "تعذّر تنزيل بعض الملفات، حاول مرة أخرى", listen: "استمع", listenThis: "استمع لهذا الذكر", listenAll: "تشغيل الكل", pause: "إيقاف مؤقت", resume: "متابعة", stop: "إيقاف", prev: "السابق", next: "التالي", noVoice: "لا يوجد صوت لهذه اللغة على هذا الجهاز",
      cat: { prayer: "الصلاة والمسجد", sleep: "النوم والاستيقاظ", home: "البيت والطهارة", hardship: "الكرب والحماية", illness: "المرض والجنائز", food: "الطعام والصيام", family: "الأسرة والمعاملات", travel: "السفر", nature: "الطبيعة والأحوال", hajj: "الحج والعمرة", quran: "أدعية من القرآن", sunnah: "أدعية من السنة", ruqyah: "الرقية الشرعية", names: "أسماء الله الحسنى", praise: "الذكر والاستغفار" },
    },
    en: {
      dir: "ltr", appName: "Islamic Azkar", tagline: "Hisn al-Muslim in a calm, elegant design: the daily azkar with a counter, transliteration and meaning.",
      home: "Home", favorites: "Favorites", tasbih: "Tasbih", settings: "Settings",
      now: "Now", recommended: "Recommended now", categories: "Categories", search: "Search azkar and duas",
      morning: "Morning Azkar", evening: "Evening Azkar", sleep: "Before Sleep", prayer: "After Prayer",
      azkar: n => n === 1 ? "1 dhikr" : `${n} azkar`, chapters: n => n === 1 ? "1 chapter" : `${n} chapters`,
      of: (a, b) => `${a} of ${b}`, times: n => n === 1 ? "time" : "times", done: "Done",
      back: "Back", hisn: "Hisn al-Muslim", noResults: "No results", results: "Search results",
      noFav: "No favorites yet. Tap the heart on any dhikr to keep it here.",
      copied: "Copied", added: "Added to favorites", removed: "Removed from favorites",
      congrats: "May Allah accept from you", completed: t => `You completed ${t}`, prayerFor: "A prayer for you", streak: n => `${n} day${n === 1 ? "" : "s"} in a row`,
      seeEvening: "See you at the evening azkar, in sha Allah", seeMorning: "See you at the morning azkar, in sha Allah", alhamdulillah: "Alhamdulillah",
      reps: n => n === 1 ? "1 repetition" : `${n} repetitions`,
      textSize: "Text size", showTr: "Show transliteration", showMean: "Show meaning", theme: "Appearance", system: "Auto", light: "Light", dark: "Dark", close: "Close",
      tapCount: "Tap to count", reset: "Reset", total: n => `Total: ${n}`, target: "Target",
      getApp: "The apps", appText: "Home-screen widgets in real Arabic calligraphy, prayer times, reminders, a tasbih, and a daily record of the azkar you complete.",
      record: "Record", recTitle: "Azkar record", recSub: "The azkar you completed each day", activeDays: "Days with azkar this month", monthDone: "Azkar completed this month", inRow: "Days in a row",
      nothingDay: "No azkar completed on this day.", dayDone: "Azkar completed", today: "Today",       prayerTimes: "Prayer times", prayerNames: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"], nextPrayer: "Next prayer", inTime: x => `in ${x}`, setPlace: "Choose your city to see the prayer times", useLoc: "Use my current location", locating: "Finding your location…", locFail: "Couldn’t find your location. Choose a city instead.", orCity: "Or choose a city", myLoc: "My location", method: "Calculation method", hanafi: "Hanafi Asr", change: "Change", methods: ["Muslim World League", "Umm al-Qura (Makkah)", "Egyptian General Authority", "North America (ISNA)", "University of Islamic Sciences, Karachi", "Gulf region", "Dubai · Dulook DXB (IACAD)", "France (12°)", "Turkey (Diyanet)"],
      prevMonth: "Previous month", nextMonth: "Next month",
      syncTitle: "Sync between devices", syncIntro: "See your azkar record on all your devices: iPhone, iPad, Mac, Android and the website. No account or email: a private code links your devices, then they sync automatically.", syncOn: "Turn on sync", syncHave: "or enter a code from another device", syncLink: "Link", syncCode: "Sync code", syncHint: "Enter this code on your other devices: Settings → Sync in the app, or Record → Sync here. Keep it to yourself.", syncNow: "Sync now", syncLast: "Last synced", syncNever: "not yet", syncStop: "Stop syncing in this browser", syncStopQ: "Stop syncing here? Your record stays in this browser and on your other devices.", syncBad: "That code isn't right. Check it and try again.", syncOff: "Couldn't connect. Check your internet and try again.", syncLinked: "This browser is linked", week: ["S", "M", "T", "W", "T", "F", "S"],
      apk: "Download the app", apkNote: "APK file · Android 8 or later", mac: "Mac app", macNote: "DMG file · macOS 15 or later: prayer times in the menu bar and reminders at the top of the screen", win: "Windows app", winNote: "Installer for Windows 10 and 11 · no administrator rights needed", join: "Join the testers",
      joinText: "The app is in testing on Google Play. Leave the Gmail address you use on the Play Store and we’ll add you as a tester and send you the install link.",
      emailPh: "name@gmail.com", send: "Sign me up", sending: "Sending…", badEmail: "Enter a valid email address",
      thanks: "Jazak Allah khayran! We got your address and will add you to the testers soon, in sha Allah.", failed: "Couldn’t send it. Please try again.",
      mushaf: "Mushaf app", mushafText: "Read the Holy Quran in the script of the printed Mushaf, a sadaqa jariyah from our team.", mushafCta: "Download from mushafapp.com",
      privacy: "Privacy policy", sunnahSrc: "From the hadith collections", quranSrc: "From the Holy Quran", guide: "Guide", guideCta: "Every step from iḥrām to the haircut", readDuas: "Words to say", sources: "Sources", dedication: "On behalf of Mohamad Al-Koussa, Dima Ghannoum and their families",
      download: "Download azkar audio", downloadHint: "Listen to all the azkar without internet", downloading: "Downloading", downloaded: "Downloaded: listening works offline", cancel: "Cancel", removeDl: "Remove downloads", downloadFailed: "Some files couldn't be downloaded. Try again.", listen: "Listen", listenThis: "Listen to this dhikr", listenAll: "Play all", pause: "Pause", resume: "Resume", stop: "Stop", prev: "Previous", next: "Next", noVoice: "No voice for this language on this device",
      cat: { prayer: "Prayer & Mosque", sleep: "Sleep & Waking", home: "Home & Purity", hardship: "Distress & Protection", illness: "Illness & Funerals", food: "Food & Fasting", family: "Family & Social", travel: "Travel", nature: "Nature & Weather", hajj: "Hajj & Umrah", quran: "Duas from the Quran", sunnah: "Duas from the Sunnah", ruqyah: "Ruqyah", names: "The 99 Names of Allah", praise: "Praise & Forgiveness" },
    },
    fr: {
      dir: "ltr", appName: "Islamic Azkar", tagline: "La Citadelle du musulman dans un design apaisant : les adhkar du quotidien avec compteur, translittération et traduction.",
      home: "Accueil", favorites: "Favoris", tasbih: "Tasbih", settings: "Réglages",
      now: "Maintenant", recommended: "Recommandé maintenant", categories: "Catégories", search: "Rechercher des invocations",
      morning: "Adhkar du matin", evening: "Adhkar du soir", sleep: "Avant de dormir", prayer: "Après la prière",
      azkar: n => n === 1 ? "1 invocation" : `${n} invocations`, chapters: n => n === 1 ? "1 chapitre" : `${n} chapitres`,
      of: (a, b) => `${a} sur ${b}`, times: n => n === 1 ? "fois" : "fois", done: "Terminé",
      back: "Retour", hisn: "La Citadelle du musulman", noResults: "Aucun résultat", results: "Résultats",
      noFav: "Aucun favori pour l’instant. Touchez le cœur d’une invocation pour la garder ici.",
      copied: "Copié", added: "Ajouté aux favoris", removed: "Retiré des favoris",
      congrats: "Qu’Allah accepte de toi", completed: t => `Tu as terminé : ${t}`, prayerFor: "Une invocation pour toi", streak: n => `${n} jour${n === 1 ? "" : "s"} d’affilée`,
      seeEvening: "À ce soir pour les adhkar du soir, in shâ Allah", seeMorning: "À demain matin pour les adhkar du matin, in shâ Allah", alhamdulillah: "Al-hamdu lillâh",
      reps: n => n === 1 ? "1 répétition" : `${n} répétitions`,
      textSize: "Taille du texte", showTr: "Afficher la translittération", showMean: "Afficher la traduction", theme: "Apparence", system: "Auto", light: "Clair", dark: "Sombre", close: "Fermer",
      tapCount: "Touchez pour compter", reset: "Remettre à zéro", total: n => `Total : ${n}`, target: "Objectif",
      getApp: "Les applications", appText: "Des widgets en véritable calligraphie arabe, les horaires de prière, des rappels, un tasbih et un historique quotidien des adhkar terminés.",
      record: "Historique", recTitle: "Historique des adhkar", recSub: "Les adhkar terminés chaque jour", activeDays: "Jours avec des adhkar ce mois-ci", monthDone: "Adhkar terminés ce mois-ci", inRow: "Jours d'affilée",
      nothingDay: "Aucun dhikr terminé ce jour-là.", dayDone: "Adhkar terminés", today: "Aujourd'hui",       prayerTimes: "Horaires de prière", prayerNames: ["Fajr", "Lever du soleil", "Dhohr", "Asr", "Maghrib", "Icha"], nextPrayer: "Prochaine prière", inTime: x => `dans ${x}`, setPlace: "Choisissez votre ville pour voir les horaires de prière", useLoc: "Utiliser ma position actuelle", locating: "Recherche de votre position…", locFail: "Position introuvable. Choisissez plutôt une ville.", orCity: "Ou choisissez une ville", myLoc: "Ma position", method: "Méthode de calcul", hanafi: "Asr selon l’école hanafite", change: "Modifier", methods: ["Ligue islamique mondiale", "Umm al-Qura (La Mecque)", "Autorité générale égyptienne", "Amérique du Nord (ISNA)", "Université des sciences islamiques, Karachi", "Région du Golfe", "Dubaï · Dulook DXB (IACAD)", "France (12°)", "Turquie (Diyanet)"],
      prevMonth: "Mois précédent", nextMonth: "Mois suivant",
      syncTitle: "Synchronisation entre appareils", syncIntro: "Retrouvez votre historique d'adhkar sur tous vos appareils : iPhone, iPad, Mac, Android et le site. Sans compte ni e-mail : un code privé relie vos appareils, puis tout se synchronise automatiquement.", syncOn: "Activer la synchronisation", syncHave: "ou saisissez le code d'un autre appareil", syncLink: "Relier", syncCode: "Code de synchronisation", syncHint: "Saisissez ce code sur vos autres appareils : Réglages → Synchronisation dans l'application, ou Historique → Synchronisation ici. Gardez-le pour vous.", syncNow: "Synchroniser", syncLast: "Dernière synchronisation", syncNever: "pas encore", syncStop: "Arrêter la synchronisation dans ce navigateur", syncStopQ: "Arrêter la synchronisation ici ? Votre historique reste dans ce navigateur et sur vos autres appareils.", syncBad: "Ce code n'est pas valide. Vérifiez-le et réessayez.", syncOff: "Connexion impossible. Vérifiez Internet et réessayez.", syncLinked: "Ce navigateur est relié", week: ["D", "L", "M", "M", "J", "V", "S"],
      apk: "Télécharger l’application", apkNote: "Fichier APK · Android 8 ou plus récent", mac: "Version Mac", macNote: "Fichier DMG · macOS 15 ou plus récent : horaires de prière dans la barre des menus et rappels en haut de l'écran", win: "Version Windows", winNote: "Installateur pour Windows 10 et 11 · sans droits d'administrateur", join: "Devenir testeur",
      joinText: "L’application est en test sur Google Play. Laissez l’adresse Gmail de votre Play Store : nous vous ajouterons aux testeurs et vous enverrons le lien d’installation.",
      emailPh: "nom@gmail.com", send: "M’inscrire", sending: "Envoi…", badEmail: "Saisissez une adresse e-mail valide",
      thanks: "Jazak Allah khayran ! Nous avons bien reçu votre adresse et vous ajouterons aux testeurs très bientôt, in shâ Allah.", failed: "Échec de l’envoi. Réessayez.",
      mushaf: "Application Mushaf", mushafText: "Lisez le Saint Coran dans l’écriture du Mushaf imprimé, une sadaqa jariya de notre équipe.", mushafCta: "Télécharger sur mushafapp.com",
      privacy: "Confidentialité", sunnahSrc: "Des recueils de hadiths", quranSrc: "Du Saint Coran", guide: "Guide", guideCta: "Chaque étape, de l’iḥrām à la coupe des cheveux", readDuas: "Paroles à dire", sources: "Sources", dedication: "Au nom de Mohamad Al-Koussa, Dima Ghannoum et de leurs familles",
      download: "Télécharger l'audio des azkar", downloadHint: "Écouter tous les azkar sans internet", downloading: "Téléchargement", downloaded: "Téléchargé : l'écoute fonctionne hors ligne", cancel: "Annuler", removeDl: "Supprimer les fichiers", downloadFailed: "Certains fichiers n'ont pas pu être téléchargés. Réessayez.", listen: "Écouter", listenThis: "Écouter ce dhikr", listenAll: "Tout lire", pause: "Pause", resume: "Reprendre", stop: "Arrêter", prev: "Précédent", next: "Suivant", noVoice: "Aucune voix pour cette langue sur cet appareil",
      cat: { prayer: "Prière & mosquée", sleep: "Sommeil & réveil", home: "Maison & purification", hardship: "Détresse & protection", illness: "Maladie & funérailles", food: "Repas & jeûne", family: "Famille & société", travel: "Voyage", nature: "Nature & météo", hajj: "Hajj & Omra", quran: "Invocations du Coran", sunnah: "Invocations de la Sunna", ruqyah: "La roqya", names: "Les 99 noms d'Allah", praise: "Louange & pardon" },
    },
  };

  const PRAYER_AR = "جَعَلَكَ اللَّهُ مِنَ الذَّاكِرِينَ اللَّهَ كَثِيرًا وَالذَّاكِرَاتِ، وَثَبَّتَ قَلْبَكَ عَلَى ذِكْرِهِ";
  const PRAYER_MEANING = {
    ar: "", en: "May Allah make you among those who remember Him much, and keep your heart firm upon His remembrance.",
    fr: "Qu’Allah fasse de toi l’un de ceux qui L’évoquent beaucoup, et qu’Il affermisse ton cœur dans Son rappel.",
  };
  const ENCOURAGEMENTS = [
    ["أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ", "متفق عليه", "The most beloved deeds to Allah are the most consistent, even if small.", "Les œuvres les plus aimées d’Allah sont les plus régulières, même si elles sont peu nombreuses.", "Al-Bukhārī & Muslim"],
    ["فَاذْكُرُونِي أَذْكُرْكُمْ", "البقرة ١٥٢", "So remember Me; I will remember you.", "Souvenez-vous de Moi, Je Me souviendrai de vous.", "Al-Baqarah 2:152"],
    ["أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", "الرعد ٢٨", "Truly, in the remembrance of Allah do hearts find rest.", "C’est par le rappel d’Allah que les cœurs s’apaisent.", "Ar-Raʿd 13:28"],
    ["لَا يَزَالُ لِسَانُكَ رَطْبًا مِنْ ذِكْرِ اللَّهِ", "رواه الترمذي", "Keep your tongue moist with the remembrance of Allah.", "Que ta langue ne cesse d’être humectée par le rappel d’Allah.", "At-Tirmidhī"],
    ["مَثَلُ الَّذِي يَذْكُرُ رَبَّهُ وَالَّذِي لَا يَذْكُرُ رَبَّهُ مَثَلُ الْحَيِّ وَالْمَيِّتِ", "رواه البخاري", "The one who remembers his Lord and the one who does not are like the living and the dead.", "Celui qui évoque son Seigneur et celui qui ne L’évoque pas sont comme le vivant et le mort.", "Al-Bukhārī"],
  ];
  const PHRASES = ["سُبْحَانَ اللَّهِ", "الْحَمْدُ لِلَّهِ", "اللَّهُ أَكْبَرُ", "لَا إِلَهَ إِلَّا اللَّهُ", "أَسْتَغْفِرُ اللَّهَ", "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ"];
  const BULK = 100; // azkar said this many times get a single "Done" button

  // ───────────── Icons ─────────────
  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    heart: '<path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.5 7.1 4.5c2 0 3.6 1.1 4.9 2.8 1.3-1.7 2.9-2.8 4.9-2.8 3.5 0 5.7 3.5 4.4 6.8C19.5 15.9 12 20.5 12 20.5z"/>',
    beads: '<circle cx="12" cy="5" r="2.2"/><circle cx="6.5" cy="9" r="2.2"/><circle cx="17.5" cy="9" r="2.2"/><circle cx="8" cy="15.5" r="2.2"/><circle cx="16" cy="15.5" r="2.2"/><path d="M12 18v4"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2 6 6M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    bed: '<path d="M3 6v13M3 15h18v4M21 15v-2.5a3 3 0 0 0-3-3h-7.5V15"/><circle cx="6.8" cy="11.6" r="2"/>',
    mosque: '<path d="M12 3c.3 1 1.2 1.6 2.2 1.6-.6.4-1.4.6-2.2.4-.8.2-1.6 0-2.2-.4 1 0 1.9-.6 2.2-1.6zM12 6c-3 1.4-5 3.6-5 6.2h10c0-2.6-2-4.8-5-6.2zM6 13h12v8h-3.5v-3.5a2.5 2.5 0 0 0-5 0V21H6zM2.5 9h2v12h-2zM19.5 9h2v12h-2z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="m15 6-6 6 6 6"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
    reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>',
    spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 19h14"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    kaaba: '<path d="M4 7.5 12 4l8 3.5v10L12 21l-8-3.5zM4 7.5l8 3.5 8-3.5M12 11v10M4 11l8 3.5 8-3.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
    // Listening (filled): play, pause, stop, previous, next; "all" (stroked).
    play: '<path d="M8 5.2c0-.8.9-1.3 1.6-.9l10 6.3c.6.4.6 1.4 0 1.8l-10 6.3c-.7.4-1.6-.1-1.6-.9z"/>',
    pause: '<rect x="6" y="5" width="4.2" height="14" rx="1.3"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.3"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2.6"/>',
    prev: '<rect x="5" y="5" width="2.6" height="14" rx="1.2"/><path d="M19 6.2c0-.8-.9-1.3-1.6-.8l-8.3 5.8c-.6.4-.6 1.3 0 1.6l8.3 5.8c.7.5 1.6 0 1.6-.8z"/>',
    next: '<rect x="16.4" y="5" width="2.6" height="14" rx="1.2"/><path d="M5 6.2c0-.8.9-1.3 1.6-.8l8.3 5.8c.6.4.6 1.3 0 1.6l-8.3 5.8c-.7.5-1.6 0-1.6-.8z"/>',
    all: '<path d="M7 6.5l5 5 5-5M7 12.5l5 5 5-5"/>',
  };
  // Always the newest APK: GitHub redirects /releases/latest/download/<asset> to the latest release's file.
  // islamicazkar.net/download/* always redirects to the newest file on GitHub (see _redirects).
  const DL = /(^|\.)islamicazkar\.net$/.test(location.hostname) ? "" : "https://islamicazkar.net";
  const APK_URL = DL + "/download/android";
  // Esc closes the sheet on top (city picker, settings, share), as a tap outside it does.
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape") return;
    const top = [...document.querySelectorAll(".scrim")].pop();
    if (top) top.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  const DMG_URL = DL + "/download/mac";
  const WIN_URL = DL + "/download/windows";
  const SYNC_URL = /(^|\.)islamicazkar\.net$|\.pages\.dev$/.test(location.hostname) ? "/sync" : "https://islamicazkar.net/sync";
  const REGISTER_URL = /(^|\.)islamicazkar\.net$/.test(location.hostname) ? "/api/register" : "https://islamicazkar.net/api/register";
  const svg = (name, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? "currentColor" : "none"}" stroke="${fill ? "none" : "currentColor"}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name]}</svg>`;
  const CAT_STYLE = {
    prayer: ["mosque", "#34c759"], sleep: ["bed", "#5856d6"], home: ["home", "#ff9500"], hardship: ["heart", "#ff3b30"], illness: ["spark", "#30b0c7"],
    food: ["sun", "#ffcc00"], family: ["heart", "#af52de"], travel: ["chev", "#007aff"], nature: ["moon", "#32ade6"], hajj: ["mosque", "#a2845e"], quran: ["book", "#1e6b52"], sunnah: ["book", "#0a84ff"], ruqyah: ["beads", "#34aadc"], names: ["spark", "#c8963e"], praise: ["beads", "#1e6b52"],
  };

  // ───────────── State ─────────────
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const guessLang = () => { const l = (navigator.language || "en").slice(0, 2); return l === "ar" ? "ar" : l === "fr" ? "fr" : "en"; };
  let lang = new URLSearchParams(location.search).get("lang") || store.get("lang", guessLang());
  if (!T[lang]) lang = "en";
  let prefs = Object.assign({ scale: 1, tr: true, mean: true, theme: "system", place: null, method: 6, hanafi: false }, store.get("prefs", {}));
  let favs = new Set(store.get("favs", []));
  let data = null, index = null;

  const s = () => T[lang];
  const num = n => lang === "ar" ? String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]) : String(n);
  function arCount(n, one, two, few, many) { if (n === 1) return one; if (n === 2) return two; return `${num(n)} ${n <= 10 ? few : many}`; }
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const meaning = z => lang === "ar" ? (z.arm || "") : (z[lang] || z.en || "");
  const chapterTitle = c => c[lang] || c.en;
  const normalize = t => t.replace(/[ً-ٰٟـ]/g, "").replace(/[إأآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();

  function readingOf(key) {
    if (key === "morning") return { key, title: s().morning, items: data.morning };
    if (key === "evening") return { key, title: s().evening, items: data.evening };
    if (key === "umrah") {
      const g = umrah();
      return g ? { key, title: g.title[lang], items: g.steps.flatMap(st => st.zikr).map(id => index.items.get(id)?.z).filter(Boolean) } : null;
    }
    const id = +key.replace(/^c/, "");
    const c = index.chapters.get(id);
    return c ? { key, title: chapterTitle(c), items: c.items, chapter: c } : null;
  }

  // ───────────── Theme / prefs ─────────────
  function applyPrefs() {
    const root = document.documentElement;
    if (prefs.theme === "system") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", prefs.theme);
    root.style.setProperty("--scale", prefs.scale);
    document.body.classList.toggle("hide-tr", !prefs.tr);
    document.body.classList.toggle("hide-mean", !prefs.mean);
    store.set("prefs", prefs);
  }
  function applyLang() {
    const html = document.documentElement;
    html.lang = lang; html.dir = s().dir;
    document.title = lang === "ar" ? "أذكار إسلامية · حصن المسلم" : lang === "fr" ? "Islamic Azkar · Citadelle du musulman" : "Islamic Azkar · Hisn al-Muslim";
    store.set("lang", lang);
  }

  // ───────────── Shell ─────────────
  const app = document.getElementById("app");
  function shell(active, body) {
    const t = s();
    const nav = [["#/", "home", t.home, "home"], ["#/fav", "heart", t.favorites, "fav"], ["#/tasbih", "beads", t.tasbih, "tasbih"], ["#/record", "calendar", t.record, "record"]]
      .map(([h, ic, label, k]) => `<a href="${h}" class="press ${active === k ? "on" : ""}">${svg(ic, ic === "heart" && active === k)}<span>${label}</span></a>`).join("");
    return `
      <header class="topbar"><div class="wrap"><div class="bar glass">
        <a class="brand" href="#/"><img src="img/icon.png" alt=""><span class="cal">أذكار</span><span class="name">${lang === "ar" ? "" : "Islamic Azkar"}</span></a>
        <nav class="nav nav-top">${nav}</nav>
        <span class="spacer"></span>
        <div class="seg" role="group" aria-label="Language">${["ar", "en", "fr"].map(l => `<button data-lang="${l}" class="${l === lang ? "on" : ""}">${l === "ar" ? "ع" : l.toUpperCase()}</button>`).join("")}</div>
        <button class="icon-btn press" id="open-settings" aria-label="${t.settings}">${svg("text")}</button>
      </div></div></header>
      <nav class="nav nav-bottom">${nav}</nav>
      <main><div class="wrap ${active === "read" || active === "tasbih" || active === "record" ? "narrow" : ""}">${body}</div></main>
      <footer class="site">
        <div class="ded">${T.ar.dedication}</div>
        <div class="ded-l">${T.en.dedication} · ${T.fr.dedication}</div>
        <a href="${DL}/support/">${lang === "ar" ? "الدعم" : lang === "fr" ? "Assistance" : "Support"}</a> · <a href="${DL}/privacy/">${t.privacy}</a> · © ${new Date().getFullYear()} Mkoussa
      </footer>`;
  }

  // ───────────── Screens ─────────────
  function momentKey() { const h = new Date().getHours(); return h >= 4 && h < 12 ? "morning" : h < 15 ? "prayer" : h < 20 ? "evening" : "sleep"; }
  function hijri() {
    try {
      const loc = lang === "ar" ? "ar-SA-u-ca-islamic-umalqura-nu-arab" : `${lang}-u-ca-islamic-umalqura`;
      return new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch { return ""; }
  }

  // ───────────── Prayer times (same calculation as the apps; Dubai · Dulook by default) ─────────────
  const P = window.AzkarPrayer;
  const clock = m => { const h = Math.floor(m / 60) % 24, mi = m % 60; return num(String(h).padStart(2, "0")) + ":" + num(String(mi).padStart(2, "0")); };
  const placeName = p => p ? (p.mine ? s().myLoc : lang === "ar" ? p.ar : p.name) : "";
  function prayerCard() {
    const t = s(), p = prefs.place;
    if (!P) return "";
    if (!p) return `<button class="prayer-card glass press empty-p" id="pick-place">${svg("mosque")}<span>${t.setPlace}</span>${svg("chev").replace("<svg", '<svg class="chev"')}</button>`;
    const n = P.next(p, prefs.method, prefs.hanafi);
    const left = `${num(Math.floor(n.inMinutes / 60))}:${num(String(n.inMinutes % 60).padStart(2, "0"))}`;
    const cells = n.times.map((m, i) => `<div class="pt ${i === n.index ? "on" : ""} ${i === 1 ? "sr" : ""}"><small>${t.prayerNames[i]}</small><b>${clock(m)}</b></div>`).join("");
    return `<section class="prayer-card glass" id="prayer-card">
      <div class="pc-head"><div><small>${t.nextPrayer}</small><b>${t.prayerNames[n.index]} <span class="pc-time">${clock(n.times[n.index] ?? 0)}</span></b><span>${t.inTime(left)}</span></div>
        <button class="pill press" id="pick-place">${svg("mosque")}${esc(placeName(p))}</button></div>
      <div class="pt-row">${cells}</div>
      <small class="pc-method">${t.methods[prefs.method] || ""}</small></section>`;
  }
  // Keep the prayer card and the "Now" badge current while the page stays open.
  function refreshNow() {
    const c = document.getElementById("prayer-card"); if (c) c.outerHTML = prayerCard();
    const tl = document.querySelector("#home-body .tiles"); if (tl) tl.innerHTML = homeTiles();
  }
  setInterval(refreshNow, 30000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshNow(); });

  function homeTiles() {
    const t = s(), now = momentKey();
    return [
      ["morning", "#/read/morning", "sun", "#ff9500", data.morning.length],
      ["evening", "#/read/evening", "moon", "#5856d6", data.evening.length],
      ["sleep", "#/read/c28", "bed", "#007aff", index.chapters.get(28).items.length],
      ["prayer", "#/read/c25", "mosque", "#34c759", index.chapters.get(25).items.length],
    ].map(([k, h, ic, col, n]) => `<a class="tile glass press" href="${h}">${k === now ? `<span class="badge">${t.now}</span>` : ""}
        <span class="sym" style="background:${col}">${svg(ic)}</span><b>${t[k]}</b><small>${t.azkar(n)}</small></a>`).join("");
  }

  function home() {
    const t = s(), tiles = homeTiles();
    const cats = data.categories.map(c => {
      const [ic, col] = CAT_STYLE[c.key] || ["spark", "#8e8e93"];
      return `<a class="row press" href="#/cat/${c.key}"><span class="sym" style="background:${col}">${svg(ic)}</span><span class="t"><b>${t.cat[c.key]}</b></span><span class="meta">${num(c.chapters.length)}</span>${svg("chev").replace("<svg", '<svg class="chev"')}</a>`;
    });
    const half = Math.ceil(cats.length / 2);
    return shell("home", `
      <section class="hero">
        <div class="basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
        <h1>أذكار إسلامية</h1>
        <div class="latin">${lang === "fr" ? "Islamic Azkar · Citadelle du musulman" : "Islamic Azkar · Hisn al-Muslim"}</div>
        <p>${t.tagline}</p>
        <div class="ornament"><i></i>${svg("spark", true).replace("<svg", '<svg width="12" height="12"')}<i></i></div>
        <span class="date">${esc(hijri())}</span>
      </section>
      ${prayerCard()}
      <label class="search glass">${svg("search")}<input id="q" type="search" placeholder="${t.search}" autocomplete="off"></label>
      <div id="results"></div>
      <div id="home-body">
        <div class="section">${t.recommended}</div>
        <div class="tiles">${tiles}</div>
        <div class="section">${t.categories}</div>
        <div class="cols"><div class="group glass">${cats.slice(0, half).join("")}</div><div class="group glass">${cats.slice(half).join("")}</div></div>
        ${umrah() ? `<div class="section">${t.guide}</div><div class="group glass">${guideRow()}</div>` : ""}
        <div class="section">${t.getApp}</div>
        <div class="cols">
          <div class="promo glass app-card">
            <div class="app-head"><img src="img/icon.png" alt=""><div><b>Islamic Azkar</b><p>${t.appText}</p></div></div>
            <div class="app-acts">
              <a class="pill primary press" href="https://play.google.com/store/apps/details?id=com.koussa.islamicazkar" rel="noopener">${svg("download")}Google Play</a>
              <a class="pill primary press" href="https://apps.apple.com/app/id6835170109" rel="noopener">${svg("download")}App Store</a>
            </div>
            <div class="app-acts" style="margin-top:10px"><a class="pill press" href="${APK_URL}" rel="noopener">${svg("download")}${t.apk}</a></div>
            <small class="apk-note">${t.apkNote}</small>
            <div class="app-acts" style="margin-top:10px"><a class="pill press" href="${DMG_URL}" rel="noopener">${svg("download")}${t.mac}</a></div>
            <small class="apk-note">${t.macNote}</small>
            <div class="app-acts" style="margin-top:10px"><a class="pill press" href="https://apps.microsoft.com/detail/9P7TPSXP9PXX" rel="noopener">${svg("download")}Microsoft Store</a><a class="pill press" href="${WIN_URL}" rel="noopener">${svg("download")}${t.win}</a></div>
            <small class="apk-note">${t.winNote}</small>
          </div>
          <a class="promo glass press" href="https://www.mushafapp.com" target="_blank" rel="noopener"><span class="mushaf">مصحف</span><div><b style="color:var(--text)">${t.mushaf}</b><p>${t.mushafText}</p><span style="font-weight:650">${t.mushafCta}</span></div></a>
        </div>
      </div>`);
  }

  function category(key) {
    const t = s(), cat = data.categories.find(c => c.key === key);
    if (!cat) return notFound();
    const rows = cat.chapters.map((id, i) => {
      const c = index.chapters.get(id);
      const sub = lang === "ar" ? c.en : `<span class="ar-sub">${esc(c.ar)}</span>`;
      return `<a class="row press" href="#/read/c${id}"><span class="num">${num(i + 1)}</span><span class="t"><b>${esc(chapterTitle(c))}</b><small>${sub}</small></span><span class="meta">${num(c.items.length)}</span>${svg("chev").replace("<svg", '<svg class="chev"')}</a>`;
    }).join("");
    const g = key === "hajj" && guideRow();
    return shell("home", `<a class="back" href="#/">${svg("back")}${t.back}</a><h1 class="large">${t.cat[key]}</h1><p class="sub">${t.chapters(cat.chapters.length)}</p>${g ? `<div class="group glass" style="margin-bottom:14px">${g}</div>` : ""}<div class="group glass">${rows}</div>`);
  }

  const umrah = () => (data.guides || []).find(g => g.key === "umrah");
  function guideRow() {
    const g = umrah();
    return g ? `<a class="row press" href="#/umrah"><span class="sym" style="background:#a2845e">${svg("kaaba")}</span><span class="t"><b>${esc(g.title[lang])}</b><small>${s().guideCta}</small></span>${svg("chev").replace("<svg", '<svg class="chev"')}</a>` : "";
  }

  // The ʿUmrah guide uses the reader's cards: a numbered step card, then each of its duas as a full
  // dhikr card (counter, favourite, copy, share). Counting them fills the progress bar like any reading.
  function guide() {
    const t = s(), g = umrah(), r = readingOf("umrah");
    if (!g || !r) return notFound();
    const counts = progressOf("umrah");
    let n = 0;
    const steps = g.steps.map((st, si) => {
      const title = st.title[lang].replace(/^[\d٠-٩]+\.\s*/, "");
      const cards = st.zikr.map(id => index.items.get(id)?.z).filter(Boolean).map(z => zikrCard(z, n++, r.items.length, counts)).join("");
      return `<section class="step-block" id="step-${si + 1}">
        <article class="glass card step">
          <header><span class="step-num">${num(si + 1)}</span><span class="chip">${t.of(si + 1, g.steps.length)}</span></header>
          <h2>${esc(title)}</h2><p>${esc(st.text[lang])}</p>
          <p class="ref">${svg("book")}<span>${esc(st.ref[lang])}</span></p>
        </article>${cards}</section>`;
    }).join("");
    const nav = g.steps.map((st, si) => `<a class="press" href="#/umrah" data-step="${si + 1}">${num(si + 1)}</a>`).join("");
    return shell("read", `
      <div class="reader-head glass"><a class="back" href="#/cat/hajj">${svg("back")}${t.back}</a><span class="progress"><i id="prog"></i></span><span class="prog-label" id="prog-label"></span>${listenButton("umrah")}</div>
      <h1 class="large">${esc(g.title[lang])}</h1><p class="sub">${esc(g.intro[lang])}</p>
      <nav class="step-nav glass">${nav}</nav>
      <div id="cards" data-key="umrah">${steps}</div>
      <p class="guide-note">${esc(g.note[lang])}</p>`);
  }

  function progressOf(key) { const p = store.get("progress", {}); return (p.day === today() && p[key]) || {}; }
  function saveProgress(key, counts) { const p = store.get("progress", {}); const fresh = p.day === today() ? p : { day: today() }; fresh[key] = counts; store.set("progress", fresh); }

  function zikrCard(z, i, total, counts) {
    const t = s(), n = Math.max(1, z.n || 1), c = Math.min(counts[z.id] || 0, n), done = c >= n;
    const tr = z.tr && lang !== "ar" ? `<p class="tr">${esc(z.tr)}</p>` : "", m = meaning(z) ? `<p class="mean">${esc(meaning(z))}</p>` : "";
    return `<article class="zikr glass card ${done ? "done" : ""}" id="z-${z.id}" data-id="${z.id}" data-n="${n}">
      <header><span class="chip">${t.of(i + 1, total)}</span>${n > 1 ? `<span class="chip">× ${num(n)}</span>` : ""}
        <span class="acts"><button class="fav ${favs.has(z.id) ? "on" : ""}" data-act="fav" aria-label="${t.favorites}">${svg("heart", favs.has(z.id))}</button>
        <button data-act="copy" aria-label="copy">${svg("copy")}</button><button data-act="share" aria-label="share">${svg("share")}</button></span></header>
      <p class="ar">${esc(z.ar)}</p>${tr}${m}${z.ref ? `<p class="ref">${svg("book")}<span>${esc(z.ref[lang] || z.ref.en)}</span></p>` : ""}
      <footer>${counterHtml(n, c)}</footer></article>`;
  }
  function counterHtml(n, c) {
    const t = s();
    if (n >= BULK) return `<button class="counter done-btn press" data-act="count">${c >= n ? svg("check").replace("<svg", '<svg style="width:20px;height:20px"') : ""}${t.done}</button>`;
    const r = 15, L = 2 * Math.PI * r, f = c / n;
    const ring = `<svg viewBox="0 0 38 38"><circle cx="19" cy="19" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="3.5"/>
      <circle cx="19" cy="19" r="${r}" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - f)}" transform="rotate(-90 19 19)"/>
      ${c >= n ? `<path d="m13 19.5 4 4 8-8.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="19" y="23.5" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${num(n - c)}</text>`}</svg>`;
    return `<button class="counter press" data-act="count">${ring}<span>${c >= n ? t.done : `${num(c)} / ${num(n)}`}</span></button>`;
  }

  function reader(key, focus) {
    const t = s(), r = readingOf(key);
    if (!r) return notFound();
    const counts = progressOf(key);
    const cards = r.items.map((z, i) => zikrCard(z, i, r.items.length, counts)).join("");
    const backHref = r.chapter ? `#/cat/${(data.categories.find(c => c.chapters.includes(r.chapter.id)) || {}).key}` : "#/";
    return shell("read", `
      <div class="reader-head glass"><a class="back" href="${backHref}">${svg("back")}${t.back}</a><span class="progress"><i id="prog"></i></span><span class="prog-label" id="prog-label"></span>${listenButton(key)}</div>
      <h1 class="large">${esc(r.title)}</h1><p class="sub">${r.items.length && r.items.every(z => z.ref && /^Quran/.test(z.ref.en)) ? t.quranSrc : r.items.some(z => z.ref) ? t.sunnahSrc : t.hisn} · ${t.azkar(r.items.length)}</p>
      <div id="cards" data-key="${key}" data-focus="${focus || ""}">${cards}</div>`);
  }

  function favorites() {
    const t = s(), items = [...favs].map(id => index.items.get(id)).filter(Boolean);
    if (!items.length) return shell("fav", `<h1 class="large">${t.favorites}</h1><div class="empty glass card">${svg("heart").replace("<svg", '<svg style="width:40px;height:40px;color:var(--text3)"')}<p>${t.noFav}</p></div>`);
    const rows = items.map(({ z, key, title }) => `<a class="row press" href="#/read/${key}/${z.id}"><span class="sym" style="background:#ff3b30">${svg("heart", true)}</span><span class="t"><b style="font-family:Amiri,serif;font-size:18px">${esc(z.ar.slice(0, 90))}${z.ar.length > 90 ? "…" : ""}</b><small>${esc(title())}</small></span>${svg("chev").replace("<svg", '<svg class="chev"')}</a>`).join("");
    return shell("fav", `<h1 class="large">${t.favorites}</h1><p class="sub">${t.azkar(items.length)}</p><div class="group glass">${rows}</div>`);
  }

  // ───────────── Record ─────────────
  // Day ("2026-11-06") → readings completed in full that day ("morning", "evening", "c28"…), as in the apps.
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function markRecord(key) {
    if (key === "umrah") return;
    const h = store.get("history", {}), k = dayKey(new Date()), list = h[k] || [];
    if (!list.includes(key)) list.push(key);
    h[k] = list; store.set("history", h);
    syncNow();   // show it on the other devices
  }

  // Sync with the person's other devices (same private code and protocol as the apps).
  const normCode = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const showCode = c => c.match(/.{1,4}/g).join("-");
  async function syncPost(path, body) {
    let r;
    try { r = await fetch(SYNC_URL + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); }
    catch { throw "offline"; }
    if (r.status === 404) throw "unknown";
    if (!r.ok) throw "offline";
    return r.json();
  }
  function takeIn(days) {
    const h = store.get("history", {});
    let changed = false;
    for (const [k, list] of Object.entries(days || {})) {
      const have = h[k] || [];
      for (const x of list) if (!have.includes(x)) { have.push(x); changed = true; }
      h[k] = have;
    }
    store.set("history", h); store.set("syncLast", Date.now());
    return changed;
  }
  let syncing = false;
  async function syncNow(force) {
    const code = store.get("syncCode", null);
    if (!code || (syncing && !force)) return;
    syncing = true;
    try {
      const r = await syncPost("", { code, days: store.get("history", {}) });
      if ((takeIn(r.days) || force) && location.hash.startsWith("#/record")) route();
    } catch (e) {
      if (e === "unknown") { store.set("syncCode", null); if (location.hash.startsWith("#/record")) route(); }
    } finally { syncing = false; }
  }
  function syncCard() {
    const t = s(), code = store.get("syncCode", null), last = store.get("syncLast", 0);
    if (code) {
      const when = last ? new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit" }).format(new Date(last)) : t.syncNever;
      return `<div class="sync glass" id="sync"><h3>${svg("reset")}${t.syncTitle}</h3>
        <small>${t.syncCode}</small><div class="sync-code" dir="ltr">${showCode(code)}</div><p>${t.syncHint}</p>
        <div class="sync-acts"><button class="pill primary press" id="sync-now">${t.syncNow}</button><small>${t.syncLast}: ${num(when)}</small></div>
        <button class="link-btn" id="sync-stop">${t.syncStop}</button><small class="sync-msg" role="status"></small></div>`;
    }
    return `<div class="sync glass" id="sync"><h3>${svg("reset")}${t.syncTitle}</h3><p>${t.syncIntro}</p>
      <button class="pill primary press" id="sync-on">${t.syncOn}</button>
      <form id="sync-form" class="sync-form"><label>${t.syncHave}</label><div class="join-row">
        <input name="code" dir="ltr" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" aria-label="${t.syncCode}">
        <button class="pill press" type="submit">${t.syncLink}</button></div></form>
      <small class="sync-msg" role="status"></small></div>`;
  }
  /** Consecutive days on which `key` was completed, ending today (or yesterday). */
  function readingStreak(key) {
    const h = store.get("history", {}), d = new Date();
    if (!(h[dayKey(d)] || []).includes(key)) d.setDate(d.getDate() - 1);
    let n = 0;
    while ((h[dayKey(d)] || []).includes(key)) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function streakDays(h) {
    const d = new Date();
    if (!(h[dayKey(d)] || []).length) d.setDate(d.getDate() - 1);
    let n = 0;
    while ((h[dayKey(d)] || []).length) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  let recMonth = 0, recDay = null;   // months back from this one; selected day key
  function readingLook(key) {
    const t = s();
    if (key === "morning") return { title: t.morning, ic: "sun", col: "#ff9500", cat: "" };
    if (key === "evening") return { title: t.evening, ic: "moon", col: "#5856d6", cat: "" };
    const id = +key.replace(/^c/, ""), c = index.chapters.get(id);
    if (!c) return null;
    const cat = data.categories.find(x => x.chapters.includes(id));
    const [ic, col] = (cat && CAT_STYLE[cat.key]) || ["spark", "#8e8e93"];
    return { title: chapterTitle(c), ic, col, cat: cat ? t.cat[cat.key] : "" };
  }
  function record() {
    const t = s(), h = store.get("history", {}), now = new Date(), todayK = dayKey(now);
    if (!recDay) recDay = todayK;
    const first = new Date(now.getFullYear(), now.getMonth() + recMonth, 1);
    const prefix = dayKey(first).slice(0, 8);
    const inMonth = Object.entries(h).filter(([k]) => k.startsWith(prefix)).map(([, v]) => v);
    const loc = lang === "ar" ? "ar-u-nu-arab" : lang;
    const monthName = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric" }).format(first);
    let hijriMonth = "";
    try { hijriMonth = new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-ca-islamic-umalqura-nu-arab" : `${lang}-u-ca-islamic-umalqura`, { month: "long", year: "numeric" }).format(first); } catch { /* old browsers */ }
    const lead = first.getDay(), count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    let cells = "";
    for (let i = 0; i < lead; i++) cells += `<span></span>`;
    for (let d = 1; d <= count; d++) {
      const date = new Date(first.getFullYear(), first.getMonth(), d), k = dayKey(date), list = h[k] || [];
      const n = list.length, shade = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3, future = date > now;
      cells += `<button class="day s${shade}${k === todayK ? " today" : ""}${k === recDay ? " sel" : ""}" data-day="${k}" ${future ? "disabled" : ""}>
        <b>${num(d)}</b><i>${list.includes("morning") ? svg("sun").replace("<svg", '<svg class="mi"') : ""}${list.includes("evening") ? svg("moon").replace("<svg", '<svg class="ei"') : ""}</i></button>`;
    }
    const sel = h[recDay] || [], selDate = new Date(...recDay.split("-").map((v, i) => i === 1 ? v - 1 : +v));
    const dayTitle = recDay === todayK ? t.today : new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(selDate);
    const rows = sel.map(k => {
      const r = readingLook(k);
      return r ? `<a class="row press" href="#/read/${k}"><span class="sym" style="background:${r.col}">${svg(r.ic)}</span><span class="t"><b>${esc(r.title)}</b>${r.cat ? `<small>${esc(r.cat)}</small>` : ""}</span><span class="ok">${svg("check")}</span></a>` : "";
    }).join("");
    const stat = (v, label, ic) => `<div class="stat glass">${svg(ic)}<b>${num(v)}</b><small>${label}</small></div>`;
    return shell("record", `<h1 class="large">${t.recTitle}</h1><p class="sub">${t.recSub}</p>
      <div class="stats">${stat(inMonth.filter(v => v.length).length, t.activeDays, "calendar")}${stat(inMonth.reduce((a, v) => a + v.length, 0), t.monthDone, "check")}${stat(streakDays(h), t.inRow, "spark")}</div>
      <div class="cal-card glass">
        <div class="cal-head">
          <button class="icon-btn press" data-month="-1" aria-label="${t.prevMonth}">${svg("back")}</button>
          <div><b>${esc(monthName)}</b><small>${esc(hijriMonth)}</small></div>
          <button class="icon-btn press" data-month="1" aria-label="${t.nextMonth}" ${recMonth >= 0 ? "disabled" : ""}>${svg("chev")}</button>
        </div>
        <div class="cal-grid">${t.week.map(w => `<span class="wd">${w}</span>`).join("")}${cells}</div>
      </div>
      <div class="section">${esc(dayTitle)}${sel.length ? ` · ${t.dayDone} (${num(sel.length)})` : ""}</div>
      ${rows ? `<div class="group glass">${rows}</div>` : `<div class="empty glass card" style="padding:24px">${t.nothingDay}</div>`}
      <div style="height:22px"></div>${syncCard()}`);
  }

  function tasbih() {
    const t = s(), st = Object.assign({ phrase: 0, target: 33, count: 0, total: 0 }, store.get("tasbih", {}));
    const r = 46, L = 2 * Math.PI * r, f = st.target ? Math.min(st.count / st.target, 1) : 0;
    return shell("tasbih", `<h1 class="large">${t.tasbih}</h1><p class="sub">${t.total(st.total)}</p>
      <div class="glass card tasbih">
        <div class="phrases">${PHRASES.map((p, i) => `<button class="press ${i === st.phrase ? "on" : ""}" data-phrase="${i}">${p}</button>`).join("")}</div>
        <button class="bead press" id="bead" aria-label="${t.tapCount}">
          <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--fill)" stroke-width="4"/>
          <circle id="bead-ring" cx="50" cy="50" r="${r}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - f)}"/></svg>
          <span><span class="ph">${PHRASES[st.phrase]}</span><div class="n" id="bead-n">${num(st.count)}</div><div class="of">${st.target ? (lang === "ar" ? `من ${num(st.target)}` : lang === "fr" ? `sur ${st.target}` : `of ${st.target}`) : t.tapCount}</div></span>
        </button>
        <div class="seg" style="margin-top:14px">${[33, 99, 100, 0].map(n => `<button data-target="${n}" class="${n === st.target ? "on" : ""}">${n ? num(n) : "∞"}</button>`).join("")}</div>
        <div style="margin-top:16px"><button class="btn ghost press" id="tasbih-reset">${svg("reset").replace("<svg", '<svg style="width:18px;height:18px"')}${t.reset}</button></div>
      </div>`);
  }

  function notFound() { return shell("home", `<div class="empty">404 · <a href="#/">${s().home}</a></div>`); }

  // ───────────── Listening (text-to-speech) ─────────────
  // The reader's azkar read aloud: the Arabic text in Arabic, otherwise the meaning in the chosen language
  // (the Arabic when it has none). Plays the recorded audio (Quran verses recited by Salah Bukhatir);
  // when it can't be loaded, the browser's own voices read instead. Each dhikr is read once; "Listen to
  // all" goes on by itself, the reader following the one being read.
  const VOICE = { ar: "ar-SA", en: "en-US", fr: "fr-FR" };
  const SALUTE = { ar: " صلى الله عليه وسلم ", en: ", peace be upon him, ", fr: ", paix et salut sur lui, " };
  const synth = () => window.speechSynthesis;
  const canSpeak = () => !!synth() && typeof window.SpeechSynthesisUtterance === "function";
  const AUDIO_BASE = "https://islamicazkar.net/audio/v1/";
  const audio = typeof Audio === "function" ? new Audio() : null;
  if (audio) { audio.preload = "auto"; audio.addEventListener("ended", () => finished(L.gen)); }
  // Settings → "Download azkar audio": every dhikr's recording in the chosen language, kept in the
  // browser's Cache Storage so listening works offline.
  const AUDIO_CACHE = "listen-v1";
  const hasCache = !!window.caches;
  const saved = new Set();   // recordings in the cache (their URLs)
  const ADL = { running: false, done: 0, total: 0, failed: false, stop: false };
  // Corrected recordings: the site lists a fingerprint of every recording (audio-index.json). It goes in
  // the file's address (?r=…), so a corrected recording is fetched again instead of the copy the browser
  // keeps (the files are served as never changing). The last fingerprints are kept for offline use.
  let AIDX = {};
  try { AIDX = JSON.parse(localStorage.getItem("audio-index") || "{}") || {}; } catch (e) { AIDX = {}; }
  fetch("https://islamicazkar.net/audio-index.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(j => {
    if (!j) return;
    AIDX = j;
    try { localStorage.setItem("audio-index", JSON.stringify(j)); } catch (e) { /* no storage */ }
  }).catch(() => {});
  function audioURL(z, l) { const k = l + "/" + z.id, r = AIDX[k]; return AUDIO_BASE + k + ".m4a" + (r ? "?r=" + r : ""); }
  const baseOf = u => u.split("?")[0];
  /** The downloaded copy of a recording: this version, or else (offline) an earlier one. */
  function savedCopy(u) { if (saved.has(u)) return u; const b = baseOf(u); for (const x of saved) if (baseOf(x) === b) return x; return null; }
  function allSpoken() { return [...index.items.values()].map(({ z }) => audioURL(z, spoken(z, lang).lang)).filter((u, i, a) => a.indexOf(u) === i); }
  async function loadSaved() {
    if (!hasCache) return;
    try { (await (await caches.open(AUDIO_CACHE)).keys()).forEach(r => saved.add(r.url)); } catch (e) { /* no storage */ }
  }
  function dlCount() { const all = allSpoken(); return { total: all.length, done: all.filter(u => saved.has(u)).length }; }
  async function downloadAll(update) {
    if (ADL.running || !hasCache) return;
    const all = allSpoken(), todo = all.filter(u => !saved.has(u));
    Object.assign(ADL, { running: true, failed: false, stop: false, total: all.length, done: all.length - todo.length });
    update();
    let cache;
    try { cache = await caches.open(AUDIO_CACHE); } catch (e) { Object.assign(ADL, { running: false, failed: true }); return update(); }
    let streak = 0, k = 0;
    const worker = async () => {
      while (!ADL.stop && k < todo.length && streak < 8) {
        const u = todo[k++];
        try {
          const r = await fetch(u);
          if (!r.ok) throw new Error(r.status);
          await cache.put(u, r);
          for (const x of [...saved]) if (x !== u && baseOf(x) === baseOf(u)) { saved.delete(x); cache.delete(x).catch(() => {}); }   // the earlier version
          saved.add(u); ADL.done++; streak = 0;
        } catch (e) { streak++; }
        update();
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    ADL.running = false; ADL.failed = !ADL.stop && ADL.done < ADL.total;
    update();
  }
  async function removeDownloads() {
    ADL.stop = true;
    try { await caches.delete(AUDIO_CACHE); } catch (e) { /* nothing saved */ }
    saved.clear(); Object.assign(ADL, { done: 0, failed: false });
  }
  loadSaved();
  function downloadRow() {
    if (!hasCache || !audio) return "";
    const t = s(), c = ADL.running ? ADL : Object.assign(dlCount(), { failed: ADL.failed });
    const complete = c.total > 0 && c.done === c.total;
    const status = ADL.running ? `${t.downloading} · ${num(c.done)} / ${num(c.total)}` : complete ? t.downloaded : c.failed ? t.downloadFailed : t.downloadHint;
    return `<div class="row dl-row" style="display:block"><b>${t.download}</b>
      ${ADL.running ? `<progress max="${c.total}" value="${c.done}" style="width:100%;margin-top:8px"></progress>` : ""}
      <small style="display:block;color:${c.failed && !complete && !ADL.running ? "#c77700" : "var(--text2)"};margin-top:6px">${status}</small>
      <div style="display:flex;gap:8px;margin-top:8px">
        ${ADL.running ? `<button class="pill press" id="dl-cancel">${t.cancel}</button>` : complete ? "" : `<button class="pill press" id="dl-start">${svg("all")}${t.download}</button>`}
        ${!ADL.running && c.done > 0 ? `<button class="pill press" id="dl-remove">${t.removeDl}</button>` : ""}
      </div></div>`;
  }
  /** The reader's listening controls, at the end of its header row: a small button for the dhikr in
   *  view, and a labelled "Play all" button that becomes "Stop" while this reading plays. */
  function listenButton(key) {
    if (!canSpeak() && !audio) return "";
    const t = s(), here = L.active && L.key === key;
    return `<button class="icon-btn press listen-btn ${here ? "on" : ""}" id="listen-btn" data-listen="one" aria-label="${t.listenThis}" title="${t.listenThis}">${svg("play", true)}</button>
      <button class="pill primary press listen-all${here ? " on" : ""}" id="listen-all" data-key="${esc(key)}" aria-pressed="${here}">${listenAllInner(here)}</button>`;
  }
  function listenAllInner(playing) {
    const t = s();
    return playing ? `${svg("stop", true)}<span>${t.stop}</span>` : `${svg("play", true)}<span>${t.listenAll}</span>`;
  }
  /** Keeps the reader's listen buttons in step with the playback. */
  function updateListenUI() {
    const b = document.getElementById("listen-all");
    if (!b) return;
    const here = L.active && L.key === b.dataset.key;
    if (b.classList.contains("on") !== here || !b.innerHTML) { b.innerHTML = listenAllInner(here); b.classList.toggle("on", here); }
    b.setAttribute("aria-pressed", here ? "true" : "false");
    document.getElementById("listen-btn")?.classList.toggle("on", here);
  }
  /** What is read for a dhikr, and in which voice. */
  function spoken(z, l) {
    const clean = (text, cl) => String(text || "").replace(/ﷺ/g, SALUTE[cl]).replace(/\(\s*[\d٠-٩]+\s*\)/g, " ").replace(/[﴿﴾«»"“”\[\](){}۝۞*\u06D6-\u06ED]/g, " ")
      .replace(/\s+([,.;:!?،])/g, "$1").replace(/\s+/g, " ").trim();
    const m = l === "ar" ? "" : clean(z[l], l);
    return m ? { text: m, lang: l } : { text: clean(z.ar, "ar"), lang: "ar" };
  }
  /** Short pieces: some browsers stop a long utterance part-way. */
  function pieces(text) {
    const out = [];
    let cur = "";
    for (const part of text.split(/(?<=[.!?؟،,;:])\s+/)) {
      if (cur && (cur + " " + part).length > 220) { out.push(cur); cur = part; } else cur = cur ? cur + " " + part : part;
    }
    if (cur) out.push(cur);
    return out.flatMap(p => p.length <= 300 ? [p] : p.match(/[\s\S]{1,300}(\s|$)/g).map(x => x.trim()).filter(Boolean));
  }
  function voiceFor(l) {
    const vs = synth().getVoices() || [], want = VOICE[l].toLowerCase(), short = l;
    const norm = v => String(v.lang || "").replace("_", "-").toLowerCase();
    return vs.find(v => norm(v) === want) || vs.find(v => norm(v).split("-")[0] === short) || null;
  }
  // Voices load late in some browsers: wait for them a little.
  function voicesReady() {
    if ((synth().getVoices() || []).length) return Promise.resolve();
    return new Promise(res => {
      const done = () => { synth().removeEventListener?.("voiceschanged", done); res(); };
      synth().addEventListener?.("voiceschanged", done);
      setTimeout(done, 1200);
    });
  }
  const L = { active: false, paused: false, all: false, i: 0, ids: [], key: "", lang: "", title: "", gen: 0 };
  function cardsInOrder() { return [...document.querySelectorAll("#cards .zikr")]; }
  /** The card under the middle of the visible area (below the sticky header, above the tab bar). */
  function cardInView() {
    const cards = cardsInOrder(), mid = (140 + innerHeight - 90) / 2;
    if (scrollY < 60) return 0;   // at the top of the reading: from the first
    let best = 0, dist = Infinity;
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(), d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  }
  function listenStart(all) {
    const cards = cardsInOrder();
    if (!cards.length || (!canSpeak() && !audio)) return;
    const go = () => {
      const key = document.getElementById("cards").dataset.key;
      Object.assign(L, { active: true, paused: false, all, i: all ? 0 : cardInView(), ids: cards.map(c => +c.dataset.id), key, lang,
        title: readingOf(key)?.title || document.querySelector("h1.large")?.textContent || "" });
      renderPlayer();
      speakCurrent();
      if (all && audio) prefetchReading();
    };
    // Safari only lets a page speak straight from the tap, so don't wait when the voices are there.
    if (audio || (synth().getVoices() || []).length) go(); else voicesReady().then(go);
  }
  /** "Listen to all": downloads the rest of the reading's recordings one by one into the browser's
   *  cache (they are served as never changing), so each one starts at once. Stops when the listening
   *  stops or a download fails (offline, or no recording yet). */
  async function prefetchReading() {
    const key = L.key, start = L.i + 1;
    for (let i = start; i < L.ids.length; i++) {
      if (!L.active || L.key !== key) return;
      const z = index.items.get(L.ids[i])?.z;
      if (!z) continue;
      const sp = spoken(z, L.lang);
      try {
        const r = await fetch(audioURL(z, sp.lang));
        if (!r.ok) return;
        await r.arrayBuffer();
      } catch (e) { return; }
    }
  }
  function speakCurrent() {
    const gen = ++L.gen, z = index.items.get(L.ids[L.i])?.z;
    if (canSpeak()) synth().cancel();
    markReading();
    if (!z) return listenStop();
    const sp = spoken(z, L.lang);
    if (!audio) return speakWithVoice(gen, sp);
    audio.onerror = () => { if (gen === L.gen) speakWithVoice(gen, sp); };
    const url = audioURL(z, sp.lang);
    const play = src => {
      if (gen !== L.gen) return;
      audio.src = src;
      audio.play().catch(e => { if (gen === L.gen && e && e.name !== "AbortError") speakWithVoice(gen, sp); });
    };
    // Offline: the downloaded copy. (Online the network copy plays at once, from the browser's cache.)
    const copy = savedCopy(url);
    if (!navigator.onLine && copy) {
      caches.open(AUDIO_CACHE).then(c => c.match(copy)).then(r => r ? r.blob() : null)
        .then(b => { if (audio._blob) URL.revokeObjectURL(audio._blob); audio._blob = b ? URL.createObjectURL(b) : null; play(audio._blob || url); })
        .catch(() => play(url));
    } else play(url);
  }
  /** The browser's own voice, when the recording can't be played. */
  function speakWithVoice(gen, sp) {
    if (audio) { audio.onerror = null; audio.removeAttribute("src"); audio.load(); }
    if (!canSpeak()) { listenStop(); toast(s().noVoice); return; }
    const voice = voiceFor(sp.lang);
    if (!voice) { listenStop(); toast(s().noVoice); return; }
    const parts = pieces(sp.text);
    const say = k => {
      if (gen !== L.gen) return;
      if (k >= parts.length) return finished(gen);
      const u = new SpeechSynthesisUtterance(parts[k]);
      u.lang = VOICE[sp.lang]; u.voice = voice; u.rate = sp.lang === "ar" ? 0.9 : 0.95;
      u.onend = () => say(k + 1);
      u.onerror = e => { if (gen === L.gen && e.error !== "interrupted" && e.error !== "canceled") say(k + 1); };
      synth().speak(u);
    };
    say(0);
  }
  function finished(gen) {
    if (gen !== L.gen || !L.active || L.paused) return;
    const next = () => { if (gen !== L.gen || !L.active || L.paused) return; if (L.all && L.i + 1 < L.ids.length) { L.i++; renderPlayer(); speakCurrent(); } else listenStop(); };
    // A short pause between recordings, but none while the page is hidden: background timers are
    // throttled, and the 'ended' event itself still fires there.
    audio && audio.getAttribute("src") && !document.hidden ? setTimeout(next, 600) : next();
  }
  function listenJump(i) {
    if (!L.active || i < 0 || i >= L.ids.length) return;
    L.i = i; L.paused = false; renderPlayer(); speakCurrent();
  }
  function listenPause() {
    if (!L.active) return;
    L.paused = true;
    if (audio && audio.getAttribute("src")) audio.pause(); else { L.gen++; if (canSpeak()) synth().cancel(); }
    renderPlayer();
  }
  function listenResume() {
    if (!L.active) return;
    L.paused = false; renderPlayer();
    if (audio && audio.getAttribute("src") && !audio.ended) audio.play().catch(() => speakCurrent()); else speakCurrent();
  }
  function listenStop() {
    L.gen++; L.active = false; L.paused = false;
    if (canSpeak()) synth().cancel();
    if (audio) { audio.onerror = null; audio.pause(); audio.removeAttribute("src"); audio.load(); }
    document.querySelectorAll(".zikr.reading").forEach(c => c.classList.remove("reading"));
    renderPlayer();
  }
  /** Highlights the card being read and brings it into view. */
  function markReading(scroll = true) {
    const here = L.active && document.getElementById("cards")?.dataset.key === L.key;
    const cur = here ? document.getElementById(`z-${L.ids[L.i]}`) : null;
    cardsInOrder().forEach(c => c.classList.toggle("reading", c === cur));
    updateListenUI();
    if (scroll && cur && !document.hidden) cur.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function renderPlayer() {
    let bar = document.getElementById("player");
    updateListenUI(); updateMediaSession();
    if (!L.active) { bar?.remove(); document.body.classList.remove("listening"); return; }
    const t = s();
    if (!bar) { bar = document.createElement("div"); bar.id = "player"; bar.className = "player glass"; bar.setAttribute("role", "region"); document.body.appendChild(bar); }
    bar.setAttribute("aria-label", t.listen);
    const title = readingTitle();
    bar.innerHTML = `<button class="pl-btn press" data-pl="stop" aria-label="${t.stop}" title="${t.stop}">${svg("stop", true)}</button>
      <a class="pl-info" href="${readingHref()}" title="${esc(title)}"><b>${t.of(L.i + 1, L.ids.length)}</b><small>${esc(title)}</small></a>
      <span class="pl-ctrl" dir="ltr"><button class="pl-btn press" data-pl="prev" aria-label="${t.prev}" title="${t.prev}" ${L.i > 0 ? "" : "disabled"}>${svg("prev", true)}</button>
      <button class="pl-main press" data-pl="toggle" aria-label="${L.paused ? t.resume : t.pause}" title="${L.paused ? t.resume : t.pause}">${svg(L.paused ? "play" : "pause", true)}</button>
      <button class="pl-btn press" data-pl="next" aria-label="${t.next}" title="${t.next}" ${L.i + 1 < L.ids.length ? "" : "disabled"}>${svg("next", true)}</button></span>`;
    document.body.classList.add("listening");
  }
  document.addEventListener("click", ev => {
    // The title: back to the reading, at the dhikr being read.
    const back = ev.target.closest("#player a.pl-info");
    if (back) {
      ev.preventDefault();
      const h = readingHref();
      if (location.hash !== h) { location.hash = h; addEventListener("hashchange", () => setTimeout(() => markReading(true), 60), { once: true }); } else markReading(true);
      return;
    }
    const b = ev.target.closest("#player [data-pl]");
    if (!b) return;
    const a = b.dataset.pl;
    if (a === "stop") listenStop();
    else if (a === "prev") listenJump(L.i - 1);
    else if (a === "next") listenJump(L.i + 1);
    else if (a === "toggle") L.paused ? listenResume() : listenPause();
  });
  // Leaving the reader keeps the listening going: the player stays at the bottom of every page, and
  // coming back to the reading highlights the dhikr being read.
  function listenAfterRoute() {
    if (!L.active) return;
    markReading(false); renderPlayer();
  }
  /** The playing reading's title, in the current language when it can be found again. */
  function readingTitle() { try { return readingOf(L.key)?.title || L.title; } catch (e) { return L.title; } }
  const readingHref = () => L.key === "umrah" ? "#/umrah" : `#/read/${L.key}`;

  // Media Session: the reading on the lock screen, in the system's media controls and on media keys.
  const MS = "mediaSession" in navigator ? navigator.mediaSession : null;
  function updateMediaSession() {
    if (!MS) return;
    try {
      if (!L.active) { MS.metadata = null; MS.playbackState = "none"; return; }
      const title = readingTitle(), icon = new URL("img/icon-512.png", document.baseURI).href;
      if (typeof MediaMetadata === "function") {
        MS.metadata = new MediaMetadata({ title: `${s().of(L.i + 1, L.ids.length)} · ${title}`, artist: "Islamic Azkar", album: title,
          artwork: [{ src: new URL("img/icon-192.png", document.baseURI).href, sizes: "192x192", type: "image/png" }, { src: icon, sizes: "512x512", type: "image/png" }] });
      }
      MS.playbackState = L.paused ? "paused" : "playing";
    } catch (e) { /* not supported here */ }
  }
  if (MS) {
    const on = (action, fn) => { try { MS.setActionHandler(action, fn); } catch (e) { /* action not supported */ } };
    on("play", () => listenResume());
    on("pause", () => listenPause());
    on("stop", () => listenStop());
    on("previoustrack", () => listenJump(L.i - 1));
    on("nexttrack", () => listenJump(L.i + 1));
  }
  window.AzkarListen = { state: L, start: listenStart, stop: listenStop, spoken: (z, l) => spoken(z, l || lang), pieces };

  // ───────────── Behaviour ─────────────
  function toast(msg) { const el = document.createElement("div"); el.className = "toast glass"; el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), 1800); }
  function vibrate(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch { /* unsupported */ } }

  function updateProgress(key) {
    const r = readingOf(key), counts = progressOf(key);
    const done = r.items.filter(z => (counts[z.id] || 0) >= Math.max(1, z.n || 1)).length;
    const bar = document.getElementById("prog"); if (bar) bar.style.width = `${(done / r.items.length) * 100}%`;
    const lab = document.getElementById("prog-label"); if (lab) lab.textContent = s().of(done, r.items.length);
    return done === r.items.length;
  }

  function count(card, key) {
    const id = +card.dataset.id, n = +card.dataset.n, counts = progressOf(key);
    let c = counts[id] || 0;
    if (c >= n) return;
    c = n >= BULK ? n : c + 1;
    counts[id] = c; saveProgress(key, counts); vibrate(c >= n ? [12, 40, 12] : 8);
    card.querySelector("footer").innerHTML = counterHtml(n, c);
    if (c >= n) {
      card.classList.add("done");
      const next = [...document.querySelectorAll(".zikr")].find(el => !el.classList.contains("done"));
      if (next) setTimeout(() => next.scrollIntoView({ behavior: "smooth", block: "center" }), 280);
    }
    if (updateProgress(key)) celebrate(key);
  }

  function celebrate(key) {
    const t = s(), r = readingOf(key), counts = progressOf(key);
    if (counts.__celebrated) return;
    counts.__celebrated = true; saveProgress(key, counts);
    markRecord(key);
    // From the record itself (the Record page), which also holds the other devices' days.
    const streak = key === "umrah" ? 1 : Math.max(readingStreak(key), 1);
    const reps = r.items.reduce((a, z) => a + Math.max(1, z.n || 1), 0);
    const e = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    const next = key === "morning" ? t.seeEvening : key === "evening" ? t.seeMorning : "";
    const scrim = document.createElement("div");
    scrim.className = "scrim";
    scrim.innerHTML = `<div class="sheet glass" role="dialog" aria-modal="true">
      <div class="check">${svg("check")}</div>
      <h2>${t.congrats}</h2><div style="color:var(--text2)">${t.completed(esc(r.title))}</div>
      <div style="margin-top:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><span class="chip">${t.azkar(r.items.length)}</span><span class="chip">${t.reps(reps)}</span></div>
      ${streak > 1 ? `<span class="streak">${svg("spark", true).replace("<svg", '<svg style="width:14px;height:14px"')}${t.streak(streak)}</span>` : ""}
      <div class="ornament" style="margin:18px auto 8px"><i></i>✦<i></i></div>
      <div style="color:var(--text2);font-size:13px;font-weight:600">${t.prayerFor}</div>
      <div class="prayer">${PRAYER_AR}</div>${PRAYER_MEANING[lang] ? `<div>${PRAYER_MEANING[lang]}</div>` : ""}
      <div class="enc"><div class="a">${e[0]}</div>${lang === "ar" ? "" : `<div style="color:var(--text2);font-size:14px">${lang === "fr" ? e[3] : e[2]}</div>`}<div style="color:var(--text3);font-size:12px;margin-top:4px">${lang === "ar" ? e[1] : e[4]}</div></div>
      ${next ? `<p style="color:var(--text2)">${next}</p>` : ""}
      <button class="btn press" style="width:100%;margin-top:14px" id="close-sheet">${t.alhamdulillah}</button></div>`;
    document.body.appendChild(scrim);
    const close = () => scrim.remove();
    scrim.addEventListener("click", ev => { if (ev.target === scrim || ev.target.id === "close-sheet") close(); });
    vibrate([20, 60, 20, 60, 30]);
  }

  function openSettings() {
    const t = s();
    const scrim = document.createElement("div");
    scrim.className = "scrim";
    const render = () => {
      scrim.innerHTML = `<div class="sheet glass settings-sheet" role="dialog" aria-modal="true">
        <h2 style="margin-top:0">${t.settings}</h2>
        <div class="row" style="display:block"><b>${t.textSize}</b><input type="range" min="0.8" max="1.6" step="0.1" value="${prefs.scale}" id="scale">
          <p class="ar" style="margin:0">سُبْحَانَ اللَّهِ وَبِحَمْدِهِ</p></div>
        ${lang === "ar" ? "" : `<button class="row" data-toggle="tr" style="width:100%"><span class="t"><b>${t.showTr}</b></span><span class="switch ${prefs.tr ? "on" : ""}"></span></button>
        <button class="row" data-toggle="mean" style="width:100%"><span class="t"><b>${t.showMean}</b></span><span class="switch ${prefs.mean ? "on" : ""}"></span></button>`}
        <div class="row" style="display:block"><b>${t.prayerTimes}</b>
          <button class="pill press" id="use-loc" style="margin-top:8px">${svg("mosque")}${t.useLoc}</button><small class="loc-msg" style="display:block;color:var(--text2);margin-top:6px"></small>
          <label class="pick"><span>${t.orCity}</span><select id="city"><option value="">—</option>${P ? P.CITIES.map((c, i) => `<option value="${i}" ${prefs.place && !prefs.place.mine && prefs.place.name === c.name ? "selected" : ""}>${esc(lang === "ar" ? c.ar : c.name)}</option>`).join("") : ""}</select></label>
          <label class="pick"><span>${t.method}</span><select id="method">${t.methods.map((m, i) => `<option value="${i}" ${prefs.method === i ? "selected" : ""}>${esc(m)}</option>`).join("")}</select></label>
          <button class="row" data-toggle="hanafi" style="width:100%;padding-inline:0"><span class="t"><b style="font-weight:500">${t.hanafi}</b></span><span class="switch ${prefs.hanafi ? "on" : ""}"></span></button></div>
        <div class="dl-slot">${downloadRow()}</div>
        <div class="row" style="display:block"><b>${t.theme}</b><div class="seg" style="margin-top:8px;display:flex">${["system", "light", "dark"].map(k => `<button style="flex:1" data-theme-set="${k}" class="${prefs.theme === k ? "on" : ""}">${t[k]}</button>`).join("")}</div></div>
        <button class="btn press" style="width:100%;margin-top:12px" id="close-sheet">${t.close}</button></div>`;
    };
    render();
    document.body.appendChild(scrim);
    scrim.addEventListener("input", ev => { if (ev.target.id === "scale") { prefs.scale = +ev.target.value; applyPrefs(); } });
    scrim.addEventListener("change", ev => {
      if (ev.target.id === "city" && ev.target.value !== "") { prefs.place = { ...P.CITIES[+ev.target.value] }; applyPrefs(); }
      if (ev.target.id === "method") { prefs.method = +ev.target.value; applyPrefs(); }
    });
    scrim.addEventListener("click", ev => {
      const el = ev.target.closest("button");
      if (ev.target === scrim || (el && el.id === "close-sheet")) { scrim.remove(); route(); return; }
      if (el && el.id === "use-loc") {
        const msg = scrim.querySelector(".loc-msg"); msg.textContent = t.locating;
        if (!navigator.geolocation) { msg.textContent = t.locFail; return; }
        navigator.geolocation.getCurrentPosition(pos => {
          prefs.place = { mine: true, ar: "", name: "", lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4), tz: Intl.DateTimeFormat().resolvedOptions().timeZone };
          applyPrefs(); msg.textContent = `${t.myLoc} ✓`;
        }, () => { msg.textContent = t.locFail; }, { maximumAge: 3600000, timeout: 15000 });
        return;
      }
      if (!el) return;
      const dlUpdate = () => { const slot = scrim.querySelector(".dl-slot"); if (slot) slot.innerHTML = downloadRow(); };
      if (el.id === "dl-start") { downloadAll(dlUpdate); return; }
      if (el.id === "dl-cancel") { ADL.stop = true; return; }
      if (el.id === "dl-remove") { removeDownloads().then(dlUpdate); return; }
      if (el.dataset.toggle) { prefs[el.dataset.toggle] = !prefs[el.dataset.toggle]; applyPrefs(); render(); }
      if (el.dataset.themeSet) { prefs.theme = el.dataset.themeSet; applyPrefs(); render(); }
    });
  }

  function search(q) {
    const t = s(), box = document.getElementById("results"), body = document.getElementById("home-body");
    if (!q.trim()) { box.innerHTML = ""; body.style.display = ""; return; }
    body.style.display = "none";
    const nq = normalize(q.trim());
    const chapters = data.chapters.filter(c => [c.ar, c.en, c.fr].some(x => x && normalize(x).includes(nq))).slice(0, 20);
    const items = [];
    for (const [id, it] of index.items) {
      const z = it.z;
      if ([z.ar, z.en, z.fr, z.tr, z.ref && z.ref[lang]].some(x => x && normalize(x).includes(nq))) items.push(it);
      if (items.length >= 40) break;
    }
    if (!chapters.length && !items.length) { box.innerHTML = `<div class="empty">${t.noResults}</div>`; return; }
    const crows = chapters.map(c => `<a class="row press" href="#/read/c${c.id}"><span class="num">${num(c.items.length)}</span><span class="t"><b>${esc(chapterTitle(c))}</b></span>${svg("chev").replace("<svg", '<svg class="chev"')}</a>`).join("");
    const irows = items.map(({ z, key, title }) => `<a class="row press" href="#/read/${key}/${z.id}"><span class="t"><b style="font-family:Amiri,serif;font-size:18px">${esc(z.ar.slice(0, 110))}${z.ar.length > 110 ? "…" : ""}</b><small>${esc(title())}</small></span>${svg("chev").replace("<svg", '<svg class="chev"')}</a>`).join("");
    box.innerHTML = `<div class="section">${t.results}</div>${crows ? `<div class="group glass" style="margin-bottom:14px">${crows}</div>` : ""}${irows ? `<div class="group glass">${irows}</div>` : ""}`;
  }

  // ───────────── Router ─────────────
  function route() {
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/").filter(Boolean);
    let html, after = () => {};
    if (!parts.length) html = home();
    else if (parts[0] === "cat") html = category(parts[1]);
    else if (parts[0] === "read") {
      html = reader(parts[1], parts[2]);
      after = () => {
        const key = parts[1]; updateProgress(key);
        const f = parts[2] && document.getElementById(`z-${parts[2]}`);
        if (f) { f.classList.add("focus"); setTimeout(() => f.scrollIntoView({ behavior: "smooth", block: "center" }), 60); }
      };
    } else if (parts[0] === "fav") html = favorites();
    else if (parts[0] === "tasbih") html = tasbih();
    else if (parts[0] === "record") { html = record(); after = () => syncNow(); }
    else if (parts[0] === "umrah") { html = guide(); after = () => updateProgress("umrah"); }
    else html = notFound();
    app.innerHTML = html;
    if (!parts[2]) window.scrollTo(0, 0);
    after();
    listenAfterRoute();
  }

  app.addEventListener("click", ev => {
    const btn = ev.target.closest("button");
    const langBtn = ev.target.closest("[data-lang]");
    if (langBtn) { lang = langBtn.dataset.lang; applyLang(); route(); return; }
    if (btn && (btn.id === "open-settings" || btn.id === "pick-place")) return openSettings();
    if (btn && btn.dataset.month) { recMonth = Math.min(0, recMonth + +btn.dataset.month); route(); return; }
    if (btn && btn.dataset.day) { recDay = btn.dataset.day; route(); return; }
    if (btn && btn.id === "sync-now") { btn.disabled = true; syncNow(true); return; }
    if (btn && btn.id === "sync-stop") { if (confirm(s().syncStopQ)) { store.set("syncCode", null); store.set("syncLast", 0); route(); } return; }
    if (btn && btn.id === "sync-on") {
      btn.disabled = true;
      syncPost("/new", { days: store.get("history", {}) })
        .then(r => { store.set("syncCode", r.code); takeIn(r.days); route(); })
        .catch(() => { btn.disabled = false; document.querySelector(".sync-msg").textContent = s().syncOff; });
      return;
    }
    if (btn && btn.id === "listen-all") { L.active && L.key === btn.dataset.key ? listenStop() : listenStart(true); return; }
    if (btn && btn.dataset.listen) { listenStart(btn.dataset.listen === "all"); return; }
    const stepLink = ev.target.closest("[data-step]");
    if (stepLink) { ev.preventDefault(); document.getElementById(`step-${stepLink.dataset.step}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (btn && btn.id === "join-toggle") {
      const form = document.getElementById("join"), open = form.hidden;
      form.hidden = !open; btn.setAttribute("aria-expanded", open); btn.classList.toggle("on", open);
      if (open) form.querySelector("input[name=email]").focus();
      return;
    }

    const card = ev.target.closest(".zikr");
    if (card) {
      const key = document.getElementById("cards").dataset.key, id = +card.dataset.id, act = btn && btn.dataset.act;
      const z = index.items.get(id)?.z;
      if (act === "fav") {
        favs.has(id) ? favs.delete(id) : favs.add(id); store.set("favs", [...favs]);
        btn.classList.toggle("on", favs.has(id)); btn.innerHTML = svg("heart", favs.has(id)); toast(favs.has(id) ? s().added : s().removed); return;
      }
      if (act === "copy" || act === "share") {
        const text = `${z.ar}\n\n${meaning(z) ? meaning(z) + "\n\n" : ""}— ${s().appName}`;
        if (act === "share" && navigator.share) { navigator.share({ text }).catch(() => {}); return; }
        navigator.clipboard?.writeText(text).then(() => toast(s().copied)); return;
      }
      if (!ev.target.closest("a")) count(card, key);
      return;
    }

    // Tasbih
    const st = Object.assign({ phrase: 0, target: 33, count: 0, total: 0 }, store.get("tasbih", {}));
    if (btn && btn.dataset.phrase !== undefined) { st.phrase = +btn.dataset.phrase; st.count = 0; store.set("tasbih", st); route(); return; }
    if (btn && btn.dataset.target !== undefined) { st.target = +btn.dataset.target; st.count = 0; store.set("tasbih", st); route(); return; }
    if (btn && btn.id === "tasbih-reset") { st.count = 0; store.set("tasbih", st); route(); return; }
    if (ev.target.closest("#bead")) {
      st.count += 1; st.total += 1;
      const hit = st.target && st.count === st.target;
      vibrate(hit ? [20, 50, 20] : 8);
      if (st.target && st.count > st.target) st.count = 1;
      store.set("tasbih", st);
      document.getElementById("bead-n").textContent = num(st.count);
      const ring = document.getElementById("bead-ring"), L = 2 * Math.PI * 46;
      ring.setAttribute("stroke-dashoffset", L * (1 - (st.target ? st.count / st.target : 0)));
      document.querySelector(".sub").textContent = s().total(st.total);
    }
  });
  app.addEventListener("input", ev => { if (ev.target.id === "q") search(ev.target.value); });
  app.addEventListener("submit", async ev => {
    if (ev.target.id === "sync-form") {
      ev.preventDefault();
      const code = normCode(ev.target.code.value), msg = document.querySelector(".sync-msg");
      if (code.length !== 12) { msg.textContent = s().syncBad; return; }
      try {
        const r = await syncPost("", { code, days: store.get("history", {}) });
        store.set("syncCode", code); takeIn(r.days); route(); toast(s().syncLinked);
      } catch (e) { msg.textContent = e === "unknown" ? s().syncBad : s().syncOff; }
      return;
    }
    if (ev.target.id !== "join") return;
    ev.preventDefault();
    const form = ev.target, t = s(), msg = form.querySelector(".join-msg"), send = form.querySelector("button[type=submit]");
    const email = form.email.value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = t.badEmail; msg.className = "join-msg err"; form.email.focus(); return; }
    send.disabled = true; send.textContent = t.sending; msg.textContent = ""; msg.className = "join-msg";
    try {
      const r = await fetch(REGISTER_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, lang, website: form.website.value }) });
      if (!r.ok) throw new Error(r.status);
      form.innerHTML = `<p class="join-done">${svg("check")}<span>${t.thanks}</span></p>`;
    } catch {
      msg.textContent = t.failed; msg.className = "join-msg err"; send.disabled = false; send.textContent = t.send;
    }
  });
  // In-app links ("#/fav", "#/read/…") stay in this page. With <base href="/"> the browser would resolve
  // them to "/#/…" and load the page again (through the landing page's redirect), which would end the
  // listening and lose the player; so they only change the hash here.
  document.addEventListener("click", ev => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a || (a.target && a.target !== "_self")) return;
    ev.preventDefault();
    const h = a.getAttribute("href");
    if (location.hash !== h && !(h === "#/" && !location.hash)) location.hash = h;
  });
  window.addEventListener("hashchange", route);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    syncNow();
    if (!location.hash || location.hash === "#/") route();   // "Now" follows the clock
  });

  // ───────────── Boot ─────────────
  applyLang(); applyPrefs();
  app.innerHTML = `<div class="loading">…</div>`;
  fetch("data/azkar.json?v=2026-11-01b") /* bump when the data changes: browsers cache data/ for a day */.then(r => r.json()).then(d => {
    data = d;
    index = { chapters: new Map(d.chapters.map(c => [c.id, c])), items: new Map() };
    const add = (z, key, title) => index.items.set(z.id, { z, key, title });
    d.morning.forEach(z => add(z, "morning", () => s().morning));
    d.evening.forEach(z => add(z, "evening", () => s().evening));
    d.chapters.forEach(c => c.items.forEach(z => add(z, `c${c.id}`, () => chapterTitle(c))));
    route();
    syncNow();
  }).catch(() => { app.innerHTML = `<div class="loading">Could not load azkar.</div>`; });
})();
