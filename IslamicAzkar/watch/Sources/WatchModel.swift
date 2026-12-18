import CoreLocation
import SwiftUI
import UserNotifications
import WatchKit
import WidgetKit

/// Settings and state, in the shared keys (place, method, Hanafi Asr, language) so the complications
/// see the same values, plus the watch's own reminder settings.
@Observable
final class WatchModel {
    @ObservationIgnored private let d = SharedStore.defaults

    var lang: Lang { didSet { d.set(lang.rawValue, forKey: SharedStore.Key.lang); changed() } }
    var place: Place? { didSet { if let place { place.write(d) } else { Place.clear(d) }; changed() } }
    var method: Int { didSet { d.set(method, forKey: SharedStore.Key.method); changed() } }
    var hanafi: Bool { didSet { d.set(hanafi, forKey: SharedStore.Key.asrHanafi); changed() } }

    // Reminders: the azkar after a prayer, and an alert at each prayer.
    var morningOn: Bool { didSet { d.set(morningOn, forKey: Keys.morningOn); rescheduleSoon() } }
    var morningAfter: Int { didSet { d.set(morningAfter, forKey: Keys.morningAfter); rescheduleSoon() } }
    var eveningOn: Bool { didSet { d.set(eveningOn, forKey: Keys.eveningOn); rescheduleSoon() } }
    var eveningAfter: Int { didSet { d.set(eveningAfter, forKey: Keys.eveningAfter); rescheduleSoon() } }
    var sleepOn: Bool { didSet { d.set(sleepOn, forKey: Keys.sleepOn); rescheduleSoon() } }
    var sleepAfter: Int { didSet { d.set(sleepAfter, forKey: Keys.sleepAfter); rescheduleSoon() } }
    var prayerAlerts: Bool { didSet { d.set(prayerAlerts, forKey: Keys.prayerAlerts); rescheduleSoon() } }

    // Tasbih: the dhikr (TasbihPhrases), the count of a round (0 = unlimited) and the current count.
    var tasbihPhrase: Int { didSet { d.set(tasbihPhrase, forKey: Keys.tasbihPhrase); shareSoon() } }
    var tasbihTarget: Int { didSet { d.set(tasbihTarget, forKey: Keys.tasbihTarget); if oldValue != tasbihTarget { tasbihCount = 0 } } }
    var tasbihCount: Int { didSet { d.set(tasbihCount, forKey: Keys.tasbihCount) } }

    // Sync with the person's other devices (AzkarSync, the same as in the other apps).
    var syncCode: String? = AzkarSync.code
    var lastSync: Date? = AzkarSync.lastSync
    var linking = false
    var linkFailed = false

    /// The page shown (Now, Today, Azkar, Tasbih, Settings) and the reading opened, if any.
    var page = 0
    var path: [Reading] = []
    /// Bumped when a reading is completed, so the lists refresh.
    var historyVersion = 0
    var locating = false
    var locationFailed = false

    var s: L10n { L10n.of(lang) }
    var m: More { More.of(lang) }
    var t: WatchTexts { WatchTexts.of(lang) }
    var tt: TasbihTexts { TasbihTexts.of(lang) }
    var calcMethod: CalcMethod { CalcMethod(rawValue: method) ?? .dubai }

    enum Keys {
        // "_v2": the watch's own morning and evening reminders now start off, because the iPhone's reminders
        // (at the times chosen there) already show on the watch; the old defaults sent each one twice.
        static let morningOn = "watch_morning_on_v2", morningAfter = "watch_morning_after"
        static let eveningOn = "watch_evening_on_v2", eveningAfter = "watch_evening_after"
        static let sleepOn = "watch_sleep_on", sleepAfter = "watch_sleep_after"
        static let prayerAlerts = "watch_prayer_alerts"
        static let tasbihPhrase = "watch_tasbih_phrase", tasbihTarget = "watch_tasbih_target", tasbihCount = "watch_tasbih_count"
        /// A code the person stopped syncing on the watch: not linked again from the iPhone.
        static let syncDeclined = "watch_sync_declined"
    }

