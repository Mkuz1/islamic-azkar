import AVFoundation
import Foundation
import Observation

/// Reads the azkar aloud in the app's language: the Arabic text in Arabic, the English or French meaning
/// in English or French (the Arabic text when a dhikr has no meaning in that language). One dhikr, or all
/// of them one after another from a given one. Plays the app's recorded audio (Quran verses recited by
/// Salah Bukhatir), downloaded once and kept; without a connection, or on the Apple Watch, the device's
/// own voice reads instead. Shared by the iPhone, iPad, Mac, Apple TV and Apple Watch apps.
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
    /// The reading the list belongs to (to tell readers apart), e.g. "morning".
    private(set) var source = ""

    @ObservationIgnored private let synth = AVSpeechSynthesizer()
    @ObservationIgnored private var lang: Lang = .ar
    @ObservationIgnored private var spoken = 0   // utterances started, to ignore stale callbacks
    @ObservationIgnored private var player: AVAudioPlayer?

    override init() {
        super.init()
        synth.delegate = self
    }

    var current: Zikr? { isActive ? items[safe: index] : nil }

    /// Starts reading `items[from]`, then (when `all`) the ones after it.
    func play(_ items: [Zikr], from: Int, all: Bool, lang: Lang, source: String) {
        guard items.indices.contains(from) else { return }
        self.items = items; self.index = from; self.all = all; self.lang = lang; self.source = source
        missingVoice = false
        isActive = true; isPaused = false
        activateAudio()
        speakCurrent()
        #if !os(watchOS)
        // "Listen to all": fetch the rest of the reading now, so each one starts at once.
        if all { RecordedAudio.prefetch(items.dropFirst(from + 1).map { ($0.id, Self.text($0, lang).1) }) }
        #endif
    }

    /// CI screenshots: the player as it looks while reading `items[at]`, without speaking.
    func preview(_ items: [Zikr], at: Int, source: String) {
        self.items = items; index = at; all = true; self.source = source; isActive = true; isPaused = false
    }

    func pause() {
        guard isActive, !isPaused else { return }
        if let player { player.pause() } else { synth.pauseSpeaking(at: .word) }
        isPaused = true
    }

    func resume() {
        guard isActive, isPaused else { return }
        if let player { player.play() } else if synth.isPaused { synth.continueSpeaking() } else { speakCurrent() }
        isPaused = false
    }

    func stop() {
        spoken += 1
        synth.stopSpeaking(at: .immediate)
        player?.stop(); player = nil
        isActive = false; isPaused = false
        items = []; index = 0; source = ""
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
        #if os(watchOS)
        speakWithVoice(z)
        #else
        let token = spoken
        let (_, l) = Self.text(z, lang)
        Task { @MainActor in
            let file = await RecordedAudio.file(id: z.id, lang: l)
            guard token == spoken, isActive else { return }
            if let file, let p = try? AVAudioPlayer(contentsOf: file) {
                p.delegate = self
                player = p
                if !isPaused { p.play() }
            } else {
                speakWithVoice(z)
            }
        }
        #endif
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
        #if os(iOS) || os(tvOS) || os(watchOS)
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
        try? AVAudioSession.sharedInstance().setActive(true)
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
/// first time it is played and kept for offline use.
enum RecordedAudio {
    static let base = URL(string: "https://islamicazkar.net/audio/v1/")!
    /// Downloads under way, so a file asked for twice (playing and prefetching) is fetched once.
    nonisolated(unsafe) private static var inflight: [String: Task<URL?, Never>] = [:]
    private static let lock = NSLock()

    private static func local(_ name: String) -> URL? {
        FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask).first?
            .appendingPathComponent("listen-v1/\(name)")
    }

    static func file(id: Int, lang: Lang) async -> URL? {
        let name = "\(lang.rawValue)/\(id).m4a"
        guard let local = local(name) else { return nil }
        if FileManager.default.fileExists(atPath: local.path) { return local }
        let task: Task<URL?, Never> = lock.withLock {
            if let t = inflight[name] { return t }
            let t = Task { await download(name, to: local) }
            inflight[name] = t
            return t
        }
        let url = await task.value
        lock.withLock { inflight[name] = nil }
        return url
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

    private static func download(_ name: String, to local: URL) async -> URL? {
        var req = URLRequest(url: base.appendingPathComponent(name))
        req.timeoutInterval = 8
        guard let (tmp, resp) = try? await URLSession.shared.download(for: req),
              (resp as? HTTPURLResponse)?.statusCode == 200 else { return nil }
        try? FileManager.default.createDirectory(at: local.deletingLastPathComponent(), withIntermediateDirectories: true)
        if FileManager.default.fileExists(atPath: local.path) { return local }
        return (try? FileManager.default.moveItem(at: tmp, to: local)) != nil ? local : nil
    }
}

/// The listen controls' texts.
struct ListenTexts {
    let listen, listenThis, listenAll, pause, resume, stop, next, previous, noVoice: String

    static func of(_ lang: Lang) -> ListenTexts {
        switch lang {
        case .ar: ListenTexts(listen: "استمع", listenThis: "استمع لهذا الذكر", listenAll: "استمع للكل", pause: "إيقاف مؤقت",
                              resume: "متابعة", stop: "إيقاف", next: "التالي", previous: "السابق",
                              noVoice: "لا يوجد صوت لهذه اللغة على هذا الجهاز")
        case .en: ListenTexts(listen: "Listen", listenThis: "Listen to this dhikr", listenAll: "Listen to all", pause: "Pause",
                              resume: "Resume", stop: "Stop", next: "Next", previous: "Previous",
                              noVoice: "No voice for this language on this device")
        case .fr: ListenTexts(listen: "Écouter", listenThis: "Écouter ce dhikr", listenAll: "Tout écouter", pause: "Pause",
                              resume: "Reprendre", stop: "Arrêter", next: "Suivant", previous: "Précédent",
                              noVoice: "Aucune voix pour cette langue sur cet appareil")
        }
    }
}
