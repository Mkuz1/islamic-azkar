"""The lam of الله is thin (tarqeeq) after a kasra: بِسْمِ اللَّهِ, بِاللَّهِ, عَيْنِ حَاسِدٍ اللَّهُ, فِي اللَّهِ. The voice
reads it heavy whatever comes before, so the spoken text spells it as it sounds: بِسْمِ لْلَاهِ, بِلْلَاهِ,
حَاسِدِنِ لْلَاهُ (the reviewer chose this spelling over «اللهِ» and «بِسْمِلْلَاهِ»). Only within a phrase: after a
pause الله starts afresh with a fatha and is heavy, as it should be. The screen text is never changed."""
import re

M = "[ً-ْٰ]*"
ALLAH = r"ال?ل[َّٰ]*ـ?ه(?P<v>" + M + r")(?P<hum>م[َّ]*)?(?![ء-ي])"

def _thin(m):
    return "لْلَاه" + m["v"] + (m["hum"] or "")

def tarqeeq(t):
    # بِاللَّهِ, وَبِاللَّهِ: the attached bi
    t = re.sub(r"(?<![ء-ي])((?:[وف]َ)?بِ)" + ALLAH, lambda m: m[1] + _thin(m), t)

    def word(m):
        w, marks = m[1], m[2]
        if "ٍ" in marks:                       # kasra tanween: حَاسِدٍ اللَّهُ → حَاسِدِنِ لْلَاهُ
            w, marks = w, marks.replace("ٍ", "ِ") + "نِ"
        elif "ِ" not in marks and not re.search("ِ[يى]$", w):
            return m[0]                             # no kasra before: the lam stays heavy
        return w + marks + " " + _thin(m)
    return re.sub(r"(\S*?[ء-ي])(" + M + r")\s+" + ALLAH, word, t)

if __name__ == "__main__":
    for s in ["بِاسْمِ اللَّهِ أَرْقِيكَ", "عَيْنِ حَاسِدٍ اللَّهُ يَشْفِيكَ", "أَعُوذُ بِاللَّهِ", "رَضِيتُ بِاللَّهِ رَبًّا",
              "سُبْحَانَ اللَّهِ", "الْحَمْدُ لِلَّهِ", "يَا اللَّهُ", "فِي اللَّهِ", "بِسْمِ اللَّهِ الرَّحْمَنِ", "أَشْهَدُ أَنَّ اللَّهَ"]:
        print(s, "→", tarqeeq(s))
