"""Transcribe audios para detectar palabras mal dichas. Uso: comprobar_voz.py a.wav|a.mp4 ..."""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for f in sys.argv[1:]:
    a = np.frombuffer(subprocess.run(["ffmpeg","-loglevel","error","-i",f,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True,check=True).stdout, np.float32)
    print(">", f, " ".join(x.text.strip() for x in m.transcribe(a, language="es")[0]), flush=True)
