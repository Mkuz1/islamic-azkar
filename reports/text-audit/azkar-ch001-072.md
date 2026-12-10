# azkar.json text audit, chapters 1-72 (report only)

Date: 2026-12-10 (nightly cloud run). **Nothing in the app was changed.** Every fix needs the scholar's OK first.

- File checked: `website/data/azkar.json` on `main-d0fcuk`. The Android (`IslamicAzkar/app/src/main/assets/azkar.json`) and iOS/Mac/TV (`IslamicAzkar/ios/Shared/azkar.json`) copies are byte-identical (md5 `501b86e6…`), so every finding applies to all three.
- **Line numbers**: the shipped file is one long line, so lines refer to the pretty-printed file: `python3 -c "import json,sys;print(json.dumps(json.load(open(sys.argv[1])),ensure_ascii=False,indent=2))" website/data/azkar.json`. The `Item` column is the item `id`, which is stable.
- Re-run: `python3 reports/text-audit/audit.py website/data/azkar.json 1 72`.
- What is checked (mechanical, no outside source): missing harakah on a letter inside an otherwise voweled word, «للَّهِ» without kasra, «ى» used for «ي», tatweel, Latin letters or commas in Arabic, unbalanced brackets and quotes, double or stray spaces, empty fields, repeated words, repeat count. It cannot tell a wrong word from a right one: that needs the scholar and the printed Hisn al-Muslim.
- "word repeated twice" is often intended (e.g. «لَبَّيْكَ لَبَّيْكَ»); it is listed only so someone looks. An empty `tr` (transliteration) is usually an explanatory line, not a dua.

## Findings

Items checked: 183

Findings: 117

Not listed one by one: 16 places where «ن» has no sukun before a consonant (a common print style, e.g. «عِندَ», «أُنزِلَ»). Listed only if a scholar wants them unified.

### Chapter 1: أذكار الاستيقاظ من النوم / Upon waking up

| Line | Item | Field | Finding |
|---|---|---|---|
| 232 | 1 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |
| 240 | 2 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |
| 240 | 2 | ar | no mark on «ر» (letter 2) in «شَريكَ» |
| 240 | 2 | ar | no mark on «ك» (letter 2) in «أَكبَرُ» |
| 240 | 2 | ar | no mark on «ف» (letter 3) in «اغْفرْ» |

### Chapter 2: دعاء ُلبْس الثوب / When getting dressed

| Line | Item | Field | Finding |
|---|---|---|---|
| 266 | title | ar | chapter title: diacritic with no letter (after a space) |
| 272 | 5 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |

### Chapter 3: دعاء ُلبْس الثوب الجديد / When putting on new clothes

| Line | Item | Field | Finding |
|---|---|---|---|
| 282 | title | ar | chapter title: diacritic with no letter (after a space) |

### Chapter 4: الدعاء لمن لبس ثوبا جديدا / For someone wearing new clothes

| Line | Item | Field | Finding |
|---|---|---|---|
|  | 7 | en/fr/tr | Arabic letters inside the translation/transliteration |

### Chapter 9: الذكر بعد الفراغ من الوضوء / After completing ablution

| Line | Item | Field | Finding |
|---|---|---|---|
| 408 | 15 | ar | no mark on «ت» (letter 3) in «وَأَتوبُ» |
| 408 | 15 | ar | no mark on «و» (letter 4) in «وَأَتوبُ» |

### Chapter 13: دعاء دخول المسجد / Entering the mosque

| Line | Item | Field | Finding |
|---|---|---|---|
| 481 | 20 | tr | space before punctuation |

### Chapter 15: أذكار الآذان / Upon hearing the Adhan

| Line | Item | Field | Finding |
|---|---|---|---|
| 513 | 22 | tr | empty |
| 512 | 22 | ar | no mark on «ي» (letter 2) in «فَيقُولُ» |
| 529 | 24 | tr | empty |
| 536 | 25 | ar | no mark on «ح» (letter 2) in «مَحمُوداً» |
| 545 | 26 | tr | empty |
| 544 | 26 | ar | no mark on «ف» (letter 3) in «لِنَفسِهِ» |

### Chapter 16: دعاء الاستفتاح / Opening the prayer

