#!/usr/bin/env python3
"""A demo of the English and French translations of two azkar read by male ElevenLabs library voices of each
language (3 voices per language, models eleven_v3 and eleven_multilingual_v2), to compare with the Arabic demo.

Notes in brackets such as "(three times)" are not read; brackets that hold the words of the dhikr itself are
read without the brackets. Uses ELEVENLABS_API_KEY (a GitHub secret). Writes <out>/<lang>-<voice>-<model>-<id>.wav
and <out>/texts.txt. Usage: elevenlabs_demo_enfr.py <out dir>"""
import io, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
import numpy as np, soundfile as sf

KEY = os.environ["ELEVENLABS_API_KEY"]
API = "https://api.elevenlabs.io"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
SR = 44100
IDS = [20079, 20086]          # Sayyid al-Istighfar, and بسم الله الذي لا يضر
here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, "../../IslamicAzkar/ios/Shared/azkar.json")))
byid = {z["id"]: z for z in data["morning"] + data["evening"] + [z for c in data["chapters"] for z in c["items"]]}
NOTE = re.compile(r"\((?:[^)]*\b(?:times?|fois|Sayyid)\b[^)]*)\)", re.I)


def clean(t):
    t = NOTE.sub("", re.sub(r"'\s*(?=\()", " ", t))
    t = re.sub(r"[()]", " ", t)
    t = re.sub(r"\s+([.,;:!?])", r"\1", re.sub(r"\s+", " ", t)).strip()
    return t if t.endswith((".", "!", "?")) else t + "."


def call(path, body=None, raw=False):
    req = urllib.request.Request(f"{API}{path}", data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read() if raw else json.load(r)


def male_voices(lang, n=3):
    """Calm, mature male voices of the language from the voice library, added to the account."""
    found = []
    for q in ({"use_cases": "narrative_story"}, {}):
        lib = call("/v1/shared-voices?" + urllib.parse.urlencode(
            {"page_size": 50, "sort": "usage_character_count_1y", "language": lang, "gender": "male", **q}))
        for v in lib.get("voices", []):
            print(lang, "library:", v.get("name"), "|", v.get("gender"), v.get("accent"), v.get("descriptive"),
                  v.get("age"), flush=True)
            if v.get("gender") != "male" or v.get("age") == "young": continue
            if v.get("descriptive") in ("energetic", "excited", "playful", "upbeat", "childish"): continue
            if any(v["voice_id"] == x for x, _ in found): continue
            try:
                call(f"/v1/voices/add/{v['public_owner_id']}/{v['voice_id']}", {"new_name": v["name"][:40]})
            except urllib.error.HTTPError as e:
                if e.code != 400: print("add", v.get("name"), e.code, e.read()[:200]); continue   # 400: already added
            found.append((v["voice_id"], v["name"]))
            if len(found) >= n: return found
    return found


def models(lang):
    return {
        "v3": {"model_id": "eleven_v3", "language_code": lang, "voice_settings": {"stability": 0.5}},
        "v2": {"model_id": "eleven_multilingual_v2",
               "voice_settings": {"stability": 0.7, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True,
                                  "speed": 0.92}},
    }


def tts(vid, body, text):
    for attempt in range(4):
        try:
            mp3 = call(f"/v1/text-to-speech/{vid}?output_format=mp3_44100_128", {"text": text, **body}, raw=True)
            a, sr = sf.read(io.BytesIO(mp3), dtype="float32", always_2d=True)
            return a.mean(axis=1)
        except urllib.error.HTTPError as e:
            print("tts", e.code, e.read()[:300], flush=True)
            if e.code != 429: raise
            time.sleep(15)


def finish(a, thr=0.01, target=0.08):
    loud = np.where(np.abs(a) > thr)[0]
    k = int(0.05 * SR)
    a = a[max(0, loud[0] - k): loud[-1] + k] if len(loud) else a
    v = a[np.abs(a) > 0.01]
    a = np.clip(a * min(target / float(np.sqrt(np.mean(v ** 2))), 8.0), -0.98, 0.98) if len(v) else a
    return np.concatenate([np.zeros(int(0.15 * SR), np.float32), a, np.zeros(int(0.3 * SR), np.float32)])


with open(f"{out}/texts.txt", "w") as f:
    for lang in ("en", "fr"):
        for zid in IDS:
            f.write(f"{lang} {zid}: {clean(byid[zid][lang])}\n")
print(open(f"{out}/texts.txt").read(), flush=True)

for lang in ("en", "fr"):
    voices = male_voices(lang)
    print(lang, "voices:", voices, flush=True)
    for vid, vname in voices:
        slug = re.sub(r"[^A-Za-z0-9]+", "-", vname).strip("-")[:20] or vid[:8]
        for mname, body in models(lang).items():
            for zid in IDS:
                x = finish(tts(vid, body, clean(byid[zid][lang])))
                sf.write(f"{out}/{lang}-{slug}-{mname}-{zid}.wav", x, SR)
                print(f"{lang} {slug} {mname} {zid}: {len(x)/SR:.1f}s", flush=True)
