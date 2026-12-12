import SwiftUI
import WidgetKit

/// Watch-face complications: the next prayer, today's prayer times, the azkar of the moment, the tasbih
/// and the Hijri date. They read what the app shares through the keychain (WatchSettings) and draw it
/// with the views in Common/Faces.swift; a tap opens the matching page of the app.
@main
struct IslamicAzkarComplications: WidgetBundle {
    var body: some Widget {
        Face(kind: .nextPrayer, families: [.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline])
        Face(kind: .prayerTimes, families: [.accessoryRectangular])
        Face(kind: .azkar, families: [.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline])
        Face(kind: .tasbih, families: [.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline])
        Face(kind: .hijri, families: [.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline])
    }
}

struct Face: Widget {
    let kind: FaceKind
    let families: [WidgetFamily]

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind.rawValue, provider: FaceProvider()) { entry in
            FaceEntryView(kind: kind, entry: entry)
        }
        .configurationDisplayName(name)
        .description(name)
        .supportedFamilies(families)
    }

    /// In the language chosen in the app (the face editor lists them by these names).
    private var name: String {
        let t = FaceTexts.of(Lang(rawValue: (WatchSettings.load() ?? WatchSettings()).lang) ?? .ar)
        switch kind {
        case .nextPrayer: return t.nextPrayer
        case .prayerTimes: return t.prayerTimes
        case .azkar: return t.azkar
        case .tasbih: return t.tasbih
        case .hijri: return t.hijri
        }
    }
}

struct FaceEntry: TimelineEntry {
    let date: Date
    let settings: WatchSettings
}

struct FaceEntryView: View {
    @Environment(\.widgetFamily) private var family
    let kind: FaceKind
    let entry: FaceEntry

    var body: some View {
        FaceView(kind: kind, family: family, data: FaceData(entry.settings, at: entry.date))
            .widgetURL(kind.url)
            .containerBackground(.clear, for: .widget)
    }
}

struct FaceProvider: TimelineProvider {
    private var settings: WatchSettings { WatchSettings.load() ?? WatchSettings() }

    func placeholder(in context: Context) -> FaceEntry { FaceEntry(date: .now, settings: settings) }

    func getSnapshot(in context: Context, completion: @escaping (FaceEntry) -> Void) {
        completion(FaceEntry(date: .now, settings: settings))
    }

    /// An entry now, at each prayer time of the next day (the next prayer and the azkar of the moment
    /// change then) and at midnight (the Hijri date, today's azkar and tasbih start again).
    func getTimeline(in context: Context, completion: @escaping (Timeline<FaceEntry>) -> Void) {
        let w = settings, now = Date.now
        var dates: [Date] = [now]
        if let place = w.place {
            let m = CalcMethod(rawValue: w.method) ?? .dubai
            for day in [now, now.addingTimeInterval(86_400)] {
                dates += Prayers.times(place, day: day, method: m, hanafi: w.hanafi).map { $0.addingTimeInterval(1) }
            }
        }
        if let midnight = Calendar.current.nextDate(after: now, matching: DateComponents(hour: 0, minute: 0, second: 5),
                                                     matchingPolicy: .nextTime) {
            dates.append(midnight)
        }
        let end = now.addingTimeInterval(86_400)
        let entries = Set(dates.filter { $0 >= now && $0 <= end }).sorted().map { FaceEntry(date: $0, settings: w) }
        completion(Timeline(entries: entries, policy: .after(entries.last?.date ?? end)))
    }
}
