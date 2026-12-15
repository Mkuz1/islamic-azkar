"""The lam of الله / اللهم is heavy (tafkheem) after a fatha or a damma, or at the start of speech or after a pause,
and thin (tarqeeq) after a kasra, whether the kasra is in the word (بِاللَّهِ, لِلَّهِ, أَفَبِاللَّهِ), in the word before
(بِسْمِ اللَّهِ, فِي دِينِ اللَّهِ), on a long ii before it (فِي اللَّهِ, وَيُنَجِّي اللَّهُ), or comes from joining two
sakins (قُلِ اللَّهُمَّ, أَحَدٌ اللَّهُ: the noon of the tanween takes a kasra). The voice reads it heavy whatever comes
before, so where it must be thin the spoken text spells it as it sounds: بِسْمِ لْلَاهِ, بِلْلَاهِ, لِلْلَاهِ, أَحَدُنِ لْلَاهُ
(the reviewer chose this spelling over «اللهِ» and «بِسْمِلْلَاهِ»). Only within a phrase: across a pause or a comma
الله starts afresh and stays heavy. The screen text is never changed."""
import re

L = "[ء-ي]"
M = "[ً-ْٰ]*"
KASRA, SUKUN, SHADDA = "ِ", "ْ", "ّ"
ALLAH = r"ال?ل[َّٰ]*ـ?ه(?P<v>" + M + r")(?P<hum>م[َّ]*)?(?!" + L + ")"
LILLAH = r"ل[َّٰ]*ـ?ه(?P<v>" + M + r")(?P<hum>م[َّ]*)?(?!" + L + ")"

def _thin(m):
    return "لْلَاه" + m["v"] + (m["hum"] or "")

def tarqeeq(t):
    # A kasra in the same word: بِاللَّهِ, أَفَبِاللَّهِ, وَبِاللَّهِ, and لِلَّهِ (written without the alif).
    t = re.sub(r"(ب" + KASRA + SHADDA + "?)" + ALLAH, lambda m: m[1] + _thin(m), t)
    t = re.sub(r"(ل" + KASRA + ")" + LILLAH, lambda m: m[1] + _thin(m), t)
    t = re.sub(r"(?<![\u0621-\u064A\u064B-\u0652])((?:[وف]\u064E)?ل)(?=ل[\u0651\u064E]*ه)" + LILLAH, lambda m: m[1] + KASRA + _thin(m), t)  # للَّهِ: the kasra left unwritten

    def word(m):
        w, marks = m[1], m[2]
        if not marks and re.search("ً" + SHADDA + "?[اى]$", w):   # رَبًّا: the tanween sits before the alif
            w, marks = w[:-1], ""
        if re.search("[ً-ٍ]", w[-2:] + marks):  # tanween: its noon takes a kasra (حَاسِدٍ → حَاسِدِنِ, رَبًّا → رَبَّنِ)
            base = {"ً": "َ", "ٌ": "ُ", "ٍ": KASRA}
            word_ = re.sub("[ً-ٍ]", lambda x: base[x[0]], w + marks)
            return word_ + "ن" + KASRA + " " + _thin(m)
        if KASRA in marks:                            # بِسْمِ, قُلِ
            return w + marks + " " + _thin(m)
        if re.search(KASRA + SHADDA + "?[يى]$|" + SHADDA + KASRA + "[يى]$", w) and not marks:  # فِي, وَيُنَجِّي
            return w + " " + _thin(m)
        if marks == SUKUN and w not in ("من", "مِن") and not w.endswith("م"):  # عَنْ → عَنِ (مِنْ → مِنَ, هُمْ → هُمُ: heavy)
            return w + KASRA + " " + _thin(m)
        return m[0]                                   # fatha, damma or a long aa/uu before: heavy
    return re.sub(r"(\S*?" + L + ")(" + M + r")\s+" + ALLAH, word, t)

if __name__ == "__main__":
    for s in ["بِاسْمِ اللَّهِ أَرْقِيكَ", "عَيْنِ حَاسِدٍ اللَّهُ يَشْفِيكَ", "أَعُوذُ بِاللَّهِ", "أَفَبِاللَّهِ", "الْحَمْدُ لِلَّهِ",
              "وَلِلَّهِ الْحَمْدُ", "قُلِ اللَّهُمَّ", "أَحَدٌ اللَّهُ الصَّمَدُ", "رَبًّا اللَّهُ", "وَيُنَجِّي اللَّهُ", "فِي اللَّهِ",
              "عَنْ اللَّهِ", "قَالَ اللَّهُ", "نَصْرُ اللَّهِ", "وَإِلَى اللَّهِ", "قَالُوا اللَّهُمَّ", "سُبْحَانَ اللَّهِ", "مِنْ اللَّهِ",
              "عَلَيْكُمْ اللَّهُ", "اللَّهُ لَا إِلَٰهَ", "حَاسِدٍ، اللَّهُ", "الْحَمْدُ لِلَّهِ الَّذِي", "يَا لَلَّهِ"]:
        print(s, "→", tarqeeq(s))
