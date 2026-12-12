import SwiftUI
import WatchKit

// MARK: - Now: the next prayer and a live countdown

struct NowPage: View {
    @Environment(WatchModel.self) private var model

    var body: some View {
        TimelineView(.everyMinute) { ctx in
            let lang = model.lang, m = model.m, t = model.t
            ScrollView { VStack(spacing: 3) {
                Text(Hijri.format(lang, Hijri.of(ctx.date))).font(.footnote).foregroundStyle(.secondary).lineLimit(1).minimumScaleFactor(0.7)
                if let next = model.next(ctx.date), let place = model.place {
                    Text(m.nextPrayer).font(.caption2).foregroundStyle(.secondary)
                    Text(m.prayers[next.index])
                        .font(lang == .ar ? .amiri(30, bold: true) : .system(size: 26, weight: .bold, design: .rounded))
                        .foregroundStyle(Brand.mushafGold).lineLimit(1).minimumScaleFactor(0.6)
                    Text(model.clock(next.time)).font(.system(size: 20, weight: .semibold, design: .rounded).monospacedDigit())
                    Text(timerInterval: ctx.date...max(ctx.date, next.time), countsDown: true)
                        .font(.system(.body, design: .rounded).monospacedDigit()).foregroundStyle(Brand.emeraldBright)
                        .multilineTextAlignment(.center)
                    Label(place.label(lang), systemImage: "location.fill").font(.caption2).foregroundStyle(.secondary).lineLimit(1)
                    // The azkar of the moment, until they are read.
                    if let r = dueReading(ctx.date), !model.doneToday(r) {
                        Button { model.open(r) } label: {
                            Label(AzkarData.shared.title(r, model.s, lang), systemImage: r == .morning ? "sun.max.fill" : "moon.stars.fill")
                                .font(.footnote.weight(.semibold)).lineLimit(1)
                        }
                        .tint(Brand.emerald)
                        .padding(.top, 4)
                    }
                } else {
                    Image(systemName: "location.circle").font(.largeTitle).foregroundStyle(Brand.mushafGold)
                    Text(t.setPlace).font(.headline).multilineTextAlignment(.center)
                    Button(t.useLocation) { model.useLocation() }.tint(Brand.emerald)
                    if model.locating { ProgressView() }
                }
            }
            .frame(maxWidth: .infinity) }
        }
        .containerBackground(Brand.mushafNight.gradient, for: .tabView)
    }

    /// Morning azkar between Fajr and noon, evening azkar between Asr and Isha.
    private func dueReading(_ now: Date) -> Reading? {
        guard let t = model.times(now) else { return nil }
        if now >= t[Prayers.fajr], Calendar.current.component(.hour, from: now) < 12 { return .morning }
        if now >= t[3], now < t[Prayers.isha] { return .evening }
        return nil
    }
}

// MARK: - Today's six times

struct TimesPage: View {
    @Environment(WatchModel.self) private var model

    var body: some View {
        TimelineView(.everyMinute) { ctx in
            let m = model.m
            ScrollView {
                VStack(spacing: 2) {
                    Text(model.t.today).font(.headline).foregroundStyle(Brand.mushafGold).frame(maxWidth: .infinity, alignment: .leading)
                    if let times = model.times(ctx.date) {
                        let next = model.next(ctx.date)?.index
                        ForEach(0..<6, id: \.self) { i in
                            let on = i == next && times[i] > ctx.date
                            HStack {
                                Text(m.prayers[i]).font(.body.weight(on ? .bold : .regular))
                                Spacer()
                                Text(model.clock(times[i])).font(.body.monospacedDigit().weight(on ? .bold : .regular))
                            }
                            .foregroundStyle(on ? Brand.mushafGold : i == Prayers.sunrise ? .secondary : .primary)
                            .padding(.vertical, 5).padding(.horizontal, 8)
                            .background(on ? Brand.emerald.opacity(0.35) : .clear, in: RoundedRectangle(cornerRadius: 8))
                        }
                        Text(m.methods[safe: model.method] ?? "").font(.caption2).foregroundStyle(.secondary).padding(.top, 4)
                    } else {
                        Text(model.t.setPlace).foregroundStyle(.secondary)
                    }
                }
            }
        }
        .containerBackground(Brand.mushafNight.gradient, for: .tabView)
    }
}

// MARK: - The azkar: morning, evening, before sleep

struct AzkarPage: View {
    @Environment(WatchModel.self) private var model

