"""One recording per shot, from ElevenLabs. Nothing is recorded twice: files are kept by the exact words, voice and settings."""
import base64, hashlib, json, os, subprocess, sys, urllib.request, urllib.error
from pathlib import Path

def seconds(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True).stdout)
def lines(scn): return {i: [p['v'] for p in s.get('say', []) if p.get('v')] for i, s in enumerate(scn['shots'])}

def starts_from(al, phrases):
    """where each phrase starts, from ElevenLabs' character timings"""
    text = ''.join(al['characters']); out, at = [], 0
    for p in phrases:
        j = text.find(p[:12], at); j = at if j < 0 else j; out.append(round(al['character_start_times_seconds'][min(j, len(text) - 1)], 3)); at = j + len(p)
    return out

def make(scn, cfg, outdir, cache, draft=False):
    """returns {shot index: {dur, starts}} and {shot index: file}"""
    v = {**cfg['voice'], 'voice_id': cfg['accounts'][scn['account']]['voice_id']}; key = os.environ.get('ELEVENLABS_API_KEY'); outdir = Path(outdir); cache = Path(cache); cache.mkdir(parents=True, exist_ok=True); shots, files, used = {}, {}, 0
    for i, ph in lines(scn).items():
        if not ph: continue
        if draft:
            if scn['language'] != 'en': raise SystemExit('The free draft voice only speaks English.')
            import draft_voice; f = outdir / f'draft-{i}.wav'; d, st = draft_voice.say(ph, f, cache, v.get('draft_voice', 'george')); shots[i] = {'dur': d, 'starts': st}; files[i] = str(f); continue
        text = ' '.join(ph); own = next((q for q in (outdir / 'voice').glob(f'shot-{i}.*') if q.suffix in ('.mp3', '.wav', '.m4a', '.ogg')), None) if (outdir / 'voice').exists() else None
        if own: shots[i] = {'dur': round(seconds(own), 3)}; files[i] = str(own); continue       # a file made another way, for example through the ElevenLabs connector
        h = hashlib.sha1(json.dumps([text, v['voice_id'], v['model'], v['settings'], scn['language']], sort_keys=True).encode()).hexdigest()[:16]; mp3, meta = cache / f'{h}.mp3', cache / f'{h}.json'
        if not mp3.exists():
            if not key: raise SystemExit('No ELEVENLABS_API_KEY, and no recording for shot %d: "%s"\nSet the key, or save the line as %s/voice/shot-%d.mp3. To hear a draft with the free voice, add --draft-voice. For a silent one, add --no-voice.' % (i, text, outdir, i))
            if not v['voice_id'] or 'PASTE' in v['voice_id']: raise SystemExit('Set the voice_id of this account in config.json first (ElevenLabs > Voices > copy voice ID).')
            body = json.dumps({'text': text, 'model_id': v['model'], 'voice_settings': v['settings'], **({'language_code': scn['language']} if '_v2_5' in v['model'] else {})}).encode()
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128", body, {'xi-api-key': key, 'Content-Type': 'application/json'})
            try: d = json.load(urllib.request.urlopen(req, timeout=90))
            except urllib.error.HTTPError as e: raise SystemExit(f'ElevenLabs said {e.code}: {e.read().decode()[:400]}')
            mp3.write_bytes(base64.b64decode(d['audio_base64'])); meta.write_text(json.dumps(d.get('alignment') or {})); used += len(text)
        al = json.loads(meta.read_text()) if meta.exists() else {}
        shots[i] = {'dur': round(seconds(mp3), 3), **({'starts': starts_from(al, ph)} if al.get('characters') else {})}; files[i] = str(mp3)
    if used: print(f'ElevenLabs: {used} characters used')
    return shots, files
