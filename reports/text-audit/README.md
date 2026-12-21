# Azkar text audits (report only)

Reports for the scholar's review. They change nothing in the app; any fix ships only after the scholar approves it, in its own PR.

| File | What |
|---|---|
| `azkar-ch001-072.md` | azkar.json chapters 1-72: text issues with line numbers |
| `azkar-ch073-144.md` | azkar.json chapters 73-144: text issues, plus the sources of the extra chapters 133-144 |
| `audit.py` | the checker that made them (`python3 audit.py <azkar.json> <first> <last>`) |

Not done yet: verses.json vs the tanzil.net Uthmani text. The nightly cloud session cannot reach tanzil.net.
