# azkar.json text audit, chapters 73-144 (report only)

Date: 2026-12-10 (nightly cloud run). **Nothing in the app was changed.** Every fix needs the scholar's OK first.

- File checked: `website/data/azkar.json` on `main-d0fcuk`. The Android (`IslamicAzkar/app/src/main/assets/azkar.json`) and iOS/Mac/TV (`IslamicAzkar/ios/Shared/azkar.json`) copies are byte-identical (md5 `501b86e6…`), so every finding applies to all three.
- **Line numbers**: the shipped file is one long line, so lines refer to the pretty-printed file: `python3 -c "import json,sys;print(json.dumps(json.load(open(sys.argv[1])),ensure_ascii=False,indent=2))" website/data/azkar.json`. The `Item` column is the item `id`, which is stable.
- Re-run: `python3 reports/text-audit/audit.py website/data/azkar.json 73 144`.
- What is checked (mechanical, no outside source): missing harakah on a letter inside an otherwise voweled word, «للَّهِ» without kasra, «ى» used for «ي», tatweel, Latin letters or commas in Arabic, unbalanced brackets and quotes, double or stray spaces, empty fields, repeated words, repeat count. It cannot tell a wrong word from a right one: that needs the scholar and the printed Hisn al-Muslim.
- "word repeated twice" is often intended (e.g. «لَبَّيْكَ لَبَّيْكَ»); it is listed only so someone looks. An empty `tr` (transliteration) is usually an explanatory line, not a dua.
- Chapters 133-144 are not part of Hisn al-Muslim: their sources are listed in the last section.

## Findings

Items checked: 265

Findings: 54

Not listed one by one: 2 places where «ن» has no sukun before a consonant (a common print style, e.g. «عِندَ», «أُنزِلَ»). Listed only if a scholar wants them unified.

### Chapter 74: دعاء الصائم إذا حضر الطعام ولم يفطر / Fasting when food is served

| Line | Item | Field | Finding |
|---|---|---|---|
| 2289 | 185 | tr | empty |

### Chapter 77: دعاء العطاس / When sneezing

| Line | Item | Field | Finding |
|---|---|---|---|
| 2336 | 188 | ar | no mark on «ر» (letter 2) in «يَرحَمُكَ» |

### Chapter 86: الدعاء لمن قال غفر الله لك / Reply to "May Allah forgive you"

| Line | Item | Field | Finding |
|---|---|---|---|
| 2483 | 197 | fr | unbalanced «» (3 vs 2) |

### Chapter 88: ما يعصم الله به من الدجال / Protection from the Dajjāl

| Line | Item | Field | Finding |
|---|---|---|---|
| 2513 | 199 | tr | empty |

### Chapter 95: دعاء الركوب / Riding a vehicle or mount

| Line | Item | Field | Finding |
|---|---|---|---|
| 2624 | 206 | ar | «للَّهِ» without kasra on the first lam (expected «لِلَّهِ») |

### Chapter 96: دعاء السفر / For travelling

| Line | Item | Field | Finding |
|---|---|---|---|
| 2640 | 207 | ar | no mark on «ل» (letter 5) in «وَالْخَليفَةُ» |

### Chapter 102: التكبير و التسبيح في سير السفر / Glorifying Allah on the journey

| Line | Item | Field | Finding |
|---|---|---|---|
| 2745 | 214 | tr | empty |

### Chapter 107: فضل الصلاة على النبي صلى الله عليه و سلم / The virtue of blessing the Prophet ﷺ

| Line | Item | Field | Finding |
|---|---|---|---|
| 2825 | 219 | tr | empty |
| 2833 | 220 | tr | empty |
| 2841 | 221 | tr | empty |
| 2849 | 222 | tr | empty |
| 2857 | 223 | tr | empty |

### Chapter 108: إفشاء السلام / Spreading the greeting of Salam

| Line | Item | Field | Finding |
|---|---|---|---|
| 2873 | 224 | tr | empty |
| 2881 | 225 | tr | empty |
| 2889 | 226 | tr | empty |
| 2890 | 226 | en | space before punctuation |

### Chapter 109: كيف يرد السلام على الكافر إذا سلم / Replying to a non-Muslim's Salam

| Line | Item | Field | Finding |
|---|---|---|---|
| 2905 | 227 | tr | empty |

