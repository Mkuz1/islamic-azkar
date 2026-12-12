// Speaks a text file with the same Apple voice and settings the app's Listen feature uses
// (AzkarSpeaker: ar-SA / en-US / fr-FR, rate 0.42 for Arabic, 0.47 otherwise) and saves it as audio.
// Usage: swift tts_sample.swift <lang ar|en|fr> <text file> <output .caf>
import AVFoundation
import Foundation

let args = CommandLine.arguments
let lang = args[1]
let text = try! String(contentsOfFile: args[2], encoding: .utf8)
let out = URL(fileURLWithPath: args[3])

let code = ["ar": "ar-SA", "en": "en-US", "fr": "fr-FR"][lang]!
let voice = AVSpeechSynthesisVoice(language: code)
    ?? AVSpeechSynthesisVoice.speechVoices().first { $0.language.hasPrefix(lang) }
print("voice:", voice?.name ?? "none", voice?.identifier ?? "", voice?.language ?? "")

let u = AVSpeechUtterance(string: text)
u.voice = voice
u.rate = lang == "ar" ? 0.42 : 0.47

let synth = AVSpeechSynthesizer()
var file: AVAudioFile?
var finished = false
synth.write(u) { buffer in
    guard let pcm = buffer as? AVAudioPCMBuffer else { return }
    if pcm.frameLength == 0 { finished = true; return }
    if file == nil {
        file = try! AVAudioFile(forWriting: out, settings: pcm.format.settings,
                                commonFormat: pcm.format.commonFormat, interleaved: pcm.format.isInterleaved)
    }
    try! file!.write(from: pcm)
}
let deadline = Date().addingTimeInterval(180)
while !finished && Date() < deadline { RunLoop.main.run(until: Date().addingTimeInterval(0.2)) }
print(finished ? "done" : "timed out", file?.length ?? 0, "frames")