| Line | Item | Field | Finding |
|---|---|---|---|
| 576 | 29 | ar | tatweel «ـ» in text |
| 576 | 29 | ar | word repeated twice in a row: «أَنْتَ» (check, may be intended) |
| 576 | 29 | ar | no mark on «ت» (letter 3) in «وَأَتوبُ» |
| 576 | 29 | ar | no mark on «و» (letter 4) in «وَأَتوبُ» |
| 584 | 30 | ar | no mark on «ق» (letter 4) in «مُسْتَقيمٍ» |
| 601 | 32 | tr | unbalanced [] (8 vs 7) |
| 601 | 32 | tr | space before punctuation |
| 600 | 32 | ar | word repeated twice in a row: «أَنْتَ» (check, may be intended) |
| 600 | 32 | ar | no mark on «م» (letter 2) in «وَمحَمَّدٌ» |
| 600 | 32 | ar | no mark on «م» (letter 4) in «أَسْلَمتُ» |

### Chapter 17: دعاء الركوع / While bowing (Rukūʿ)

| Line | Item | Field | Finding |
|---|---|---|---|
| 640 | 36 | ar | tatweel «ـ» in text |
| 640 | 36 | ar | no mark on «س» (letter 2) in «استَقَلَّتْ» |

### Chapter 18: دعاء الرفع من الركوع / Rising from bowing

| Line | Item | Field | Finding |
|---|---|---|---|
| 680 | 40 | ar | no mark on «ي» (letter 2) in «شَيءٍ» |
| 680 | 40 | ar | no mark on «ه» (letter 2) in «أَهلَ» |

### Chapter 19: دعاء السجود / While prostrating (Sujūd)

| Line | Item | Field | Finding |
|---|---|---|---|
| 712 | 43 | ar | no mark on «ب» (letter 2) in «سُبوحٌ» |
| 712 | 43 | ar | no mark on «و» (letter 3) in «سُبوحٌ» |
| 720 | 44 | ar | no mark on «س» (letter 3) in «أَحْسنُ» |
| 720 | 44 | ar | no mark on «ق» (letter 6) in «الْخَالِقينَ» |
| 744 | 47 | ar | no mark on «ق» (letter 2) in «عُقوبَتِكَ» |
| 744 | 47 | ar | no mark on «و» (letter 3) in «عُقوبَتِكَ» |

### Chapter 22: التشهد / The Tashahhud

| Line | Item | Field | Finding |
|---|---|---|---|
| 808 | 52 | ar | no mark on «س» (letter 3) in «وَرَسولُهُ» |
| 808 | 52 | ar | no mark on «و» (letter 4) in «وَرَسولُهُ» |

### Chapter 23: الصلاة على النبي بعد التشهد / Blessings on the Prophet after Tashahhud

| Line | Item | Field | Finding |
|---|---|---|---|
| 824 | 53 | ar | no mark on «ي» (letter 3) in «صَلَّيتَ» |

### Chapter 24: الدعاء بعد التشهد الأخير قبل السلام / After the final Tashahhud, before Salam

| Line | Item | Field | Finding |
|---|---|---|---|
| 848 | 55 | ar | tatweel «ـ» in text |
| 856 | 56 | ar | no mark on «ع» (letter 2) in «أَعوذُ» (x2) |
| 856 | 56 | ar | no mark on «و» (letter 3) in «أَعوذُ» (x2) |
| 856 | 56 | ar | no mark on «ع» (letter 3) in «وَأَعوذُ» (x2) |
| 856 | 56 | ar | no mark on «و» (letter 4) in «وَأَعوذُ» (x2) |
| 888 | 60 | ar | no mark on «ع» (letter 3) in «وَأَعوذُ» |
| 888 | 60 | ar | no mark on «و» (letter 4) in «وَأَعوذُ» |
| 904 | 62 | ar | tatweel «ـ» in text |
| 904 | 62 | ar | no mark on «ل» (letter 4) in «الْخَلقِ» |
| 904 | 62 | ar | no mark on «ـ» (letter 4) in «وَأَسْــــأَلُكَ» |
| 904 | 62 | ar | no mark on «ـ» (letter 5) in «وَأَسْــــأَلُكَ» |
| 904 | 62 | ar | no mark on «ـ» (letter 6) in «وَأَسْــــأَلُكَ» |
| 904 | 62 | ar | no mark on «ي» (letter 2) in «غَيرِ» |
| 912 | 63 | ar | no mark on «ي» (letter 1) in «يولَدْ» |
| 912 | 63 | ar | no mark on «و» (letter 2) in «يولَدْ» |
| 912 | 63 | ar | no mark on «ك» (letter 2) in «يَكنْ» |

