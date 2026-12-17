#!/usr/bin/env python3
"""Records the Arabic clips again with Voice B, read the way a reciter reads a dhikr: phrase by phrase,
the last word before each pause in its pausal form (waqf: the final vowel or tanween becomes a sukoon,
-an on an alif a long ā, a tā' marbūṭa a quiet hā'), a short stop at each comma and a longer one at each
full stop. Each phrase is transcribed (Whisper) and read again, up to 6 times, until every word is there
and nothing is said after the last one; it is then cut just after its last word.
Quran verses are not in jobs.json (Bukhatir's recitation is used for them, see assemble.py).
Skips clips already made and the ids given with --skip (prefixes, e.g. the morning azkar read by Bukhatir).
A job may carry "check", the text as shown, to compare what Whisper hears with (see take()).
English and French (--lang en|fr) are read the same way, phrase by phrase and checked, without the waqf.
Usage: record_waqf.py <jobs.json> <voice dir> <out dir> [--lang ar|en|fr] [--skip 10075,10076,...]"""
import difflib, json, os, re, sys, time, unicodedata
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
import numpy as np, soundfile as sf
from voxcpm import VoxCPM
import mlx_whisper

jobs, vdir, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
skip = set(sys.argv[sys.argv.index("--skip") + 1].split(",")) if "--skip" in sys.argv else set()
LANG = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "ar"
# The approved Voice B sample of each language and what it says (as in record.py).
REF = {
    "ar": ("voiceB-ar-2-allahumma-bika-asbahna.wav",
           "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ."),
    "en": ("voiceB-en-allahumma-bika-asbahna.wav", "O Allah, by your leave we have reached the morning and by Your leave "
           "we have reached the evening, by Your leave we live and die and unto You is our resurrection."),
    "fr": ("voiceB-fr-allahumma-bika-asbahna.wav", "Ô Allah, c'est par Toi que nous atteignons le matin et par Toi que nous "
           "atteignons le soir, par Toi nous vivons, par Toi nous mourons, et vers Toi est la résurrection."),
}[LANG]
STEPS, TRIES = 20, 6
GOOD = 0.92   # share of the letters heard (Whisper misspells a few; a missing word costs far more)
PAUSE = {"،": 0.45, ",": 0.45 if LANG == "ar" else 0.3, "؛": 0.6, ";": 0.5, ":": 0.45, ".": 0.85, "!": 0.85, "؟": 0.85, "?": 0.85}
# Words Whisper makes up on silence ("ترجمة نانسي قنقر", "اشتركوا في القناة"): not something the voice said.
HALLU = {"ترجمه", "نانسي", "قنقر", "اشتركوا", "القناه", "موسيقي", "شكرا", "للمشاهده",
         "soustitrage", "soustitres", "amaraorg", "merci", "thanks", "thank", "watching", "subtitles"}

FATHATAN, DAMMATAN, KASRATAN, FATHA, DAMMA, KASRA, SHADDA, SUKUN = (chr(c) for c in range(0x064B, 0x0653))
VOWELS = FATHATAN + DAMMATAN + KASRATAN + FATHA + DAMMA + KASRA


def waqf_word(w):
    """The pausal form of one fully vowelled word."""
    if re.search(f"{FATHATAN}ا$|ا{FATHATAN}$", w):              # مُحَمَّدًا → مُحَمَّدَا
        return re.sub(f"{FATHATAN}ا$|ا{FATHATAN}$", FATHA + "ا", w)
    if re.search(f"ء{FATHATAN}$", w):                             # مَاءً → مَاءَا
        return w[:-1] + FATHA + "ا"
    if re.search(f"{FATHATAN}[ى]$", w):                           # هُدًى → هُدَى
        return w[:-2] + FATHA + "ى"
    m = re.match(f"^(.*)ة[{VOWELS}]*$", w)                        # رَحْمَةٌ → رَحْمَهْ
    if m:
        return m.group(1) + "ه" + SUKUN
    m = re.match(f"^(.*?)([^{VOWELS}{SHADDA}{SUKUN}])([{VOWELS}{SHADDA}]+)$", w)
    if m and re.search(f"[{VOWELS}]", m.group(3)):              # وَرَسُولُكَ → وَرَسُولُكْ, عَلَيَّ → عَلَيّْ
        return m.group(1) + m.group(2) + (SHADDA if SHADDA in m.group(3) else "") + SUKUN
    return w                                                     # فِي، أَنَا: as is


AR = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")


def n1(w):
    if LANG != "ar":   # a Latin word as compared: lower case, no accents, letters and digits only
        w = unicodedata.normalize("NFKD", w.lower())
        return re.sub(r"[^a-z0-9]", "", w)
    w = AR.sub("", w); w = re.sub("[إأآٱ]", "ا", w).replace("ى", "ي").replace("ة", "ه")
    return re.sub(r"[^ء-ي]", "", w)


