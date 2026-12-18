import AVFoundation
import Foundation
import MediaPlayer
import Observation

/// Reads the azkar aloud in the app's language: the Arabic text in Arabic, the English or French meaning
/// in English or French (the Arabic text when a dhikr has no meaning in that language). One dhikr, or all
/// of them one after another from a given one. Plays the app's recorded audio (Quran verses recited by
/// Salah Bukhatir), downloaded once and kept; without a connection the device's own voice reads instead.
/// Shared by the iPhone, iPad, Mac, Apple TV and Apple Watch apps.
@Observable
final class AzkarSpeaker: NSObject, AVSpeechSynthesizerDelegate, AVAudioPlayerDelegate {
    static let shared = AzkarSpeaker()

    /// What is being read: the list, the one being read now, and whether it goes on to the next.
    private(set) var items: [Zikr] = []
    private(set) var index = 0
    private(set) var all = false
    private(set) var isActive = false
    private(set) var isPaused = false
    /// Set when the device has no voice for the language (cleared on the next play).
    var missingVoice = false
    /// The reading the list belongs to (to tell readers apart), e.g. "morning", and its title (the player bar).
    private(set) var source = ""
    private(set) var title = ""

    @ObservationIgnored private let synth = AVSpeechSynthesizer()
    @ObservationIgnored private var lang: Lang = .ar
    @ObservationIgnored private var spoken = 0   // utterances started, to ignore stale callbacks
    @ObservationIgnored private var player: AVAudioPlayer?

    override init() {
        super.init()
        synth.delegate = self
        setUpRemoteControls()
        Task.detached(priority: .utility) { await RecordedAudio.prepare() }   // which kept recordings were corrected
    }

    var current: Zikr? { isActive ? items[safe: index] : nil }

    /// Starts reading `items[from]`, then (when `all`) the ones after it.
    func play(_ items: [Zikr], from: Int, all: Bool, lang: Lang, source: String, title: String = "") {
        guard items.indices.contains(from) else { return }
        self.items = items; self.index = from; self.all = all; self.lang = lang; self.source = source; self.title = title
        missingVoice = false
        isActive = true; isPaused = false
        activateAudio()
        speakCurrent()
        // "Listen to all": fetch the rest of the reading now, so each one starts at once.
        if all { RecordedAudio.prefetch(items.dropFirst(from + 1).map { ($0.id, Self.text($0, lang).1) }) }
    }

    /// CI screenshots: the player as it looks while reading `items[at]`, without speaking.
    func preview(_ items: [Zikr], at: Int, source: String, title: String = "") {
        self.items = items; index = at; all = true; self.source = source; self.title = title; isActive = true; isPaused = false
    }

    func pause() {
        guard isActive, !isPaused else { return }
        if let player { player.pause() } else { synth.pauseSpeaking(at: .word) }
        isPaused = true
        updateNowPlaying()
    }

    func resume() {
        guard isActive, isPaused else { return }
        if let player { player.play() } else if synth.isPaused { synth.continueSpeaking() } else { speakCurrent() }
        isPaused = false
        updateNowPlaying()
    }

    func stop() {
        spoken += 1
        synth.stopSpeaking(at: .immediate)
        player?.stop(); player = nil
        isActive = false; isPaused = false
        items = []; index = 0; source = ""; title = ""
        updateNowPlaying()
    }

    func next() { move(to: index + 1) }
    func previous() { move(to: index - 1) }

    private func move(to i: Int) {
        guard isActive, items.indices.contains(i) else { return }
        index = i; isPaused = false
        speakCurrent()
    }

    /// The text read for a dhikr, and its language.
    static func text(_ z: Zikr, _ lang: Lang) -> (String, Lang) {
        let meaning = z.meaning(lang).trimmingCharacters(in: .whitespacesAndNewlines)
        let (t, l): (String, Lang) = lang == .ar || meaning.isEmpty ? (z.ar, .ar) : (meaning, lang)
        let clean = t.replacingOccurrences(of: "[﴿﴾«»\u{06DD}*]", with: " ", options: .regularExpression)
            .replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
        return (clean.trimmingCharacters(in: .whitespaces), l)
    }

    private func speakCurrent() {
        guard let z = items[safe: index] else { return stop() }
        spoken += 1
        synth.stopSpeaking(at: .immediate)
        player?.stop(); player = nil
        let token = spoken
        let (_, l) = Self.text(z, lang)
        updateNowPlaying()
        Task { @MainActor in
            let file = await RecordedAudio.file(id: z.id, lang: l)
            guard token == spoken, isActive else { return }
            if let file, let p = try? AVAudioPlayer(contentsOf: file) {
                p.delegate = self
                player = p
                if !isPaused { p.play() }
                updateNowPlaying()   // now with the recording's length
            } else {
                speakWithVoice(z)
            }
        }
    }

