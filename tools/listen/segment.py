#!/usr/bin/env python3
"""Splits each Arabic dhikr into parts for the recorded Listen audio: Quran verses (played from Salah
Bukhatir's verse-by-verse recitation) and everything else (read by the app's voice). Writes plan.json.
Usage: segment.py <quran-simple.json from api.alquran.cloud> <out plan.json>"""
import json, re, sys, os

here = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(here, "../../IslamicAzkar/ios/Shared/azkar.json")))
items = [z for c in data["chapters"] for z in c["items"]] + data["morning"] + data["evening"]
quran = json.load(open(sys.argv[1]))["data"]["surahs"]

DIAC = re.compile(r"[ؐ-ًؚ-ٰٟۖ-ۭـ]")
def norm(w):
    w = DIAC.sub("", w)
    w = re.sub("[أإآٱ]", "ا", w).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي").replace("ء", "")
    return re.sub(r"[^ء-ي]", "", w)
def words(t):
    return [n for n in (norm(w) for w in t.split()) if n]

# The Quran as one stream of words, each tagged with its surah, verse and position in the verse.
stream, tags, lens = [], [], {}
for s in quran:
    for a in s["ayahs"]:
        t = a["text"]
        if s["number"] not in (1, 9) and a["numberInSurah"] == 1 and t.startswith("بِسْمِ"):
            t = " ".join(t.split()[4:])  # the bismillah printed before each surah is not part of verse 1
        ws = words(t)
        lens[(s["number"], a["numberInSurah"])] = len(ws)
        for i, w in enumerate(ws):
            stream.append(w); tags.append((s["number"], a["numberInSurah"], i))
index = {}
for i in range(len(stream) - 2):
    index.setdefault(tuple(stream[i:i + 3]), []).append(i)

def find(span):
    """Best place of `span` (normalised words) in the Quran: (start, matched word count)."""
    best = (None, 0)
    for k in range(0, max(1, len(span) - 2)):
        for st in index.get(tuple(span[k:k + 3]), []):
            st -= k
            if st < 0: continue
            m = sum(1 for j, w in enumerate(span) if st + j < len(stream) and stream[st + j] == w)
            if m > best[1]: best = (st, m)
        if best[1] == len(span): break
    return best

def quran_parts(ar):
    """[(text, is_quran)] in reading order."""
    t = ar.strip()
    numeric = re.search(r"﴿\s*[٠-٩0-9]+\s*﴾", t)
    if numeric:  # verse-number style: the whole text is Quran, verse ends marked ﴿٢٥﴾
        body = re.sub(r"﴿\s*[٠-٩0-9]+\s*﴾", " ", t)
        lead = re.match(r"\s*([^﴿]*?)(?=قُلْ|رَبِّ|رَبَّنَا|بِسْمِ|اللَّهُ|آمَنَ|أَنِّي|$)", body)
        return [(body, True)]
    out, pos = [], 0
    for m in re.finditer(r"﴿(.*?)﴾", t, re.S):
        if m.start() > pos: out.append((t[pos:m.start()], False))
        out.append((m.group(1), True)); pos = m.end()
    if pos < len(t): out.append((t[pos:], False))
    return out

BISM = words("بسم الله الرحمن الرحيم")
plan, report = {}, []
for z in items:
    parts = quran_parts(z["ar"])
    if not any(q for _, q in parts):
        plan[z["id"]] = [{"tts": z["ar"]}]; continue
    segs = []
    for text, q in parts:
        if not q:
            w = words(text)
            # A bismillah said right before a surah is recited too (Al-Fatihah 1:1).
            if w[-4:] == BISM and len(text.strip()) > 0:
                rest = text.strip()
                cut = rest.rfind("بسم") if "بسم" in rest else rest.rfind("بِسْمِ")
                before = rest[:cut].strip(" .،") if cut > 0 else ""
                if words(before): segs.append({"tts": before})
                segs.append({"quran": [[1, 1]], "text": "بسم الله الرحمن الرحيم"}); continue
            if w: segs.append({"tts": text.strip()})
            continue
        span = words(text)
        st, m = find(span)
        if st is None or m < 0.85 * len(span):
            segs.append({"tts": text.strip(), "unmatched": True}); report.append((z["id"], "NO MATCH", text[:50])); continue
        first, last = tags[st], tags[min(st + len(span) - 1, len(stream) - 1)]
        verses, partial = [], []
        s, a = first[0], first[1]
        while True:
            verses.append([s, a])
            if (s, a) == (last[0], last[1]): break
            a += 1
            if (s, a) not in lens: s, a = s + 1, 1
        if first[2] != 0: partial.append("start")
        if last[2] != lens[(last[0], last[1])] - 1: partial.append("end")
        seg = {"quran": verses, "text": text.strip()}
        if partial:
            seg["partial"] = partial
            # Where the quoted words start in the first verse and end in the last (word positions).
            seg["from_word"], seg["to_word"] = first[2], last[2]
            seg["words"] = span
        segs.append(seg)
        report.append((z["id"], f"{first[0]}:{first[1]}-{last[0]}:{last[1]}", "PARTIAL " + "+".join(partial) if partial else "full"))
    plan[z["id"]] = segs
json.dump(plan, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
for r in report: print(*r)
