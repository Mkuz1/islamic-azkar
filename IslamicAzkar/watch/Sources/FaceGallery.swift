import CoreText
import UIKit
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
            case 3: corners(d, swapped: false)
            case 5: corners(d, swapped: true)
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

    // Corners around a dial (as on Infograph, California or Wayfinder), drawn on a watch screen outline
    // below the app's clock. On the watch the system bends each corner's value and label around the rounded
    // corner of the screen, turned to that corner; here the same curves are drawn so they can be judged.
    // Screens 3 and 5 swap the complications so each one is seen in all four corners.
    private func corners(_ d: FaceData, swapped: Bool) -> some View {
        let gold = Color(red: 0.851, green: 0.714, blue: 0.424), green = Color(red: 0.33, green: 0.85, blue: 0.62)
        // Each corner: its value (curved along the corner by watchOS through widgetCurvesContent), the value's
        // colour, its label (curved along the screen edge) and the label's colour.
        let prayer: (String, String) = d.next.map { (d.clock($0.time), FaceData.abbreviation($0.index)) } ?? ("—", "")
        let items: [(String, Color, String, Color)] = [
            (prayer.0, .white, prayer.1, gold),
            (d.lang.num(d.hijri.day), .white, "\(Hijri.month(d.lang, d.hijri.month)) \(d.lang.num(d.hijri.year))", .white),
            (d.readingShort, d.readingDone ? green : .white, d.readingDone ? d.texts.read : d.texts.notRead, .white),
            (d.lang.num(d.tasbihToday), .white, d.texts.tasbih, .white),
        ]
        // Top-left, top-right, bottom-left, bottom-right.
        let order = swapped ? [3, 2, 1, 0] : [0, 1, 2, 3]
        return GeometryReader { g in
            let w = g.size.width, h = g.size.height, rc: CGFloat = 46
            // Each corner's centre of curvature, the direction of the corner from it, and top or bottom.
            let spots: [(CGPoint, Double, Bool)] = [
                (CGPoint(x: rc, y: rc), -135, true), (CGPoint(x: w - rc, y: rc), -45, true),
                (CGPoint(x: rc, y: h - rc), 135, false), (CGPoint(x: w - rc, y: h - rc), 45, false),
            ]
            ZStack {
                RoundedRectangle(cornerRadius: rc).stroke(.white.opacity(0.22), lineWidth: 1)
                dial.position(x: w / 2, y: h / 2)
                Canvas { ctx, _ in
                    for i in 0..<4 {
                        let (c, ang, top) = spots[i], it = items[order[i]]
                        // The label runs along the edge; the value sits just inside it, on the same curve,
                        // so both turn with the corner they are in.
                        let rl = top ? rc - 10 : rc - 2, rv = top ? rc - 25 : rc - 14
                        CurvedText.draw(it.2, in: &ctx, center: c, radius: rl, angle: ang, top: top,
                                        size: 11, maxWidth: rl * 1.9, color: it.3)
                        CurvedText.draw(it.0, in: &ctx, center: c, radius: rv, angle: ang, top: top,
                                        size: 16, maxWidth: rv * 1.9, color: it.1, weight: .heavy)
                    }
                }
            }
            .frame(width: w, height: h)
        }
        // The shape of the watch screen below the app's clock (the preview's parent gives no height).
        .frame(width: 190, height: 200)
        .padding(.top, 46)
        .frame(maxWidth: .infinity, alignment: .top)
        .environment(\.layoutDirection, .leftToRight)
    }

    private var dial: some View {
        ZStack {
            Circle().stroke(.white.opacity(0.25), lineWidth: 1).frame(width: 104, height: 104)
            ForEach(0..<12, id: \.self) { i in
                Capsule().fill(.white.opacity(0.7)).frame(width: 2, height: i % 3 == 0 ? 9 : 4)
                    .offset(y: -47).rotationEffect(.degrees(Double(i) * 30))
            }
            Capsule().fill(.white).frame(width: 3, height: 32).offset(y: -16).rotationEffect(.degrees(300))
            Capsule().fill(.white).frame(width: 2, height: 44).offset(y: -22).rotationEffect(.degrees(54))
            Circle().fill(Color(red: 0.851, green: 0.714, blue: 0.424)).frame(width: 6, height: 6)
        }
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
}

/// Draws text along a circle the way watchOS bends a corner label: upright and read left to right, with
/// the tops of the letters toward the edge at the top of the screen and toward the centre at the bottom.
/// Uses Core Text glyph runs so Arabic keeps its joined letter forms.
enum CurvedText {
    static func draw(_ text: String, in ctx: inout GraphicsContext, center c: CGPoint, radius r: CGFloat,
                     angle: Double, top: Bool, size: CGFloat, maxWidth: CGFloat = .infinity,
                     color: Color = .white, weight: UIFont.Weight = .semibold) {
        func make(_ size: CGFloat) -> (CTLine, CGFloat)? {
            let ui = UIFont.systemFont(ofSize: size, weight: weight)
            let font = (ui.fontDescriptor.withDesign(.rounded).map { UIFont(descriptor: $0, size: size) } ?? ui) as CTFont
            let l = CTLineCreateWithAttributedString(NSAttributedString(
                string: text, attributes: [NSAttributedString.Key(kCTFontAttributeName as String): font]))
            return (l, CGFloat(CTLineGetTypographicBounds(l, nil, nil, nil)))
        }
        guard let first = make(size) else { return }
        var (line, width) = first
        // Too long for the corner: a smaller size, as the system shrinks a corner label.
        if width > maxWidth, let smaller = make(max(8, size * maxWidth / width)) { (line, width) = smaller }
        let mid = CGFloat(angle) * .pi / 180
        for run in CTLineGetGlyphRuns(line) as! [CTRun] {
            let n = CTRunGetGlyphCount(run)
            let attrs = CTRunGetAttributes(run) as NSDictionary
            let runFont = attrs[kCTFontAttributeName as String] as! CTFont
            var glyphs = [CGGlyph](repeating: 0, count: n), pos = [CGPoint](repeating: .zero, count: n)
            var adv = [CGSize](repeating: .zero, count: n)
            CTRunGetGlyphs(run, CFRange(), &glyphs)
            CTRunGetPositions(run, CFRange(), &pos)
            CTRunGetAdvances(run, CFRange(), &adv)
            for i in 0..<n {
                guard let gp = CTFontCreatePathForGlyph(runFont, glyphs[i], nil) else { continue }
                let s = pos[i].x + adv[i].width / 2 - width / 2
                let a = top ? mid + s / r : mid - s / r
                let p = CGPoint(x: c.x + r * cos(a), y: c.y + r * sin(a))
                let t = CGAffineTransform(translationX: -adv[i].width / 2, y: -pos[i].y)
                    .concatenating(CGAffineTransform(scaleX: 1, y: -1))
                    .concatenating(CGAffineTransform(rotationAngle: top ? a + .pi / 2 : a - .pi / 2))
                    .concatenating(CGAffineTransform(translationX: p.x, y: p.y))
                ctx.fill(Path(gp).applying(t), with: .color(color))
            }
        }
    }
}
