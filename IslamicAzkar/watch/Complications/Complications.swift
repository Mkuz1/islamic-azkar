import SwiftUI
import WidgetKit

/// Watch face complications: the next prayer and its time (Dubai · Dulook DXB by default), with the
/// place and method chosen in the app (shared through the App Group).
@main
struct IslamicAzkarComplications: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "NextPrayer", provider: PrayerProvider()) { entry in
            NextPrayerView(entry: entry).containerBackground(.clear, for: .widget)
        }
        .configurationDisplayName("Islamic Azkar")
        .description("The next prayer and its time.")
        .supportedFamilies([.accessoryCircular, .accessoryCorner, .accessoryRectangular, .accessoryInline])
    }
}

struct PrayerEntry: TimelineEntry {
    let date: Date
    /// Nil until a place is chosen in the app.
    let next: (index: Int, time: Date, previous: Date)?
    let lang: Lang
    let names: [String]
    let place: Place?

    func clock(_ d: Date) -> String { place.map { Prayers.clock(d, $0, lang) } ?? "" }
}

struct PrayerProvider: TimelineProvider {
    private func method() -> CalcMethod {
        let d = SharedStore.defaults
        return d.object(forKey: SharedStore.Key.method) == nil ? .dubai : (CalcMethod(rawValue: d.integer(forKey: SharedStore.Key.method)) ?? .dubai)
    }

    func entry(at date: Date) -> PrayerEntry {
        let lang = SharedStore.lang, names = More.of(lang).prayers
        guard let place = SharedStore.place else { return PrayerEntry(date: date, next: nil, lang: lang, names: names, place: nil) }
        let hanafi = SharedStore.defaults.bool(forKey: SharedStore.Key.asrHanafi), m = method()
        let today = Prayers.times(place, day: date, method: m, hanafi: hanafi)
        let yesterday = Prayers.times(place, day: date.addingTimeInterval(-86_400), method: m, hanafi: hanafi)
        let tomorrow = Prayers.times(place, day: date.addingTimeInterval(86_400), method: m, hanafi: hanafi)
        let all = (yesterday.enumerated().map { ($0.offset, $0.element) } + today.enumerated().map { ($0.offset, $0.element) }
                   + tomorrow.enumerated().map { ($0.offset, $0.element) }).filter { $0.0 != Prayers.sunrise }
        let nextIdx = all.firstIndex { $0.1 > date } ?? (all.count - 1)
        let prev = nextIdx > 0 ? all[nextIdx - 1].1 : date
        return PrayerEntry(date: date, next: (all[nextIdx].0, all[nextIdx].1, prev), lang: lang, names: names, place: place)
    }

    func placeholder(in context: Context) -> PrayerEntry { entry(at: .now) }

    func getSnapshot(in context: Context, completion: @escaping (PrayerEntry) -> Void) { completion(entry(at: .now)) }

    /// An entry now and at each prayer for the next day, then a refresh.
    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerEntry>) -> Void) {
        var entries = [entry(at: .now)]
        var date = Date.now
        for _ in 0..<6 {
            guard let next = entries.last?.next?.time, next > date else { break }
            date = next.addingTimeInterval(1)
            entries.append(entry(at: date))
        }
        completion(Timeline(entries: entries, policy: .after(date)))
    }
}

struct NextPrayerView: View {
    @Environment(\.widgetFamily) private var family
    let entry: PrayerEntry

    var body: some View {
        if let n = entry.next {
            let name = entry.names[n.index], time = entry.clock(n.time)
            switch family {
            case .accessoryInline:
                Text("\(name) \(time)")
            case .accessoryCorner:
                Text(time).font(.system(.body, design: .rounded).monospacedDigit())
                    .widgetLabel { ProgressView(timerInterval: n.previous...n.time, countsDown: true) { Text(name) } }
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 0) {
                    Text(name).font(.headline).widgetAccentable()
                    Text(time).font(.system(.title3, design: .rounded).monospacedDigit().weight(.semibold))
                    Text(timerInterval: entry.date...max(entry.date, n.time), countsDown: true).font(.caption).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            default:   // circular: a ring that fills until the prayer, with its name and time
                ProgressView(timerInterval: n.previous...n.time, countsDown: false) {
                    Text(name)
                } currentValueLabel: {
                    VStack(spacing: 0) {
                        Text(short(name)).font(.system(size: 10, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.6)
                        Text(time).font(.system(size: 11, weight: .bold, design: .rounded).monospacedDigit()).minimumScaleFactor(0.6)
                    }
                }
                .progressViewStyle(.circular)
                .widgetAccentable()
            }
        } else {
            Image(systemName: "location.slash").widgetAccentable()
        }
    }

    private func short(_ name: String) -> String { name.count > 7 ? String(name.prefix(6)) : name }
}
