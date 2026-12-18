import SwiftUI
import WidgetKit

// The watch-face complications' content, shared by the complications (Complications/) and the app's
// preview gallery (CI screenshots). Everything is drawn from a FaceData: computed from the settings the
// app shares (WatchSettings) for a given moment.

/// The complication kinds, and the link each one opens in the app.
enum FaceKind: String, CaseIterable {
    case nextPrayer = "NextPrayer", prayerTimes = "PrayerTimes", azkar = "Azkar", tasbih = "Tasbih", hijri = "Hijri"

    var url: URL {
        switch self {
        case .nextPrayer, .prayerTimes, .hijri: URL(string: "islamicazkar://watch/now")!
        case .azkar: URL(string: "islamicazkar://watch/azkar")!
        case .tasbih: URL(string: "islamicazkar://watch/tasbih")!
        }
    }
}

struct FaceData {
    let date: Date
    let lang: Lang
    let place: Place?
    /// Today's six times (Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha), when a place is set.
    let times: [Date]
    /// The next prayer (sunrise skipped), and the one before it (for the progress ring).
    let next: (index: Int, time: Date, previous: Date)?
    let hijri: Hijri.HDate
    /// The azkar of the moment and whether it was read today.
    let reading: Reading
    let readingDone: Bool
    let streak: Int
    let tasbihToday: Int
    let tasbihPhrase: Int

    init(_ w: WatchSettings, at date: Date) {
        self.date = date
        lang = Lang(rawValue: w.lang) ?? .ar
        place = w.place
        hijri = Hijri.of(date, offset: 0)
        let today = AzkarHistory.dayKey(date)
        let done = w.day == today ? w.done : []
        tasbihToday = w.day == today ? w.tasbihToday : 0
        tasbihPhrase = min(max(w.tasbihPhrase, 0), TasbihPhrases.ar.count - 1)
        let m = CalcMethod(rawValue: w.method) ?? .dubai
        if let place {
            let t = Prayers.times(place, day: date, method: m, hanafi: w.hanafi)
            let y = Prayers.times(place, day: date.addingTimeInterval(-86_400), method: m, hanafi: w.hanafi)
            let n = Prayers.times(place, day: date.addingTimeInterval(86_400), method: m, hanafi: w.hanafi)
            let all = [y, t, n].flatMap { $0.enumerated().map { ($0.offset, $0.element) } }.filter { $0.0 != Prayers.sunrise }
            let i = all.firstIndex { $0.1 > date } ?? (all.count - 1)
            times = t
            next = (all[i].0, all[i].1, i > 0 ? all[i - 1].1 : date)
            // Morning from Fajr until Asr, evening from Asr until Isha, before sleep after Isha.
            reading = date < t[Prayers.fajr] || date >= t[Prayers.isha] ? .chapter(28) : date < t[3] ? .morning : .evening
        } else {
            times = []; next = nil
            let h = Calendar.current.component(.hour, from: date)
            reading = h < 4 || h >= 20 ? .chapter(28) : h < 15 ? .morning : .evening
        }
        readingDone = done.contains(reading.key)
        streak = w.streaks[reading.key] ?? 0
    }

    var more: More { More.of(lang) }
    var texts: FaceTexts { FaceTexts.of(lang) }
    func clock(_ d: Date) -> String { place.map { Prayers.clock(d, $0, lang) } ?? "--:--" }
    func prayer(_ i: Int) -> String { more.prayers[i] }
    var readingTitle: String {
        switch reading { case .morning: texts.morning; case .evening: texts.evening; default: texts.sleep }
    }
    var readingSymbol: String {
        switch reading { case .morning: "sun.max.fill"; case .evening: "sun.haze.fill"; default: "moon.zzz.fill" }
    }

    /// The prayers' English abbreviations for the corner complication (whatever the app's language).
    static func abbreviation(_ prayer: Int) -> String { ["FJR", "SNR", "DHR", "ASR", "MGB", "ISH"][prayer] }

    /// The reading of the moment in one short word, for the corner complication.
    var readingShort: String {
        switch (reading, lang) {
        case (.morning, .ar): "الصباح"; case (.evening, .ar): "المساء"; case (_, .ar): "النوم"
        case (.morning, .fr): "Matin"; case (.evening, .fr): "Soir"; case (_, .fr): "Nuit"
        case (.morning, _): "Morning"; case (.evening, _): "Evening"; default: "Sleep"
        }
    }

