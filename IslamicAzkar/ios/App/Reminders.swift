import Foundation
import UserNotifications
#if os(iOS)
import BackgroundTasks
#endif

/// Local notifications: daily morning / evening reminders and dhikr reminders through the day.
enum Reminders {
    private static let morningID = "azkar.morning"
    private static let eveningID = "azkar.evening"
    private static let generalPrefix = "azkar.general."

    /// Asks for permission the first time a reminder is switched on.
    static func requestPermission() async -> Bool {
        (try? await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound, .badge])) ?? false
    }

    static func reschedule(_ m: AppModel) {
        let center = UNUserNotificationCenter.current()
        let s = m.s
        let lang = m.lang
        let morning = (m.morningOn, m.morningAt)
        let evening = (m.eveningOn, m.eveningAt)
        let general = (m.generalOn, m.generalEvery, m.generalFrom, m.generalTo)
        // iOS keeps 64 pending notifications: the prayers get what the daily reminders leave.
        let slots = general.0 ? min(48, max(0, max(general.3, general.2) - general.2) / (max(1, general.1) * 60) + 1) : 0
        let prayers = m.prayerAlerts ? prayerAlerts(m, limit: min(50, 62 - slots)) : []

        center.getPendingNotificationRequests { pending in
            center.removePendingNotificationRequests(withIdentifiers: pending.map(\.identifier).filter { $0.hasPrefix("azkar.") })

            if morning.0 {
                add(center, id: morningID, at: morning.1, title: s.notifMorningTitle, body: s.notifMorningBody,
                    link: DeepLink.url(.morning))
            }
            if evening.0 {
                add(center, id: eveningID, at: evening.1, title: s.notifEveningTitle, body: s.notifEveningBody,
                    link: DeepLink.url(.evening))
            }
            if general.0 {
                // One repeating request per slot; each slot gets its own dhikr (refreshed whenever the app opens).
                let pool = AzkarData.shared.shortAzkar.shuffled()
                var slot = general.2
                var i = 0
                let end = max(general.3, general.2)
                while slot <= end && i < 48 {
                    let z = pool[i % pool.count]
                    let meaning = z.meaning(lang)
                    add(center, id: generalPrefix + "\(slot)", at: slot, title: s.notifGeneralTitle,
                        body: meaning.isEmpty ? z.ar : "\(z.ar)\n\(meaning)",
                        link: DeepLink.url(AzkarData.shared.reading(ofZikr: z.id) ?? .morning, focus: z.id))
                    slot += general.1 * 60
                    i += 1
                }
            }
            for p in prayers {
                let content = UNMutableNotificationContent()
                content.title = p.title
                content.body = p.body
                content.sound = .default
                content.threadIdentifier = "prayer"
                let wait = p.at.timeIntervalSinceNow   // an exact moment, right in any time zone
                guard wait > 1 else { continue }
                center.add(UNNotificationRequest(identifier: p.id, content: content,
                                                 trigger: UNTimeIntervalNotificationTrigger(timeInterval: wait, repeats: false)))
            }
        }
    }

    struct PrayerAlert { let id: String, at: Date, title: String, body: String }

    /// The coming prayers (sunrise excluded), at most `limit`. In Ramadan the Maghrib alert is the iftar's.
    static func prayerAlerts(_ m: AppModel, limit: Int, now: Date = .now) -> [PrayerAlert] {
        guard let place = m.place, limit > 0 else { return [] }
        let t = RamadanTexts.of(m.lang), names = m.m.prayers
        var out: [PrayerAlert] = []
        var offset = 0
        while out.count < limit && offset <= limit / 5 + 1 {
            let day = now.addingTimeInterval(Double(offset) * 86_400)
            let times = Prayers.times(place, day: day)
            for i in [0, 2, 3, 4, 5] where times[i] > now && out.count < limit {
                let iftar = i == 4 && Ramadan.isRamadan(day, offset: m.hijriOffset)
                out.append(PrayerAlert(id: "azkar.prayer.\(Int(times[i].timeIntervalSince1970))", at: times[i],
                                       title: iftar ? "\(names[i]) · \(t.iftar)" : names[i],
                                       body: iftar ? t.iftarBody : t.prayerTime(names[i])))
            }
            offset += 1
        }
        // The last one says how to keep them coming, in case the background refresh never ran.
        if let last = out.popLast() {
            out.append(PrayerAlert(id: last.id, at: last.at, title: last.title, body: last.body + "\n" + t.keepAlive))
        }
        return out
    }

    #if os(iOS)
    static let refreshID = "com.koussa.IslamicAzkar.prayers"

    /// Asks iOS to wake the app in a day or so, to schedule the following days' alerts.
    static func requestRefresh() {
        let r = BGAppRefreshTaskRequest(identifier: refreshID)
        r.earliestBeginDate = .now.addingTimeInterval(20 * 3600)
        try? BGTaskScheduler.shared.submit(r)
    }
    #endif

    private static func add(_ center: UNUserNotificationCenter, id: String, at minutes: Int, title: String, body: String, link: URL) {
        let content = UNMutableNotificationContent()
        content.title = title
        content.body = body
        content.sound = .default
        content.userInfo = ["link": link.absoluteString]
        content.threadIdentifier = "azkar"
        var when = DateComponents()
        when.hour = minutes / 60
        when.minute = minutes % 60
        let trigger = UNCalendarNotificationTrigger(dateMatching: when, repeats: true)
        center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
    }
}