    /// The device's own voice, when the recording can't be had.
    private func speakWithVoice(_ z: Zikr) {
        let (text, l) = Self.text(z, lang)
        guard let v = voice(for: l) ?? voice(for: .ar) else { stop(); missingVoice = true; return }
        let u = AVSpeechUtterance(string: text)
        u.voice = v
        u.rate = l == .ar ? 0.42 : 0.47
        u.postUtteranceDelay = 0.6
        synth.speak(u)
    }

    private func finished() {
        let token = spoken
        DispatchQueue.main.asyncAfter(deadline: .now() + (player == nil ? 0 : 0.6)) { [self] in
            guard token == spoken, isActive, !isPaused else { return }
            player = nil
            if all, index + 1 < items.count {
                index += 1
                speakCurrent()
            } else {
                stop()
            }
        }
    }

    private func voice(for l: Lang) -> AVSpeechSynthesisVoice? {
        let code = l == .ar ? "ar" : l == .fr ? "fr" : "en"
        let preferred = l == .ar ? "ar-SA" : l == .fr ? "fr-FR" : "en-US"
        if let v = AVSpeechSynthesisVoice(language: preferred) { return v }
        return AVSpeechSynthesisVoice.speechVoices().first { $0.language.hasPrefix(code) }
    }

    private func activateAudio() {
        #if os(iOS) || os(tvOS) || os(watchOS) || os(visionOS)
        // No mixing options (.duckOthers mixes with other audio): only an app that does not mix becomes the
        // "now playing" app, with its controls on the Lock Screen and in Control Center.
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [])
        try? AVAudioSession.sharedInstance().setActive(true)
        #endif
    }

    // MARK: Lock Screen, Control Center, headphones and the Mac's media keys

    private func setUpRemoteControls() {
        let c = MPRemoteCommandCenter.shared()
        c.playCommand.addTarget { [weak self] _ in self?.resume(); return .success }
        c.pauseCommand.addTarget { [weak self] _ in self?.pause(); return .success }
        c.togglePlayPauseCommand.addTarget { [weak self] _ in
            guard let self else { return .commandFailed }
            isPaused ? resume() : pause(); return .success
        }
        c.nextTrackCommand.addTarget { [weak self] _ in self?.next(); return .success }
        c.previousTrackCommand.addTarget { [weak self] _ in self?.previous(); return .success }
        c.stopCommand.addTarget { [weak self] _ in self?.stop(); return .success }
        #if os(iOS) || os(macOS) || os(visionOS)
        c.changePlaybackPositionCommand.addTarget { [weak self] e in
            guard let self, let player = self.player, let e = e as? MPChangePlaybackPositionCommandEvent else { return .commandFailed }
            player.currentTime = e.positionTime
            self.updateNowPlaying()
            return .success
        }
        #endif
    }

    /// What the system shows while the azkar play: the reading and which dhikr of it.
    private func updateNowPlaying() {
        let center = MPNowPlayingInfoCenter.default()
        guard isActive else {
            center.nowPlayingInfo = nil
            #if os(macOS)
            center.playbackState = .stopped
            #endif
            return
        }
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: title.isEmpty ? "Islamic Azkar" : title,
            MPMediaItemPropertyArtist: "\(lang.num(index + 1)) / \(lang.num(items.count))",
            MPMediaItemPropertyAlbumTitle: "Islamic Azkar",
            MPNowPlayingInfoPropertyPlaybackRate: isPaused ? 0.0 : 1.0,
        ]
        // The recording's length and position: the Lock Screen's progress bar (and dragging it).
        if let player {
            info[MPMediaItemPropertyPlaybackDuration] = player.duration
            info[MPNowPlayingInfoPropertyElapsedPlaybackTime] = player.currentTime
        }
        center.nowPlayingInfo = info
        #if os(macOS)
        center.playbackState = isPaused ? .paused : .playing
        #endif
    }

    // MARK: AVSpeechSynthesizerDelegate

    func speechSynthesizer(_ synthesizer: AVSpeechSynthesizer, didFinish utterance: AVSpeechUtterance) {
        DispatchQueue.main.async { [self] in finished() }
    }

    func audioPlayerDidFinishPlaying(_ p: AVAudioPlayer, successfully flag: Bool) {
        DispatchQueue.main.async { [self] in if p === player { finished() } }
    }
}