    /// True in the last 15 minutes before the next prayer: the prayer corner turns coral.
    var prayerSoon: Bool { next.map { $0.time.timeIntervalSince(date) <= 15 * 60 } ?? false }

    /// The moon's phase for the Hijri day (the month starts at the new crescent).
    static func moonSymbol(_ day: Int) -> String {
        switch day {
        case ...6: "moonphase.waxing.crescent"; case 7...8: "moonphase.first.quarter"
        case 9...13: "moonphase.waxing.gibbous"; case 14...16: "moonphase.full.moon"
        case 17...21: "moonphase.waning.gibbous"; case 22...23: "moonphase.last.quarter"
        default: "moonphase.waning.crescent"
        }
    }

    /// What a corner complication shows, shared by the real complication and the review mock-up:
    /// an icon and a bold value curved along the corner, and a smaller line (or, for the prayer, the
    /// progress arc toward it) along the screen edge.
    func corner(_ kind: FaceKind) -> CornerSpec? {
        switch kind {
        case .nextPrayer, .prayerTimes:
            guard let n = next else { return nil }
            let c = prayerSoon ? FacePalette.soon : FacePalette.gold
            return CornerSpec(icon: FaceData.symbol(n.index), value: "\(FaceData.abbreviation(n.index)) • \(clock(n.time))",
                              valueColor: c, sub: "", subColor: c, progress: (n.previous, n.time))
        case .hijri:
            return CornerSpec(icon: FaceData.moonSymbol(hijri.day),
                              value: "\(lang.num(hijri.day)) \(Hijri.month(lang, hijri.month))".uppercased(),
                              valueColor: .white, sub: lang.num(hijri.year), subColor: FacePalette.dim, progress: nil)
        case .azkar:
            return CornerSpec(icon: "bubble.left.fill", value: readingShort.uppercased(),
                              valueColor: readingDone ? FacePalette.green : .white,
                              sub: readingDone ? texts.read : texts.notRead,
                              subColor: readingDone ? FacePalette.green : FacePalette.dim, progress: nil)
        case .tasbih:
            return CornerSpec(icon: "circle.dotted", value: lang.num(tasbihToday), valueColor: .white,
                              sub: texts.tasbih.uppercased(), subColor: .white, progress: nil)
        }
    }

    static func symbol(_ prayer: Int) -> String {
        ["sun.horizon.fill", "sunrise.fill", "sun.max.fill", "sun.min.fill", "sunset.fill", "moon.stars.fill"][prayer]
    }
}

/// Short texts for the complications (the prayer, month and reading names come from the shared code).
struct FaceTexts {
    let setPlace, morning, evening, sleep, read, notRead, tasbih, today, nextPrayer, prayerTimes, azkar, hijri: String
    let streak: (Int) -> String
    let short: [String]   // prayer initials for the times grid

    static func of(_ lang: Lang) -> FaceTexts {
        switch lang {
        case .ar: FaceTexts(setPlace: "اختر مدينتك", morning: "أذكار الصباح", evening: "أذكار المساء", sleep: "أذكار النوم",
                            read: "قرأتها", notRead: "لم تُقرأ", tasbih: "تسبيح", today: "اليوم", nextPrayer: "الصلاة القادمة",
                            prayerTimes: "مواقيت الصلاة", azkar: "الأذكار", hijri: "التاريخ الهجري",
                            streak: { "\(Lang.ar.num($0)) أيام" }, short: ["فجر", "شروق", "ظهر", "عصر", "مغرب", "عشاء"])
        case .en: FaceTexts(setPlace: "Set your city", morning: "Morning", evening: "Evening", sleep: "Before sleep",
                            read: "Read", notRead: "Not read", tasbih: "Tasbih", today: "today", nextPrayer: "Next prayer",
                            prayerTimes: "Prayer times", azkar: "Azkar", hijri: "Hijri date",
                            streak: { "\($0)-day streak" }, short: ["Fajr", "Sunr", "Dhuhr", "Asr", "Magh", "Isha"])
        case .fr: FaceTexts(setPlace: "Choisir la ville", morning: "Matin", evening: "Soir", sleep: "Coucher",
                            read: "Lus", notRead: "Pas lus", tasbih: "Chapelet", today: "aujourd'hui", nextPrayer: "Prochaine prière",
                            prayerTimes: "Horaires de prière", azkar: "Adhkar", hijri: "Date hégirienne",
                            streak: { "\($0) jours" }, short: ["Fajr", "Lev.", "Dhohr", "Asr", "Magh", "Icha"])
        }
    }
}