### Chapter 110: الدُّعاءُ عِنْدَ سَمَاعِ صِياحِ الدِّيكِ ونَهِيقِ الْحِمَارِ / Hearing a rooster or a donkey

| Line | Item | Field | Finding |
|---|---|---|---|
| 2921 | 228 | tr | empty |

### Chapter 111: دعاء نباح الكلاب بالليل / Hearing dogs bark at night

| Line | Item | Field | Finding |
|---|---|---|---|
| 2937 | 229 | tr | empty |

### Chapter 113: ما يقول المسلم إذا مدح المسلم / Praising a fellow Muslim

| Line | Item | Field | Finding |
|---|---|---|---|
| 2969 | 231 | tr | empty |

### Chapter 115: كيف يلبي المحرم في الحج أو العمرة ؟ / The Talbiyah of Hajj and Umrah

| Line | Item | Field | Finding |
|---|---|---|---|
| 3000 | 233 | ar | word repeated twice in a row: «لَبَّيْكَ» (check, may be intended) |

### Chapter 120: الذكر عند المشعر الحرام / At al-Mashʿar al-Ḥarām

| Line | Item | Field | Finding |
|---|---|---|---|
| 3081 | 238 | tr | empty |

### Chapter 121: التكبير عند رمي الجمار مع كل حصاة / Stoning the Jamarāt

| Line | Item | Field | Finding |
|---|---|---|---|
| 3097 | 239 | tr | empty |
| 3096 | 239 | ar | no mark on «و» (letter 1) in «ويَقِفُ» |
| 3096 | 239 | ar | no mark on «ب» (letter 4) in «الْقِبلَةِ» |

### Chapter 123: ما يفعل من أتاه أمر يسره / Upon receiving good news

| Line | Item | Field | Finding |
|---|---|---|---|
| 3137 | 242 | tr | empty |

### Chapter 125: دعاء من خشي أن يصيب شيئا بعينه / Fearing to afflict with the evil eye

| Line | Item | Field | Finding |
|---|---|---|---|
| 3169 | 244 | tr | empty |

### Chapter 128: ما يقول لرد كيد مردة الشياطين / Repelling the plots of devils

| Line | Item | Field | Finding |
|---|---|---|---|
| 3216 | 247 | ar | no mark on «ب» (letter 1) in «بكَلِمَاتِ» |

### Chapter 129: الاستغفار و التوبة / Seeking forgiveness and repentance

| Line | Item | Field | Finding |
|---|---|---|---|
| 3233 | 248 | tr | empty |
| 3232 | 248 | ar | no mark on «غ» (letter 5) in «لأَسْتَغفِرُ» |
| 3241 | 249 | tr | empty |
| 3248 | 250 | ar | no mark on «ظ» (letter 4) in «الْعَظيمَ» |
| 3248 | 250 | ar | no mark on «ي» (letter 3) in «إِلَيهِ» |
| 3257 | 251 | tr | empty |
| 3265 | 252 | tr | empty |
| 3264 | 252 | ar | no mark on «ك» (letter 3) in «فَأَكثِرُوا» |
| 3273 | 253 | tr | empty |

### Chapter 130: فضل التسبيح و التحميد، و التهليل، و التكبير / The virtue of remembering Allah

| Line | Item | Field | Finding |
|---|---|---|---|
| 3322 | 258 | en | space before punctuation |
| 3320 | 258 | ar | no mark on «ك» (letter 3) in «فَيُكتَبُ» |
| 3330 | 259 | en | space before punctuation |

### Chapter 131: كيف كان النبي يسبح؟ / How the Prophet ﷺ glorified Allah

| Line | Item | Field | Finding |
|---|---|---|---|
| 3393 | 266 | tr | empty |

### Chapter 132: من أنواع الخير والآداب الجامعة / Comprehensive good manners

| Line | Item | Field | Finding |
|---|---|---|---|
| 3409 | 267 | tr | empty |
| 3408 | 267 | ar | tatweel «ـ» in text |
| 3408 | 267 | ar | no mark on «ـ» (letter 2) in «فَـكُفُّوا» |
| 3408 | 267 | ar | no mark on «ـ» (letter 6) in «صِبْيانَـكُم» |
| 3408 | 267 | ar | no mark on «غ» (letter 2) in «مُغلَقاً» |

### Chapter 133: جوامع من دعاء النبي ﷺ / Comprehensive supplications of the Prophet ﷺ

