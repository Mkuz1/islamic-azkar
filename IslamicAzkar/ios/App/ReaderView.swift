import SwiftUI
#if os(iOS) || os(visionOS)
import UIKit
#else
import AppKit
#endif

struct ReaderView: View {
    @Environment(AppModel.self) private var model
    let reading: Reading
    let focus: Int?

    @State private var celebration: Int?   // streak shown on the completion card
    private var speaker: AzkarSpeaker { AzkarSpeaker.shared }

    var body: some View {
        let data = AzkarData.shared
        let items = data.items(reading)
        let title = data.title(reading, model.s, model.lang)
        let source: String = {
            if !items.isEmpty, items.allSatisfy({ $0.ref?.en.hasPrefix("Quran") == true }) { return GuideTexts.of(model.lang).fromQuran }
            return items.contains { $0.ref != nil } ? GuideTexts.of(model.lang).fromSunnah : model.s.book
        }()
        let subtitle: String = {
            if case .chapter(let id) = reading, model.lang != .ar { return data.chapterById[id]?.ar ?? source }
            return source
        }()
        let total = items.reduce(0) { $0 + $1.repeatCount }
        let done = items.reduce(0) { $0 + ($1.repeatCount - left($1)) }

        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(spacing: 14) {
                    VStack(alignment: .leading, spacing: 10) {
                        HStack(alignment: .center, spacing: 12) {
                            Text("\(subtitle) · \(model.s.azkar(items.count))").font(.subheadline).foregroundStyle(.secondary)
                            Spacer(minLength: 8)
                            PlayAllButton(playing: speaker.isActive && speaker.source == reading.key) {
                                if speaker.isActive && speaker.source == reading.key { speaker.stop() } else {
                                    listen(items, from: 0, all: true)
                                }
                            }
                        }
                        ProgressView(value: Double(done), total: Double(max(total, 1)))
                    }
                    .padding(.horizontal, 4)

                    ForEach(Array(items.enumerated()), id: \.element.id) { i, z in
                        ZikrCard(zikr: z, index: i + 1, total: items.count, remaining: left(z), chapterTitle: title,
                                 speaking: speaker.source == reading.key && speaker.current?.id == z.id,
                                 onListen: { listen(items, from: i, all: false) }) { all in
                            let r = all ? 0 : left(z) - 1
                            withAnimation(.snappy) { model.setRemaining(z, r) }
                            if r == 0, i + 1 < items.count {
                                Task {
                                    try? await Task.sleep(for: .milliseconds(300))
                                    withAnimation(.smooth) { proxy.scrollTo(items[i + 1].id, anchor: .top) }
                                }
                            }
                            if r == 0, items.allSatisfy({ $0.id == z.id || left($0) == 0 }) {
                                Task {
                                    try? await Task.sleep(for: .milliseconds(450))
                                    celebration = Streaks.record(reading.key)
                                }
                            }
                        }
                        .id(z.id)
                    }

                    if done == total {
                        VStack(spacing: 12) {
                            Image(systemName: "checkmark.circle.fill").font(.system(size: 44)).foregroundStyle(.tint)
                                .symbolEffect(.bounce, value: done == total)
                            Text(model.s.allDone).font(.headline).multilineTextAlignment(.center)
                            Button {
                                withAnimation { for z in items { model.setRemaining(z, z.repeatCount) } }
                                if let first = items.first { withAnimation { proxy.scrollTo(first.id, anchor: .top) } }
                            } label: { Label(model.s.restart, systemImage: "arrow.counterclockwise") }
                                .prominentGlassButton()
                        }
                        .frame(maxWidth: .infinity)
                        .padding(24)
                        .glassCard()
                        .transition(.scale.combined(with: .opacity))
                    }
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 40)
                .frame(maxWidth: 760)
                .frame(maxWidth: .infinity)
            }
            .background(Backdrop())
            .navigationTitle(title)
            .navigationBarTitleDisplayModeLarge()
            .onChange(of: speaker.index) { _, i in
                guard speaker.isActive, speaker.source == reading.key, let z = speaker.items[safe: i] else { return }
                withAnimation(.smooth) { proxy.scrollTo(z.id, anchor: .top) }
            }
            .onChange(of: speaker.missingVoice) { _, missing in if missing { model.toast = listenTexts.noVoice } }
            .onAppear {
                if let focus { proxy.scrollTo(focus, anchor: .top) }
                if model.ciScreen == "listen" { speaker.preview(items, at: 1, source: reading.key, title: title); proxy.scrollTo(items[1].id, anchor: .top) }
                if model.ciScreen == "celebration" {
                    for z in items { model.setRemaining(z, 0) }
                    celebration = 3
                }
            }
            .sheet(isPresented: Binding(get: { celebration != nil }, set: { if !$0 { celebration = nil } })) {
                CelebrationView(reading: reading, streak: celebration ?? 1, count: items.count, repetitions: total) { celebration = nil }
                    .presentationDetents([.large])
                    .presentationCornerRadius(34)
            }
        }
        .sensoryFeedback(.success, trigger: done == total && total > 0) { _, new in new && model.haptics }
    }

    private func left(_ z: Zikr) -> Int { model.remaining(z) }
    private var listenTexts: ListenTexts { ListenTexts.of(model.lang) }

    private func listen(_ items: [Zikr], from i: Int, all: Bool) {
        let title = AzkarData.shared.title(reading, model.s, model.lang)
        speaker.play(items, from: i, all: all, lang: model.lang, source: reading.key, title: title)
    }
}

