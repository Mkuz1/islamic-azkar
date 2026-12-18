import SwiftUI

/// The tasbih: choose a dhikr and a count, then tap anywhere on the screen to count. Each count is
/// added to today's tasbih, which syncs with the person's other devices.
struct TasbihPage: View {
    @Environment(WatchModel.self) private var model
    @State private var choosing = false

    var body: some View {
        let lang = model.lang, tt = model.tt
        let target = model.tasbihTarget, count = model.tasbihCount
        let inRound = target > 0 ? count % target : count
        let progress = target > 0 ? Double(inRound) / Double(target) : 0
        VStack(spacing: 4) {
            Text(TasbihPhrases.ar[model.tasbihPhrase])
                .font(.amiri(20, bold: true)).foregroundStyle(Brand.mushafGold)
                .lineLimit(2).minimumScaleFactor(0.6).multilineTextAlignment(.center)
            // The count and the target sized from the ring, so both stay inside it on every watch.
            GeometryReader { g in
                let side = min(g.size.width, g.size.height)
                ZStack {
                    Circle().stroke(Brand.emerald.opacity(0.3), lineWidth: 7)
                    Circle().trim(from: 0, to: progress)
                        .stroke(Brand.emeraldBright, style: StrokeStyle(lineWidth: 7, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .animation(.snappy, value: progress)
                    VStack(spacing: 0) {
                        Text(lang.num(inRound)).font(.system(size: side * 0.36, weight: .bold, design: .rounded).monospacedDigit())
                            .contentTransition(.numericText())
                        Text(target > 0 ? "/ \(lang.num(target))" : "∞").font(.system(size: side * 0.14, weight: .medium))
                            .foregroundStyle(.secondary)
                    }
                    .lineLimit(1).minimumScaleFactor(0.5)
                    .frame(width: side * 0.72, height: side * 0.72)
                }
                .frame(width: side, height: side)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            .frame(minHeight: 70)
            Text(target > 0 ? tt.rounds(count / target + 1) : tt.unlimited).font(.caption2).foregroundStyle(Brand.mushafGold)
            Text("\(tt.todayAll): \(lang.num(model.tasbihToday))").font(.system(size: 11)).foregroundStyle(.secondary)
                .lineLimit(1).minimumScaleFactor(0.6)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .contentShape(Rectangle())
        .onTapGesture { withAnimation(.snappy) { model.count() } }
        .accessibilityAddTraits(.isButton)
        .accessibilityLabel("\(TasbihPhrases.ar[model.tasbihPhrase]), \(inRound)")
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button { choosing = true } label: { Image(systemName: "list.bullet").foregroundStyle(Brand.mushafNight) }.accessibilityLabel(tt.choose)
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button { model.tasbihCount = 0 } label: { Image(systemName: "arrow.counterclockwise").foregroundStyle(Brand.mushafNight) }.accessibilityLabel(tt.reset)
            }
        }
        .sheet(isPresented: $choosing) { TasbihChooser() }
        .containerBackground(Brand.mushafNight.gradient, for: .tabView)
    }
}

/// The dhikr to count, and how many make a round.
struct TasbihChooser: View {
    @Environment(WatchModel.self) private var model
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        @Bindable var m = model
        let lang = model.lang, tt = model.tt
        List {
            Section(tt.choose) {
                ForEach(TasbihPhrases.ar.indices, id: \.self) { i in
                    Button { model.choose(i); dismiss() } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(TasbihPhrases.ar[i]).font(.amiri(17)).lineLimit(2).minimumScaleFactor(0.7)
                                if lang != .ar { Text(TasbihPhrases.meaning(i, lang)).font(.caption2).foregroundStyle(.secondary) }
                            }
                            Spacer(minLength: 0)
                            if i == model.tasbihPhrase { Image(systemName: "checkmark").foregroundStyle(Brand.mushafGold) }
                        }
                    }
                }
            }
            Section(tt.target) {
                Picker(tt.target, selection: $m.tasbihTarget) {
                    ForEach([33, 99, 100, 0], id: \.self) { n in Text(n == 0 ? tt.unlimited : lang.num(n)).tag(n) }
                }
            }
        }
    }
}
