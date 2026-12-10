#!/usr/bin/env python3
"""Report-only text audit of azkar.json chapters (no edits).
Usage: audit.py azkar.json FIRST LAST  -> markdown on stdout.
Line numbers refer to the file pretty-printed with
  python3 -c "import json,sys;print(json.dumps(json.load(open(sys.argv[1])),ensure_ascii=False,indent=2))" azkar.json
(the shipped file is one long line)."""
import json, re, sys, collections, unicodedata

path, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
data = json.load(open(path, encoding='utf-8'))
pretty = json.dumps(data, ensure_ascii=False, indent=2).split('\n')

# map (chapter id, item id, field) -> line number in the pretty print
lines = {}
ch = it = None; depth_items = False
for n, l in enumerate(pretty, 1):
    s = l.strip()
    m = re.match(r'"id": (\d+),?$', s)
    ind = len(l) - len(l.lstrip())
    if m and ind == 6: ch, it = int(m.group(1)), None; lines[(ch, None, 'id')] = n
    elif m and ind == 10: it = int(m.group(1)); lines[(ch, it, 'id')] = n
    m = re.match(r'"(ar|tr|en|fr|arm|n)":', s)
    if m and ch is not None:
        key = (ch, it if ind == 10 else None, m.group(1))
        lines.setdefault(key, n)
    if s.startswith('"morning"'): break

nun_style = [0]
HARAKAT = set('ًٌٍَُِّْٰٕٓٔ')
VOWELS = set('ًٌٍَُِْٰ')  # not shadda
LETTERS = re.compile(r'[ء-يٱ]')
LONG = set('اآأإٱى')

def words(t): return re.findall(r'[ء-ٰٕٱ]+', t)

def split(word):
    out = []
    for c in word:
        if LETTERS.match(c): out.append([c, ''])
        elif out: out[-1][1] += c
    return out

def word_issues(w):
    segs = split(w); iss = []
    if len(segs) < 3: return iss
    marked = sum(1 for _, m in segs if m)
    if marked / len(segs) < 0.5: return iss  # unvoweled word (e.g. honorifics): skip
    if segs[-1][0] == 'ى' and set(segs[-1][1]) & set('\u0651\u0650\u064F\u0652'): iss.append('«ى» (alif maqsura) carries a mark at the end, expected «ي»')
    for i, (c, m) in enumerate(segs[:-1]):
        if m: 
            if len(m) != len(set(m)): iss.append(f'repeated mark on «{c}»')
            if c == 'ى' and i < len(segs) - 1: iss.append('«ى» (alif maqsura) inside the word, expected «ي»')
            continue
        if c in LONG or c == 'ء': continue
        nxt = segs[i+1]
        if nxt[0] in 'اأإآ': continue  # lam-alef / tanween-on-alef style: mark sits on the alef
        if '\u0651' in nxt[1]: continue  # assimilated into a following shadda (idgham)
        if c == 'ن': nun_style[0] += 1; continue  # nun without sukun before a consonant: print style, counted once
        if c == 'ل' and i == 0 and nxt[0] == 'ل' and '\u0651' in nxt[1]: continue  # handled by the lillah check
        prev = segs[i-1] if i else None
        if c == 'و' and prev and 'ُ' in prev[1]: continue  # long u
        if c == 'ي' and prev and ('\u0650' in prev[1] or not prev[1]): continue  # long i (or already flagged on the letter before)
        if c == 'ل' and i >= 1 and segs[i-1][0] in 'اٱ' and (i == 1 or (i == 2 and segs[0][0] in 'وفبكل')): continue  # al-
        if c == 'ل' and i == 1 and segs[0][0] == 'ل': continue
        if i == 0 and c in 'وفبكل' : pass
        iss.append(f'no mark on «{c}» (letter {i+1})')
    return iss

def bal(t, a, b): return t.count(a) - t.count(b)