enum FacePalette {
    static let gold = Color(red: 0.851, green: 0.714, blue: 0.424)
    static let green = Color(red: 0.33, green: 0.85, blue: 0.62)
    /// The prayer corner in the last 15 minutes before the prayer.
    static let soon = Color(red: 1.0, green: 0.42, blue: 0.33)
    static let dim = Color(white: 0.62)
}

struct CornerSpec {
    let icon, value: String
    let valueColor: Color
    let sub: String
    let subColor: Color
    /// For the prayer: from the previous prayer to the next, drawn as an arc along the edge.
    let progress: (Date, Date)?
}

private let gold = FacePalette.gold
private let green = FacePalette.green

/// One complication: `kind` in the `family` slot.
struct FaceView: View {
    let kind: FaceKind
    let family: WidgetFamily
    let data: FaceData

    var body: some View {
        Group {
            switch kind {
            case .nextPrayer: NextPrayerFace(family: family, d: data)
            case .prayerTimes: PrayerTimesFace(family: family, d: data)
            case .azkar: AzkarFace(family: family, d: data)
            case .tasbih: TasbihFace(family: family, d: data)
            case .hijri: HijriFace(family: family, d: data)
            }
        }
        .environment(\.layoutDirection, data.lang.isRTL ? .rightToLeft : .leftToRight)
    }
}

// MARK: Next prayer

private struct NextPrayerFace: View {
    let family: WidgetFamily
    let d: FaceData

    var body: some View {
        if let n = d.next {
            let name = d.prayer(n.index), time = d.clock(n.time), symbol = FaceData.symbol(n.index)
            switch family {
            case .accessoryInline:
                Label("\(name) \(time)", systemImage: symbol)
            case .accessoryCorner:
                CornerFace(d: d, kind: .nextPrayer)
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 1) {
                    Label(name, systemImage: symbol).font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(gold).widgetAccentable()
                    Text(time).font(.system(size: 30, weight: .semibold, design: .rounded).monospacedDigit())
                        .minimumScaleFactor(0.7).lineLimit(1)
                    HStack(spacing: 4) {
                        Image(systemName: "hourglass")
                        Text(timerInterval: d.date...max(d.date, n.time), countsDown: true).monospacedDigit()
                        if let p = d.place { Text("· \(p.label(d.lang))").lineLimit(1) }
                    }
                    .font(.system(size: 12)).foregroundStyle(.secondary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            default:
                ProgressView(timerInterval: n.previous...n.time, countsDown: false) { Text(name) } currentValueLabel: {
                    VStack(spacing: -1) {
                        Image(systemName: symbol).font(.system(size: 13, weight: .semibold)).foregroundStyle(gold).widgetAccentable()
                        Text(time).font(.system(size: 13, weight: .bold, design: .rounded).monospacedDigit()).minimumScaleFactor(0.6)
                    }
                }
                .progressViewStyle(.circular).tint(green)
                .widgetLabel { Text(name) }
            }
        } else {
            NoPlace(family: family, d: d)
        }
    }
}

/// A corner complication: the icon and the bold value in one Text that watchOS curves and turns along
/// whichever corner it sits in (`widgetCurvesContent`), and along the screen edge the smaller line or, for
/// the prayer, an arc that fills toward it (coral in the last 15 minutes).
private struct CornerFace: View {
    let d: FaceData
    let kind: FaceKind