/// The app's recorded azkar audio: one file per dhikr and language on islamicazkar.net, downloaded the
/// first time it is played (or all at once from Settings) and kept for offline use.
enum RecordedAudio {
    static let base = URL(string: "https://islamicazkar.net/audio/v1/")!
    /// Downloads under way, so a file asked for twice (playing and prefetching) is fetched once.
    nonisolated(unsafe) private static var inflight: [String: Task<URL?, Never>] = [:]
    private static let lock = NSLock()

    /// Kept in Application Support (not Caches, which the system may empty), left out of backups.
    /// Apple TV apps may write only to Caches (Application Support can't be created there, so every
    /// download failed and the device's voice read instead): there a clip the system clears is downloaded again.
    private static func local(_ name: String) -> URL? {
        #if os(tvOS)
        let base = FileManager.SearchPathDirectory.cachesDirectory
        #else
        let base = FileManager.SearchPathDirectory.applicationSupportDirectory
        #endif
        guard var dir = FileManager.default.urls(for: base, in: .userDomainMask).first?
            .appendingPathComponent("listen-v1", isDirectory: true) else { return nil }
        if !FileManager.default.fileExists(atPath: dir.path) {
            try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
            var v = URLResourceValues(); v.isExcludedFromBackup = true
            try? dir.setResourceValues(v)
        }
        return name.isEmpty ? dir : dir.appendingPathComponent(name)
    }

    // MARK: Corrected recordings
    // The site lists a fingerprint of every recording (audio-index.json, "ar/10080": "1f3a9c0e"). A kept
    // copy whose fingerprint differs (or was kept before fingerprints existed) is downloaded again, so a
    // corrected recording reaches every device. Without a connection the kept copy plays as it is.

    /// The site's fingerprints, fetched once a launch (the last ones are kept for offline use).
    nonisolated(unsafe) private static var index: [String: String]?
    nonisolated(unsafe) private static var indexTask: Task<Void, Never>?
    /// The fingerprint of each kept copy, as it was when downloaded.
    nonisolated(unsafe) private static var kept: [String: String] = {
        guard let u = local("kept.json"), let d = try? Data(contentsOf: u) else { return [:] }
        return (try? JSONDecoder().decode([String: String].self, from: d)) ?? [:]
    }()

    private static func loadIndex() async {
        let task: Task<Void, Never> = lock.withLock {
            if let t = indexTask { return t }
            let t = Task {
                var req = URLRequest(url: URL(string: "https://islamicazkar.net/audio-index.json")!)
                req.timeoutInterval = 6
                req.cachePolicy = .reloadIgnoringLocalCacheData
                var got: [String: String]?
                if let (d, r) = try? await URLSession.shared.data(for: req), (r as? HTTPURLResponse)?.statusCode == 200,
                   let i = try? JSONDecoder().decode([String: String].self, from: d) {
                    got = i
                    if let u = local("index.json") { try? d.write(to: u) }
                } else if let u = local("index.json"), let d = try? Data(contentsOf: u) {
                    got = try? JSONDecoder().decode([String: String].self, from: d)
                }
                lock.withLock { index = got }
            }
            indexTask = t
            return t
        }
        await task.value
    }

    /// A kept copy that the site has replaced since it was downloaded.
    private static func outdated(_ key: String) -> Bool {
        lock.withLock { index?[key].map { $0 != kept[key] } ?? false }
    }

    private static func markKept(_ key: String) {
        let data: Data? = lock.withLock {
            kept[key] = index?[key]
            return try? JSONEncoder().encode(kept)
        }
        if let data, let u = local("kept.json") { try? data.write(to: u, options: .atomic) }
    }

    /// Fetches the fingerprints, so `isSaved` knows which kept copies are outdated.
    static func prepare() async { await loadIndex() }

    static func file(id: Int, lang: Lang) async -> URL? {
        let key = "\(lang.rawValue)/\(id)", name = key + ".m4a"
        guard let local = local(name) else { return nil }
        await loadIndex()
        let have = FileManager.default.fileExists(atPath: local.path)
        if have && !outdated(key) { return local }
        let task: Task<URL?, Never> = lock.withLock {
            if let t = inflight[name] { return t }
            let t = Task { await download(name, to: local) }
            inflight[name] = t
            return t
        }
        let url = await task.value
        lock.withLock { inflight[name] = nil }
        if url != nil { markKept(key) }
        return url ?? (have ? local : nil)   // offline: the copy kept before
    }

