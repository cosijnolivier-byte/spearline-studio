"""python engine/make_queue.py [--draft-voice | --no-voice]   builds everything in scenarios/queue that is new or changed, and fills public/media for hosting
python engine/make_queue.py done ID WHEN SLOT [METRICOOL_ID]   after scheduling: files the scenario and writes it in data/history.json"""
import hashlib, json, os, shutil, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); import build, check
ROOT = Path(__file__).resolve().parent.parent; Q = ROOT / 'scenarios/queue'; PUB = ROOT / 'public/media'
def stamp(scn, mode):   # the same words, drawing code and voice give the same file, so nothing is rendered twice
    C = json.loads((ROOT / 'config.json').read_text()); h = hashlib.sha256(); h.update(json.dumps({k: v for k, v in scn.items() if k not in ('audited_by', 'fact_check', 'claims', 'sources', 'caption', 'pinned_comment')}, sort_keys=True).encode())
    for f in sorted((ROOT / 'engine').rglob('*')):
        if f.suffix in ('.js', '.mjs', '.html', '.webp') or f.name in ('sound.py', 'voice.py'): h.update(f.read_bytes())
    h.update(json.dumps([C['voice'], C['accounts'][scn['account']]['voice_id'], C['channel']['name'], mode]).encode()); return h.hexdigest()[:20]
def all_():
    PUB.mkdir(parents=True, exist_ok=True); index, bad = [], []; H = check.history(); mode = 'draft' if '--draft-voice' in sys.argv else 'none' if '--no-voice' in sys.argv else 'voice'
    base = json.loads((ROOT / 'config.json').read_text())['hosting']['base_url'].rstrip('/'); old = Path(os.environ.get('PAGES_MEDIA', '/nonexistent')); built = []
    for f in sorted(Q.glob('*.json')):
        try:
            s = json.loads(f.read_text()); sha = stamp(s, mode); prev = old / f'{f.stem}.json'; p = json.loads(prev.read_text()) if prev.exists() else {}
            if p.get('stamp') == sha and (old / f'{f.stem}.mp4').exists():
                E, _ = check.check(s, H)
                if E: raise SystemExit('; '.join(E))
                info = p
            else:
                build.run(f, mode == 'none', draft=mode == 'draft'); r = json.loads((ROOT / 'out' / f.stem / 'report.json').read_text()); shutil.copy(ROOT / r['file'], PUB / f'{f.stem}.mp4'); shutil.copy(ROOT / r['cover'], PUB / f'{f.stem}.jpg'); built.append(s['id'])
                info = {'stamp': sha, 'seconds': r['seconds'], 'mb': r['mb'], 'voice': r['voice']}
        except (SystemExit, Exception) as e: print('FAILED', f.name, e); bad.append({'file': f.name, 'error': str(e)[:600]}); continue
        ok, why = check.approved(s, H); info = {**info, 'id': s['id'], 'account': s['account'], 'file': f.name, 'video': f'{base}/media/{f.stem}.mp4', 'cover': f'{base}/media/{f.stem}.jpg', 'approved': ok, 'approval': why}; (PUB / f'{f.stem}.json').write_text(json.dumps(info, indent=1)); index.append(info)
    (PUB / 'latest.json').write_text(json.dumps({'ready': index, 'failed': bad}, indent=1)); print(json.dumps({'built': built, 'ready': [i['id'] for i in index], 'failed': bad})); sys.exit(1 if bad and not index else 0)
def done(i, when, slot, post_id=None):
    f = next((p for p in Q.glob('*.json') if json.loads(p.read_text())['id'] == i), None)
    if not f: raise SystemExit(f'{i} is not in the queue')
    s = json.loads(f.read_text()); h = check.history(); E, _ = check.check(s, h, posting=True)
    if E: raise SystemExit(f'{i} may not be posted:\n  ' + '\n  '.join(E))
    if any(x['id'] == i for x in h): raise SystemExit(f'{i} was already recorded')
    h.append({k: s.get(k) for k in ('id', 'account', 'language', 'slug', 'title', 'format', 'topic', 'hook', 'mechanic', 'species', 'habitat', 'country', 'answer', 'sequel_of', 'ported_from', 'audited_by')} | {'posted_at': when, 'slot': slot, 'metricool_id': post_id, 'approval': check.approved(s, h)[1], 'say': check.spoken(s)})
    (ROOT / 'data/history.json').write_text(json.dumps(h, indent=1, ensure_ascii=False)); (ROOT / 'scenarios/done').mkdir(exist_ok=True); f.rename(ROOT / 'scenarios/done' / f.name); print('recorded', i, when, slot)
if __name__ == '__main__': done(*sys.argv[2:6]) if sys.argv[1:2] == ['done'] else all_()
