import SwiftUI
import WidgetKit

/// Watch-face complications: the next prayer, today's prayer times, the azkar of the moment, the tasbih
/// and the Hijri date. They read what the app shares through the keychain (WatchSettings) and draw it
/// with the views in Common/Faces.swift; a tap opens the matching page of the app.
@main
struct IslamicAzkarComplications: WidgetBundle {
    var body: some Widget {
        NextPrayerWidget()
        PrayerTimesWidget()
        AzkarWidget()
        TasbihWidget()
        HijriWidget()
    }
}

private let allFamilies: [WidgetFamily] = [.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline]

struct NextPrayerWidget: Widget { var body: some WidgetConfiguration { face(.nextPrayer, allFamilies) } }
struct PrayerTimesWidget: Widget { var body: some WidgetConfiguration { face(.prayerTimes, [.accessoryRectangular]) } }
struct AzkarWidget: Widget { var body: some WidgetConfiguration { face(.azkar, allFamilies) } }
struct TasbihWidget: Widget { var body: some WidgetConfiguration { face(.tasbih, allFamilies) } }
struct HijriWidget: Widget { var body: some WidgetConfiguration { face(.hijri, allFamilies) } }

/// One complication kind, named in the language chosen in the app (the face editor lists them so).
private func face(_ kind: FaceKind, _ families: [WidgetFamily]) -> some WidgetConfiguration {
    let t = FaceTexts.of(Lang(rawValue: (WatchSettings.load() ?? WatchSettings()).lang) ?? .ar)
    let name: String = switch kind {
    case .nextPrayer: t.nextPrayer
    case .prayerTimes: t.prayerTimes
    case .azkar: t.azkar
    case .tasbih: t.tasbih
    case .hijri: t.hijri
    }
    return StaticConfiguration(kind: kind.rawValue, provider: FaceProvider()) { entry in
        FaceEntryView(kind: kind, entry: entry)
    }
    .configurationDisplayName(name)
    .description(name)
    .supportedFamilies(families)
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

    /// An entry now, at each prayer time of the next day and 15 minutes before it (the next prayer and the azkar of the moment
    /// change then) and at midnight (the Hijri date, today's azkar and tasbih start again).
    func getTimeline(in context: Context, completion: @escaping (Timeline<FaceEntry>) -> Void) {
        let w = settings, now = Date.now
        var dates: [Date] = [now]
        if let place = w.place {
            let m = CalcMethod(rawValue: w.method) ?? .dubai
            for day in [now, now.addingTimeInterval(86_400)] {
                let t = Prayers.times(place, day: day, method: m, hanafi: w.hanafi)
                dates += t.map { $0.addingTimeInterval(1) }
                // 15 minutes before each prayer the prayer corner turns coral.
                dates += t.map { $0.addingTimeInterval(-15 * 60) }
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