| Line | Item | Field | Finding |
|---|---|---|---|
| 3502 | 274 | ar | «ى» (alif maqsura) carries a mark at the end, expected «ي» in «الْحَىُّ» |
| 3528 | 292 | ar | «ى» (alif maqsura) carries a mark at the end, expected «ي» in «عَلَىَّ» (x4) |
| 3528 | 292 | ar | «ى» (alif maqsura) carries a mark at the end, expected «ي» in «إِلَىَّ» |

### Chapter 135: طلب المغفرة والعفو / Asking for forgiveness and pardon

| Line | Item | Field | Finding |
|---|---|---|---|
| 3726 | 284 | ar | «ى» (alif maqsura) inside the word, expected «ي» in «شَىْءٍ» |
| 3739 | 285 | ar | «ى» (alif maqsura) carries a mark at the end, expected «ي» in «عَلَىَّ» |

### Chapter 136: أدعية العمرة والإحرام / Supplications of ʿUmrah and iḥrām

| Line | Item | Field | Finding |
|---|---|---|---|
| 3773 | 287 | ar | word repeated twice in a row: «لَبَّيْكَ» (check, may be intended) |

### Chapter 141: أسماء الله الحسنى / The 99 Names of Allah

| Line | Item | Field | Finding |
|---|---|---|---|
| 5267 | 663 | ar | «ى» (alif maqsura) carries a mark at the end, expected «ي» in «الْحَىُّ» |

### Chapter 143: الرقية من السنة / Ruqyah from the Sunnah

| Line | Item | Field | Finding |
|---|---|---|---|
| 5879 | 407 | ar | «ى» (alif maqsura) inside the word, expected «ي» in «شَىْءٍ» |


## Sources of the extra chapters (133-144)

Chapters 1-132 come from Hisn al-Muslim (README) and carry no per-item `ref`: 267 items, 0 with a ref. Chapters 133-144 were added later by `tools/build_hadith_duas.py` (with `hadith_duas.py`, `quran_duas.py`, `names99.py`, `umrah_guide.py`) and every item has a `ref`.

| Chapter | Title | Items | Missing ref | Books cited (items) |
|---|---|---|---|---|
| 133 | Comprehensive supplications of the Prophet ﷺ | 10 | none | Jamiʿ al-Tirmidhi (6); Sahih Muslim (4); Sunan Ibn Majah (2); Sunan Abi Dawud (1) |
| 134 | Seeking refuge with Allah | 12 | none | Sunan Abi Dawud (7); Sahih Muslim (5); Sahih al-Bukhari (3); Jamiʿ al-Tirmidhi (2); Sunan al-Nasa'i (2) |
| 135 | Asking for forgiveness and pardon | 3 | none | Jamiʿ al-Tirmidhi (2); Sahih al-Bukhari (1); Sahih Muslim (1); Sunan Abi Dawud (1); Sunan Ibn Majah (1) |
| 136 | Supplications of ʿUmrah and iḥrām | 5 | none | Sahih Muslim (4); Sahih al-Bukhari (2); Sunan al-Nasa'i (1); Sunan Ibn Majah (1) |
| 137 | Supplications of the Prophets in the Quran | 15 | none | Quran, Al-Qaṣaṣ (2); Quran, Al-Anbiyāʾ (2); Quran, Al-Aʿrāf (1); Quran, Hūd (1); Quran, Nūḥ (1); Quran, Al-Baqarah (1); Quran, Ibrāhīm (1); Quran, Ash-Shuʿarāʾ (1); Quran, Aṣ-Ṣāffāt (1); Quran, Ṭā Hā (1); Quran, An-Naml (1); Quran, Yūsuf (1); Quran, Āl ʿImrān (1) |
| 138 | Supplications of the believers in the Quran | 18 | none | Quran, Āl ʿImrān (4); Quran, Al-Furqān (2); Quran, Al-Isrāʾ (2); Quran, Al-Muʾminūn (2); Quran, Al-Aʿrāf (1); Quran, Yūnus (1); Quran, Al-Kahf (1); Quran, Al-Aḥqāf (1); Quran, Al-Ḥashr (1); Quran, Al-Mumtaḥanah (1); Quran, At-Taḥrīm (1); Quran, Ṭā Hā (1) |
| 139 | Ruqyah and duas for the sick and the deceased | 4 | none | Sahih Muslim (4); Sahih al-Bukhari (3); Sunan Abi Dawud (1) |
| 140 | Supplicating for others | 2 | none | Sahih al-Bukhari (2) |
| 141 | The 99 Names of Allah | 100 | none | Narration of at-Tirmidhi (99); Sahih al-Bukhari (1); Sahih Muslim (1) |
| 142 | Ruqyah verses from the Quran | 6 | none | Quran, Al-Baqarah (2); Quran, Al-Fātiḥah (1); Quran, Al-Ikhlāṣ (1); Quran, Al-Falaq (1); Quran, An-Nās (1) |
| 143 | Ruqyah from the Sunnah | 3 | none | Sahih al-Bukhari (2); Sahih Muslim (1) |
| 144 | Ways of sending blessings on the Prophet ﷺ | 3 | none | Sahih al-Bukhari (3) |