    /// Fetches these recordings one after another in the background; stops at the first that
    /// can't be had (offline, or not recorded).
    static func prefetch(_ list: [(Int, Lang)]) {
        Task.detached(priority: .utility) {
            for (id, lang) in list {
                if await file(id: id, lang: lang) == nil { return }
            }
        }
    }

    /// Kept on the device, and not replaced on the site since (as far as the last fingerprints know).
    static func isSaved(id: Int, lang: Lang) -> Bool {
        let key = "\(lang.rawValue)/\(id)"
        return (local(key + ".m4a").map { FileManager.default.fileExists(atPath: $0.path) } ?? false) && !outdated(key)
    }

    static func removeAll() {
        if let dir = local("") { try? FileManager.default.removeItem(at: dir) }
        lock.withLock { kept = [:] }
    }

    private static func download(_ name: String, to local: URL) async -> URL? {
        var req = URLRequest(url: base.appendingPathComponent(name))
        req.timeoutInterval = 8
        guard let (tmp, resp) = try? await URLSession.shared.download(for: req),
              (resp as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        try? FileManager.default.createDirectory(at: local.deletingLastPathComponent(), withIntermediateDirectories: true)
        if FileManager.default.fileExists(atPath: local.path) {   // an outdated copy: replaced
            return (try? FileManager.default.replaceItemAt(local, withItemAt: tmp)) != nil ? local : nil
        }
        return (try? FileManager.default.moveItem(at: tmp, to: local)) != nil ? local : nil
    }
}

#if !os(watchOS)
/// Settings → "Download all azkar audio": every dhikr's recording in the app's language, kept on the
/// device so listening works without a connection.
@Observable
final class AudioDownloads {
    static let shared = AudioDownloads()

    private(set) var running = false
    private(set) var done = 0
    private(set) var total = 0
    /// The last run stopped early: offline, or the recordings aren't on the server.
    private(set) var failed = false
    @ObservationIgnored private var task: Task<Void, Never>?

    /// Each dhikr once, with the language it is read in for the app's language.
    static func list(_ lang: Lang) -> [(Int, Lang)] {
        AzkarData.shared.zikrById.values.sorted { $0.id < $1.id }.map { ($0.id, AzkarSpeaker.text($0, lang).1) }
    }

    /// How many of the app language's recordings are on the device.
    func refresh(_ lang: Lang) {
        guard !running else { return }
        let list = Self.list(lang)
        total = list.count
        done = list.filter { RecordedAudio.isSaved(id: $0.0, lang: $0.1) }.count
    }

    var complete: Bool { total > 0 && done == total }

    func start(_ lang: Lang) {
        guard !running else { return }
        let list = Self.list(lang)
        running = true; failed = false; total = list.count
        task = Task { @MainActor in
            await RecordedAudio.prepare()   // outdated copies count as not downloaded
            done = list.filter { RecordedAudio.isSaved(id: $0.0, lang: $0.1) }.count
            let todo = list.filter { !RecordedAudio.isSaved(id: $0.0, lang: $0.1) }
            var streak = 0   // misses in a row
            await withTaskGroup(of: Bool.self) { group in
                var next = todo.makeIterator()
                for _ in 0..<4 { if let (id, l) = next.next() { group.addTask { await RecordedAudio.file(id: id, lang: l) != nil } } }
                for await ok in group {
                    if Task.isCancelled { group.cancelAll(); break }
                    if ok { done += 1; streak = 0 } else { streak += 1 }
                    // Many misses in a row: offline, or not on the server, so stop.
                    if streak >= 8 { group.cancelAll(); break }
                    if let (id, l) = next.next() { group.addTask { await RecordedAudio.file(id: id, lang: l) != nil } }
                }
            }
            failed = done < total
            running = false
        }
    }

    func cancel() { task?.cancel(); task = nil; running = false }

    /// Deletes the downloaded recordings (all languages).
    func remove(_ lang: Lang) {
        cancel()
        RecordedAudio.removeAll()
        refresh(lang)
    }
}
#endif

/// One reading's recordings kept on the device (the Apple Watch downloads each reading on its own).
@Observable
final class ReadingDownloads {
    static let shared = ReadingDownloads()

    struct State: Equatable { var done = 0, total = 0, running = false, failed = false
        var complete: Bool { total > 0 && done == total } }
    private(set) var states: [String: State] = [:]
    @ObservationIgnored private var tasks: [String: Task<Void, Never>] = [:]

