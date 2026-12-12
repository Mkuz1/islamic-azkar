#!/usr/bin/env python3
"""Finds where to cut Salah Bukhatir's verse recordings when a dhikr quotes only part of a verse: the
recitation is transcribed with word times (faster-whisper), matched word by word to the verse text, and
the cut is moved to the quietest moment just before the first quoted word (or just after the last).
Usage: align.py <plan.json> <quran-simple.json> <verse mp3 dir> <out cuts.json>"""
import difflib, json, re, sys
import av, numpy as np
from faster_whisper import WhisperModel

plan, quran, vdir, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))["data"]["surahs"], sys.argv[3], sys.argv[4]
DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def norm(w):
    w = DIAC.sub("", w)
    w = re.sub("[أإآٱ]", "ا", w).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    return re.sub(r"[^ء-ي]", "", w)
def verse_words(s, a):
    t = quran[s - 1]["ayahs"][a - 1]["text"]
    if s not in (1, 9) and a == 1 and t.startswith("بِسْمِ"): t = " ".join(t.split()[4:])
    return [n for n in (norm(w) for w in t.split()) if n]
def load(path):
    c = av.open(path); r = av.AudioResampler(format="s16", layout="mono", rate=16000); out = []
    for fr in c.decode(audio=0):
        for x in r.resample(fr): out.append(x.to_ndarray().flatten())
    return np.concatenate(out).astype(np.float32) / 32768

def quietest(a, lo, hi):
    """Time (s) of the quietest 20 ms in [lo, hi]."""
    lo, hi = max(0, int(lo * 16000)), min(len(a), int(hi * 16000))
    best, at = 1e9, lo
    for i in range(lo, max(lo + 1, hi - 320), 80):
        e = float(np.sqrt(np.mean(a[i:i + 320] ** 2)))
        if e < best: best, at = e, i + 160
    return at / 16000

model = WhisperModel("medium", device="cpu", compute_type="int8")
cuts = {}
for key, segs in plan.items():
    for g in segs:
        if "partial" not in g: continue
        for side in g["partial"]:
            s, a = g["quran"][0] if side == "start" else g["quran"][-1]
            ck = f"{s}:{a}:{side}"
            if ck in cuts: continue
            audio = load(f"{vdir}/{s:03d}{a:03d}.mp3")
            ws = [w for seg in model.transcribe(audio, language="ar", word_timestamps=True, beam_size=5)[0] for w in seg.words]
            heard = [norm(w.word) for w in ws]
            ref = verse_words(s, a)
            target = g["from_word"] if side == "start" else g["to_word"]
            m = {}
            for blk in difflib.SequenceMatcher(None, ref, heard, autojunk=False).get_matching_blocks():
                for k in range(blk.size): m[blk.a + k] = blk.b + k
            # The cut goes in the pause between the word before the quote and the quote (or after it).
            if side == "start":
                k = target if target in m else None
                before = next((i for i in range(target - 1, -1, -1) if i in m), None)
                after = next((i for i in range(target, len(ref)) if i in m), None)
                if k is not None:
                    t = ws[m[k]].start; cut = quietest(audio, t - 0.45, t + 0.05)
                elif before is not None and after is not None:
                    cut = quietest(audio, ws[m[before]].end - 0.05, ws[m[after]].start); k = after
                elif after is not None and target == 0:
                    cut = 0.0; k = after
                else: print(ck, "NOT FOUND"); continue
            else:
                k = target if target in m else None
                after = next((i for i in range(target + 1, len(ref)) if i in m), None)
                before = next((i for i in range(target, -1, -1) if i in m), None)
                if k is not None:
                    t = ws[m[k]].end; cut = quietest(audio, t - 0.05, t + 0.45)
                elif before is not None and after is not None:
                    cut = quietest(audio, ws[m[before]].end, ws[m[after]].start + 0.05); k = before
                else: print(ck, "NOT FOUND"); continue
            exact = target in m
            cuts[ck] = {"t": round(cut, 2), "exact": exact, "word": ref[target], "heard": " ".join(heard)}
            print(ck, round(cut, 2), "exact" if exact else f"near ({ref[k]})", flush=True)
json.dump(cuts, open(out, "w"), ensure_ascii=False, indent=1)