def phrases(text):
    for m in re.finditer(r"([^،,؛;:.!؟?]+)([،,؛;:.!؟?]*)", text):
        words = m.group(1).split()
        if any(n1(x) for x in words):
            if LANG == "ar":
                words[-1] = waqf_word(words[-1])
            yield " ".join(words), (m.group(2) or ".")[0]


model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
tts = model.tts_model
sr = getattr(tts, "sample_rate", 48000)
cache = tts.build_prompt_cache(prompt_text=REF[1], prompt_wav_path=f"{vdir}/{REF[0]}")


def say(text):
    wav, _, _ = tts.generate_with_prompt_cache(target_text=text, prompt_cache=cache, inference_timesteps=STEPS,
                                               cfg_value=2.0, retry_badcase=True)
    return wav.squeeze(0).float().cpu().numpy()


def take(phrase, check=None):
    """`check` is the phrase as the screen shows it: what Whisper writes, while `phrase` is spelled for the
    voice (phonetic.py: «لِلْلَاهِ لَّذِي»), which Whisper never writes and would score as missing letters."""
    exp = [n1(w) for w in (check or phrase).split() if n1(w)]
    best = None
    for attempt in range(TRIES):
        wav = say(phrase + ".")
        a16 = np.interp(np.linspace(0, len(wav) - 1, int(len(wav) * 16000 / sr)), np.arange(len(wav)), wav).astype(np.float32)
        r = mlx_whisper.transcribe(a16, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language=LANG,
                                   word_timestamps=True, condition_on_previous_text=False)
        words = [(n1(w["word"]), w["start"], w["end"]) for s in r["segments"] for w in s.get("words", [])]
        words = [x for x in words if x[0] and x[0] not in HALLU]
        got = [w for w, _, _ in words]
        # Compared letter by letter, without spaces: Whisper joins or splits words («بعدما», «يا أيها»).
        sm = difflib.SequenceMatcher(a="".join(exp), b="".join(got), autojunk=False)
        recall = sum(b.size for b in sm.get_matching_blocks()) / len("".join(exp))
        ends = [e for w, _, e in words if difflib.SequenceMatcher(a=w, b=exp[-1]).ratio() > 0.6]
        end_t = max(ends) if ends else 0
        extra = [w for w, s, _ in words if s > end_t + 0.05] if end_t else got
        score = recall - 0.25 * len(extra) - (0 if end_t else 1)
        if best is None or score > best[0]:
            best = (score, wav, end_t, recall, extra, attempt)
        if recall >= GOOD and not extra and end_t:
            break
    score, wav, end_t, recall, extra, attempt = best
    if end_t:
        wav = wav[: min(len(wav), int((end_t + 0.25) * sr))]
    f = int(0.05 * sr)
    rms = np.array([np.sqrt(np.mean(wav[i:i + f] ** 2)) for i in range(0, len(wav), f)])
    on = np.where(rms > max(0.1 * np.percentile(rms, 95), 0.004))[0]
    if len(on):
        wav = wav[max(0, (on[0] - 1) * f): min(len(wav), (on[-1] + 3) * f)]
    fade = min(int(0.04 * sr), len(wav) // 4)
    if fade:
        wav[:fade] *= np.linspace(0, 1, fade); wav[-fade:] *= np.linspace(1, 0, fade)
    return wav, recall, extra, attempt + 1


todo = [j for j in jobs if j["lang"] == LANG and j["key"].split("-")[0] not in skip
        and not os.path.exists(f"{out}/{LANG}/{j['key']}.wav")]
os.makedirs(f"{out}/{LANG}", exist_ok=True)
print(len(todo), LANG, "clips to record", flush=True)
log = open(f"{out}/{LANG}.log.jsonl", "a")
start = time.time()
for n, j in enumerate(todo):
    parts, notes = [], []
    said = list(phrases(j["text"]))
    shown = list(phrases(j["check"])) if j.get("check") else []
    if len(shown) != len(said):
        shown = [(None, None)] * len(said)
    for (phrase, punct), (check, _) in zip(said, shown):
        wav, recall, extra, tries = take(phrase, check)
        parts += [wav, np.zeros(int(PAUSE.get(punct, 0.45) * sr), np.float32)]
        notes.append({"phrase": phrase, "recall": round(recall, 2), "extra": extra, "tries": tries})
    if not parts:
        continue
    tmp = f"{out}/{LANG}/{j['key']}.tmp.wav"
    sf.write(tmp, np.concatenate(parts[:-1]), sr)
    os.replace(tmp, f"{out}/{LANG}/{j['key']}.wav")
    log.write(json.dumps({"key": j["key"], "phrases": notes}, ensure_ascii=False) + "\n"); log.flush()
    el = time.time() - start
    bad = [x for x in notes if x["recall"] < GOOD or x["extra"]]
    print(f"{n + 1}/{len(todo)} {j['key']} {len(notes)} phrases{' · CHECK ' + str(len(bad)) if bad else ''}"
          f" · {el / 60:.0f} min, ~{el / (n + 1) * (len(todo) - n - 1) / 3600:.1f} h left", flush=True)
print("ALL DONE", flush=True)
