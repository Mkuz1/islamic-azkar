import SwiftUI
import WidgetKit

/// CI screenshots only (`-ciScreen faces1…faces4`): mock watch faces showing every complication in its
/// slots, drawn with the same views as the real complications (Common/Faces.swift), for review.
struct FaceGallery: View {
    let screen: Int
    let lang: Lang

    private var data: FaceData {
        var w = WatchSettings()
        if let p = Cities.all.first(where: { $0.name == "Dubai" }) {
            w.nameAr = p.nameAr; w.name = p.name; w.lat = p.lat; w.lng = p.lng; w.tz = p.tz; w.hasPlace = true
        }
        w.lang = lang.rawValue
        w.day = AzkarHistory.dayKey(.now)
        w.done = ["morning"]
        w.streaks = ["morning": 6, "evening": 3, "c28": 2]
        w.tasbihToday = 133
        return FaceData(w, at: .now)
    }

    var body: some View {
        let d = data
        ZStack {
            Color.black.ignoresSafeArea()
            switch screen {
            case 1: modular(d)
            case 2: times(d)
            case 3: corners(d)
            default: stack(d)
            }
        }
        .environment(\.layoutDirection, lang.isRTL ? .rightToLeft : .leftToRight)
    }

    // Modular: an inline line, a large rectangular slot and three round ones.
    private func modular(_ d: FaceData) -> some View {
        VStack(spacing: 8) {
            slot(.hijri, .accessoryInline, d).frame(height: 18)
            slot(.nextPrayer, .accessoryRectangular, d).frame(width: 184, height: 74)
            HStack(spacing: 10) {
                slot(.azkar, .accessoryCircular, d).frame(width: 50, height: 50)
                slot(.tasbih, .accessoryCircular, d).frame(width: 50, height: 50)
                slot(.nextPrayer, .accessoryCircular, d).frame(width: 50, height: 50)
            }
        }
        .padding(.top, 26)
    }

    // Today's times, the azkar of the moment and the Hijri date.
    private func times(_ d: FaceData) -> some View {
        VStack(spacing: 8) {
            slot(.prayerTimes, .accessoryRectangular, d).frame(width: 184, height: 66)
            slot(.azkar, .accessoryRectangular, d).frame(width: 184, height: 58)
            HStack(spacing: 10) {
                slot(.hijri, .accessoryCircular, d).frame(width: 50, height: 50)
                slot(.tasbih, .accessoryInline, d).frame(height: 18)
            }
        }
        .padding(.top, 26)
    }

    // Corners around a dial (as on Infograph or California): the label curves along the edge on the
    // watch; here it is drawn straight next to the icon.
    private func corners(_ d: FaceData) -> some View {
        ZStack {
            Circle().stroke(.white.opacity(0.25), lineWidth: 1).frame(width: 120, height: 120)
            ForEach(0..<12, id: \.self) { i in
                Capsule().fill(.white.opacity(0.7)).frame(width: 2, height: i % 3 == 0 ? 10 : 5)
                    .offset(y: -55).rotationEffect(.degrees(Double(i) * 30))
            }
            Capsule().fill(.white).frame(width: 3, height: 38).offset(y: -19).rotationEffect(.degrees(300))
            Capsule().fill(.white).frame(width: 2, height: 52).offset(y: -26).rotationEffect(.degrees(54))
            Circle().fill(Color(red: 0.851, green: 0.714, blue: 0.424)).frame(width: 6, height: 6)
            corner(.nextPrayer, d, label: "\(d.next.map { d.prayer($0.index) } ?? "") \(d.next.map { d.clock($0.time) } ?? "")", at: .topLeading)
            corner(.azkar, d, label: d.readingTitle, at: .bottomLeading)
            corner(.tasbih, d, label: "\(d.texts.tasbih) \(d.lang.num(d.tasbihToday))", at: .bottomTrailing)
            corner(.hijri, d, label: Hijri.month(d.lang, d.hijri.month), at: .topTrailing)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .padding(.top, 22).padding(8)
    }

    // The Smart Stack: rectangular complications one under the other.
    private func stack(_ d: FaceData) -> some View {
        VStack(spacing: 8) {
            slot(.nextPrayer, .accessoryInline, d).frame(height: 18)
            card { slot(.tasbih, .accessoryRectangular, d) }
            card { slot(.hijri, .accessoryRectangular, d) }
        }
        .padding(.top, 26)
    }

    private func slot(_ kind: FaceKind, _ family: WidgetFamily, _ d: FaceData) -> some View {
        FaceView(kind: kind, family: family, data: d)
            .foregroundStyle(.white)
            .font(family == .accessoryInline ? .system(size: 14, weight: .semibold) : .body)
    }

    private func card<C: View>(@ViewBuilder _ c: () -> C) -> some View {
        c().padding(8).frame(width: 190, height: 70)
            .background(.white.opacity(0.12), in: RoundedRectangle(cornerRadius: 16))
    }

    private func corner(_ kind: FaceKind, _ d: FaceData, label: String, at a: Alignment) -> some View {
        let top = a == .topLeading || a == .topTrailing, lead = a == .topLeading || a == .bottomLeading
        return VStack(alignment: lead ? .leading : .trailing, spacing: 2) {
            if !top { Text(label).font(.system(size: 11, weight: .semibold)).foregroundStyle(.white).lineLimit(1) }
            FaceView(kind: kind, family: .accessoryCorner, data: d).foregroundStyle(.white).frame(width: 30, height: 30)
            if top { Text(label).font(.system(size: 11, weight: .semibold)).foregroundStyle(.white).lineLimit(1) }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: a)
        .environment(\.layoutDirection, .leftToRight)
    }
}
