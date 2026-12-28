import SwiftUI
import UserNotifications
import WidgetKit
#if os(iOS) || os(visionOS)
import UIKit
#endif

enum ThemeMode: String, CaseIterable { case system, light, dark }

enum AppTab: Hashable { case home, favorites, tasbih, record, settings }

/// Navigation destinations inside the Home tab.
enum Route: Hashable {
    case category(String)
    case reader(Reading, focus: Int?)
    case guide(String)
    case history
}

/// App-wide state: preferences (persisted in the shared App Group so widgets agree) and navigation.
@Observable
final class AppModel {
    private let d = SharedStore.defaults

    #if os(iOS) || os(visionOS)
    /// UIKit draws the tab bar (at the top on iPad) and follows the device's language unless told
    /// otherwise: an Arabic iPad showed the English and French tabs in right-to-left order.
    static func applyUIKitDirection(_ lang: Lang) {
        let dir: UISemanticContentAttribute = lang.isRTL ? .forceRightToLeft : .forceLeftToRight
        UIView.appearance().semanticContentAttribute = dir
        UINavigationBar.appearance().semanticContentAttribute = dir
        UITabBar.appearance().semanticContentAttribute = dir
    }
    #endif

    var lang: Lang {
        didSet {
            d.set(lang.rawValue, forKey: SharedStore.Key.lang)
            #if os(macOS)
            if oldValue != lang { homePath = [] }
            #endif
            #if os(iOS) || os(visionOS)
            Self.applyUIKitDirection(lang)
            #endif
            refreshExtensions()
        }
    }
    var theme: ThemeMode { didSet { d.set(theme.rawValue, forKey: "theme") } }
    var textScale: Double { didSet { d.set(textScale, forKey: "text_scale") } }
    var showTranslit: Bool { didSet { d.set(showTranslit, forKey: "translit") } }
    var showMeaning: Bool { didSet { d.set(showMeaning, forKey: "meaning") } }
    var haptics: Bool { didSet { d.set(haptics, forKey: "haptics") } }
    var favorites: Set<Int> { didSet { d.set(Array(favorites), forKey: "favorites") } }

    // Reminders (minutes after midnight).
    var morningOn: Bool { didSet { save("morning_on", morningOn) } }
    var morningAt: Int { didSet { save("morning_at", morningAt) } }
    var eveningOn: Bool { didSet { save("evening_on", eveningOn) } }
    var eveningAt: Int { didSet { save("evening_at", eveningAt) } }
    var generalOn: Bool { didSet { save("general_on", generalOn) } }
    var generalEvery: Int { didSet { save("general_every", generalEvery) } }
    var generalFrom: Int { didSet { save("general_from", generalFrom) } }
    var generalTo: Int { didSet { save("general_to", generalTo) } }
    /// A notification when each prayer begins (iPhone and iPad; needs a place).
    var prayerAlerts: Bool { didSet { save("prayer_alerts", prayerAlerts) } }

    // Tasbih, shared with the interactive widget.
    var tasbihCount: Int { didSet { d.set(tasbihCount, forKey: SharedStore.Key.tasbihCount); reloadTasbihWidget() } }
    var tasbihTarget: Int { didSet { d.set(tasbihTarget, forKey: SharedStore.Key.tasbihTarget); reloadTasbihWidget() } }
    var tasbihPhrase: Int { didSet { d.set(tasbihPhrase, forKey: SharedStore.Key.tasbihPhrase); reloadTasbihWidget() } }
    var tasbihTotal: Int { didSet { d.set(tasbihTotal, forKey: SharedStore.Key.tasbihTotal) } }

    // Widgets, calendar and prayer times (read by the widget extension too).
    var palette: Int { didSet { d.set(palette, forKey: SharedStore.Key.palette); WidgetCenter.shared.reloadAllTimelines() } }
    var script: Int { didSet { d.set(script, forKey: SharedStore.Key.script); WidgetCenter.shared.reloadAllTimelines() } }
    var hijriOffset: Int { didSet { d.set(hijriOffset, forKey: SharedStore.Key.hijriOffset); refreshPrayers() } }
    var place: Place? {
        didSet {
            if let place { place.write(d) } else { Place.clear(d) }
            refreshPrayers()
        }
    }
    var method: Int { didSet { d.set(method, forKey: SharedStore.Key.method); refreshPrayers() } }
    var asrHanafi: Bool { didSet { d.set(asrHanafi, forKey: SharedStore.Key.asrHanafi); refreshPrayers() } }

