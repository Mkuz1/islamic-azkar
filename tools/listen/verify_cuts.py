#!/usr/bin/env python3
"""Checks every cut point from align.py by transcribing the audio just after a start cut (or just before
an end cut): the recitation must begin with the first quoted word (or end with the last). When it
doesn't, the cut is moved in small steps, always to a quiet moment, until it does. Prints what was heard
at every cut so a person can check. Usage: verify_cuts.py <cuts.json> <verse mp3 dir> (updates cuts.json)"""
import json, re, sys
import av, numpy as np
from faster_whisper import WhisperModel

cuts_path, vdir = sys.argv[1], sys.argv[2]
cuts = json.load(open(cuts_path))
DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def norm(w):
    w = DIAC.sub("", w)
    w = re.sub("[أإآٱ]", "ا", w).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    return re.sub(r"[^ء-ي]", "", w)
def load(path):
    c = av.open(path); r = av.AudioResampler(format="s16", layout="mono", rate=16000); out = []
    for fr in c.decode(audio=0):
        for x in r.resample(fr): out.append(x.to_ndarray().flatten())
    return np.concatenate(out).astype(np.float32) / 32768
def quietest(a, lo, hi):
    lo, hi = max(0, int(lo * 16000)), min(len(a), int(hi * 16000))
    best, at = 1e9, lo
    for i in range(lo, max(lo + 1, hi - 320), 80):
        e = float(np.sqrt(np.mean(a[i:i + 320] ** 2)))
        if e < best: best, at = e, i + 160
    return at / 16000

model = WhisperModel("medium", device="cpu", compute_type="int8")
def heard(seg):
    return [norm(w.word) for s in model.transcribe(seg, language="ar", beam_size=5, word_timestamps=True)[0] for w in s.words]

def same(a, b):
    return a == b or (len(a) > 3 and len(b) > 3 and (a in b or b in a))

for key, c in cuts.items():
    s, a, side = key.split(":")
    x = load(f"{vdir}/{int(s):03d}{int(a):03d}.mp3")
    want = norm(c["word"])
    def ok(t):
        if side == "start":
            w = heard(x[int(t * 16000): int(t * 16000) + 16000 * 4])
            return (w[0] if w else ""), bool(w) and same(w[0], want)
        w = heard(x[max(0, int(t * 16000) - 16000 * 4): int(t * 16000)])
        return (w[-1] if w else ""), bool(w) and same(w[-1], want)
    t = c["t"]
    first, good = ok(t)
    tries = 0
    # Start cuts that miss the first word move earlier; end cuts that miss the last word move later.
    # A start cut that heard a word before the quote moves later (and the reverse for end cuts).
    while not good and tries < 30:
        tries += 1
        step = 0.12 * tries
        cands = [t - step, t + step] if side == "start" else [t + step, t - step]
        for cand in cands:
            cand = quietest(x, cand - 0.06, cand + 0.06)
            if cand <= 0 or cand >= len(x) / 16000: continue
            first, good = ok(cand)
            if good: t = cand; break
    c.update(t=round(t, 2), verified=good, edge=first)
    print(key, c["t"], "ok" if good else "CHECK BY EAR", "| heard:", first, "| wanted:", want, flush=True)
json.dump(cuts, open(cuts_path, "w"), ensure_ascii=False, indent=1)