### Chapter 25: الأذكار بعد السلام من الصلاة / After completing the prayer

| Line | Item | Field | Finding |
|---|---|---|---|
| 960 | 68 | ar | Latin comma «,» in Arabic text (expected «،») |
| 960 | 68 | ar | no mark on «م» (letter 4) in «الْحَمدُ» |
| 977 | 70 | tr | empty |
| 985 | 71 | tr | empty |

### Chapter 26: دعاء صلاة الاستخارة / Istikhārah — seeking Allah's counsel

| Line | Item | Field | Finding |
|---|---|---|---|
| 1018 | 74 | en | space before punctuation |
| 1016 | 74 | ar | no mark on «ب» (letter 3) in «جَابرُ» |
| 1016 | 74 | ar | no mark on «ر» (letter 1) in «رسُولُ» |

### Chapter 27: أذكار الصباح والمساء / Morning & evening remembrance

| Line | Item | Field | Finding |
|---|---|---|---|
| 1050 | 77 | en | space before punctuation |
| 1048 | 77 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |
| 1048 | 77 | ar | no mark on «ي» (letter 3) in «وَخَيرَ» |
| 1096 | 83 | ar | no mark on «ي» (letter 3) in «عَلَيهِ» |
| 1096 | 83 | ar | no mark on «ل» (letter 4) in «تَوَكَّلتُ» |
| 1104 | 84 | ar | no mark on «ي» (letter 2) in «بَينِ» |
| 1136 | 88 | ar | no mark on «غ» (letter 4) in «أَسْتَغيثُ» |
| 1144 | 89 | ar | tatweel «ـ» in text |
| 1144 | 89 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |
| 1144 | 89 | ar | no mark on «و» (letter 3) in «وَنورَهُ» |
| 1152 | 90 | ar | no mark on «ش» (letter 4) in «الْمُشرِكِينَ» |

### Chapter 28: أذكار النوم / Before sleeping

| Line | Item | Field | Finding |
|---|---|---|---|
| 1233 | 99 | tr | empty |
| 1232 | 99 | ar | no mark on «ق» (letter 2) in «أَقبَلَ» |
| 1240 | 100 | ar | tatweel «ـ» in text |
| 1296 | 107 | ar | no mark on «ي» (letter 3) in «فَلَيسَ» |
| 1321 | 110 | tr | empty |
| 1320 | 110 | ar | diacritic with no letter (after a space) |

### Chapter 29: الدعاء إذا تقلب ليلا / When turning over at night

| Line | Item | Field | Finding |
|---|---|---|---|
| 1344 | 112 | ar | no mark on «ز» (letter 4) in «الْعَزيزُ» |

### Chapter 31: ما يفعل من رأى الرؤيا أو الحلم / After a bad dream

| Line | Item | Field | Finding |
|---|---|---|---|
| 1376 | 114 | ar | unbalanced () (4 vs 0) |
| 1377 | 114 | tr | empty |
| 1376 | 114 | ar | tatweel «ـ» in text |
| 1376 | 114 | ar | no mark on «ـ» (letter 2) in «يَــتَحَوَّلُ» |
| 1376 | 114 | ar | no mark on «ـ» (letter 3) in «يَــتَحَوَّلُ» |
| 1385 | 115 | tr | empty |
| 1384 | 115 | ar | no mark on «و» (letter 1) in «ويَقُومُ» |

### Chapter 32: دعاء قنوت الوتر / Qunūt in the Witr prayer

| Line | Item | Field | Finding |
|---|---|---|---|
| 1408 | 117 | ar | tatweel «ـ» in text |
| 1416 | 118 | ar | no mark on «ع» (letter 4) in «نَسْتَعينُكَ» |
| 1416 | 118 | ar | no mark on «ف» (letter 3) in «يَكْفرُكَ» |

### Chapter 33: الذكر عقب السلام من الوتر / After the Witr prayer

| Line | Item | Field | Finding |
|---|---|---|---|
| 1432 | 119 | ar | no mark on «و» (letter 1) in «ويَمُدُّ» |
| 1432 | 119 | ar | no mark on «و» (letter 2) in «صَوتَهُ» |