    @ObservationIgnored private lazy var locator = Locator { [weak self] result in self?.located(result) }

    init() {
        let d = SharedStore.defaults
        func bool(_ k: String, _ def: Bool) -> Bool { d.object(forKey: k) == nil ? def : d.bool(forKey: k) }
        func int(_ k: String, _ def: Int) -> Int { d.object(forKey: k) == nil ? def : d.integer(forKey: k) }
        lang = SharedStore.lang
        place = SharedStore.place
        method = d.object(forKey: SharedStore.Key.method) == nil ? CalcMethod.dubai.rawValue : d.integer(forKey: SharedStore.Key.method)
        hanafi = d.bool(forKey: SharedStore.Key.asrHanafi)
        morningOn = bool(Keys.morningOn, false); morningAfter = int(Keys.morningAfter, 20)
        eveningOn = bool(Keys.eveningOn, false); eveningAfter = int(Keys.eveningAfter, 20)
        sleepOn = bool(Keys.sleepOn, false); sleepAfter = int(Keys.sleepAfter, 60)
        prayerAlerts = bool(Keys.prayerAlerts, false)
        tasbihPhrase = min(max(int(Keys.tasbihPhrase, 0), 0), TasbihPhrases.ar.count - 1)
        tasbihTarget = int(Keys.tasbihTarget, 33)
        tasbihCount = int(Keys.tasbihCount, 0)
        applyCI()
        changed()   // the complications' copy of the settings
        NotificationCenter.default.addObserver(forName: AzkarSync.changed, object: nil, queue: .main) { [weak self] _ in
            self?.syncChanged()
        }
    }

    // MARK: Prayer times

    /// Today's six times and the next prayer, with the place and method chosen here.
    func times(_ day: Date = .now) -> [Date]? {
        guard let place else { return nil }
        return Prayers.times(place, day: day, method: calcMethod, hanafi: hanafi)
    }

    func next(_ now: Date = .now) -> (index: Int, time: Date)? {
        guard let place, let t = times(now) else { return nil }
        for i in 0...5 where i != Prayers.sunrise && t[i] > now { return (i, t[i]) }
        let tomorrow = Prayers.times(place, day: now.addingTimeInterval(86_400), method: calcMethod, hanafi: hanafi)
        return (Prayers.fajr, tomorrow[Prayers.fajr])
    }

    func clock(_ date: Date) -> String {
        guard let place else { return "" }
        return Prayers.clock(date, place, lang)
    }

    // MARK: Location

    func useLocation() {
        locating = true; locationFailed = false
        locator.request()
    }

    private func located(_ result: Place?) {
        locating = false
        if let result { place = result } else { locationFailed = true }
    }

    // MARK: Azkar