    var body: some View {
        let lang = model.lang, t = model.t
        ScrollView {
            VStack(spacing: 8) {
                Text(t.azkar).font(.headline).foregroundStyle(Brand.mushafGold).frame(maxWidth: .infinity, alignment: .leading)
                ForEach([Reading.morning, .evening, .chapter(28)], id: \.self) { r in
                    let done = model.doneToday(r), streak = AzkarHistory.streak(r.key)
                    NavigationLink(value: r) {
                        HStack(spacing: 10) {
                            Image(systemName: icon(r)).font(.body).foregroundStyle(.white)
                                .frame(width: 30, height: 30).background(color(r), in: RoundedRectangle(cornerRadius: 8))
                            VStack(alignment: .leading, spacing: 1) {
                                Text(AzkarData.shared.title(r, model.s, lang)).font(.body.weight(.semibold)).lineLimit(2).minimumScaleFactor(0.75)
                                Label(done ? t.doneToday : t.notYet, systemImage: done ? "checkmark.circle.fill" : "circle")
                                    .font(.caption2).foregroundStyle(done ? Brand.emeraldBright : .secondary).lineLimit(1)
                                if streak > 1 { Text(t.streak(streak)).font(.caption2).foregroundStyle(Brand.mushafGold).lineLimit(1) }
                            }
                            .multilineTextAlignment(.leading)
                            .frame(maxWidth: .infinity, alignment: .leading)
                        }
                    }
                }
            }
        }
        .containerBackground(Brand.mushafNight.gradient, for: .tabView)
    }

    private func icon(_ r: Reading) -> String { r == .morning ? "sun.max.fill" : r == .evening ? "moon.stars.fill" : "moon.zzz.fill" }
    private func color(_ r: Reading) -> Color { r == .morning ? .orange : r == .evening ? .indigo : .blue }
}

// MARK: - Reading on the wrist: one dhikr at a time, tap to count

struct ReaderView: View {
    @Environment(WatchModel.self) private var model
    let reading: Reading
    @State private var index = 0
    @State private var count = 0
    @State private var finished = false

    private var items: [Zikr] { AzkarData.shared.items(reading) }
    private var speaker: AzkarSpeaker { AzkarSpeaker.shared }
    private var mine: Bool { speaker.isActive && speaker.source == reading.key }

    var body: some View {
        let lang = model.lang, t = model.t
        Group {
            if finished {
                ScrollView { VStack(spacing: 6) {
                    Image(systemName: "checkmark.seal.fill").font(.system(size: 34)).foregroundStyle(Brand.mushafGold)
                    Text(t.doneTitle).font(.headline).multilineTextAlignment(.center)
                    Text(t.doneBody).font(.footnote).foregroundStyle(.secondary)
                    let streak = AzkarHistory.streak(reading.key)
                    if streak > 0 { Text(t.streak(streak)).font(.footnote).foregroundStyle(Brand.emeraldBright) }
                    Button(t.again) { index = 0; count = 0; finished = false }.tint(Brand.emerald)
                } }
            } else if let z = items[safe: index] {
                ScrollView {
                    VStack(spacing: 6) {
                        Text("\(lang.num(index + 1)) \(t.ofTotal) \(lang.num(items.count))").font(.caption2).foregroundStyle(.secondary)
                        Text(z.ar).font(.amiri(19)).multilineTextAlignment(.center).lineSpacing(4)
                            .environment(\.layoutDirection, .rightToLeft).fixedSize(horizontal: false, vertical: true)
                            .padding(.horizontal, 6).frame(maxWidth: .infinity)
                        if lang != .ar, !z.meaning(lang).isEmpty {
                            Text(z.meaning(lang)).font(.caption2).foregroundStyle(.secondary).multilineTextAlignment(.center)
                        }
                        Button(action: tap) {
                            VStack(spacing: 2) {
                                Text("\(lang.num(count)) / \(lang.num(z.repeatCount))").font(.title3.monospacedDigit().weight(.bold))
                                Text(t.tapToCount).font(.caption2)
                            }
                            .frame(maxWidth: .infinity)
                        }
                        .tint(Brand.emerald)
                        .padding(.top, 4)
                        listenRow
                    }
                }
            }
        }
        .navigationTitle(AzkarData.shared.title(reading, model.s, lang))
        .onAppear {
            if UserDefaults.standard.string(forKey: "ciScreen") == "done" { finished = true }
            if UserDefaults.standard.string(forKey: "ciScreen") == "listen" { index = 1; speaker.preview(items, at: 1, source: reading.key) }
        }
        .onChange(of: speaker.index) { _, i in if mine, items.indices.contains(i) { withAnimation { index = i; count = 0 } } }
        .onDisappear { if speaker.source == reading.key { speaker.stop() } }
    }

    /// Listen to this dhikr or to all from here; while reading: pause or resume, and stop.
    private var listenRow: some View {
        let lt = ListenTexts.of(model.lang)
        return HStack(spacing: 6) {
            if mine {
                Button { speaker.isPaused ? speaker.resume() : speaker.pause() } label: {
                    Image(systemName: speaker.isPaused ? "play.fill" : "pause.fill")
                }
                .accessibilityLabel(speaker.isPaused ? lt.resume : lt.pause)
                Button { speaker.stop() } label: { Image(systemName: "stop.fill") }.accessibilityLabel(lt.stop)
            } else {
                Button { speaker.play(items, from: index, all: false, lang: model.lang, source: reading.key) } label: {
                    Image(systemName: "speaker.wave.2.fill")
                }
                .accessibilityLabel(lt.listenThis)
                Button { speaker.play(items, from: index, all: true, lang: model.lang, source: reading.key) } label: {
                    Label(lt.listenAll, systemImage: "speaker.wave.3.fill").labelStyle(.titleAndIcon).font(.caption2).lineLimit(1)
                }
            }
        }
        .tint(Brand.mushafGold)
        .padding(.top, 2)
    }