out = collections.defaultdict(list)
total = 0
for c in data['chapters']:
    if not first <= c['id'] <= last: continue
    for k in ('ar', 'en', 'fr'):
        if not c.get(k, '').strip(): out[c['id']].append((None, k, f'chapter title "{k}" is empty', lines.get((c['id'], None, k))))
        elif k == 'ar' and re.search(r'(?:^|\s)[\u064B-\u0652]', c[k]): out[c['id']].append((None, k, 'chapter title: diacritic with no letter (after a space)', lines.get((c['id'], None, k))))
        elif c[k] != c[k].strip() or '  ' in c[k]: out[c['id']].append((None, k, 'extra spaces in chapter title', lines.get((c['id'], None, k))))
    if not c['items']: out[c['id']].append((None, 'items', 'chapter has no items', lines.get((c['id'], None, 'id'))))
    for x in c['items']:
        total += 1
        L = lambda f: lines.get((c['id'], x['id'], f))
        def add(f, msg): out[c['id']].append((x['id'], f, msg, L(f)))
        for f in ('ar', 'tr', 'en', 'fr'):
            t = x.get(f, '')
            if not t.strip(): add(f, 'empty'); continue
            if t != t.strip(): add(f, 'leading/trailing space')
            if re.search(r'\S  +\S', t): add(f, 'double space')
            for a, b in ('()', '[]', '«»', '﴿﴾', '{}'):
                if bal(t, a, b): add(f, f'unbalanced {a}{b} ({t.count(a)} vs {t.count(b)})')
            if t.count('"') % 2: add(f, 'odd number of " quotes')
            if re.search(r'\s[,.;:!?،؛](?!\.)', t) and f != 'fr': add(f, 'space before punctuation')
            if '�' in t or re.search(r'[\u0000-\u0008]', t): add(f, 'broken character')
        ar = x.get('ar', '')
        if re.search(r'[A-Za-z]', ar): add('ar', 'Latin letters in Arabic text: ' + ', '.join(sorted(set(re.findall(r'[A-Za-z]+', ar)))[:5]))
        if re.search(r'[؀-ۿ]', x.get('en', '') + x.get('fr', '') + x.get('tr', '')): add('en/fr/tr', 'Arabic letters inside the translation/transliteration')
        if re.search(r'(?<=[؀-ۿ]),|,(?=\s*[؀-ۿ])', ar): add('ar', 'Latin comma «,» in Arabic text (expected «،»)')
        if 'ـ' in ar: add('ar', 'tatweel «ـ» in text')
        if re.search(r'(?:^|\s)[ً-ْ]', ar): add('ar', 'diacritic with no letter (after a space)')
        k = len(re.findall(r'(?:^|\s)[\u0648\u0641\u064E]*\u0644\u0644[\u0651\u064E]{2}\u0647', ar))
        if k: add('ar', '«للَّهِ» without kasra on the first lam (expected «لِلَّهِ»)' + (f' (x{k})' if k > 1 else ''))
        ws = words(ar)
        for a, b in zip(ws, ws[1:]):
            if a == b and len(split(a)) > 2: add('ar', f'word repeated twice in a row: «{a}» (check, may be intended)')
        probs = collections.Counter()
        for w in ws:
            for p in word_issues(w): probs[(w, p)] += 1
        for (w, p), k in probs.items(): add('ar', f'{p} in «{w}»' + (f' (x{k})' if k > 1 else ''))
        if not isinstance(x.get('n'), int) or x['n'] < 1: add('n', f'repeat count is {x.get("n")!r}')
# report
print(f'Items checked: {total}\n')
cnt = sum(len(v) for v in out.values())
print(f'Findings: {cnt}\n')
print(f'Not listed one by one: {nun_style[0]} places where «ن» has no sukun before a consonant (a common print style, e.g. «عِندَ», «أُنزِلَ»). Listed only if a scholar wants them unified.\n')
for cid in sorted(out):
    c = next(c for c in data['chapters'] if c['id'] == cid)
    print(f"### Chapter {cid}: {c['ar']} / {c['en']}\n")
    print('| Line | Item | Field | Finding |\n|---|---|---|---|')
    for iid, f, msg, ln in out[cid]:
        print(f"| {ln or ''} | {iid if iid is not None else 'title'} | {f} | {msg.replace('|', '/')} |")
    print()