    func completed(_ r: Reading) {
        AzkarHistory.markReading(r.key)
        historyVersion += 1
        share()
        WKInterfaceDevice.current().play(.success)
        // Today's reminder for this reading is no longer needed.
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [Reminders.id(r, day: .now)])
    }

    func doneToday(_ r: Reading) -> Bool {
        _ = historyVersion
        return AzkarHistory.day(.now).readings.contains(r.key)
    }

    func open(_ r: Reading) { page = 2; path = [r] }

    // MARK: Tasbih

    /// One more: a light tap each time, a stronger one at the end of each round.
    func count() {
        tasbihCount += 1
        TasbihHistory.add()
        historyVersion += 1
        shareSoon()
        WatchSync.shared.sendTasbih()   // to the iPhone at once (the newest replaces the last)
        let round = tasbihTarget > 0 && tasbihCount % tasbihTarget == 0
        WKInterfaceDevice.current().play(round ? .success : .click)
    }

    func choose(_ phrase: Int) {
        if phrase != tasbihPhrase { tasbihCount = 0 }
        tasbihPhrase = phrase
    }

    var tasbihToday: Int { _ = historyVersion; return TasbihHistory.today }

    // MARK: Sync

    func link(_ typed: String) {
        linking = true; linkFailed = false
        Task { @MainActor in
            do {
                try await AzkarSync.link(typed)
                d.removeObject(forKey: Keys.syncDeclined)
            } catch { linkFailed = true }
            linking = false
            syncChanged()
        }
    }

    func syncNow() { Task { @MainActor in await AzkarSync.syncNow(); syncChanged() } }

    func stopSync() {
        if let c = AzkarSync.code { d.set(c, forKey: Keys.syncDeclined) }
        AzkarSync.stop()
    }

    private func syncChanged() {
        syncCode = AzkarSync.code
        lastSync = AzkarSync.lastSync
        historyVersion += 1
        share()
        rescheduleSoon()   // today's reminders skip the azkar already read on another device
    }

    // MARK: Changes

    private func changed() {
        share()
        rescheduleSoon()
    }

    /// What the complications show, through the keychain (WatchSettings): the settings, and today's
    /// azkar and tasbih.
    func share(reload: Bool = true) {
        var w = WatchSettings()
        if let place { w.nameAr = place.nameAr; w.name = place.name; w.lat = place.lat; w.lng = place.lng; w.tz = place.tz; w.hasPlace = true }
        w.method = method; w.hanafi = hanafi; w.lang = lang.rawValue
        w.day = AzkarHistory.dayKey(.now)
        w.done = AzkarHistory.day(.now).readings
        w.streaks = Dictionary(uniqueKeysWithValues: [Reading.morning, .evening, .chapter(28)].map { ($0.key, AzkarHistory.streak($0.key)) })
        w.tasbihToday = TasbihHistory.today
        w.tasbihPhrase = tasbihPhrase
        guard w != WatchSettings.load() else { return }
        w.save()
        if reload { WidgetCenter.shared.reloadAllTimelines() }
    }

    /// While counting, the tasbih complication is updated once the counting pauses.
    @ObservationIgnored private var sharePending: Task<Void, Never>?
    private func shareSoon() {
        sharePending?.cancel()
        sharePending = Task { @MainActor [weak self] in
            try? await Task.sleep(for: .seconds(3))
            guard let self, !Task.isCancelled else { return }
            share()
        }
    }

    /// A complication was tapped: islamicazkar://watch/now|azkar|tasbih.
    func handle(_ url: URL) {
        guard url.scheme == "islamicazkar", url.host == "watch" else { return }
        path = []
        switch url.lastPathComponent {
        case "tasbih": page = 3
        case "azkar":
            let now = Date.now, t = times(now)
            let r: Reading = t.map { now < $0[Prayers.fajr] || now >= $0[Prayers.isha] ? .chapter(28) : now < $0[3] ? .morning : .evening } ?? .morning
            if doneToday(r) { page = 2 } else { open(r) }
        default: page = 0
        }
    }

    @ObservationIgnored private var pending: Task<Void, Never>?
    private func rescheduleSoon() {
        pending?.cancel()
        pending = Task { @MainActor [weak self] in
            try? await Task.sleep(for: .seconds(1))
            guard let self, !Task.isCancelled else { return }
            await Reminders.schedule(self)
        }
    }

    /// CI screenshots: `-ciScreen now|times|azkar|azkarplay|reader|done|tasbih|settings -ciLang ar|en|fr`.
    private func applyCI() {
        let args = UserDefaults.standard
        guard let screen = args.string(forKey: "ciScreen") else { return }
        if let l = args.string(forKey: "ciLang").flatMap(Lang.init(rawValue:)) { lang = l }
        place = Cities.all.first { $0.name == "Dubai" } ?? Cities.all[0]
        method = CalcMethod.dubai.rawValue
        switch screen {
        case "times": page = 1
        case "azkar", "azkarplay":
            page = 2
            if screen == "azkarplay" { AzkarSpeaker.shared.preview(AzkarData.shared.morning, at: 4, source: "morning") }
            for i in 0..<6 { AzkarHistory.markReading("morning", at: Date(timeIntervalSinceNow: Double(-i) * 86_400)) }
        case "reader", "done", "listen": page = 2; path = [.morning]
        case "tasbih": page = 3; tasbihCount = 21; tasbihPhrase = 0
        case "settings": page = 4
        case "downloads": page = 4; ReadingDownloads.shared.preview()
        default: page = 0
        }
    }
}