    /// One more; at the dhikr's number, on to the next; after the last, the reading is complete.
    private func tap() {
        guard let z = items[safe: index] else { return }
        count += 1
        WKInterfaceDevice.current().play(.click)
        guard count >= z.repeatCount else { return }
        if index + 1 < items.count {
            withAnimation { index += 1; count = 0 }
        } else {
            finished = true
            model.completed(reading)
        }
    }
}

// MARK: - Settings

struct SettingsPage: View {
    @Environment(WatchModel.self) private var model
    @State private var typed = ""

    var body: some View {
        @Bindable var m = model
        let t = model.t, lang = model.lang
        List {
            Section(t.language) {
                Picker(t.language, selection: $m.lang) {
                    Text("العربية").tag(Lang.ar); Text("English").tag(Lang.en); Text("Français").tag(Lang.fr)
                }
            }
            Section(model.place?.label(lang) ?? t.setPlace) {
                Button { model.useLocation() } label: { Label(model.locating ? t.locating : t.useLocation, systemImage: "location.fill") }
                if model.locationFailed { Text(t.locationFailed).font(.footnote).foregroundStyle(.secondary) }
                NavigationLink { CityList() } label: { Label(t.cities, systemImage: "building.2") }
            }
            Section(t.prayerMethod) {
                Picker(t.prayerMethod, selection: $m.method) {
                    ForEach(CalcMethod.allCases) { c in Text(model.m.methods[safe: c.rawValue] ?? "").tag(c.rawValue) }
                }
                Toggle(t.hanafiAsr, isOn: $m.hanafi)
            }
            Section(t.reminders) {
                reminder(t.morningAfter, t.afterFajr, $m.morningOn, $m.morningAfter)
                reminder(t.eveningAfter, t.afterAsr, $m.eveningOn, $m.eveningAfter)
                reminder(t.sleepAfter, t.afterIsha, $m.sleepOn, $m.sleepAfter)
                Toggle(isOn: $m.prayerAlerts) {
                    VStack(alignment: .leading) { Text(t.prayerAlerts); Text(t.prayerAlertsNote).font(.caption2).foregroundStyle(.secondary) }
                }
            }
            syncSection
        }
        .containerBackground(Brand.mushafNight.gradient, for: .tabView)
    }

    /// Linked: the code, the last sync and "Sync now". Not linked: how to link, and the code field.
    @ViewBuilder
    private var syncSection: some View {
        let tt = model.tt, lang = model.lang
        Section(tt.sync) {
            if let code = model.syncCode {
                Label(tt.syncOn, systemImage: "checkmark.icloud.fill").foregroundStyle(Brand.emeraldBright)
                Text(AzkarSync.display(code)).font(.system(.footnote, design: .monospaced))
                if let last = model.lastSync {
                    Text("\(tt.lastSync): \(last.formatted(Date.FormatStyle(date: .abbreviated, time: .shortened).locale(lang.locale)))")
                        .font(.caption2).foregroundStyle(.secondary)
                }
                Button { model.syncNow() } label: { Label(tt.syncNow, systemImage: "arrow.triangle.2.circlepath") }
                Button(role: .destructive) { model.stopSync() } label: { Text(tt.stopSync).font(.footnote) }
            } else {
                Text(tt.syncIntro).font(.caption2).foregroundStyle(.secondary)
                TextField(tt.enterCode, text: $typed)
                    .textInputAutocapitalization(.characters).autocorrectionDisabled()
                Button {
                    model.link(typed)
                } label: { Label(model.linking ? tt.linking : tt.link, systemImage: "link") }
                .disabled(model.linking || AzkarSync.normalize(typed).count != 12)
                if model.linkFailed { Text(tt.linkFailed).font(.caption2).foregroundStyle(.orange) }
                Text(tt.fromPhone).font(.caption2).foregroundStyle(.secondary)
            }
        }
    }

    @ViewBuilder
    private func reminder(_ title: String, _ when: String, _ on: Binding<Bool>, _ after: Binding<Int>) -> some View {
        let t = model.t, lang = model.lang
        Toggle(isOn: on) {
            VStack(alignment: .leading) {
                Text(title)
                Text("\(lang.num(after.wrappedValue)) \(t.minutes) \(when)").font(.caption2).foregroundStyle(.secondary)
            }
        }
        if on.wrappedValue {
            Picker(when, selection: after) {
                ForEach([10, 20, 30, 45, 60, 90], id: \.self) { Text("\(lang.num($0)) \(t.minutes)").tag($0) }
            }
        }
    }
}

struct CityList: View {
    @Environment(WatchModel.self) private var model
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        List(Cities.all, id: \.self) { c in
            Button {
                model.place = c
                dismiss()
            } label: {
                HStack {
                    Text(c.label(model.lang))
                    Spacer()
                    if c == model.place { Image(systemName: "checkmark").foregroundStyle(Brand.mushafGold) }
                }
            }
        }
        .navigationTitle(model.t.cities)
    }
}