### Chapter 34: دعاء الهم والحزن / In times of worry and grief

| Line | Item | Field | Finding |
|---|---|---|---|
| 1448 | 120 | ar | tatweel «ـ» in text |

### Chapter 35: دعاء الكرب / In times of distress

| Line | Item | Field | Finding |
|---|---|---|---|
| 1496 | 125 | ar | word repeated twice in a row: «اللَّهُ» (check, may be intended) |

### Chapter 38: الدعاء على العدو / Against an enemy

| Line | Item | Field | Finding |
|---|---|---|---|
| 1568 | 131 | ar | no mark on «ه» (letter 2) in «اهزِمْهُمْ» |

### Chapter 42: دعاء الوسوسة في الصلاة و القراءة / Distractions in prayer and recitation

| Line | Item | Field | Finding |
|---|---|---|---|
| 1657 | 138 | tr | empty |

### Chapter 44: ما يقول ويفعل من أذنب ذنبا / After committing a sin

| Line | Item | Field | Finding |
|---|---|---|---|
| 1689 | 140 | tr | empty |
| 1688 | 140 | ar | no mark on «ذ» (letter 2) in «يُذنِبُ» |

### Chapter 45: دعاء طرد الشيطان و وساوسه / Repelling Satan and his whispers

| Line | Item | Field | Finding |
|---|---|---|---|
| 1705 | 141 | tr | empty |
| 1713 | 142 | tr | empty |
| 1721 | 143 | tr | empty |

### Chapter 46: الدعاء حينما يقع ما لا يرضاه أو ُ غلب على أمره / When something displeasing happens

| Line | Item | Field | Finding |
|---|---|---|---|
| 1730 | title | ar | chapter title: diacritic with no letter (after a space) |

### Chapter 47: تهـنئة المولود له وجوابه / Congratulating new parents

| Line | Item | Field | Finding |
|---|---|---|---|
| 1752 | 145 | ar | tatweel «ـ» in text |

### Chapter 48: ما يعوذ به الأولاد / Seeking protection for children

| Line | Item | Field | Finding |
|---|---|---|---|
| 1768 | 146 | ar | no mark on «ي» (letter 6) in «وَالحُسَينَ» |

### Chapter 49: الدعاء للمريض في عيادته / Visiting the sick

| Line | Item | Field | Finding |
|---|---|---|---|
| 1792 | 148 | ar | no mark on «ظ» (letter 4) in «الْعَظيمَ» |
| 1792 | 148 | ar | no mark on «ف» (letter 3) in «يَشْفيَكَ» |

### Chapter 50: فضل عيادة المريض / The reward for visiting the sick

| Line | Item | Field | Finding |
|---|---|---|---|
| 1809 | 149 | tr | empty |

### Chapter 55: الدعاء للميت في الصلاة عليه / For the deceased in the funeral prayer

| Line | Item | Field | Finding |
|---|---|---|---|
| 1912 | 157 | ar | no mark on «ب» (letter 3) in «وَكَبيرِنَا» |

### Chapter 56: الدعاء للفرط في الصلاة عليه / For a child in the funeral prayer

| Line | Item | Field | Finding |
|---|---|---|---|
| 1946 | 160 | en | space before punctuation |
| 1944 | 160 | ar | no mark on «ج» (letter 2) in «أُجورَهُمَا» |
| 1944 | 160 | ar | no mark on «و» (letter 3) in «أُجورَهُمَا» |

### Chapter 57: دعاء التعزية / Condolences

| Line | Item | Field | Finding |
|---|---|---|---|
| 1968 | 162 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |

### Chapter 60: دعاء زيارة القبور / Visiting the graves

| Line | Item | Field | Finding |
|---|---|---|---|
| 2016 | 165 | ar | no mark on «ق» (letter 6) in «الْمُسْتَقدِمِينَ» |

### Chapter 61: دعاء الريح / When the wind blows

| Line | Item | Field | Finding |
|---|---|---|---|
| 2032 | 166 | ar | tatweel «ـ» in text |

### Chapter 62: دعاء الرعد / Upon hearing thunder

| Line | Item | Field | Finding |
|---|---|---|---|
| 2056 | 168 | ar | no mark on «ك» (letter 8) in «وَالْمَلاَئِكةُ» |

