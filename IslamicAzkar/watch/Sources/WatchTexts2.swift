import Foundation

/// Texts of the tasbih and sync screens.
struct TasbihTexts {
    let tasbih, choose, target, unlimited, reset, todayAll, sync, syncIntro, syncOn, enterCode, link, linking,
        syncNow, lastSync, stopSync, linkFailed, fromPhone: String
    let rounds: (Int) -> String

    static func of(_ lang: Lang) -> TasbihTexts {
        switch lang {
        case .ar: return TasbihTexts(
            tasbih: "المسبحة", choose: "اختر الذكر", target: "العدد", unlimited: "بلا حدّ", reset: "تصفير",
            todayAll: "اليوم على كل أجهزتك", sync: "المزامنة",
            syncIntro: "اربط الساعة بحسابك لتظهر أذكارك وتسبيحك على الآيفون والآيباد والماك والموقع.",
            syncOn: "الساعة مرتبطة", enterCode: "رمز المزامنة", link: "اربط", linking: "جارٍ الربط…",
            syncNow: "زامن الآن", lastSync: "آخر مزامنة", stopSync: "إيقاف المزامنة على الساعة",
            linkFailed: "تعذّر الربط. تحقق من الرمز والاتصال.",
            fromPhone: "إن كانت المزامنة مفعّلة في التطبيق على الآيفون، تُربط الساعة تلقائيًا. أو أدخل الرمز من الإعدادات ← المزامنة في أي جهاز.",
            rounds: { "الدورة \(Lang.ar.num($0))" })
        case .en: return TasbihTexts(
            tasbih: "Tasbih", choose: "Choose a dhikr", target: "Count", unlimited: "Unlimited", reset: "Reset",
            todayAll: "Today, on all your devices", sync: "Sync",
            syncIntro: "Link your watch so your azkar and tasbih show on your iPhone, iPad, Mac and the website.",
            syncOn: "Watch linked", enterCode: "Sync code", link: "Link", linking: "Linking…",
            syncNow: "Sync now", lastSync: "Last synced", stopSync: "Stop syncing on the watch",
            linkFailed: "Couldn't link. Check the code and the connection.",
            fromPhone: "If sync is on in the iPhone app, the watch links by itself. Or enter the code from Settings → Sync on any device.",
            rounds: { "Round \($0)" })
        case .fr: return TasbihTexts(
            tasbih: "Chapelet", choose: "Choisir un dhikr", target: "Nombre", unlimited: "Sans limite", reset: "Remettre à zéro",
            todayAll: "Aujourd'hui, sur tous vos appareils", sync: "Synchronisation",
            syncIntro: "Reliez votre montre pour retrouver vos adhkar et votre chapelet sur iPhone, iPad, Mac et le site.",
            syncOn: "Montre reliée", enterCode: "Code de synchronisation", link: "Relier", linking: "Liaison…",
            syncNow: "Synchroniser", lastSync: "Dernière synchronisation", stopSync: "Arrêter la synchronisation sur la montre",
            linkFailed: "Liaison impossible. Vérifiez le code et la connexion.",
            fromPhone: "Si la synchronisation est activée dans l'app sur l'iPhone, la montre se relie seule. Sinon, entrez le code de Réglages → Synchronisation sur un appareil.",
            rounds: { "Tour \($0)" })
        }
    }
}
