# Arabic AI Voice TTS: Phonetic & Grammar Rules

To make an Arabic AI voice read diacritized texts (*Tashkeel*) and *Hadeeth* naturally and accurately, you must feed it deterministic **phonetic normalization rules** (Text-to-Phoneme / G2P rules). In Classical Arabic (*Fusha*), written diacritics do not always match spoken sounds, especially when connecting words (*Wasl*) or pausing at the end of a phrase (*Waqf*).

---

## 1. Stopping & Pausing Rules (*Al-Waqf* — الوقف)
Arabic speakers do not pronounce short final vowels when pausing at punctuation marks (`.`, `،`, `؛`, `:`, `!`, `؟`) or at the end of a breath group. The AI must transform the final character before a pause as follows:

| Ending Diacritic / Letter | Spoken Transformation on Pause | Written Example | Spoken Output |
| :--- | :--- | :--- | :--- |
| **Fatha (ـَ), Damma (ـُ), Kasra (ـِ)** | Drop the vowel and replace with **Sukoon (ـْ)**. | كَتَبَ / يَكْتُبُ / بِسْمِ | كَتَبْ / يَكْتُبْ / بِسِمْ |
| **Tanween Damm (ـٌ) & Tanween Kasr (ـٍ)** | Drop the *n* sound and replace with **Sukoon (ـْ)**. | كِتَابٌ / كِتَابٍ | كِتَابْ |
| **Tanween Fath (ـً) on Alif** | Drop the *n* sound and lengthen into a **Long Alif (ا)**. | كِتَابًا / عِلْمًا | كِتَابَا / عِلْمَا |
| **Tanween Fath (ـً) on Hamza (ءً)** | Drop the *n* sound and lengthen into a **Long Alif (ا)**. | مَاءً / سَمَاءً | مَاءَا / سَمَاءَا |
| **Ta Marbuta (ة / ـة)** | Regardless of its harakah or tanween, convert to a **breathless Haa (هْ)**. | رَحْمَةً / رَحْمَةٌ / الصَّلَاةِ | رَحْمَهْ / الصَّلَاهْ |
| **Shadda (ـّ)** | Keep the consonant doubled (geminated), drop the final short vowel. | الحَقُّ / رَبِّ | الحَقّْ / رَبّْ |
| **Long Vowels (ا، و، ي)** | Keep the long vowel as-is (do not shorten it). | قَالُوا / فِي / دَعَا | قَالُوا / فِي / دَعَا |

* **Exception for Connected Speech (*Al-Wasl*):** If there is **no punctuation mark** and the AI continues directly to the next word, **keep all final vowels and Tanween fully pronounced** (e.g., `قَالَ رَسُولُ اللَّهِ` is read with every vowel intact).

---

## 2. Connecting Words & Silent Letters (*Al-Wasl* — الوصل)
When reading continuously without pausing, specific letters are dropped or altered to prevent awkward consonant clusters:

* **Hamzat Al-Wasl (ا):** The connecting Alif at the start of words (such as `الـ`, `ابْن`, `اسْم`, `اِقْرَأ`) is pronounced **only** if it starts the sentence after a pause. If preceded by any spoken word or letter, **delete it completely** in speech:
  * Written: `فِي الْبَيْتِ` → Spoken: `فِـلْـبَيْتِ` (the `ي` shortens to a quick Kasra, and `ا` disappears).
  * Written: `قَالَ ابْنُ عُمَرَ` → Spoken: `قَالَ بْنُ عُمَرَ`.
* **Sun & Moon Letters (*Al-Shamsiyyah & Al-Qamariyyah*):**
  * **Moon Letters** (`أ ب ج ح خ ع غ ف ق ك م هـ و ي`): Pronounce the `ل` in `الـ` clearly with a Sukoon (`اَلْقَمَر`).
  * **Sun Letters** (`ت ث د ذ ر ز س ش ص ض ط ظ ل ن`): **Drop the `ل` completely** and double (geminate) the following letter (`الشَّمْس` → `اَشَّمْس`).
