"""A free stand-in voice (Kokoro, Apache 2.0, English only) for drafts, or for when the ElevenLabs credits run out. It downloads a 320 MB model once, from GitHub."""
import subprocess, sys, tarfile, urllib.request, wave
from pathlib import Path
import numpy as np
URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-en-v0_19.tar.bz2'; ENGINE = None
VOICES = {'michael': 6, 'adam': 5, 'george': 9, 'lewis': 10, 'bella': 1, 'sarah': 3, 'emma': 7}
def engine(cache):
    global ENGINE
    if ENGINE: return ENGINE
    try: import sherpa_onnx as so
    except ImportError: raise SystemExit('The draft voice needs one package: pip install sherpa-onnx==1.13.8')
    d = Path(cache).parent / 'kokoro-en-v0_19'
    if not (d / 'model.onnx').exists():
        d.parent.mkdir(parents=True, exist_ok=True); f = d.parent / 'kokoro.tar.bz2'; print('downloading the draft voice, once'); urllib.request.urlretrieve(URL, f)
        with tarfile.open(f) as t: t.extractall(d.parent, filter='data')
        f.unlink()
    if not so.__version__.startswith('1.1'): raise SystemExit('The draft voice needs version 1.13.8: pip install sherpa-onnx==1.13.8')
    c = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=str(d / 'model.onnx'), voices=str(d / 'voices.bin'), tokens=str(d / 'tokens.txt'), data_dir=str(d / 'espeak-ng-data')), num_threads=2)); ENGINE = so.OfflineTts(c); return ENGINE
def trim(x, sr):
    on = np.flatnonzero(np.abs(x) > .012); return x[max(0, on[0] - int(.02 * sr)):on[-1] + int(.06 * sr)] if len(on) else x
def say(phrases, out, cache, who='george', speed=1.0):
    """one file per shot, phrase by phrase, so every phrase's start is exact"""
    e = engine(cache); parts, starts, at = [], [], 0.0
    for p in phrases:
        g = e.generate(p, sid=VOICES.get(who, 9), speed=speed); sr = g.sample_rate; x = trim(np.array(g.samples, dtype=float), sr); starts.append(round(at, 3)); gap = np.zeros(int((.30 if p.strip()[-1] in '.?!' else .16) * sr)); parts += [x, gap]; at += (len(x) + len(gap)) / sr
    x = np.concatenate(parts[:-1]); x = x / (np.abs(x).max() + 1e-9) * .9
    with wave.open(str(out), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x * 32000).astype('<i2').tobytes())
    return round(len(x) / sr, 3), starts
