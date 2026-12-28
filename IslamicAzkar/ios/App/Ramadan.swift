import SwiftUI

/// The Ramadan countdown on Home: days to go in the month before, then each day's imsak and iftar.
enum Ramadan {
    /// Imsak is a precaution shortly before Fajr; the fast itself begins at Fajr.
    static let imsakMinutes = 10

    enum Moment: Equatable {
        case days(Int)
        case imsak(Date)
        case iftar(Date)
    }

    /// CI screenshots: `-ciDate 2027-02-15T15:00:00Z` moves this card's clock to that moment at launch.
    private static let shift: TimeInterval = {
        guard let s = UserDefaults.standard.string(forKey: "ciDate"), let d = ISO8601DateFormatter().date(from: s) else { return 0 }
        return d.timeIntervalSinceNow
    }()
    static func clock(_ date: Date) -> Date { date.addingTimeInterval(shift) }

    static func isRamadan(_ day: Date, offset: Int) -> Bool { Hijri.of(day, offset: offset).month == 8 }

    private static func day(_ n: Int, after now: Date) -> Date {
        Calendar.current.date(byAdding: .day, value: n, to: now) ?? now.addingTimeInterval(Double(n) * 86_400)
    }

    /// Imsak and iftar of the day containing `day`.
    static func fast(_ place: Place, day: Date) -> (imsak: Date, iftar: Date) {
        let t = Prayers.times(place, day: day)
        return (t[Prayers.fajr].addingTimeInterval(-Double(imsakMinutes) * 60), t[4])
    }

    /// What the card counts down to at `now`; nil outside Ramadan and the 30 days before it.
    static func moment(_ place: Place?, now: Date, offset: Int) -> Moment? {
        let today = isRamadan(now, offset: offset)
        if let place {
            if today {
                let f = fast(place, day: now)
                if f.imsak > now { return .imsak(f.imsak) }
                if f.iftar > now { return .iftar(f.iftar) }
            }
            // After Maghrib (also on the eve of Ramadan): the next morning's imsak.
            let tomorrow = day(1, after: now)
            if isRamadan(tomorrow, offset: offset), fast(place, day: now).iftar <= now {
                return .imsak(fast(place, day: tomorrow).imsak)
            }
        }
        if today { return nil }
        return (1...30).first { isRamadan(day($0, after: now), offset: offset) }.map { .days($0) }
    }
}

struct RamadanTexts {
    let title, imsak, iftar, untilImsak, untilIftar, expected, imsakNote: String
    let startsIn: (Int) -> String
    // Prayer-time alerts (Settings and the notifications themselves)
    let alerts, alertsHint, alertsNeedPlace, iftarBody, keepAlive: String
    let prayerTime: (String) -> String

    static func of(_ lang: Lang) -> RamadanTexts { switch lang { case .ar: ar; case .en: en; case .fr: fr } }

    static let ar = RamadanTexts(
        title: "رمضان", imsak: "الإمساك", iftar: "الإفطار", untilImsak: "باقٍ على الإمساك", untilIftar: "باقٍ على الإفطار",
        expected: "الموعد المتوقَّع، ويثبت برؤية الهلال", imsakNote: "الإمساك قبل الفجر بعشر دقائق احتياطًا، ويبدأ الصوم مع الفجر",
        startsIn: { n in
            switch n {
            case 1: "رمضان غدًا بإذن الله"
            case 2: "رمضان بعد يومين"
            case 3...10: "رمضان بعد \(Lang.ar.num(n)) أيام"
            default: "رمضان بعد \(Lang.ar.num(n)) يومًا"
            }
        },
        alerts: "تنبيه عند كل صلاة", alertsHint: "إشعار عند دخول وقت الفجر والظهر والعصر والمغرب والعشاء",
        alertsNeedPlace: "حدّد موقعك أولًا في «مواقيت الصلاة» أعلاه", iftarBody: "حان وقت الإفطار، تقبّل الله صيامك",
        keepAlive: "افتح التطبيق ليستمر وصول التنبيهات", prayerTime: { "حان وقت صلاة \($0)" })