    private static func list(_ r: Reading, _ lang: Lang) -> [(Int, Lang)] {
        AzkarData.shared.items(r).map { ($0.id, AzkarSpeaker.text($0, lang).1) }
    }

    func state(_ r: Reading) -> State { states[r.key] ?? State() }

    /// CI screenshots: one reading downloaded, one downloading.
    @ObservationIgnored private var previewing = false
    func preview() {
        previewing = true
        states = ["morning": State(done: 23, total: 23), "evening": State(done: 9, total: 22, running: true),
                  "c28": State(done: 0, total: AzkarData.shared.items(.chapter(28)).count)]
    }

    func refresh(_ r: Reading, _ lang: Lang) {
        guard !previewing, states[r.key]?.running != true else { return }
        let l = Self.list(r, lang)
        states[r.key] = State(done: l.filter { RecordedAudio.isSaved(id: $0.0, lang: $0.1) }.count, total: l.count)
    }

    func start(_ r: Reading, _ lang: Lang) {
        guard states[r.key]?.running != true else { return }
        let l = Self.list(r, lang)
        states[r.key] = State(done: 0, total: l.count, running: true)
        tasks[r.key] = Task { @MainActor in
            await RecordedAudio.prepare()   // outdated copies count as not downloaded
            let todo = l.filter { !RecordedAudio.isSaved(id: $0.0, lang: $0.1) }
            states[r.key]?.done = l.count - todo.count
            var streak = 0
            for (id, lang) in todo {
                if Task.isCancelled { break }
                if await RecordedAudio.file(id: id, lang: lang) != nil { states[r.key]?.done += 1; streak = 0 } else { streak += 1 }
                if streak >= 4 { break }   // offline, or not on the server
            }
            states[r.key]?.running = false
            if let s = states[r.key] { states[r.key]?.failed = !s.complete && !Task.isCancelled }
        }
    }

    func cancel(_ r: Reading) { tasks[r.key]?.cancel(); states[r.key]?.running = false }

    /// Deletes every downloaded recording, then counts again.
    func removeAll(_ readings: [Reading], _ lang: Lang) {
        readings.forEach(cancel)
        RecordedAudio.removeAll()
        readings.forEach { refresh($0, lang) }
    }
}

/// The listen controls' texts.
struct ListenTexts {
    let listen, listenThis, listenAll, pause, resume, stop, next, previous, noVoice: String
    var download = "", downloadHint = "", downloading = "", downloaded = "", cancel = "", remove = "", downloadFailed = ""

    static func of(_ lang: Lang) -> ListenTexts {
        switch lang {
        case .ar: ListenTexts(listen: "استمع", listenThis: "استمع لهذا الذكر", listenAll: "تشغيل الكل", pause: "إيقاف مؤقت",
                              resume: "متابعة", stop: "إيقاف", next: "التالي", previous: "السابق",
                              noVoice: "لا يوجد صوت لهذه اللغة على هذا الجهاز",
                              download: "تنزيل صوت الأذكار", downloadHint: "للاستماع إلى كل الأذكار دون إنترنت",
                              downloading: "جارٍ التنزيل", downloaded: "تم التنزيل، الاستماع يعمل دون إنترنت",
                              cancel: "إلغاء", remove: "حذف الملفات", downloadFailed: "تعذّر تنزيل بعض الملفات، حاول مرة أخرى")
        case .en: ListenTexts(listen: "Listen", listenThis: "Listen to this dhikr", listenAll: "Play all", pause: "Pause",
                              resume: "Resume", stop: "Stop", next: "Next", previous: "Previous",
                              noVoice: "No voice for this language on this device",
                              download: "Download azkar audio", downloadHint: "Listen to all the azkar without internet",
                              downloading: "Downloading", downloaded: "Downloaded: listening works offline",
                              cancel: "Cancel", remove: "Remove downloads", downloadFailed: "Some files couldn't be downloaded. Try again.")
        case .fr: ListenTexts(listen: "Écouter", listenThis: "Écouter ce dhikr", listenAll: "Tout lire", pause: "Pause",
                              resume: "Reprendre", stop: "Arrêter", next: "Suivant", previous: "Précédent",
                              noVoice: "Aucune voix pour cette langue sur cet appareil",
                              download: "Télécharger l'audio des azkar", downloadHint: "Écouter tous les azkar sans internet",
                              downloading: "Téléchargement", downloaded: "Téléchargé : l'écoute fonctionne hors ligne",
                              cancel: "Annuler", remove: "Supprimer les fichiers", downloadFailed: "Certains fichiers n'ont pas pu être téléchargés. Réessayez.")
        }
    }
}
