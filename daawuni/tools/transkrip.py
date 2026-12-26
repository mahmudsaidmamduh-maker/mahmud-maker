"""Transkripsi audio -> masa setiap perkataan (untuk diisi ke lirik.js).

Guna:  python3 -I tools/transkrip.py <audio16k.wav> <output.txt> [bahasa] ["lirik rujukan"]
  bahasa         : ar (Arab, lalai), ms (Melayu), en ...
  lirik rujukan  : teks lirik sebenar (pilihan). Membantu model mendengar
                   perkataan yang betul, terutama untuk qasidah / nasyid.
"""
import sys
import wave

import numpy as np
from faster_whisper import WhisperModel

wav, out = sys.argv[1], sys.argv[2]
lang = sys.argv[3] if len(sys.argv) > 3 else "ar"
prompt = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4].strip() else None

wf = wave.open(wav)
audio = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768

model = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = model.transcribe(
    audio,
    language=lang,
    word_timestamps=True,
    initial_prompt=prompt,
    condition_on_previous_text=False,
    beam_size=5,
)

with open(out, "w", encoding="utf-8") as f:
    f.write("# [mula-tamat]  perkataan@saat ...  (salin saat ke lirik.js)\n")
    for s in segs:
        words = " ".join(f"{w.word.strip()}@{w.start:.1f}" for w in s.words)
        line = f"[{s.start:6.1f}-{s.end:6.1f}]  {words}"
        print(line)
        f.write(line + "\n")
