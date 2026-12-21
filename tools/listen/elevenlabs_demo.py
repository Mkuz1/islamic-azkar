#!/usr/bin/env python3
"""A demo of Arabic azkar read by ElevenLabs Arabic voices, spelled for the voice with the reviewer's rules
(store/listen/arabic-voice-rules.md): joining inside a phrase (wasl: the connecting alif and the lam before a
sun letter not said, the sukun before them given a vowel, the long vowel before them shortened), silent letters,
the dagger alif read long, the lam of الله thin after a kasra (phonetic.py, tarqeeq.py), and the pausal form
(waqf) on the last word before every comma, full stop and the end. The text keeps its full tashkeel.

Each dhikr is read phrase by phrase (the text between two pauses), with the phrase before and after given as
context so the intonation flows, and joined with a short stop at a comma and a longer one at a full stop, as
the app's other recordings are. Every phrase is transcribed (faster-whisper) and read again (up to 3 times)
when words are missing.

Uses ELEVENLABS_API_KEY (a GitHub secret). Writes <out>/<voice>-<model>-<id>.wav and <out>/texts.txt (each
dhikr as shown and as spelled for the voice). Usage: elevenlabs_demo.py <out dir>"""
import difflib, io, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
import numpy as np, soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from phonetic import speak

KEY = os.environ["ELEVENLABS_API_KEY"]
API = "https://api.elevenlabs.io"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
SR = 44100

# Azkar without Quran verses (those come from Sheikh Bukhatir's recitation), chosen to exercise the rules:
# 20077 wasl (لِلَّهِ, الْمُلْكُ, هَذِهِ اللَّيْلَةِ), 20079 the long Sayyid al-Istighfar, 20086 iltiqa' and waqf on
# tanween (شَيْءٌ), 254 a hadith (صلى الله عليه وسلم, قَالَ, الله heavy after a fatha and thin after a kasra).
IDS = [20077, 20079, 20086, 254]
here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, "../../IslamicAzkar/ios/Shared/azkar.json")))
byid = {z["id"]: z for z in data["morning"] + data["evening"] + [z for c in data["chapters"] for z in c["items"]]}

FATHATAN, DAMMATAN, KASRATAN, FATHA, DAMMA, KASRA, SHADDA, SUKUN = (chr(c) for c in range(0x064B, 0x0653))
VOWELS = FATHATAN + DAMMATAN + KASRATAN + FATHA + DAMMA + KASRA
PAUSE = {"،": 0.45, ",": 0.45, "؛": 0.6, ":": 0.45, ".": 0.85, "!": 0.85, "؟": 0.85}


def waqf_word(w):
    """The pausal form of one fully vowelled word (as record_waqf.py)."""
    if re.search(f"{FATHATAN}ا$|ا{FATHATAN}$", w):                # مُحَمَّدًا → مُحَمَّدَا (long ā)
        return re.sub(f"{FATHATAN}ا$|ا{FATHATAN}$", FATHA + "ا", w)
    if re.search(f"ء{FATHATAN}$", w):                              # سَمَاءً → سَمَاءَا
        return w[:-1] + FATHA + "ا"
    m = re.match(f"^(.*)ة[{VOWELS}]*$", w)                          # رَحْمَةٌ → رَحْمَهْ
    if m:
        return m.group(1) + "ه" + SUKUN
    m = re.match(f"^(.*?)([^{VOWELS}{SHADDA}{SUKUN}])([{VOWELS}{SHADDA}]+)$", w)
    if m and re.search(f"[{VOWELS}]", m.group(3)):
        return m.group(1) + m.group(2) + (SHADDA if SHADDA in m.group(3) else "") + SUKUN
    return w


def clean(t):
    """The dhikr as read: without the notes in brackets ((ثلاث مرات)) and the speaker's «قال:» kept."""
    t = re.sub(r"\([^)]*\)", "", t)
    return re.sub(r"\s+", " ", t).strip()


def phrases(t):
    """(phrase spelled for the voice, the pause after it) for each stretch between two pauses."""
    spoken = speak(clean(t))
    for m in re.finditer(r"([^،,؛:.!؟]+)([،,؛:.!؟]*)", spoken):
        words = m.group(1).split()
        if not any(re.search("[ء-ي]", w) for w in words): continue
        words[-1] = waqf_word(words[-1])
        yield " ".join(words), (m.group(2) or ".")[0]


