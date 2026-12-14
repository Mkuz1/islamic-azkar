#!/usr/bin/env python3
"""ElevenLabs text-to-speech samples of three Arabic azkar, to compare with the hisnmuslim.com reciter and
the recorded voice ("Voice B"). Uses the ELEVENLABS_API_KEY environment variable (a GitHub secret).

The text is fully vowelled, and every word before a pause (comma, full stop, end) is given the pausal
form (waqf): its last vowel or tanween becomes a sukoon, -an on an alif becomes a long ā, and a
tā' marbūṭa is read as a quiet hā'. So «وَرَسُولُكَ.» is read «وَرَسُولُكْ» and «شَيْءٍ،» «شَيْءْ».

Tries a few calm male Arabic voices (the account's own Arabic voices first, then the voice library) with
two models, and writes <out dir>/el-<model>-<voice>-<text>.mp3. Usage: elevenlabs_samples.py <out dir>"""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

KEY = os.environ["ELEVENLABS_API_KEY"]
API = "https://api.elevenlabs.io"
out = sys.argv[1]
os.makedirs(out, exist_ok=True)

TEXTS = {
    "80-ashhaduka": "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.",
    "82-aafini": "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ.",
    "79-sayyid": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.",
}

FATHATAN, DAMMATAN, KASRATAN, FATHA, DAMMA, KASRA, SHADDA, SUKUN = (chr(c) for c in range(0x064B, 0x0653))
VOWELS = FATHATAN + DAMMATAN + KASRATAN + FATHA + DAMMA + KASRA


def waqf_word(w):
    """The pausal form of one fully vowelled word."""
    if re.search(f"{FATHATAN}ا$|ا{FATHATAN}$", w):              # مُحَمَّدًا → مُحَمَّدَا (long ā)
        return re.sub(f"{FATHATAN}ا$|ا{FATHATAN}$", FATHA + "ا", w)
    m = re.match(f"^(.*)ة[{VOWELS}]*$", w)                        # رَحْمَةٌ → رَحْمَهْ
    if m:
        return m.group(1) + "ه" + SUKUN
    # The marks on the last letter, in either order (a vowel can come before or after the shadda).
    m = re.match(f"^(.*?)([^{VOWELS}{SHADDA}{SUKUN}])([{VOWELS}{SHADDA}]+)$", w)
    if m and re.search(f"[{VOWELS}]", m.group(3)):
        shadda = SHADDA if SHADDA in m.group(3) else ""
        return m.group(1) + m.group(2) + shadda + SUKUN          # a final vowel → sukoon (دِينِيَ → دِينِيْ)
    return w                                                     # ends in a long vowel (فِي، أَنَا): as is


def waqf(text):
    """Pausal form for every word that a comma, full stop, colon or the end of the text follows."""
    return re.sub(r"(\S+?)(\s*[،,.؛:]|\s*$)", lambda m: waqf_word(m.group(1)) + m.group(2), text)


def call(path, body=None, raw=False):
    req = urllib.request.Request(f"{API}{path}", data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read() if raw else json.load(r)


try:
    sub = call("/v1/user/subscription")
    print("plan:", sub.get("tier"), "characters used:", sub.get("character_count"), "/", sub.get("character_limit"))
except urllib.error.HTTPError as e:
    print("subscription:", e.code, e.read()[:300])

# Voices: the account's own voices that are marked Arabic, then calm male Arabic voices from the library.
# The free plan cannot use instant voice clones ("cloned"), so only professional library voices and the
# built-in ("premade") ones are tried.
voices, premade = [], []
try:
    for v in call("/v2/voices?page_size=100").get("voices", []):
        lab = v.get("labels") or {}
        if v.get("category") == "premade":
            if lab.get("gender") == "male" and lab.get("age") != "young":
                premade.append((v["voice_id"], v["name"]))
        elif v.get("category") == "professional" and ("arab" in json.dumps(lab).lower() or lab.get("language") == "ar"):
            voices.append((v["voice_id"], v["name"]))
except urllib.error.HTTPError as e:
    print("voices:", e.code, e.read()[:300])
print("premade male voices:", premade)
for q in ({"language": "ar", "gender": "male", "category": "professional", "use_cases": "narrative_story"},
          {"language": "ar", "gender": "male", "category": "professional"}):
    try:
        lib = call("/v1/shared-voices?" + urllib.parse.urlencode({"page_size": 30, "sort": "usage_character_count_1y", **q}))
    except urllib.error.HTTPError as e:
        print("library:", e.code, e.read()[:300]); continue
    for v in lib.get("voices", []):
        print("library voice:", v.get("name"), v.get("category"), v.get("accent"), v.get("age"), v.get("descriptive"), v.get("use_case"))
        if v.get("category") != "professional" or v.get("descriptive") in ("energetic", "excited"):
            continue
        if all(v["voice_id"] != x for x, _ in voices):
            try:   # a library voice has to be added to the account before it can be used
                call(f"/v1/voices/add/{v['public_owner_id']}/{v['voice_id']}", {"new_name": v["name"]})
                voices.append((v["voice_id"], v["name"]))
            except urllib.error.HTTPError as e:
                print("add", v.get("name"), e.code, e.read()[:200])
        if len(voices) >= 3:
            break
    if len(voices) >= 3:
        break
voices = voices[:3] + premade[:2]   # also two built-in voices, which every plan can use
print("voices:", voices)

MODELS = {
    "v3": {"model_id": "eleven_v3", "language_code": "ar", "voice_settings": {"stability": 0.5}},
    "v2": {"model_id": "eleven_multilingual_v2",
           "voice_settings": {"stability": 0.65, "similarity_boost": 0.8, "style": 0.0, "use_speaker_boost": True, "speed": 0.9}},
}
for name, text in TEXTS.items():
    print(name, "→", waqf(text))
for k, (vid, vname) in enumerate(voices):
    slug = re.sub(r"[^A-Za-z0-9]+", "-", vname).strip("-")[:24] or vid[:8]
    for mname, body in MODELS.items():
        if mname == "v2" and k >= 2:   # keeps a run within the free plan's 10,000 characters
            continue
        for name, text in TEXTS.items():
            for attempt in range(3):
                try:
                    mp3 = call(f"/v1/text-to-speech/{vid}?output_format=mp3_44100_128", {"text": waqf(text), **body}, raw=True)
                    open(f"{out}/el-{mname}-{slug}-{name}.mp3", "wb").write(mp3)
                    print("ok", mname, vname, name, len(mp3), flush=True)
                    break
                except urllib.error.HTTPError as e:
                    msg = e.read()[:300]
                    print(mname, vname, name, e.code, msg, flush=True)
                    if e.code != 429:
                        break
                    time.sleep(20)