    // Navigation
    var tab: AppTab = .home
    var homePath: [Route] = []
    /// The Record tab's own stack, and Settings → Widgets (iPhone / iPad).
    var recordPath: [Route] = []
    var showWidgets = false
    /// Split view (iPad, landscape Plus/Max): the reading shown in the detail column.
    var detail: Reading?
    var detailFocus: Int?
    var showDedication = true
    var shareTarget: ShareTarget?
    var toast: String?
    /// A sync code from a link, waiting for the person to confirm (any app or page can open such a link).
    var pendingSync: String?

    /// Today's remaining repetitions by dhikr id, shared by every screen that shows a dhikr (a reading,
    /// Favourites, the ʿUmrah guide), so completing a dhikr in one shows it completed in the others.
    private(set) var progress: [Int: Int] = [:]
    private var progressDay = Calendar.current.startOfDay(for: .now)

    func remaining(_ z: Zikr) -> Int {
        progressDay == Calendar.current.startOfDay(for: .now) ? (progress[z.id] ?? z.repeatCount) : z.repeatCount
    }

    func setRemaining(_ z: Zikr, _ value: Int) {
        let today = Calendar.current.startOfDay(for: .now)
        if progressDay != today { progress = [:]; progressDay = today }
        let new = max(0, min(value, z.repeatCount))
        let finished = new == 0 && remaining(z) != 0
        progress[z.id] = new
        // The Record page: a reading (morning, evening, any chapter of any category) whose every
        // dhikr is now done, wherever it was finished (reader, favourites, ʿUmrah guide).
        if finished, let r = AzkarData.shared.reading(ofZikr: z.id),
           AzkarData.shared.items(r).allSatisfy({ remaining($0) == 0 }) {
            AzkarHistory.markReading(r.key)
        }
    }

    var s: L10n { L10n.of(lang) }
    var m: More { More.of(lang) }

    init() {
        launchTrace("AppModel.init start")
        let d = SharedStore.defaults
        func bool(_ k: String, _ def: Bool) -> Bool { d.object(forKey: k) == nil ? def : d.bool(forKey: k) }
        func int(_ k: String, _ def: Int) -> Int { d.object(forKey: k) == nil ? def : d.integer(forKey: k) }
        let startLang = SharedStore.lang
        lang = startLang
        #if os(iOS) || os(visionOS)
        Self.applyUIKitDirection(startLang)
        #endif
        theme = ThemeMode(rawValue: d.string(forKey: "theme") ?? "") ?? .system
        textScale = d.object(forKey: "text_scale") == nil ? 1 : d.double(forKey: "text_scale")
        showTranslit = bool("translit", true)
        showMeaning = bool("meaning", true)
        haptics = bool("haptics", true)
        favorites = Set((d.array(forKey: "favorites") as? [Int]) ?? [])
        morningOn = bool("morning_on", false); morningAt = int("morning_at", 6 * 60)
        eveningOn = bool("evening_on", false); eveningAt = int("evening_at", 17 * 60)
        generalOn = bool("general_on", false); generalEvery = int("general_every", 3)
        generalFrom = int("general_from", 9 * 60); generalTo = int("general_to", 21 * 60)
        prayerAlerts = bool("prayer_alerts", false)
        tasbihCount = int(SharedStore.Key.tasbihCount, 0)
        tasbihTarget = int(SharedStore.Key.tasbihTarget, 33)
        tasbihPhrase = int(SharedStore.Key.tasbihPhrase, 0)
        tasbihTotal = int(SharedStore.Key.tasbihTotal, 0)
        palette = int(SharedStore.Key.palette, 0)
        script = int(SharedStore.Key.script, 0)
        hijriOffset = int(SharedStore.Key.hijriOffset, 0)
        place = Place.read(d)
        method = int(SharedStore.Key.method, CalcMethod.dubai.rawValue)
        asrHanafi = bool(SharedStore.Key.asrHanafi, false)
        launchTrace("AppModel settings read")
        applyLaunchArguments()
        launchTrace("AppModel.init done")
    }