    var body: some View {
        if let c = d.corner(kind) {
            let value = Text("\(Image(systemName: c.icon)) \(c.value)")
                .font(.system(size: 18, weight: .heavy, design: .rounded).monospacedDigit())
                .foregroundStyle(c.valueColor)
                .widgetCurvesContent()
                .widgetAccentable()
            if let p = c.progress {
                value.widgetLabel {
                    ProgressView(timerInterval: p.0...max(p.0, p.1), countsDown: false) { Text("") } currentValueLabel: { Text("") }
                        .tint(c.valueColor)
                }
            } else {
                value.widgetLabel { Text(c.sub).foregroundStyle(c.subColor) }
            }
        }
    }
}

// MARK: Today's five prayers

private struct PrayerTimesFace: View {
    let family: WidgetFamily
    let d: FaceData

    var body: some View {
        if d.place != nil, let n = d.next, d.times.count == 6 {
            let shown = [0, 2, 3, 4, 5]
            switch family {
            case .accessoryRectangular:
                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 4) {
                        Image(systemName: "building.columns.fill")
                        Text(Hijri.format(d.lang, d.hijri)).lineLimit(1).minimumScaleFactor(0.7)
                    }
                    .font(.system(size: 12, weight: .semibold)).foregroundStyle(gold).widgetAccentable()
                    HStack(spacing: 0) {
                        ForEach(shown, id: \.self) { i in
                            let on = i == n.index && Calendar.current.isDate(n.time, inSameDayAs: d.times[i])
                            VStack(spacing: 1) {
                                Text(d.texts.short[i]).font(.system(size: 10, weight: on ? .bold : .regular)).lineLimit(1).minimumScaleFactor(0.7)
                                Text(d.clock(d.times[i])).font(.system(size: 12, weight: on ? .bold : .medium, design: .rounded).monospacedDigit())
                                    .lineLimit(1).minimumScaleFactor(0.6)
                            }
                            .foregroundStyle(on ? green : .primary)
                            .padding(.vertical, 3)
                            .frame(maxWidth: .infinity)
                            .background(on ? green.opacity(0.18) : .clear, in: RoundedRectangle(cornerRadius: 6))
                        }
                    }
                }
            default:
                NextPrayerFace(family: family, d: d)
            }
        } else {
            NoPlace(family: family, d: d)
        }
    }
}

// MARK: The azkar of the moment

private struct AzkarFace: View {
    let family: WidgetFamily
    let d: FaceData

    var body: some View {
        let status = d.readingDone ? d.texts.read : d.texts.notRead
        switch family {
        case .accessoryInline:
            Label("\(d.readingTitle) · \(status)", systemImage: d.readingDone ? "checkmark.circle.fill" : d.readingSymbol)
        case .accessoryCorner:
            CornerFace(d: d, kind: .azkar)
        case .accessoryRectangular:
            HStack(spacing: 8) {
                ZStack {
                    Circle().fill(gold.opacity(0.22))
                    Image(systemName: d.readingSymbol).font(.system(size: 20, weight: .semibold)).foregroundStyle(gold)
                }
                .frame(width: 38, height: 38).widgetAccentable()
                VStack(alignment: .leading, spacing: 1) {
                    Text(d.readingTitle).font(.system(size: 15, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                    Label(status, systemImage: d.readingDone ? "checkmark.circle.fill" : "circle")
                        .font(.system(size: 13)).foregroundStyle(d.readingDone ? green : .secondary)
                    if d.streak > 1 { Text(d.texts.streak(d.streak)).font(.system(size: 12)).foregroundStyle(gold) }
                }
                Spacer(minLength: 0)
            }
        default:
            ZStack {
                AccessoryWidgetBackground()
                Image(systemName: d.readingSymbol).font(.system(size: 22, weight: .semibold)).foregroundStyle(gold).widgetAccentable()
                if d.readingDone {
                    Image(systemName: "checkmark.circle.fill").font(.system(size: 14, weight: .bold)).foregroundStyle(green)
                        .background(Circle().fill(.black).padding(1))
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing)
                }
            }
            .widgetLabel { Text("\(d.readingTitle) · \(status)") }
        }
    }
}

// MARK: Tasbih

/// Prayer beads: a ring of beads around today's count.
private struct Beads: View {
    var count = 11
    var body: some View {
        GeometryReader { g in
            let r = min(g.size.width, g.size.height) / 2, bead = r * 0.24
            ZStack {
                ForEach(0..<count, id: \.self) { i in
                    let a = Double(i) / Double(count) * 2 * .pi - .pi / 2
                    Circle().frame(width: bead, height: bead)
                        .position(x: r + cos(a) * (r - bead / 2), y: r + sin(a) * (r - bead / 2))
                        .opacity(i == 0 ? 1 : 0.55)
                }
            }
            .frame(width: r * 2, height: r * 2)
        }
    }
}

private struct TasbihFace: View {
    let family: WidgetFamily
    let d: FaceData

