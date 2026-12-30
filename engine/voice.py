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

def words(t): return len(t.split())
def one_take(scn, v, outdir, cache, key):
    """The whole script in one recording, so the voice flows. Then it is cut per shot and brought to the pace in config.json (words a minute, the pitch stays)."""
    L = {i: ' '.join(p) for i, p in lines(scn).items() if p}; text = ' '.join(L.values()); h = hashlib.sha1(json.dumps(['one', text, v['voice_id'], v['model'], v.get('stability'), scn['language']], sort_keys=True).encode()).hexdigest()[:16]; mp3, meta = cache / f'{h}.mp3', cache / f'{h}.json'
    if not mp3.exists():
        if not key: raise SystemExit('No ELEVENLABS_API_KEY. Set the key, or use --draft-voice or --no-voice.')
        if not v['voice_id'] or 'PASTE' in v['voice_id']: raise SystemExit('Set the voice_id of this account in config.json first.')
        body = json.dumps({'inputs': [{'text': text, 'voice_id': v['voice_id']}], 'model_id': v['model'], 'settings': {'stability': v.get('stability', .5)}, 'language_code': scn['language']}).encode()
        req = urllib.request.Request('https://api.elevenlabs.io/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128', body, {'xi-api-key': key, 'Content-Type': 'application/json'})
        try: d = json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e: raise SystemExit(f'ElevenLabs said {e.code}: {e.read().decode()[:400]}')
        al = d.get('alignment') or d.get('normalized_alignment')
        if not al or not al.get('characters'): raise SystemExit('ElevenLabs gave no timings for this take.')
        mp3.write_bytes(base64.b64decode(d['audio_base64'])); meta.write_text(json.dumps(al)); print(f'ElevenLabs: {len(text)} characters used')
    al = json.loads(meta.read_text()); ch = ''.join(al['characters']); S, E = al['character_start_times_seconds'], al['character_end_times_seconds']; at, spans = 0, {}
    for i, q in L.items():
        a = ch.find(q, at)
        if a < 0: raise SystemExit(f'The recording does not match the script at shot {i}: "{q[:40]}"')
        at = a + len(q); spans[i] = (a, at - 1)
    ids = list(spans); total = seconds(mp3); talk = E[spans[ids[-1]][1]] - S[spans[ids[0]][0]]; own = words(text) / talk * 60; tempo = max(1.0, min(1.25, v.get('words_a_minute', 170) / own)); print(f'pace: {own:.0f} words a minute, played {tempo:.2f} times as fast'); shots, files = {}, {}
    for n, i in enumerate(ids):
        a, b = spans[i]; t0 = max(0, S[a] - .03 if n == 0 else max(S[a] - .06, (E[spans[ids[n - 1]][1]] + S[a]) / 2)); t1 = min(total, E[b] + .16 if n == len(ids) - 1 else min(E[b] + .16, (E[b] + S[spans[ids[n + 1]][0]]) / 2)); f = outdir / f'take-{i}.wav'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', f'{t0:.3f}', '-t', f'{t1 - t0:.3f}', '-i', str(mp3), '-af', f'afade=t=in:d=0.012,areverse,afade=t=in:d=0.02,areverse,atempo={tempo:.4f}', '-ar', '48000', str(f)], check=True)
        p, st = a, []
        for q in lines(scn)[i]: j = ch.find(q, p); st.append(round(max(0, S[j] - t0) / tempo, 3)); p = j + len(q)
        shots[i] = {'dur': round(seconds(f), 3), 'starts': st}; files[i] = str(f)
    return shots, files

def make(scn, cfg, outdir, cache, draft=False):
    """returns {shot index: {dur, starts}} and {shot index: file}"""
    v = {**cfg['voice'], 'voice_id': cfg['accounts'][scn['account']]['voice_id']}; key = os.environ.get('ELEVENLABS_API_KEY'); outdir = Path(outdir); cache = Path(cache); cache.mkdir(parents=True, exist_ok=True); shots, files, used = {}, {}, 0
    if v.get('one_take') and not draft and not (outdir / 'voice').exists(): return one_take(scn, v, outdir, cache, key)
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
