import AVFoundation
import Foundation
import Observation

/// Reads the azkar aloud with the device's voices, in the app's language: the Arabic text in Arabic,
/// the English or French meaning in English or French (the Arabic text when a dhikr has no meaning in
/// that language). One dhikr, or all of them one after another from a given one. Shared by the iPhone,
/// iPad, Mac, Apple TV and Apple Watch apps.
@Observable
final class AzkarSpeaker: NSObject, AVSpeechSynthesizerDelegate {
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

    override init() {
        super.init()
        synth.delegate = self
    }

    var current: Zikr? { isActive ? items[safe: index] : nil }

    /// Starts reading `items[from]`, then (when `all`) the ones after it.
    func play(_ items: [Zikr], from: Int, all: Bool, lang: Lang, source: String) {
        guard items.indices.contains(from) else { return }
        self.items = items; self.index = from; self.all = all; self.lang = lang; self.source = source
        missingVoice = voice(for: lang) == nil && voice(for: .ar) == nil
        guard !missingVoice else { stop(); missingVoice = true; return }
        isActive = true; isPaused = false
        activateAudio()
        speakCurrent()
    }

    /// CI screenshots: the player as it looks while reading `items[at]`, without speaking.
    func preview(_ items: [Zikr], at: Int, source: String) {
        self.items = items; index = at; all = true; self.source = source; isActive = true; isPaused = false
    }

    func pause() {
        guard isActive, !isPaused else { return }
        synth.pauseSpeaking(at: .word)
        isPaused = true
    }

    func resume() {
        guard isActive, isPaused else { return }
        if synth.isPaused { synth.continueSpeaking() } else { speakCurrent() }
        isPaused = false
    }

    func stop() {
        spoken += 1
        synth.stopSpeaking(at: .immediate)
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
        let (text, l) = Self.text(z, lang)
        let u = AVSpeechUtterance(string: text)
        u.voice = voice(for: l) ?? voice(for: .ar)
        u.rate = l == .ar ? 0.42 : 0.47
        u.postUtteranceDelay = 0.6
        synth.speak(u)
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
        let token = spoken
        DispatchQueue.main.async { [self] in
            guard token == spoken, isActive, !isPaused else { return }
            if all, index + 1 < items.count {
                index += 1
                speakCurrent()
            } else {
                stop()
            }
        }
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