    var body: some View {
        let n = d.lang.num(d.tasbihToday)
        switch family {
        case .accessoryInline:
            Label("\(d.texts.tasbih) · \(n) \(d.texts.today)", systemImage: "circle.dotted")
        case .accessoryCorner:
            CornerFace(d: d, kind: .tasbih)
        case .accessoryRectangular:
            HStack(spacing: 8) {
                ZStack {
                    Beads().foregroundStyle(gold).widgetAccentable()
                    Text(n).font(.system(size: 12, weight: .bold, design: .rounded)).minimumScaleFactor(0.5).padding(9)
                }
                .frame(width: 42, height: 42)
                VStack(alignment: .leading, spacing: 1) {
                    Text(TasbihPhrases.ar[d.tasbihPhrase]).font(.system(size: 16, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.6)
                        .environment(\.layoutDirection, .rightToLeft)
                    Text("\(n) \(d.texts.today)").font(.system(size: 13)).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
            }
        default:
            ZStack {
                AccessoryWidgetBackground()
                Beads().foregroundStyle(gold).padding(3).widgetAccentable()
                Text(n).font(.system(size: 13, weight: .bold, design: .rounded).monospacedDigit()).minimumScaleFactor(0.5).padding(11)
            }
            .widgetLabel { Text("\(d.texts.tasbih) · \(d.texts.today)") }
        }
    }
}

// MARK: Hijri date

private struct HijriFace: View {
    let family: WidgetFamily
    let d: FaceData

    var body: some View {
        let h = d.hijri, month = Hijri.month(d.lang, h.month)
        switch family {
        case .accessoryInline:
            Text(Hijri.format(d.lang, h))
        case .accessoryCorner:
            CornerFace(d: d, kind: .hijri)
        case .accessoryRectangular:
            HStack(spacing: 8) {
                VStack(spacing: -2) {
                    Text(d.lang.num(h.day)).font(.system(size: 28, weight: .bold, design: .rounded)).foregroundStyle(gold)
                    Image(systemName: "moon.fill").font(.system(size: 10)).foregroundStyle(gold)
                }
                .frame(width: 42).widgetAccentable()
                VStack(alignment: .leading, spacing: 1) {
                    Text(Hijri.weekday(d.lang, Hijri.weekdayIndex(d.date))).font(.system(size: 15, weight: .semibold))
                    Text("\(month) \(d.lang.num(h.year))").font(.system(size: 13)).lineLimit(1).minimumScaleFactor(0.7)
                    Text(d.date.formatted(Date.FormatStyle(date: .abbreviated, time: .omitted).locale(d.lang.locale)))
                        .font(.system(size: 12)).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
            }
        default:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: -2) {
                    Text(d.lang.num(h.day)).font(.system(size: 20, weight: .bold, design: .rounded)).foregroundStyle(gold).widgetAccentable()
                    Text(month).font(.system(size: 9, weight: .semibold)).lineLimit(1).minimumScaleFactor(0.5).padding(.horizontal, 6)
                }
            }
            .widgetLabel { Text(Hijri.format(d.lang, h)) }
        }
    }
}

private struct NoPlace: View {
    let family: WidgetFamily
    let d: FaceData

    var body: some View {
        switch family {
        case .accessoryInline: Label(d.texts.setPlace, systemImage: "location")
        case .accessoryRectangular:
            Label(d.texts.setPlace, systemImage: "location.fill").font(.system(size: 15, weight: .semibold)).foregroundStyle(gold)
        case .accessoryCorner:
            Image(systemName: "location.fill").font(.system(size: 20)).widgetAccentable().widgetLabel { Text(d.texts.setPlace) }
        default:
            ZStack { AccessoryWidgetBackground(); Image(systemName: "location.fill").font(.system(size: 20)).foregroundStyle(gold) }
        }
    }
}
