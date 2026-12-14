#!/usr/bin/env python3
"""Lists every clip the app's voice must read for the recorded Listen audio: the English and French
meanings of each dhikr, and the Arabic parts that are not Quran verses (see segment.py). Long texts are
split at sentence ends so each clip stays short. Usage: jobs.py <plan.json> <out jobs.json>"""
import json, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, "../../IslamicAzkar/ios/Shared/azkar.json")))
items = [z for c in data["chapters"] for z in c["items"]] + data["morning"] + data["evening"]
plan = json.load(open(sys.argv[1]))

def clean(t):
    t = re.sub(r"[﴿﴾«»۝*()\[\]]", " ", t).replace("ﷺ", "صلى الله عليه وسلم")
    return re.sub(r"\s+", " ", t).strip(" ،,")

def meaning(t):
    """A meaning as it is read aloud: without verse numbers ("112 1 Say, ..." or "190 Indeed, ..."),
    surah numbers or cross-references ("#198"), which the screen shows but a reader would not say."""
    t = re.sub(r"\s+chapter\s+\d+", "", t)
    t = re.sub(r"\b(Soorah|Soorat|Sourate|sourate)\s+([^\s,]+(?:\s+[^\s,\d]+)?)\s+\d{1,3}(?:\s*-\s*\d{1,3})?\b", r"\1 \2", t)
    t = re.sub(r"\b\d{1,3}(?:\s*-\s*\d{1,3})?\s+(?=[A-ZÀ-ÖØ-Þ‘“'\"])", "", t)
    t = re.sub(r"\s*#\d+", "", t)
    return re.sub(r"\s+", " ", t).strip(" ,")

def chunks(t, limit=260):
    """Sentences grouped up to `limit` characters."""
    parts = re.split(r"(?<=[.!?؟؛:،,;])\s+", t)
    out, cur = [], ""
    for p in parts:
        if cur and len(cur) + len(p) + 1 > limit:
            out.append(cur); cur = p
        else:
            cur = f"{cur} {p}".strip()
    if cur: out.append(cur)
    return out

_AR_MARKS = re.compile(r"[ؐ-ًؚ-ٰٟـ]")
_NOTE = re.compile(r"مر|ثلاث|اربع|أربع|سبع|عشر|مائه|مائة|ماية|مئة|إذا أصبح|إذا أمسى|اذا اصبح|يبدأ|يفعل|الكسل")

def drop_notes(t):
    """The count and instruction notes in brackets («(ثلاثَ مرَّاتٍ)», «(إذا أصبحَ)»), which the screen shows
    but a reader does not say (the voice also tends to make up words after them)."""
    t = re.sub(r"\(([^)]*)\)", lambda m: " " if _NOTE.search(_AR_MARKS.sub("", m.group(1))) else m.group(0), t)
    t = re.sub(r"\[([^\]]*)\]", lambda m: " " if re.search(r"وإذا|إذا أمسى|إذا أصبح", _AR_MARKS.sub("", m.group(1))) else m.group(0), t)
    t = re.sub(r"[،,]?\s*أَوْ\s*(?=[،,.]?\s*$)", "", t.strip())       # «… (عشر مرات)، أَوْ (مرة واحدة)»
    return re.sub(r"\s+([،,.])", r"\1", t)

jobs = []
for z in items:
    i = z["id"]
    for lang in ("en", "fr"):
        t = meaning(clean(z.get(lang) or ""))
        if t:
            for k, c in enumerate(chunks(t)):
                jobs.append({"key": f"{i}-{k}", "lang": lang, "text": c})
    for s, seg in enumerate(plan[str(i)]):
        if "tts" in seg:
            t = clean(drop_notes(seg["tts"]))
            if not re.search(r"[ء-ي]", t):
                continue
            for k, c in enumerate(chunks(t)):
                jobs.append({"key": f"{i}-s{s}-{k}", "lang": "ar", "text": c})
json.dump(jobs, open(sys.argv[2], "w"), ensure_ascii=False)
by = {}
for j in jobs: by[j["lang"]] = by.get(j["lang"], 0) + len(j["text"])
print(len(jobs), "clips", by)