/// The watch's location, once, for prayer times (named after the nearest town when possible).
final class Locator: NSObject, CLLocationManagerDelegate {
    private let manager = CLLocationManager()
    private let done: (Place?) -> Void

    init(done: @escaping (Place?) -> Void) {
        self.done = done
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyKilometer
    }

    func request() {
        switch manager.authorizationStatus {
        case .notDetermined: manager.requestWhenInUseAuthorization()
        case .denied, .restricted: done(nil)
        default: manager.requestLocation()
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        switch manager.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways: manager.requestLocation()
        case .denied, .restricted: done(nil)
        default: break
        }
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let loc = locations.last else { return }
        let lat = (loc.coordinate.latitude * 10_000).rounded() / 10_000
        let lng = (loc.coordinate.longitude * 10_000).rounded() / 10_000
        CLGeocoder().reverseGeocodeLocation(loc) { [done] marks, _ in
            let town = marks?.first?.locality ?? ""
            let tz = marks?.first?.timeZone?.identifier ?? TimeZone.current.identifier
            DispatchQueue.main.async {
                done(Place(nameAr: town.isEmpty ? "موقعي" : town, name: town.isEmpty ? "My location" : town, lat: lat, lng: lng, tz: tz))
            }
        }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        DispatchQueue.main.async { [done] in done(nil) }
    }
}

/// Reminders, scheduled a week ahead from the prayer times (watchOS keeps up to 64): the morning
/// azkar after Fajr, the evening azkar after Asr, before sleep after Isha, and an alert at each
/// prayer. Rescheduled when the app opens, when a setting changes and in a daily background refresh.
enum Reminders {
    static func id(_ r: Reading, day: Date) -> String { "azkar.\(r.key).\(AzkarHistory.dayKey(day))" }

    @MainActor
    static func schedule(_ model: WatchModel) async {
        let center = UNUserNotificationCenter.current()
        let anyOn = model.morningOn || model.eveningOn || model.sleepOn || model.prayerAlerts
        center.removeAllPendingNotificationRequests()
        // Asked once a place is set (the reminders need the prayer times); never in CI screenshots.
        guard anyOn, model.place != nil, UserDefaults.standard.string(forKey: "ciScreen") == nil else { return }
        _ = try? await center.requestAuthorization(options: [.alert, .sound])
        let s = model.s, m = model.m, t = model.t, now = Date.now
        for dayOffset in 0..<7 {
            let day = Calendar.current.date(byAdding: .day, value: dayOffset, to: now) ?? now
            guard let times = model.times(day) else { continue }
            var items: [(String, Date, String, String, String?)] = []
            if model.prayerAlerts {
                for i in [0, 2, 3, 4, 5] {
                    items.append(("prayer.\(AzkarHistory.dayKey(day)).\(i)", times[i], m.prayers[i], t.prayerTime(m.prayers[i]), nil))
                }
            }
            let readings: [(Bool, Reading, Int, Int, String, String)] = [
                (model.morningOn, .morning, Prayers.fajr, model.morningAfter, s.notifMorningTitle, s.notifMorningBody),
                (model.eveningOn, .evening, 3, model.eveningAfter, s.notifEveningTitle, s.notifEveningBody),
                (model.sleepOn, .chapter(28), Prayers.isha, model.sleepAfter, s.sleepAzkar, s.notifGeneralTitle),
            ]
            for (on, r, prayer, after, title, body) in readings where on {
                if dayOffset == 0 && AzkarHistory.day(now).readings.contains(r.key) { continue }
                items.append((id(r, day: day), times[prayer].addingTimeInterval(Double(after) * 60), title, body, r.key))
            }
            for (identifier, date, title, body, reading) in items where date > now {
                let content = UNMutableNotificationContent()
                content.title = title
                content.body = body
                content.sound = .default
                if let reading { content.userInfo = ["reading": reading] }
                let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
                let request = UNNotificationRequest(identifier: identifier, content: content,
                                                    trigger: UNCalendarNotificationTrigger(dateMatching: comps, repeats: false))
                try? await center.add(request)
            }
        }
    }
}
