"""How the Arabic azkar are spelled for the voice: the screen text is written, the voice needs what is said.
The rules are the reviewer's (store/listen/arabic-voice-rules.md): inside a phrase (no punctuation between) words are
joined (wasl); at a pause the last word takes its pausal form (waqf, in record_waqf.py).

  wasl   a word's last sukun meets the silent alif of the next word: it becomes a kasra (عَنْ النَّبِيِّ → عَنِ),
         a fatha after مِنْ (مِنَ), a damma on the plural mim (عَلَيْكُمُ)
         the connecting alif (الـ, ابْن, اسْم) is not said after a word: فِي الْبَيْتِ → فِ لْبَيْتِ, with the long vowel
         before it shortened; before a sun letter the lam goes too: عَلَى النَّبِيِّ → عَلَ نَّبِيِّ
  silent letters  the alif after a plural waw (قَالُوا → قَالُو); the waw of أُولَئِكَ, أُولُو, أُولِي, عَمْرٌو
  dagger alif     a full alif: إِلَٰهَ → إِلَاهَ, الرَّحْمَٰنِ → الرَّحْمَانِ
  الله           heavy after a fatha, a damma or a pause (left as written, the voice reads it heavy), thin after any
                 kasra (tarqeeq.py)
  ابْن           between two names the first loses its tanween: عُمَرٌ ابْنُ → عُمَرُ بْنُ
"""
import re
from tarqeeq import tarqeeq

L = "[ء-يٱ]"
V = "[ً-ْٰ]"
FATHATAN, DAMMATAN, KASRATAN, FATHA, DAMMA, KASRA, SHADDA, SUKUN = (chr(c) for c in range(0x064B, 0x0653))
SUN = "تثدذرزسشصضطظلن"
ALLAH = re.compile(r"^[اٱ]?ل" + V + r"*ل?" + V + r"*ـ?ه")      # اللَّه, اللَّهُمَّ, لِلَّه: left to tarqeeq

def _wasl_word(w):
    """A word that starts with a connecting alif: الْ…, ابْن, اسْم, امْرَأَة, اثْنَ…"""
    return bool(re.match(r"^[اٱ](ل|" + L + SUKUN + ")", w)) and not ALLAH.match(w)

def _iltiqa(prev):
    """The last letter of `prev` carries a sukun and the next word starts silent: give it a vowel."""
    if not prev.endswith(SUKUN):
        return prev
    core = prev[:-1]
    if re.sub(V, "", core) in ("من",):
        return core + FATHA                       # مِنَ الْ…
    if re.search(r"[كهت]" + DAMMA + "?م$", core) or re.sub(V, "", core) in ("هم", "انتم", "كم"):
        return core + DAMMA                       # عَلَيْكُمُ الْ…, أَنْتُمُ الْ…
    return core + KASRA                           # عَنِ الْ…, قُلِ الْ…

def _shorten(prev):
    """A long vowel at the end of a word is not said long before a silent alif: فِي → فِ, عَلَى → عَلَ, قَالُوا → قَالُ."""
    for pat, rep in ((KASRA + "[يى]$", KASRA), (FATHA + "?[اى]$", FATHA), (DAMMA + "وا?$", DAMMA)):
        if re.search(pat, prev):
            return re.sub(pat, rep, prev)
    return prev

def _drop_alif(w, first):
    """The connecting alif is said only at the start of a phrase; a sun letter takes the lam's place."""
    m = re.match(r"^[اٱ]" + V + r"?ل" + V + r"?(?=[" + SUN + r"]" + V + r"?" + SHADDA + ")", w)
    if m:
        rest = w[m.end():]
        return ("ا" + FATHA + rest) if first else rest       # النَّبِيّ → اَنَّبِيّ / نَّبِيّ, اللَّيْل → لَّيْل
    if first:
        return w
    w = re.sub(r"^([اٱ]" + V + "?ل)(?=[^\u064B-\u0652" + SUN + "])", r"\1" + SUKUN, w)   # القَيُّوم → الْقَيُّوم
    return re.sub(r"^[اٱ]" + V + "?", "", w)                  # الْبَيْت → لْبَيْت, ابْنُ → بْنُ

def phrase(p):
    words, out = p.split(), []
    for i, w in enumerate(words):
        if i and _wasl_word(w):
            prev = _iltiqa(out[-1])
            out[-1] = _shorten(prev) if prev == out[-1] else prev
            w = _drop_alif(w, False)
        elif _wasl_word(w):
            w = _drop_alif(w, True)
        out.append(w)
    return " ".join(out)

def speak(t):
    t = t.replace("صلى الله عليه وسلم", "صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ")
    t = re.sub(r"\bأُولَ?ٰ?ئِكَ", "أُلَائِكَ", t)
    t = re.sub(r"(?<!" + L + r")(أُ)و(ل" + V + ")", r"\1\2", t)            # أُولُو, أُولِي → أُلُو, أُلِي
    t = re.sub(r"(عَمْرٍ?ٌ?ً?)و", r"\1", t)
    t = re.sub(r"(" + L + V + "*?)[ٌٍ]\\s+ابْن", lambda m: m[1] + DAMMA + " ابْن", t)
    # The phrases a pause separates (record_waqf.py splits the same way), each joined inside.
    t = "".join(phrase(s) if re.search(L, s) else s for s in re.split(r"([،,؛:.!؟]+\s*)", t))
    t = tarqeeq(t)
    t = re.sub(r"(?<!ل" + SHADDA + ")(?<!ل" + FATHA + SHADDA + ")(?<!ل" + SHADDA + FATHA + ")" + FATHA + "?ٰ", FATHA + "ا", t)
    t = re.sub(DAMMA + "وا(?=\\s|$|[،,؛:.!؟])", DAMMA + "و", t)                # قَالُوا → قَالُو
    return t

if __name__ == "__main__":
    for s in ["الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", "فِي الْبَيْتِ", "عَنْ النَّبِيِّ", "مِنْ الشَّيْطَانِ الرَّجِيمِ",
              "عَلَيْكُمْ السَّلَامُ", "لَا إِلَٰهَ إِلَّا اللَّهُ", "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", "قَالُوا اللَّهُمَّ",
              "أُولَٰئِكَ هُمُ الْمُفْلِحُونَ", "عُمَرٌ ابْنُ الْخَطَّابِ", "قَالَ رَسُولُ اللَّهِ صلى الله عليه وسلم: مَنْ قَالَ",
              "أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ", "عَلَى النَّبِيِّ", "رَبِّ اغْفِرْ لِي", "وَإِلَى اللَّهِ"]:
        print(s, "→", speak(s))