    static let en = RamadanTexts(
        title: "Ramadan", imsak: "Imsak", iftar: "Iftar", untilImsak: "Until imsak", untilIftar: "Until iftar",
        expected: "Expected date, confirmed by the moon sighting", imsakNote: "Imsak is 10 minutes before Fajr, as a precaution; the fast begins at Fajr",
        startsIn: { $0 == 1 ? "Ramadan is expected tomorrow" : "Ramadan in \($0) days" },
        alerts: "Alert at each prayer", alertsHint: "A notification when Fajr, Dhuhr, Asr, Maghrib and Isha begin",
        alertsNeedPlace: "Set your location first, in Prayer times above", iftarBody: "It’s time to break your fast. May Allah accept it from you.",
        keepAlive: "Open the app to keep receiving these alerts.", prayerTime: { "It’s time for \($0)" })

    static let fr = RamadanTexts(
        title: "Ramadan", imsak: "Imsak", iftar: "Iftar", untilImsak: "Avant l’imsak", untilIftar: "Avant l’iftar",
        expected: "Date prévue, confirmée par l’observation du croissant", imsakNote: "L’imsak est 10 minutes avant le Fajr, par précaution ; le jeûne commence au Fajr",
        startsIn: { $0 == 1 ? "Ramadan est prévu demain" : "Ramadan dans \($0) jours" },
        alerts: "Alerte à chaque prière", alertsHint: "Une notification au début du Fajr, du Dhohr, de l’Asr, du Maghrib et de l’Icha",
        alertsNeedPlace: "Indiquez d’abord votre lieu, dans Horaires de prière ci-dessus", iftarBody: "C’est l’heure de rompre le jeûne. Qu’Allah l’accepte de vous.",
        keepAlive: "Ouvrez l’application pour continuer à recevoir ces alertes.", prayerTime: { "C’est l’heure de la prière : \($0)" })
}

struct RamadanCard: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let now = Ramadan.clock(ctx.date)
            if let moment = Ramadan.moment(model.place, now: now, offset: model.hijriOffset) {
                card(moment, now: now)
            }
        }
    }

    private func card(_ moment: Ramadan.Moment, now: Date) -> some View {
        let t = RamadanTexts.of(model.lang)
        return VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 14) {
                SymbolSquare(symbol: "moon.stars.fill", color: .indigo, size: 40)
                switch moment {
                case .days(let n):
                    VStack(alignment: .leading, spacing: 2) {
                        Text(t.startsIn(n)).font(.headline)
                        Text(t.expected).font(.caption).foregroundStyle(.secondary)
                    }
                    Spacer(minLength: 0)
                case .imsak(let d): countdown(t.untilImsak, to: d, now: now)
                case .iftar(let d): countdown(t.untilIftar, to: d, now: now)
                }
            }
            if let place = model.place, let d = target(moment) {
                let f = Ramadan.fast(place, day: d)
                Divider()
                HStack {
                    time(t.imsak, f.imsak, place)
                    Spacer()
                    time(t.iftar, f.iftar, place)
                }
                Text(t.imsakNote).font(.caption2).foregroundStyle(.secondary).fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .glassCard(cornerRadius: 24)
        .padding(.horizontal, 16).padding(.top, 14)
        .accessibilityElement(children: .combine)
    }

    private func target(_ m: Ramadan.Moment) -> Date? {
        switch m { case .days: nil; case .imsak(let d), .iftar(let d): d }
    }

    private func countdown(_ label: String, to date: Date, now: Date) -> some View {
        let left = max(0, Int(date.timeIntervalSince(now)))
        return HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(RamadanTexts.of(model.lang).title).font(.headline)
                Text(label).font(.caption).foregroundStyle(.secondary)
            }
            Spacer()
            Text("\(two(left / 3600)):\(two(left / 60 % 60)):\(two(left % 60))")
                .font(.title2.weight(.semibold).monospacedDigit()).foregroundStyle(Theme.accent)
                .environment(\.layoutDirection, .leftToRight)
        }
    }

    private func two(_ n: Int) -> String { (n < 10 ? model.lang.num(0) : "") + model.lang.num(n) }

    private func time(_ label: String, _ date: Date, _ place: Place) -> some View {
        HStack(spacing: 6) {
            Text(label).font(.subheadline).foregroundStyle(.secondary)
            Text(Prayers.clock(date, place, model.lang)).font(.subheadline.weight(.semibold).monospacedDigit())
        }
    }
}