* **Breaking Consonant Clusters (*Iltiqa' Al-Sakinayn* — التقاء الساكنين):** If a word ends in a Sukoon and the next word begins with a silent *Hamzat Al-Wasl*, the first Sukoon turns into a **Kasra (ـِ)** (or Fatha for `مِنْ`):
  * Written: `عَنْ النَّبِيِّ` → Spoken: `عَنِ النَّبِيِّ`
  * Written: `قُلْ اللَّهُمَّ` → Spoken: `قُلِ اللَّهُمَّ`
  * Written: `مِنْ اللَّهِ` → Spoken: `مِنَ اللَّهِ`
* **Silent Orthographic Letters:**
  * **Alif Al-Fariqah:** The silent Alif after plural verbs ending in Waw (`قَالُوا`, `ذَهَبُوا`) is never pronounced.
  * **Silent Waw in specific words:** In `أُولَٰئِكَ`, `أُولُو`, `عَمْرٌو`, the `و` is written but not pronounced.
  * **Dagger Alif (ـٰ):** Pronounced as a full long Alif even when written small (`هَٰذَا` → `هَاذَا`, `الرَّحْمَٰن` → `الرَّحْمَان`, `لَٰكِنْ` → `لَاكِنْ`).

---

## 3. Heavy vs. Light Pronunciation (*Tafkheem & Tarqeeq* — التفخيم والترقيق)
To sound like an authentic Arabic speaker rather than a robotic synthesizer, the voice must dynamically shift resonance between heavy (pharyngealized/back-of-throat) and light (front-of-mouth) consonants:

1. **Always Heavy Letters (`خ ص ض غ ط ق ظ`):** Always pronounce with deep, rounded resonance, especially when followed by an Alif or Fatha.
2. **Alif Madd (ا):** Mirrors the letter before it. Heavy after heavy letters (`قَالَ`, `صَابِر`), light after light letters (`كَانَ`, `بَاب`).
3. **The Letter Lam (`ل`) — Detailed Rules:**
   * **General Rule:** Always **light (Tarqeeq)** in all Arabic words (nouns, verbs, particles), even when adjacent to heavy letters (`وَلْيَتَلَطَّفْ`, `صَلَاة`, `ظَلَمُوا`, `إِخْلَاص`).
   * **Exception (`اللَّه` / `اللَّهُمَّ`):**
     * **Heavy (Tafkheem):** When preceded by **Fatha** (`قَالَ اللَّهُ`, `إِنَّ اللَّهَ`), **Damma** (`نَصْرُ اللَّهِ`, `عَبْدُ اللَّهِ`), at the **start of speech** (`اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ`), or preceded by a Sukoon following Fatha/Damma (`وَإِلَى اللَّهِ`, `قَالُوا اللَّهُمَّ`).
     * **Light (Tarqeeq):** When preceded by an **original or temporary Kasra** (`بِسْمِ اللَّهِ`, `لِلَّهِ`, `قُلِ اللَّهُمَّ`, `أَحَدٌ اللَّهُ الصَّمَدُ`), or a Sukoon following Kasra (`وَيُنَجِّي اللَّهُ`).
4. **The Letter Raa (`ر`):**
   * **Heavy:** When carrying Fatha or Damma (`رَبِّ`, `رُزِقْنَا`), or carrying Sukoon preceded by Fatha/Damma (`الْأَرْض`, `الْقُرْآن`).
   * **Light:** When carrying Kasra (`رِزْقًا`, `الْكَرِيم`), or carrying Sukoon preceded by an original Kasra (`فِرْعَوْن`).

---

## 4. Hadeeth-Specific Reading Rules
*Hadeeth* texts follow standard *Fusha* grammar rather than Quranic *Tajweed* elongations, with a few specialized conventions:

* **No Quranic Madd or Ghunnah:** Do not apply long 4–6 beat Quranic stretches or heavy nasal *Ikhfa/Idgham* humming unless quoting a Quranic verse inside the Hadeeth. Read Hadeeth in clear, measured, authoritative *Fusha*.
* **The Word `ابْن` (Son of) in Narrator Chains (*Isnad*):**
  * When `ابْن` appears between two proper names (`عُمَرُ بْنُ الْخَطَّابِ`), its Alif is dropped in writing and speech, and the first name **loses its Tanween** (`عُمَرُ بْنُ`, **not** `عُمَرٌ ابْنُ`).
* **Honorific Formulas (*Taraddhi & Tasliyah*):**
  * Abbreviations like `(ص)` or `(صلعم)` must be expanded to `صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ`.
  * Abbreviations like `(رض)` must be expanded to `رَضِيَ اللَّهُ عَنْهُ` (male), `عَنْهَا` (female), or `عَنْهُمْ` (plural).
  * Keep a slight, respectful cadence shift on these phrases without breaking sentence flow.
* **Separating Isnad from Matn:** Insert a clean **350–500 ms pause** after `قَالَ:` or `قَالَ رَسُولُ اللَّهِ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ:` before starting the actual quote (*Matn*), and slightly shift intonation to signal direct speech.

---

## 5. System Prompt / G2P Pipeline Template
If you are using an LLM pre-processor or system prompt to normalize text before passing it to your TTS engine, use these exact instructions:

```text
You are an expert Classical Arabic (Fusha) phonetic normalizer for a Text-to-Speech engine reading diacritized texts and Hadeeth.
Before generating audio, apply these strict pronunciation rules:
1. WAQF (Pausing): At every period, comma, colon, semicolon, question mark, or end of line, replace the final short vowel (Fatha, Damma, Kasra) or Tanween (Damm, Kasr) with a Sukoon. Convert final Tanween Fath (ـً) to a long Alif (ا). Convert any final Ta Marbuta (ة) to a breathless Haa (هْ).
2. WASL (Connected Speech): Inside a clause without punctuation, pronounce every Harakah and Tanween clearly. Drop Hamzat Al-Wasl (ا) when preceded by a spoken word. Assimilate the Lam (ل) of (الـ) into Sun Letters by doubling the following consonant.
3. TAJWEED-LITE: Apply heavy (Tafkheem) pronunciation to (خ ص ض غ ط ق ظ) and to the Lam of (الله) only when preceded by Fatha, Damma, or pause. Keep all other Lams light.
4. HADEETH CONVENTIONS: Read in clear, authoritative Fusha without Quranic melodic stretching. Drop Tanween on proper names preceding (بن). Pause 400ms at colons (:) introducing prophetic speech.
```