/// "Play all" at the top of a reading, with its words (not only an icon); "Stop" while it plays.
struct PlayAllButton: View {
    @Environment(AppModel.self) private var model
    let playing: Bool
    let action: () -> Void

    var body: some View {
        let t = ListenTexts.of(model.lang)
        Button(action: action) {
            Label(playing ? t.stop : t.listenAll, systemImage: playing ? "stop.fill" : "play.fill")
                .font(.subheadline.weight(.semibold))
                .labelStyle(.titleAndIcon)
                .lineLimit(1)
                .padding(.horizontal, 14).padding(.vertical, 8)
                .foregroundStyle(playing ? AnyShapeStyle(.white) : AnyShapeStyle(.background))
                .background(Capsule().fill(playing ? Color.red.opacity(0.85) : Theme.accent))
                .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .fixedSize()
        .accessibilityLabel(playing ? t.stop : t.listenAll)
    }
}

/// The player bar under every page while the azkar play, so they keep playing (and can be stopped)
/// after leaving the reading.
struct NowPlayingInset: ViewModifier {
    private var speaker: AzkarSpeaker { AzkarSpeaker.shared }

    func body(content: Content) -> some View {
        content
            .safeAreaInset(edge: .bottom) {
                if speaker.isActive {
                    ListenBar(title: speaker.title).padding(.horizontal, 16).padding(.bottom, 6)
                        .frame(maxWidth: 760)
                        .frame(maxWidth: .infinity)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                }
            }
            .animation(.smooth, value: speaker.isActive)
    }
}

extension View {
    func nowPlayingBar() -> some View { modifier(NowPlayingInset()) }
}

/// The player shown under the reader while the azkar are read aloud.
struct ListenBar: View {
    @Environment(AppModel.self) private var model
    let title: String
    private var speaker: AzkarSpeaker { AzkarSpeaker.shared }

    var body: some View {
        let t = ListenTexts.of(model.lang), lang = model.lang
        HStack(spacing: 6) {
            Image(systemName: "waveform").font(.title3).foregroundStyle(Theme.accent)
                .symbolEffect(.variableColor.iterative, isActive: !speaker.isPaused)
                .frame(width: 34)
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(.subheadline.weight(.semibold)).lineLimit(1)
                Text("\(lang.num(speaker.index + 1)) / \(lang.num(speaker.items.count))")
                    .font(.caption.monospacedDigit()).foregroundStyle(.secondary)
            }
            Spacer(minLength: 4)
            // Previous, play, next stay left to right in Arabic too, as on the Lock Screen and in every player
            // (a right-to-left row put "previous" on the right with its arrow still pointing left).
            HStack(spacing: 6) {
                control("backward.fill", t.previous) { speaker.previous() }.disabled(speaker.index == 0)
                control(speaker.isPaused ? "play.fill" : "pause.fill", speaker.isPaused ? t.resume : t.pause, big: true) {
                    speaker.isPaused ? speaker.resume() : speaker.pause()
                }
                control("forward.fill", t.next) { speaker.next() }.disabled(speaker.index + 1 >= speaker.items.count)
            }
            .environment(\.layoutDirection, .leftToRight)
            control("xmark", t.stop) { speaker.stop() }
        }
        .padding(.horizontal, 12).padding(.vertical, 10)
        // Over the page's content wherever it shows: a solid base under the card, so the list doesn't show through.
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
        .glassCard()
        .shadow(color: .black.opacity(0.12), radius: 14, y: 4)
    }

