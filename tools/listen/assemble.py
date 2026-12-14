#!/usr/bin/env python3
"""Joins each dhikr's parts into one recording per language, as served at audio/v1/<lang>/<id>.m4a:
the voice's clips in order, and in Arabic the Quran verses from Salah Bukhatir's recitation (cut where a
dhikr quotes only part of a verse, see align.py). Every part is brought to the same loudness, with short
pauses between parts. Runs on a Mac (afconvert encodes the AAC files).
Usage: assemble.py <plan.json> <jobs.json> <cuts.json> <clips dir> <verse mp3 dir> <out dir> [langs, e.g. ar]"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf

plan, jobs, cuts = (json.load(open(p)) for p in sys.argv[1:4])
clips, verses, out = sys.argv[4:7]
LANGS = sys.argv[7].split(",") if len(sys.argv) > 7 else ["ar", "en", "fr"]
SR = 44100

def load(path):
    a, sr = sf.read(path, dtype="float32", always_2d=True)
    a = a.mean(axis=1)
    if sr != SR:
        n = int(len(a) * SR / sr)
        a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
    return a

def trim(a, thr=0.012):
    """Drops silence at both ends, keeping 60 ms."""
    loud = np.where(np.abs(a) > thr)[0]
    if not len(loud): return a[:0]
    k = int(0.06 * SR)
    return a[max(0, loud[0] - k): loud[-1] + k]

def level(a, target=0.08):
    """Same loudness for every part (RMS of the voiced samples)."""
    v = a[np.abs(a) > 0.01]
    if not len(v): return a
    g = target / float(np.sqrt(np.mean(v ** 2)))
    return np.clip(a * min(g, 8.0), -0.98, 0.98)

def gap(s): return np.zeros(int(s * SR), dtype=np.float32)

def verse(s, a, start=None, end=None):
    x = load(f"{verses}/{s:03d}{a:03d}.mp3")
    if end is not None: x = x[: int(end * SR)]
    if start is not None: x = x[int(start * SR):]
    fade = int(0.03 * SR)
    if start is not None and len(x) > fade: x[:fade] *= np.linspace(0, 1, fade)
    if end is not None and len(x) > fade: x[-fade:] *= np.linspace(1, 0, fade)
    return trim(x, 0.006)

keys = {}
for j in jobs: keys.setdefault((j["lang"], j["key"].rsplit("-", 1)[0]), []).append(j["key"])

def voice(lang, prefix):
    parts = []
    for k in keys.get((lang, prefix), []):
        p = f"{clips}/{lang}/{k}.wav"
        if not os.path.exists(p): return None
        parts += [level(trim(load(p))), gap(0.25)]
    return np.concatenate(parts[:-1]) if parts else None

def write(lang, zid, a):
    os.makedirs(f"{out}/{lang}", exist_ok=True)
    wav = f"{out}/{lang}/{zid}.wav"
    sf.write(wav, np.concatenate([gap(0.15), a, gap(0.3)]), SR)
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "64000", "-c", "1", wav, f"{out}/{lang}/{zid}.m4a"], check=True)
    os.remove(wav)

missing, made = [], 0
for zid, segs in plan.items():
    for lang in [x for x in ("en", "fr") if x in LANGS]:
        if (lang, zid) in keys:
            a = voice(lang, zid)
            if a is None: missing.append(f"{lang}/{zid}"); continue
            write(lang, zid, a); made += 1
    if "ar" not in LANGS: continue
    parts, ok = [], True
    for i, g in enumerate(segs):
        if "tts" in g:
            a = voice("ar", f"{zid}-s{i}")
            if a is None:
                if (("ar", f"{zid}-s{i}")) in keys: ok = False
                continue
            parts.append(a)
        else:
            vs = g["quran"]
            for n, (s, a) in enumerate(vs):
                st = cuts.get(f"{s}:{a}:start", {}).get("t") if n == 0 and "start" in g.get("partial", []) else None
                en = cuts.get(f"{s}:{a}:end", {}).get("t") if n == len(vs) - 1 and "end" in g.get("partial", []) else None
                parts.append(level(verse(s, a, st, en)))
        parts.append(gap(0.5))
    if not ok or not parts: missing.append(f"ar/{zid}"); continue
    write("ar", zid, np.concatenate(parts[:-1])); made += 1
print(made, "files made;", len(missing), "missing", missing[:20])
