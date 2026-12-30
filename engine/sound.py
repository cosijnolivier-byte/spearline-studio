"""Makes the whole soundtrack from the timeline: deep-water bed, effects, and the voice on top. Everything is synthesised, so there is no music licence to worry about."""
import json, sys, subprocess, wave
import numpy as np
SR = 48000

def tone(f, d, a=1.0): return a * np.sin(2 * np.pi * f * np.arange(int(d * SR)) / SR)
def env(n, a, r):
    e = np.ones(n); A = min(n, int(a * SR)); R = min(n, int(r * SR))
    if A: e[:A] *= np.linspace(0, 1, A) ** 2
    if R: e[-R:] *= np.linspace(1, 0, R) ** 2
    return e
def band(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); k = 1 / (1 + (np.maximum(lo, 1e-3) / np.maximum(f, 1e-3)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(F * k, len(x))
def noise(d, seed): return np.random.default_rng(seed).standard_normal(int(d * SR))
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def sweep(d, lo, hi, seed, up=True):
    x = noise(d, seed); n = len(x); out = np.zeros(n); B = 12
    for i in range(B):
        k = i / (B - 1); f = lo * (hi / lo) ** (k if up else 1 - k); c = np.exp(-((np.linspace(0, 1, n) - k) / .14) ** 2); out += band(x, f * .7, f * 1.4) * c
    return norm(out)
def hit(f0, f1, d): t = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 26); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6 / d)

MOODS = {'deep': ([48, 55, 58], 27), 'still': ([], None), 'open': ([46, 53, 58, 62], 34), 'air': ([51, 58, 63, 67], 27), 'tense': ([48, 53, 56], 24)}

def effects(kind, ev, i):
    g = ev.get('gain', 1.0)
    if kind == 'whoosh': return sweep(.65, 260, 2600, 11 + i) * env(int(.65 * SR), .12, .35) * .34 * g
    if kind == 'shot': a = sweep(.5, 500, 5200, 21, False) * env(int(.5 * SR), .004, .4) * .5; b = hit(320, 90, .5) * .4; return a + b[:len(a)]
    if kind == 'thump': return hit(150, 46, .55) * .8
    if kind == 'heart': a = np.zeros(int(.6 * SR)); h = hit(92, 44, .24); a[:len(h)] += h * .85; j = int(.25 * SR); a[j:j + len(h)] += h * .5; return a
    if kind == 'tock': return (hit(900, 520, .09) * .35 + norm(band(noise(.09, 5), 900, 4000)) * env(int(.09 * SR), .001, .08) * .15)
    if kind == 'tick': return hit(1500, 1200, .05) * .16
    if kind == 'ping': n = int(1.1 * SR); return (tone(hz(75), 1.1) + .5 * tone(hz(82), 1.1)) * np.exp(-np.arange(n) / SR * 5) * .2
    if kind == 'swell': return sweep(1.6, 180, 900, 31) * env(int(1.6 * SR), .9, .6) * .14
    if kind == 'rewind': return sweep(.95, 300, 3800, 41)[::-1] * env(int(.95 * SR), .1, .1) * .4
    if kind == 'bubbles':
        out = np.zeros(int(1.0 * SR)); r = np.random.default_rng(50 + i)
        for _ in range(9): t0 = r.random() * .7; d = .05 + r.random() * .06; f = 420 + r.random() * 900; t = np.arange(int(d * SR)) / SR; b = np.sin(2 * np.pi * (f * t + f * 3.2 * t * t)) * np.exp(-t * 38) * .16; j = int(t0 * SR); out[j:j + len(b)] += b
        return out
    if kind == 'surface': return norm(band(noise(1.6, 61), 300, 5200)) * env(int(1.6 * SR), .02, 1.4) * .34
    return np.zeros(1)

def bed(ev):
    d = ev['dur'] + .5; notes, sub = MOODS.get(ev.get('mood', 'deep'), MOODS['deep']); n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for j, m in enumerate(notes):
        for det in (-.12, .1): x += np.sin(2 * np.pi * hz(m + det) * t + j) * .5 + .22 * np.sin(2 * np.pi * hz(m + 12 + det) * t + j * 2)
    if notes: x = x / len(notes) * (.82 + .18 * np.sin(2 * np.pi * .11 * t)) * .085
    if sub: x += np.sin(2 * np.pi * hz(sub + 12) * t) * .10 + np.sin(2 * np.pi * hz(sub) * t) * .12
    return x * env(n, .35, .5)

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)

def mix(timeline, voice_files, out):
    tl = json.load(open(timeline)); N = int(tl['dur'] * SR); m = np.zeros(N + SR * 3)
    water = band(noise(tl['dur'] + .1, 1), 30, 210); m[:N] += norm(water)[:N] * .085 * (1 + .25 * np.sin(np.arange(N) / SR * .7))
    for i, ev in enumerate(tl['events']):
        x = bed(ev) if ev['kind'] == 'bed' else effects(ev['kind'], ev, i); j = int(ev['t'] * SR); m[j:j + len(x)] += x[:len(m) - j]
    m = m[:N]; v = np.zeros(N)
    for i, s in enumerate(tl['shots']):
        f = voice_files.get(str(i))
        if f: x = load(f); j = int((s['start'] + s['lead']) * SR); x = x[:N - j]; v[j:j + len(x)] += x
    if np.abs(v).max() > 0:
        v = norm(v, .85); k = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); k = np.clip(k / .05, 0, 1); k = np.convolve(k, np.ones(9600) / 9600, 'same'); m = m * (1 - .55 * k)   # the bed steps back under the voice
    x = np.tanh((m + v) * 1.05); x[-int(.35 * SR):] *= np.linspace(1, 0, int(.35 * SR)); tmp = out + '.raw.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32000).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', str(SR), '-ac', '2', out], check=True); subprocess.run(['rm', tmp])

if __name__ == '__main__': mix(sys.argv[1], json.load(open(sys.argv[2])) if len(sys.argv) > 3 else {}, sys.argv[-1])
