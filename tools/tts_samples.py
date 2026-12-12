#!/usr/bin/env python3
"""Writes the texts used for the Listen voice samples (tts-samples workflow) into a folder, one
UTF-8 file per sample, cleaned the same way the apps clean text before speaking it."""
import json, os, re, sys

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
here = os.path.dirname(os.path.abspath(__file__))
morning = json.load(open(os.path.join(here, "../IslamicAzkar/ios/Shared/azkar.json")))["morning"]

def clean(t):
    return re.sub(r"\s+", " ", re.sub(r"[﴿﴾«»۝*]", " ", t)).strip()

samples = {
    "ar-1-ayat-al-kursi": morning[0]["ar"],
    "ar-2-allahumma-bika-asbahna": morning[3]["ar"],
    "en-allahumma-bika-asbahna": morning[3]["en"],
    "fr-allahumma-bika-asbahna": morning[3]["fr"],
}
for name, text in samples.items():
    open(os.path.join(out, name + ".txt"), "w", encoding="utf-8").write(clean(text))
    print(name, clean(text)[:80])
