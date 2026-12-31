"""python engine/steady.py VIDEO.mp4 [TIMELINE.json]   refuses a video whose background jumps
Compares every frame with the one before it, in the strip at the bottom and along the sides where only water and reef are drawn.
A jump is allowed only where the story moves to another place (the eye, the mask, the surface, looking up ...)."""
import json, subprocess, sys
import numpy as np
W, H = 108, 192
OPEN = {'hero', 'duo', 'count', 'flash', 'gap', 'follow', 'days', 'grow', 'bars', 'thermo', 'colour', 'water', 'reach', 'suspects', 'boat', 'pov', 'eye', 'kit', 'side'}   # the same list as in lib/shots.js
place = lambda t: 'open' if t in OPEN else t
def frames(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
def jumps(f, limit=7.0):
    F = frames(f); D = np.abs(np.diff(F, axis=0)); strip = D[:, int(H * .84):, :].mean((1, 2)); whole = D.mean((1, 2)); return [(i + 1, round(float(strip[i]), 1), round(float(whole[i]), 1)) for i in range(len(D)) if strip[i] > limit or whole[i] > 14]
def check(f, timeline=None, fps=30):
    J = jumps(f)
    if not timeline: return J
    S = timeline['shots']; ok = {round(b['start'] * fps) for a, b in zip(S, S[1:]) if place(a['type']) != place(b['type'])}
    return [j for j in J if not any(abs(j[0] - k) <= 1 for k in ok)]
if __name__ == '__main__':
    bad = check(sys.argv[1], json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None)
    for i, a, b in bad: print(f'jump at {i / 30:.2f} s (background {a}, picture {b})')
    print('steady' if not bad else f'{len(bad)} jumps'); sys.exit(1 if bad and len(sys.argv) > 2 else 0)