    private func control(_ symbol: String, _ label: String, big: Bool = false, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: symbol).font(big ? .title3.weight(.semibold) : .body.weight(.semibold))
                .frame(width: big ? 44 : 36, height: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .foregroundStyle(big ? Theme.accent : .primary)
        .accessibilityLabel(label)
    }
}

/// One dhikr: Arabic in Amiri, optional transliteration and translation, and a glass counter.
struct ZikrCard: View {
    @Environment(AppModel.self) private var model
    let zikr: Zikr
    let index: Int?
    let total: Int?
    let remaining: Int
    let chapterTitle: String
    var label: String? = nil
    /// Being read aloud now (highlighted), and how to start reading it.
    var speaking = false
    var onListen: (() -> Void)? = nil
    /// Counts one repetition, or all of them at once (`true`) for azkar said 100 times.
    let onCount: (Bool) -> Void

    var body: some View {
        let s = model.s
        let lang = model.lang
        let done = remaining == 0
        let fav = model.favorites.contains(zikr.id)

        VStack(spacing: 12) {
            HStack(spacing: 4) {
                if let index, let total {
                    Text("\(lang.num(index)) / \(lang.num(total))")
                        .font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                        .padding(.horizontal, 9).padding(.vertical, 3)
                        .background(Color.softFill, in: Capsule())
                }
                if let label { Text(label).font(.caption).foregroundStyle(.secondary).lineLimit(1) }
                Spacer()
                if let onListen {
                    IconAction(symbol: speaking ? "speaker.wave.2.fill" : "speaker.wave.2", label: ListenTexts.of(lang).listenThis, action: onListen)
                }
                IconAction(symbol: "doc.on.doc", label: s.copy) {
                    copyToPasteboard(shareText)
                    model.toast = s.copied
                }
                IconAction(symbol: "square.and.arrow.up", label: s.share) {
                    model.shareTarget = ShareTarget(zikr: zikr, title: chapterTitle)
                }
                IconAction(symbol: fav ? "heart.fill" : "heart", label: s.tabFavorites, tint: fav ? .pink : .accentColor) {
                    withAnimation(.bouncy) { model.toggleFavorite(zikr.id) }
                }
                .sensoryFeedback(.selection, trigger: fav) { _, _ in model.haptics }
            }

            VStack(spacing: 10) {
                Text(zikr.ar)
                    .font(.amiri(23 * model.textScale))
                    .lineSpacing(10 * model.textScale)
                    .multilineTextAlignment(.center)
                    .environment(\.layoutDirection, .rightToLeft)
                    .frame(maxWidth: .infinity)
                    .padding(.top, 4)
                if lang != .ar, model.showTranslit, !zikr.tr.isEmpty {
                    Text(zikr.tr)
                        .font(.system(size: 14 * model.textScale).italic())
                        .foregroundStyle(.secondary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                let meaning = zikr.meaning(lang)
                if model.showMeaning, !meaning.isEmpty {
                    Text(meaning)
                        .font(.system(size: 16 * model.textScale))
                        .foregroundStyle(.primary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
            }
            .opacity(done ? 0.5 : 1)

            if let ref = zikr.ref {
                Label(ref(lang), systemImage: "book.closed")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.tertiary)
                    .multilineTextAlignment(.center)
                    .opacity(done ? 0.5 : 1)
            }

            if zikr.repeatCount >= 100 && !done {
                Button { onCount(true) } label: {
                    HStack(spacing: 8) {
                        Image(systemName: "checkmark").font(.subheadline.weight(.bold))
                        Text(s.completed).font(.headline)
                        Text("· " + s.repeatTimes(zikr.repeatCount)).font(.subheadline).opacity(0.8)
                    }
                    .padding(.horizontal, 14).padding(.vertical, 4)
                }
                .prominentGlassButton()
                .tint(Theme.accent)
                .sensoryFeedback(.success, trigger: done) { _, _ in model.haptics }
            } else {
            Button(action: count) {
                HStack(spacing: 10) {
                    ZStack {
                        Circle().stroke(.quaternary, lineWidth: 3)
                        Circle()
                            .trim(from: 0, to: CGFloat(zikr.repeatCount - remaining) / CGFloat(zikr.repeatCount))
                            .stroke(Theme.accent, style: StrokeStyle(lineWidth: 3, lineCap: .round))
                            .rotationEffect(.degrees(-90))
                        if done {
                            Image(systemName: "checkmark").font(.footnote.bold()).foregroundStyle(.tint)
                        } else {
                            Text(lang.num(remaining)).font(.footnote.bold()).contentTransition(.numericText(countsDown: true))
                        }
                    }
                    .frame(width: 32, height: 32)
                    Text(done ? s.completed : s.repeatTimes(zikr.repeatCount))
                        .font(.subheadline.weight(.semibold))
                        .foregroundStyle(.tint)
                }
                .padding(.leading, 4).padding(.trailing, 10).padding(.vertical, 2)
            }
            .glassButton()
            .disabled(done)
            .sensoryFeedback(.increase, trigger: remaining) { _, _ in model.haptics }
            }
        }
        .padding(18)
        .glassCard()
        .overlay {
            if speaking { RoundedRectangle(cornerRadius: 26).strokeBorder(Theme.accent, lineWidth: 2) }
        }
        .contentShape(RoundedRectangle(cornerRadius: 22))
        .onTapGesture(perform: count)
    }

    private func count() { if remaining > 0 && zikr.repeatCount < 100 { onCount(false) } }

    private var shareText: String {
        var t = zikr.ar
        let m = zikr.meaning(model.lang)
        if !m.isEmpty { t += "\n\n" + m }
        return t + "\n\n— \(chapterTitle) · Islamic Azkar | أذكار إسلامية"
    }
}

private struct IconAction: View {
    let symbol: String
    let label: String
    var tint: Color = .accentColor
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(systemName: symbol).font(.system(size: 16, weight: .medium)).foregroundStyle(tint)
                .frame(width: 36, height: 36).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
    }
}

func copyToPasteboard(_ text: String) {
    #if os(iOS) || os(visionOS)
    UIPasteboard.general.string = text
    #else
    NSPasteboard.general.clearContents()
    NSPasteboard.general.setString(text, forType: .string)
    #endif
}

struct FavoritesView: View {
    @Environment(AppModel.self) private var model

    var body: some View {
        let data = AzkarData.shared
        let favs = model.favorites.compactMap { data.zikrById[$0] }.sorted { $0.id % 10000 < $1.id % 10000 }
        ScrollView {
            LazyVStack(spacing: 14) {
                if favs.isEmpty {
                    ContentUnavailableView(model.s.noFavorites, systemImage: "heart", description: Text(model.s.noFavoritesHint))
                        .padding(.top, 60)
                }
                ForEach(favs) { z in
                    let title = chapterTitle(z)
                    ZikrCard(zikr: z, index: nil, total: nil, remaining: model.remaining(z),
                             chapterTitle: title, label: title) { all in
                        model.setRemaining(z, all ? 0 : model.remaining(z) - 1)
                    }
                }
            }
            .padding(.horizontal, 16).padding(.bottom, 30)
            .frame(maxWidth: 760).frame(maxWidth: .infinity)
        }
        .background(Backdrop())
        .navigationTitle(model.s.tabFavorites)
    }

    private func chapterTitle(_ z: Zikr) -> String {
        guard let r = AzkarData.shared.reading(ofZikr: z.id) else { return model.s.book }
        return AzkarData.shared.title(r, model.s, model.lang)
    }
}
