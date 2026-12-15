"""Microsoft Store screenshots for Islamic Azkar (2880 x 1800 PNG), in the Mac App Store set's style.

Reads the Windows app's 2x captures (IslamicAzkar/windows/store-shots.js: <lang>-<screen>.png) and
writes <out-dir>/<lang>/NN-<screen>.png: the green and gold backdrop with stars, a headline and a
sub-line, and the app window with Windows 11's small rounded corners. The reminder card is shown
over the Home window.

    python3 tools/winstore_screens.py <raw-dir> <out-dir>
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import macstore_screens as mac  # noqa: E402

SLIDES = [
    ("home", {
        "en": ("Your daily azkar,\non your PC", "The complete Hisn al-Muslim, calm and beautiful on Windows"),
        "ar": ("أذكارك اليومية\nعلى حاسوبك", "حصن المسلم كاملًا بتصميم هادئ وجميل على ويندوز"),
        "fr": ("Vos adhkar du jour,\nsur votre PC", "Toute la Citadelle du musulman, apaisante, sur Windows"),
    }),
    ("banner", {
        "en": ("A gentle reminder,\nright on your screen", "Morning and evening azkar, even while you work"),
        "ar": ("تذكير لطيف\nأمام عينيك", "أذكار الصباح والمساء حتى أثناء عملك"),
        "fr": ("Un doux rappel,\nsous vos yeux", "Les adhkar du matin et du soir, même pendant le travail"),
    }),
    ("reader", {
        "en": ("Count every dhikr\nwith one click", "With the source, the meaning and the transliteration"),
        "ar": ("عُدّ كل ذكر\nبنقرة واحدة", "مع المصدر والمعنى والنطق"),
        "fr": ("Comptez chaque dhikr\nd'un simple clic", "Avec la source, la traduction et la translittération"),
    }),
    ("record", {
        "en": ("See every day you\nremembered Allah", "Your streak and calendar, synced with your phone"),
        "ar": ("كل يوم ذكرت فيه الله\nفي سجلّك", "الأيام المتتالية والتقويم، متزامنة مع هاتفك"),
        "fr": ("Chaque jour de rappel\nd'Allah, en un coup d'œil", "Jours d'affilée et calendrier, synchronisés avec votre téléphone"),
    }),
    ("tasbih", {
        "en": ("A tasbih that's\nalways with you", "33, 99, 100 or unlimited, with weekly statistics"),
        "ar": ("مسبحتك\nمعك دائمًا", "٣٣ أو ٩٩ أو ١٠٠ أو بلا حدّ، مع إحصاءات أسبوعية"),
        "fr": ("Un chapelet\ntoujours avec vous", "33, 99, 100 ou sans limite, avec statistiques"),
    }),
    ("guide", {
        "en": ("ʿUmrah,\nstep by step", "From Ihram to the end, with the duas of each step"),
        "ar": ("العمرة\nخطوة بخطوة", "من الإحرام إلى التحلل، مع أدعية كل خطوة"),
        "fr": ("La Omra,\nétape par étape", "De l'ihram à la fin, avec les invocations de chaque étape"),
    }),
]

_window = mac.window
mac.window = lambda img, width, radius=10: _window(img, width, radius)   # Windows 11 corners


def main(raw_dir, out_dir):
    made = 0
    for lang in ("en", "ar", "fr"):
        n = 0
        for screen, copy in SLIDES:
            need = [f"{lang}-home.png", f"{lang}-banner.png"] if screen == "banner" else [f"{lang}-{screen}.png"]
            if not all(os.path.exists(os.path.join(raw_dir, f)) for f in need):
                print("skip", lang, screen)
                continue
            n += 1
            dst = os.path.join(out_dir, lang, f"{n:02d}-{screen}.png")
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            mac.compose(raw_dir, lang, screen, *copy[lang], dst)
            made += 1
    print(f"{made} screenshots")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