    /// CI screenshots: `-ciScreen home|reader|celebration|tasbih|widgets|settings|favorites|dedication -ciLang ar -ciDark 1`.
    var ciScreen: String?
    private func applyLaunchArguments() {
        let args = UserDefaults.standard
        guard let screen = args.string(forKey: "ciScreen") else { return }
        ciScreen = screen
        if let l = args.string(forKey: "ciLang").flatMap(Lang.init(rawValue:)) { lang = l }
        theme = args.bool(forKey: "ciDark") ? .dark : .light
        if place == nil { place = Cities.all[3] }
        if favorites.isEmpty { favorites = [AzkarData.shared.morning[1].id, AzkarData.shared.evening[3].id, AzkarData.shared.morning[6].id] }
        if tasbihTotal == 0 { tasbihCount = 21; tasbihTotal = 722; for _ in 0..<39 { TasbihHistory.add() } }
        showDedication = screen == "dedication"
        // Store screenshots: two weeks of azkar in the Record calendar.
        if screen == "record" {   // markReading ignores days already there
            let plan: [[String]] = [["morning", "evening", "c28"], ["morning", "evening"], ["morning", "c28", "c25"],
                                    ["morning", "evening", "c28", "c25"], ["morning", "evening"], ["morning", "evening", "c28"],
                                    ["morning", "c25"], ["morning", "evening"], ["evening", "c28"], ["morning", "evening", "c28"],
                                    ["morning"], ["morning", "evening", "c25"], ["morning", "evening"], ["morning", "evening", "c28"]]
            for (i, keys) in plan.enumerated() {
                let day = Calendar.current.date(byAdding: .day, value: -i, to: .now) ?? .now
                keys.forEach { AzkarHistory.markReading($0, at: day) }
            }
        }
        switch screen {
        case "favorites": tab = .favorites
        case "tasbih": tab = .tasbih
        case "widgets": tab = .settings; showWidgets = true
        case "record": tab = .record
        case "settings": tab = .settings
        case "reader", "celebration", "listen": homePath = [.reader(.morning, focus: nil)]
        case "guide": homePath = [.guide("umrah")]
        case "sunnah": homePath = [.reader(.chapter(134), focus: nil)]
        case "quran": homePath = [.reader(.chapter(137), focus: nil)]
        case "nowplaying":   // Home while the morning azkar play (the player bar on every page)
            tab = .home
            AzkarSpeaker.shared.preview(AzkarData.shared.items(.morning), at: 3, source: "morning",
                                        title: AzkarData.shared.title(.morning, self.s, lang))
        default: tab = .home
        }
        // `-ciTap dedication|home`: 2 s after launch, open the morning azkar the way a tap does
        // (from the dedication screen's button, or from the Home tile).
        if let tap = args.string(forKey: "ciTap") {
            DispatchQueue.main.asyncAfter(deadline: .now() + 2) { [self] in
                launchTrace("ciTap \(tap)")
                if tap == "dedication" {
                    withAnimation(.easeInOut(duration: 0.6)) { self.open(.morning) }
                } else {
                    self.homePath.append(.reader(.morning, focus: nil))
                }
            }
        }
    }

    private func save(_ key: String, _ value: Any) {
        d.set(value, forKey: key)
        Reminders.reschedule(self)
    }

    func toggleFavorite(_ id: Int) {
        if favorites.contains(id) { favorites.remove(id) } else { favorites.insert(id) }
    }

    /// Picks up counts the interactive widget made while the app was in the background.
    func reloadTasbihFromStore() {
        let c = d.integer(forKey: SharedStore.Key.tasbihCount)
        let t = d.integer(forKey: SharedStore.Key.tasbihTotal)
        if c != tasbihCount { tasbihCount = c }
        if t != tasbihTotal { tasbihTotal = t }
    }

    func open(_ reading: Reading, focus: Int? = nil) {
        showDedication = false
        tab = .home
        detail = reading
        detailFocus = focus
        homePath = [.reader(reading, focus: focus)]
    }

    func handle(url: URL) {
        if url == DeepLink.tasbih { showDedication = false; tab = .tasbih; return }
        // A sync QR scanned with the camera: link this device, then show the record.
        if url.scheme == DeepLink.scheme, url.host == "sync" {
            let code = AzkarSync.normalize(url.lastPathComponent)
            guard code.count == 12 else { toast = SyncTexts.of(lang).badCode; return }
            showDedication = false
            pendingSync = code
            return
        }
        if let (r, focus) = DeepLink.parse(url) { open(r, focus: focus) }
    }

    /// Links this device to the code from a sync link, once the person has agreed.
    func confirmSync() {
        guard let code = pendingSync else { return }
        pendingSync = nil
        Task { @MainActor in
            do {
                try await AzkarSync.link(code)
                toast = SyncTexts.of(lang).linked
                #if os(macOS)
                tab = .home; homePath = [.history]
                #else
                tab = .record
                #endif
            } catch { toast = SyncTexts.of(lang).badCode }
        }
    }

    private func reloadTasbihWidget() { WidgetCenter.shared.reloadTimelines(ofKind: "TasbihWidget") }

    /// The place, method or date adjustment changed: widgets and the prayer alerts follow.
    private func refreshPrayers() {
        WidgetCenter.shared.reloadAllTimelines()
        Reminders.reschedule(self)
    }

    private func refreshExtensions() {
        WidgetCenter.shared.reloadAllTimelines()
        Reminders.reschedule(self)
    }
}

struct ShareTarget: Identifiable {
    let zikr: Zikr
    let title: String
    var id: Int { zikr.id }
}

