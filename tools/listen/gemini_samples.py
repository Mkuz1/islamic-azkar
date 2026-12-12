#!/usr/bin/env python3
"""Gemini text-to-speech samples of the azkar, to compare with the recorded voice ("Voice B"). Uses the
GEMINI_API_KEY environment variable (a GitHub secret). Picks the newest Gemini TTS model the key can use,
and reads the same texts as the Voice B samples with a few male voices. Writes WAV files to <out dir>.
Usage: gemini_samples.py <out dir>"""
import base64, json, os, sys, time, urllib.error, urllib.request, wave

KEY = os.environ["GEMINI_API_KEY"]
API = "https://generativelanguage.googleapis.com/v1beta"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

def call(path, body=None):
    req = urllib.request.Request(f"{API}/{path}", data=json.dumps(body).encode() if body else None,
                                 headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.load(r)

models = []
page = ""
while True:
    d = call("models?pageSize=200" + (f"&pageToken={page}" if page else ""))
    models += [m["name"] for m in d.get("models", []) if "tts" in m["name"]]
    page = d.get("nextPageToken")
    if not page: break
print("TTS models:", models)
# The newest version; a full model before a "lite" one, a release before a preview.
import re
def rank(n):
    v = tuple(int(x) for x in re.findall(r"gemini-(\d+)\.(\d+)", n)[0]) if re.search(r"gemini-\d+\.\d+", n) else (0, 0)
    return (v, "lite" not in n, "preview" not in n, "pro" in n)
# Newest first; when a model's free quota is used up, the next one is tried.
order = sorted(models, key=rank, reverse=True)
if os.environ.get("GEMINI_TTS_MODEL"): order = [os.environ["GEMINI_TTS_MODEL"]]
print("model order:", order)

# Only the text is sent: these models read any style direction aloud, and the newest one refuses a
# system instruction ("Developer instruction is not enabled for this model").
TEXTS = {
    # Quran verses are recited by Salah Bukhatir in the app, so no verse here.
    "_ar-1-ayat-al-kursi": ("ar", "أَعُوذُ بِاللَّهِ مِنَ الشَّيطَانِ الرَّجِيمِ. اللَّهُ لاَ إِلَهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ، لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ، لَّهُ مَا فِي السَّمَوَاتِ وَمَا فِي الأَرْضِ، مَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ، يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ، وَلاَ يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلاَّ بِمَا شَاء، وَسِعَ كُرْسِيُّهُ السَّمَوَاتِ وَالْأَرْضَ، وَلاَ يَؤُودُهُ حِفْظُهُمَا، وَهُوَ الْعَلِيُّ الْعَظِيمُ."),
    "ar-2-allahumma-bika-asbahna": ("ar", "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ."),
    "ar-3-sayyid-al-istighfar": ("ar", "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ."),
    "en-allahumma-bika-asbahna": ("en", "O Allah, by your leave we have reached the morning and by Your leave we have reached the evening, by Your leave we live and die and unto You is our resurrection."),
    "fr-allahumma-bika-asbahna": ("fr", "Ô Allah, c'est par Toi que nous atteignons le matin et par Toi que nous atteignons le soir, par Toi nous vivons, par Toi nous mourons, et vers Toi est la résurrection."),
}
VOICES = ["Charon", "Algieba"]   # calm male voices

for voice in VOICES:
    for name, (lang, text) in TEXTS.items():
        if name.startswith("_"): continue
        body = {
            "contents": [{"parts": [{"text": text}]}],
            "generationConfig": {
                "responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
            },
        }
        d = None
        while order and d is None:
            model = order[0]
            for attempt in range(3):
                try:
                    d = call(f"{model}:generateContent", body); break
                except urllib.error.HTTPError as e:
                    msg = e.read().decode()[:300].replace("\n", " ")
                    print(voice, name, model, e.code, msg, flush=True)
                    if e.code == 429 and "quota" in msg and attempt == 1:
                        print(model, "quota used up, next model", flush=True); order.pop(0); break
                    if e.code == 400: order.pop(0); break
                    time.sleep(30 * (attempt + 1))
                except Exception as e:
                    print(voice, name, "retry", e, flush=True); time.sleep(15)
            else:
                break
        if d is None:
            if not order: print("no model has quota left", flush=True); break
            continue
        part = d["candidates"][0]["content"]["parts"][0]["inlineData"]
        raw, mime = base64.b64decode(part["data"]), part.get("mimeType", "")
        path = f"{out}/gemini-{voice}-{name}.wav"
        print("model", model, flush=True)
        if raw[:4] == b"RIFF" or "wav" in mime:     # a whole WAV file
            open(path, "wb").write(raw)
            with wave.open(path) as w: secs = w.getnframes() / w.getframerate()
        else:                                        # raw 16-bit PCM, e.g. audio/L16;codec=pcm;rate=24000
            rate = 24000
            for p in mime.split(";"):
                if p.strip().startswith("rate="): rate = int(p.split("=")[1])
            with wave.open(path, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(raw)
            secs = len(raw) / 2 / rate
        print(voice, name, f"{secs:.1f}s", flush=True)
        time.sleep(20)   # stay under the free tier's per-minute limit
