"""python engine/build.py scenarios/queue/012-name.json [--draft-voice | --no-voice] [--stills]
Scenario in, finished vertical MP4 with voice, sound and cover out."""
import json, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); import voice, sound, check, steady
ROOT = Path(__file__).resolve().parent.parent
def run(f, no_voice=False, stills=False, draft=False):
    scn = json.loads(Path(f).read_text()); cfg = json.loads((ROOT / 'config.json').read_text()); out = ROOT / 'out' / Path(f).stem; out.mkdir(parents=True, exist_ok=True)
    E, W = ([], []) if scn.get('format') == 'reference' else check.check(scn, check.history()); [print('note: ', w) for w in W]
    if E: raise SystemExit('Not built:\n  ' + '\n  '.join(E))
    node = ['node', str(ROOT / 'engine/render.mjs'), str(f), str(out)]
    if stills: subprocess.run(node + ['stills'], check=True); return out / 'sheet.jpg'
    shots, files = ({}, {}) if no_voice else voice.make(scn, cfg, out, ROOT / 'cache/voice', draft)
    (out / 'voice.json').write_text(json.dumps({'shots': shots})); subprocess.run(node + ['video', str(out / 'voice.json')], check=True)
    sound.mix(out / 'timeline.json', {str(k): v for k, v in files.items()}, str(out / 'mix.wav')); final = out / f'{Path(f).stem}.mp4'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out / 'silent.mp4'), '-i', str(out / 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', str(final)], check=True)
    p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,duration:format=duration,size', '-of', 'json', str(final)], capture_output=True, text=True, check=True).stdout); v = next(s for s in p['streams'] if s['codec_type'] == 'video'); d = float(p['format']['duration'])
    ok = v['width'] == 1080 and v['height'] == 1920 and any(s['codec_type'] == 'audio' for s in p['streams']) and cfg['video']['allow_seconds'][0] <= d <= cfg['video']['allow_seconds'][1] or scn.get('format') == 'reference'
    if not ok: raise SystemExit(f'The finished file failed its check: {v}, {d}s')
    bad = steady.check(final, json.loads((out / 'timeline.json').read_text()))
    if bad: raise SystemExit('The background jumps at ' + ', '.join(f'{i / 30:.2f} s' for i, _, _ in bad))
    (out / 'silent.mp4').unlink(); (out / 'mix.wav').unlink(); report = {'id': scn['id'], 'file': str(final.relative_to(ROOT)), 'cover': str((out / 'cover.jpg').relative_to(ROOT)), 'seconds': round(d, 1), 'mb': round(int(p['format']['size']) / 1e6, 1), 'voice': 'draft' if draft else 'elevenlabs or own recording' if files else 'none', 'account': scn['account'], 'audited_by': scn.get('audited_by') or ''}
    (out / 'report.json').write_text(json.dumps(report, indent=1)); print(json.dumps(report)); return final
if __name__ == '__main__': run([a for a in sys.argv[1:] if not a.startswith('--')][0], '--no-voice' in sys.argv, '--stills' in sys.argv, '--draft-voice' in sys.argv)
