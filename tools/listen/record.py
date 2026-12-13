#!/usr/bin/env python3
"""Reads every clip in jobs.json with the app's voice (VoxCPM2, as used by VoiceStudio), cloned from the
approved "Voice B" sample of each language so every clip has the same voice. Skips clips already made,
so it can be stopped and started again. Usage: record.py <jobs.json> <voice dir> <out dir> [lang]"""
import json, os, sys, time
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
import numpy as np, soundfile as sf
from voxcpm import VoxCPM

jobs, vdir, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
only = sys.argv[4] if len(sys.argv) > 4 else None
# The approved Voice B samples and what they say: the reference for each language.
REF = {
    "ar": ("voiceB-ar-2-allahumma-bika-asbahna.wav", "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ."),
    "en": ("voiceB-en-allahumma-bika-asbahna.wav", "O Allah, by your leave we have reached the morning and by Your leave we have reached the evening, by Your leave we live and die and unto You is our resurrection."),
    "fr": ("voiceB-fr-allahumma-bika-asbahna.wav", "Ô Allah, c'est par Toi que nous atteignons le matin et par Toi que nous atteignons le soir, par Toi nous vivons, par Toi nous mourons, et vers Toi est la résurrection."),
}
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
sr = getattr(m.tts_model, "sample_rate", 48000)
todo = [j for j in jobs if (not only or j["lang"] == only)
        and not os.path.exists(f"{out}/{j['lang']}/{j['key']}.wav")]
print(len(todo), "clips to record", flush=True)
start = time.time()
for n, j in enumerate(todo):
    if os.path.exists(f"{out}/{j['lang']}/{j['key']}.wav"):
        continue  # another machine recorded it meanwhile
    os.makedirs(f"{out}/{j['lang']}", exist_ok=True)
    ref, ref_text = REF[j["lang"]]
    wav = m.generate(text=j["text"], prompt_wav_path=f"{vdir}/{ref}", prompt_text=ref_text,
                     cfg_value=2.0, inference_timesteps=10)
    tmp = f"{out}/{j['lang']}/{j['key']}.tmp.wav"
    sf.write(tmp, np.asarray(wav), sr)
    os.replace(tmp, f"{out}/{j['lang']}/{j['key']}.wav")
    el = time.time() - start
    print(f"{n + 1}/{len(todo)} {j['lang']} {j['key']} {len(wav) / sr:.1f}s · {el / 60:.0f} min, "
          f"~{el / (n + 1) * (len(todo) - n - 1) / 3600:.1f} h left", flush=True)
print("ALL DONE", flush=True)