#if os(iOS) || os(visionOS)
/// Routes notification taps into the app.
final class AppDelegate: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    var model: AppModel?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }

    func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse) async {
        guard let link = response.notification.request.content.userInfo["link"] as? String, let url = URL(string: link) else { return }
        await MainActor.run { model?.handle(url: url) }
    }
}
#endif

/// `-ciTrace 1`: prints launch stages to stderr (diagnosing a launch that shows nothing).
func launchTrace(_ stage: String) {
    guard UserDefaults.standard.bool(forKey: "ciTrace") else { return }
    FileHandle.standardError.write(Data("trace: \(stage)\n".utf8))
}

@main
struct IslamicAzkarApp: App {
    #if os(iOS) || os(visionOS)
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var delegate
    #else
    @NSApplicationDelegateAdaptor(MacAppDelegate.self) private var macDelegate
    #endif
    @State private var model = AppModel()
    @Environment(\.scenePhase) private var scenePhase

    init() {
        launchTrace("App.init")
        #if os(macOS)
        // Show reminders as banners even though the app keeps running in the menu bar.
        UNUserNotificationCenter.current().delegate = MacNotifications.shared
        #endif
    }

    var body: some Scene {
        WindowGroup(id: "main") {
            Group {
                if model.showDedication {
                    DedicationView(onContinue: { withAnimation(.easeInOut(duration: 0.6)) { model.showDedication = false } },
                                   onOpen: { r in withAnimation(.easeInOut(duration: 0.6)) { model.open(r) } })
                        .transition(.opacity)
                } else {
                    #if os(macOS)
                    // Rebuilt on a language change so the split view takes the new layout direction
                    // (keeping the old one made the next navigation loop and crash).
                    MacRootView().id(model.lang).transition(.opacity)
                    #else
                    // Rebuilt on a language change, so UIKit's tab bar takes the new direction.
                    RootView().id(model.lang).transition(.opacity)
                    #endif
                }
            }
            .environment(model)
            .environment(\.layoutDirection, model.lang.isRTL ? .rightToLeft : .leftToRight)
            .environment(\.locale, model.lang.locale)
            #if !os(visionOS)
            .preferredColorScheme(model.theme == .light ? .light : model.theme == .dark ? .dark : nil)
            #endif
            .tint(Theme.accent)
            .onOpenURL { model.handle(url: $0) }
            .alert(SyncTexts.of(model.lang).linkAsk,
                   isPresented: Binding(get: { model.pendingSync != nil }, set: { if !$0 { model.pendingSync = nil } })) {
                Button(SyncTexts.of(model.lang).link) { model.confirmSync() }
                Button(model.lang == .ar ? "إلغاء" : model.lang == .fr ? "Annuler" : "Cancel", role: .cancel) { model.pendingSync = nil }
            } message: {
                Text(AzkarSync.display(model.pendingSync ?? "") + "\n\n" + SyncTexts.of(model.lang).linkWarn)
            }
            .onAppear {
                launchTrace("main window appeared")
                #if os(macOS)
                MacCI.start()
                MacNotifications.shared.open = { [model] url in model.handle(url: url) }
                #endif
                #if os(iOS) || os(visionOS)
                delegate.model = model
                #endif
                #if os(iOS)
                WatchLink.shared.start()
                #endif
                Reminders.reschedule(model)
                Task { await AzkarSync.syncNow() }
            }
            .onChange(of: scenePhase) { _, phase in
                if phase == .active {
                    model.reloadTasbihFromStore()
                    if model.prayerAlerts { Reminders.reschedule(model) }   // the next days' prayer alerts
                    Task { await AzkarSync.syncNow() }
                }
                #if os(iOS)
                if phase == .background, model.prayerAlerts { Reminders.requestRefresh() }
                #endif
            }
        }
        #if os(macOS)
        .defaultSize(width: 1100, height: 760)
        #endif
        #if os(iOS)
        // Keeps the prayer alerts coming when the app isn't opened for days.
        .backgroundTask(.appRefresh(Reminders.refreshID)) { [model] in
            await MainActor.run {
                Reminders.reschedule(model)
                Reminders.requestRefresh()
            }
            try? await Task.sleep(for: .seconds(2))   // the notification centre answers asynchronously
        }
        #endif

        #if os(macOS)
        // The menu bar icon stays while the app runs, even with every window closed or minimized:
        // it reminds of the azkar due now and shows today's prayer times (MenuBar.swift in mac/).
        MenuBarExtra {
            MenuBarPanel()
                .environment(model)
                .environment(\.layoutDirection, model.lang.isRTL ? .rightToLeft : .leftToRight)
                .environment(\.locale, model.lang.locale)
                .tint(Theme.accent)
        } label: {
            MenuBarLabel().environment(model)
        }
        .menuBarExtraStyle(.window)
        #endif
    }
}