#### Every reference in chapters 133-140 and 142-144 (for checking against the books)

| Chapter | Item | Arabic (start) | Reference |
|---|---|---|---|
| 133 | 268 | اللَّهُمَّ أَصْلِحْ لِي دِينِيَ الَّذِي … | Sahih Muslim 2720 |
| 133 | 269 | اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى … | Sahih Muslim 2721 · Jamiʿ al-Tirmidhi 3489 |
| 133 | 270 | اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنَ الْخَيْرِ … | Sunan Ibn Majah 3846 (sahih according to al-Albani) |
| 133 | 271 | اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي … | Sahih Muslim 2725 |
| 133 | 272 | اللَّهُمَّ اقْسِمْ لَنَا مِنْ خَشْيَتِكَ … | Jamiʿ al-Tirmidhi 3502 (hasan according to al-Albani) |
| 133 | 273 | اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي وَعَلِّمْنِي … | Jamiʿ al-Tirmidhi 3599 · Sunan Ibn Majah 251 (sahih according to al-Albani) |
| 133 | 274 | اللَّهُمَّ لَكَ أَسْلَمْتُ وَبِكَ آمَنْتُ … | Sahih Muslim 2717 |
| 133 | 275 | يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي … | Jamiʿ al-Tirmidhi 2140 (sahih according to al-Albani) |
| 133 | 292 | رَبِّ أَعِنِّي وَلاَ تُعِنْ عَلَىَّ … | Sunan Abi Dawud 1510 · Jamiʿ al-Tirmidhi 3551 (sahih according to al-Albani) |
| 133 | 400 | اللَّهُمَّ إِنِّي أَسْأَلُكَ فِعْلَ الْخَيْرَاتِ … | Jamiʿ al-Tirmidhi 3235 (sahih according to al-Albani) |
| 134 | 276 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ … | Sahih Muslim 2722 |
| 134 | 277 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ … | Sahih Muslim 2739 · Sunan Abi Dawud 1545 |
| 134 | 278 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ … | Sahih Muslim 2716 · Sunan Abi Dawud 1550 |
| 134 | 279 | تَعَوَّذُوا بِاللَّهِ مِنْ جَهْدِ الْبَلاَءِ، … | Sahih al-Bukhari 6616, 6347 |
| 134 | 280 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ … | Sahih al-Bukhari 6368 · Sahih Muslim 589 |
| 134 | 281 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ … | Sunan Abi Dawud 1554 (sahih according to al-Albani) |
| 134 | 282 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ … | Jamiʿ al-Tirmidhi 3591 (sahih according to al-Albani) |
| 134 | 283 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ … | Sunan Abi Dawud 1551 · Jamiʿ al-Tirmidhi 3492 (sahih according to al-Albani) |
| 134 | 293 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ … | Sunan Abi Dawud 1544 (sahih according to al-Albani) |
| 134 | 294 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ … | Sunan Abi Dawud 1547 · Sunan al-Nasa'i 5468 (hasan according to al-Albani) |
| 134 | 401 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ … | Sahih al-Bukhari 6376 · Sahih Muslim 589 |
| 134 | 402 | اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ … | Sunan Abi Dawud 1552 · Sunan al-Nasa'i 5533 (sahih according to al-Albani) |
| 135 | 284 | رَبِّ اغْفِرْ لِي خَطِيئَتِي وَجَهْلِي … | Sahih al-Bukhari 6398 · Sahih Muslim 2719 |
| 135 | 285 | رَبِّ اغْفِرْ لِي وَتُبْ عَلَىَّ … | Sunan Abi Dawud 1516 · Jamiʿ al-Tirmidhi 3434 (sahih according to al-Albani) |
| 135 | 286 | اللَّهُمَّ إِنَّكَ عَفُوٌّ كَرِيمٌ تُحِبُّ … | Jamiʿ al-Tirmidhi 3513 · Sunan Ibn Majah 3850 (sahih according to al-Albani) |
| 136 | 287 | لَبَّيْكَ لَبَّيْكَ وَسَعْدَيْكَ وَالْخَيْرُ بِيَدَيْكَ … | Sahih Muslim 1184 |
| 136 | 288 | لَبَّيْكَ إِلَهَ الْحَقِّ … | Sunan al-Nasa'i 2752 · Sunan Ibn Majah 2920 (sahih according to al-Albani) |
| 136 | 289 | اللَّهُمَّ مَحِلِّي حَيْثُ حَبَسْتَنِي … | Sahih al-Bukhari 5089 · Sahih Muslim 1207 |
| 136 | 290 | ﴿وَاتَّخِذُوا مِنْ مَقَامِ إِبْرَاهِيمَ مُصَلًّى﴾ … | Sahih Muslim 1218 |
| 136 | 291 | اللَّهُمَّ ارْحَمِ الْمُحَلِّقِينَ … | Sahih al-Bukhari 1727 · Sahih Muslim 1301 |
| 137 | 300 | رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ … | Quran, Al-Aʿrāf 7:23 |
| 137 | 301 | رَبِّ إِنِّي أَعُوذُ بِكَ أَنْ … | Quran, Hūd 11:47 |
| 137 | 302 | رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَنْ … | Quran, Nūḥ 71:28 |
| 137 | 303 | رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ … | Quran, Al-Baqarah 2:127–128 |
| 137 | 304 | رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ … | Quran, Ibrāhīm 14:40–41 |
| 137 | 305 | رَبِّ هَبْ لِي حُكْمًا وَأَلْحِقْنِي … | Quran, Ash-Shuʿarāʾ 26:83–85 |
| 137 | 306 | رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ … | Quran, Aṣ-Ṣāffāt 37:100 |
| 137 | 307 | رَبِّ اشْرَحْ لِي صَدْرِي ﴿٢٥﴾ … | Quran, Ṭā Hā 20:25–28 |
| 137 | 308 | رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ … | Quran, Al-Qaṣaṣ 28:16 |
| 137 | 309 | رَبِّ إِنِّي لِمَا أَنْزَلْتَ إِلَيَّ … | Quran, Al-Qaṣaṣ 28:24 |
| 137 | 310 | رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ … | Quran, An-Naml 27:19 |
| 137 | 311 | رَبِّ قَدْ آتَيْتَنِي مِنَ الْمُلْكِ … | Quran, Yūsuf 12:101 |
| 137 | 312 | أَنِّي مَسَّنِيَ الضُّرُّ وَأَنْتَ أَرْحَمُ … | Quran, Al-Anbiyāʾ 21:83 |
| 137 | 313 | رَبِّ هَبْ لِي مِنْ لَدُنْكَ … | Quran, Āl ʿImrān 3:38 |
| 137 | 314 | رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنْتَ … | Quran, Al-Anbiyāʾ 21:89 |
| 138 | 315 | رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ … | Quran, Āl ʿImrān 3:8 |
| 138 | 316 | رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا … | Quran, Āl ʿImrān 3:16 |
| 138 | 317 | رَبَّنَا آمَنَّا بِمَا أَنْزَلْتَ وَاتَّبَعْنَا … | Quran, Āl ʿImrān 3:53 |
| 138 | 318 | رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا … | Quran, Āl ʿImrān 3:147 |
| 138 | 319 | رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا … | Quran, Al-Aʿrāf 7:126 |
| 138 | 320 | رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِلْقَوْمِ … | Quran, Yūnus 10:85–86 |
| 138 | 321 | رَبَّنَا آتِنَا مِنْ لَدُنْكَ رَحْمَةً … | Quran, Al-Kahf 18:10 |
| 138 | 322 | رَبَّنَا اصْرِفْ عَنَّا عَذَابَ جَهَنَّمَ … | Quran, Al-Furqān 25:65 |
| 138 | 323 | رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا … | Quran, Al-Furqān 25:74 |
| 138 | 324 | رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا … | Quran, Al-Isrāʾ 17:24 |
| 138 | 325 | رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ … | Quran, Al-Aḥqāf 46:15 |
| 138 | 326 | رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ … | Quran, Al-Ḥashr 59:10 |
| 138 | 327 | رَبَّنَا عَلَيْكَ تَوَكَّلْنَا وَإِلَيْكَ أَنَبْنَا … | Quran, Al-Mumtaḥanah 60:4–5 |
| 138 | 328 | رَبَّنَا أَتْمِمْ لَنَا نُورَنَا وَاغْفِرْ … | Quran, At-Taḥrīm 66:8 |
| 138 | 329 | رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي … | Quran, Al-Isrāʾ 17:80 |
| 138 | 330 | رَبِّ زِدْنِي عِلْمًا ﴿١١٤﴾ … | Quran, Ṭā Hā 20:114 |
| 138 | 331 | رَبِّ أَعُوذُ بِكَ مِنْ هَمَزَاتِ … | Quran, Al-Muʾminūn 23:97–98 |
| 138 | 332 | رَبِّ اغْفِرْ وَارْحَمْ وَأَنْتَ خَيْرُ … | Quran, Al-Muʾminūn 23:118 |
| 139 | 295 | أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ، اشْفِ … | Sahih al-Bukhari 5675 · Sahih Muslim 2191 |
| 139 | 296 | بِسْمِ اللَّهِ، تُرْبَةُ أَرْضِنَا بِرِيقَةِ … | Sahih al-Bukhari 5745 · Sahih Muslim 2194 |
| 139 | 297 | اللَّهُمَّ اغْفِرْ لأَبِي سَلَمَةَ وَارْفَعْ … | Sahih Muslim 920 · Sunan Abi Dawud 3118 |
| 139 | 403 | اللَّهُمَّ أَحْيِنِي مَا كَانَتِ الْحَيَاةُ … | Sahih al-Bukhari 6351 · Sahih Muslim 2680 |
| 140 | 298 | اللَّهُمَّ أَكْثِرْ مَالَهُ وَوَلَدَهُ، وَبَارِكْ … | Sahih al-Bukhari 6378, 6334 |
| 140 | 299 | اللَّهُمَّ ثَبِّتْهُ وَاجْعَلْهُ هَادِيًا مَهْدِيًّا … | Sahih al-Bukhari 3020 |
| 142 | 500 | بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ﴿١﴾ … | Quran, Al-Fātiḥah 1:1–7 |
| 142 | 501 | اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ … | Quran, Al-Baqarah 2:255 |
| 142 | 502 | آمَنَ الرَّسُولُ بِمَا أُنْزِلَ إِلَيْهِ … | Quran, Al-Baqarah 2:285–286 |
| 142 | 503 | قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ … | Quran, Al-Ikhlāṣ 112:1–4 |
| 142 | 504 | قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ … | Quran, Al-Falaq 113:1–5 |
| 142 | 505 | قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ … | Quran, An-Nās 114:1–6 |
| 143 | 407 | بِاسْمِ اللَّهِ أَرْقِيكَ مِنْ كُلِّ … | Sahih Muslim 2186 |
| 143 | 408 | اللَّهُمَّ رَبَّ النَّاسِ مُذْهِبَ الْبَاسِ … | Sahih al-Bukhari 5742 |
| 143 | 409 | امْسَحِ الْبَاسَ رَبَّ النَّاسِ، بِيَدِكَ … | Sahih al-Bukhari 5744 |
| 144 | 404 | اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ، وَعَلَى … | Sahih al-Bukhari 6357 |
| 144 | 405 | اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ عَبْدِكَ … | Sahih al-Bukhari 6358 |
| 144 | 406 | اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَأَزْوَاجِهِ … | Sahih al-Bukhari 6360 |

Chapter 141 (99 Names): item 600 cites Sahih al-Bukhari 7392 · Sahih Muslim 2677; items 601-699 all cite "Narration of at-Tirmidhi 3507". Its own note (arm) says the list follows at-Tirmidhi 3507 and that the listing of the names in that narration is graded weak by many scholars, which the scholar should confirm is shown to users.
