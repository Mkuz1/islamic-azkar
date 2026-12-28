import SwiftUI

/// iPhone Duo, partially folded: where the fold crosses a view.
enum Fold {
    /// The fold's frame in the proxy's own coordinates (mirrored with the layout direction), or nil when
    /// the phone is closed, fully open, or isn't a folding one.
    static func frame(in geo: GeometryProxy) -> CGRect? {
        guard let f = active(in: geo) else { return nil }
        // Both sides must be big enough to hold something; otherwise the view isn't really split.
        let (before, after) = isVertical(f) ? (f.minX, geo.size.width - f.maxX) : (f.minY, geo.size.height - f.maxY)
        return min(before, after) >= 120 ? f : nil
    }

    /// True for a fold running top to bottom (the phone held like a book).
    static func isVertical(_ f: CGRect) -> Bool { f.height > f.width }

    private static func active(in geo: GeometryProxy) -> CGRect? {
        // CI screenshots: `-ciFold laptop|book` puts a fold across the middle of any simulator.
        switch UserDefaults.standard.string(forKey: "ciFold") {
        case "laptop": return CGRect(x: 0, y: geo.size.height / 2 - 12, width: geo.size.width, height: 24)
        case "book": return CGRect(x: geo.size.width / 2 - 12, y: 0, width: 24, height: geo.size.height)
        default: break
        }
        #if os(iOS)
        if #available(iOS 27.1, *) { return geo.reservedRegions(kind: .division).first?.frame }
        #endif
        return nil
    }
}

/// Shows `whole` normally. On a partially folded iPhone Duo it shows `first` above (or beside) the fold and
/// `second` below (or on the other side of) it, with nothing under the fold itself.
struct FoldSplit<Whole: View, First: View, Second: View>: View {
    @ViewBuilder var whole: () -> Whole
    @ViewBuilder var first: () -> First
    @ViewBuilder var second: () -> Second

    var body: some View {
        GeometryReader { geo in
            if let f = Fold.frame(in: geo) {
                if Fold.isVertical(f) {
                    HStack(spacing: 0) {
                        first().frame(width: f.minX, height: geo.size.height)
                        Color.clear.frame(width: f.width)
                        second().frame(width: geo.size.width - f.maxX, height: geo.size.height)
                    }
                } else {
                    VStack(spacing: 0) {
                        first().frame(width: geo.size.width, height: f.minY)
                        Color.clear.frame(height: f.height)
                        second().frame(width: geo.size.width, height: geo.size.height - f.maxY)
                    }
                }
            } else {
                whole().frame(width: geo.size.width, height: geo.size.height)
            }
        }
    }
}