def call(path, body=None, raw=False):
    req = urllib.request.Request(f"{API}{path}", data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read() if raw else json.load(r)


try:   # a key limited to speech may not read the account; that is fine
    sub = call("/v1/user/subscription")
    print("plan:", sub.get("tier"), "characters:", sub.get("character_count"), "/", sub.get("character_limit"), flush=True)
except urllib.error.HTTPError as e:
    print("subscription:", e.code, e.read()[:300], flush=True)

# Voices: calm, mature male Arabic voices from the voice library (Modern Standard Arabic first), added to the
# account so they can be used.
voices = []
for q in ({"language": "ar", "gender": "male", "use_cases": "narrative_story"}, {"language": "ar", "gender": "male"}):
    try:
        lib = call("/v1/shared-voices?" + urllib.parse.urlencode({"page_size": 40, "sort": "usage_character_count_1y", **q}))
    except urllib.error.HTTPError as e:
        print("shared-voices:", e.code, e.read()[:300], flush=True); raise
    for v in lib.get("voices", []):
        desc = f"{v.get('accent')} {v.get('descriptive')} {v.get('age')} {v.get('description', '')[:80]}"
        print("library:", v.get("name"), "|", desc, flush=True)
        if v.get("age") == "young" or v.get("descriptive") in ("energetic", "excited", "playful"): continue
        if any(v["voice_id"] == x for x, _ in voices): continue
        try:
            call(f"/v1/voices/add/{v['public_owner_id']}/{v['voice_id']}", {"new_name": v["name"][:40]})
        except urllib.error.HTTPError as e:
            if e.code != 400: print("add", v.get("name"), e.code, e.read()[:200]); continue   # 400: already added
        voices.append((v["voice_id"], v["name"]))
        if len(voices) >= 3: break
    if len(voices) >= 3: break
print("voices:", voices, flush=True)

MODELS = {
    "v3": {"model_id": "eleven_v3", "language_code": "ar", "voice_settings": {"stability": 0.5}},
    "v2": {"model_id": "eleven_multilingual_v2",
           "voice_settings": {"stability": 0.7, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True, "speed": 0.9}},
}

from faster_whisper import WhisperModel
asr = WhisperModel("small", device="cpu", compute_type="int8")
DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def n1(w):
    w = DIAC.sub("", w); w = re.sub("[إأآٱ]", "ا", w).replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"[^ء-ي]", "", w)

def heard(a):
    a16 = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / SR)), np.arange(len(a)), a).astype(np.float32)
    return " ".join(s.text for s in asr.transcribe(a16, language="ar", beam_size=3, condition_on_previous_text=False)[0])

def score(shown, got):
    a, b = "".join(n1(w) for w in shown.split()), "".join(n1(w) for w in got.split())
    return difflib.SequenceMatcher(None, a, b).ratio() if a else 1.0

def tts(vid, body, text, prev, nxt):
    extra = {"previous_text": prev, "next_text": nxt} if body["model_id"] != "eleven_v3" else {}
    for attempt in range(4):
        try:
            mp3 = call(f"/v1/text-to-speech/{vid}?output_format=mp3_44100_128", {"text": text, **body, **extra}, raw=True)
            a, sr = sf.read(io.BytesIO(mp3), dtype="float32", always_2d=True)
            return a.mean(axis=1)
        except urllib.error.HTTPError as e:
            msg = e.read()[:300]; print("tts", e.code, msg, flush=True)
            if e.code != 429: raise
            time.sleep(15)

def trim(a, thr=0.01):
    loud = np.where(np.abs(a) > thr)[0]
    k = int(0.05 * SR)
    return a[max(0, loud[0] - k): loud[-1] + k] if len(loud) else a

def level(a, target=0.08):
    v = a[np.abs(a) > 0.01]
    return np.clip(a * min(target / float(np.sqrt(np.mean(v ** 2))), 8.0), -0.98, 0.98) if len(v) else a

with open(f"{out}/texts.txt", "w") as f:
    for zid in IDS:
        f.write(f"{zid} shown:  {clean(byid[zid]['ar'])}\n{zid} spoken: " +
                " | ".join(p + q for p, q in phrases(byid[zid]["ar"])) + "\n\n")
print(open(f"{out}/texts.txt").read(), flush=True)

report = []
for vid, vname in voices:
    slug = re.sub(r"[^A-Za-z0-9]+", "-", vname).strip("-")[:20] or vid[:8]
    for mname, body in MODELS.items():
        for zid in IDS:
            ps = list(phrases(byid[zid]["ar"]))
            shown = [p for p in re.split(r"[،,؛:.!؟]+", clean(byid[zid]["ar"])) if re.search("[ء-ي]", p)]
            parts, worst = [], 1.0
            for i, (p, q) in enumerate(ps):
                prev = ps[i - 1][0] if i else ""
                nxt = ps[i + 1][0] if i + 1 < len(ps) else ""
                best = None
                for attempt in range(3):
                    a = trim(tts(vid, body, p + ("." if q == "." else "،"), prev, nxt))
                    s = score(shown[i] if i < len(shown) else p, heard(a))
                    if best is None or s > best[0]: best = (s, a)
                    if s >= 0.9: break
                worst = min(worst, best[0])
                parts += [level(best[1]), np.zeros(int(PAUSE.get(q, 0.6) * SR), np.float32)]
            x = np.concatenate([np.zeros(int(0.15 * SR), np.float32)] + parts[:-1] + [np.zeros(int(0.3 * SR), np.float32)])
            sf.write(f"{out}/{slug}-{mname}-{zid}.wav", x, SR)
            report.append(f"{slug} {mname} {zid}: {len(x)/SR:.1f}s, weakest phrase {worst:.2f}")
            print(report[-1], flush=True)
open(f"{out}/report.txt", "w").write("\n".join(report) + "\n")
try:
    sub = call("/v1/user/subscription")
    print("characters used now:", sub.get("character_count"), "/", sub.get("character_limit"))
except urllib.error.HTTPError:
    pass
