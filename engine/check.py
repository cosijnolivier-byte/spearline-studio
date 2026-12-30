"""python engine/check.py scenarios/queue/*.json
Stops a weak, unsafe or broken scenario before it costs voice credits or gets posted. Errors block the build. Notes are advice."""
import datetime as dt, hashlib, json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SPECIES = {'sarago': (12, 45), 'orata': (20, 60), 'dentice': (30, 90), 'fasciato': (15, 45), 'tanuta': (15, 50)}; FORMATS = ['science', 'mistake', 'decision', 'habitat', 'identity', 'technique', 'community']
SCENES = ['eye', 'fishview', 'count', 'kit', 'lanes', 'reach', 'suspects', 'hero', 'duo', 'colour', 'mask', 'gap', 'follow', 'boat', 'bars', 'window', 'thermo', 'flash', 'plates', 'grow', 'water', 'plankton', 'days']      # engine/lib/scenes.js, the fast explainer style
BANNED = [(r'\bguarantee', 'no promises'), (r'\bnever miss', 'no promises'), (r'\b\d+\s?(%|percent|per cent)\b', 'no percentages without a source on file'), (r'hold your breath (longer|until|past)', 'no breath-hold challenges'), (r'(push|fight) (through|past) (the|your) (urge|contractions)', 'no breath-hold challenges'), (r'\b\d{1,2}\.\d{3,}\s*[,NSEW]', 'no coordinates'), (r'\bsecret spot', 'no spot burning'), (r'\bblood\b', 'no gore')]
QUESTION = r"^(have|has|do|does|did|are|is|can|could|would|will|what|why|how|which|who|when|where|hai|sei|sai|perch|come|cosa|quale|has|sabes|quieres)\b"
words = lambda t: set(re.findall(r'[^\W\d_]{4,}', t.lower()))
spoken = lambda s: ' '.join(p.get('v', '') for q in s.get('shots', []) for p in q.get('say', []))
def history(): f = ROOT / 'data/history.json'; return json.loads(f.read_text()) if f.exists() else []
def words_hash(scn):   # changes when anything a viewer reads or hears changes, or what the picture shows
    return hashlib.sha256(json.dumps([scn.get(k) for k in ('shots', 'options', 'answer', 'cover_text', 'caption', 'pinned_comment', 'claims')], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
def facts(scn):
    """the web fact check of references/fact-check.md. It comes on top of a person's approval and never replaces it"""
    F = scn.get('fact_check') or {}; f = ROOT / 'data/claims.json'; K = {c['id']: c for c in json.loads(f.read_text())} if f.exists() else {}; P = []
    if F.get('result') != 'pass': P.append('no passed fact check (references/fact-check.md)' + (f': {F["note"]}' if F.get('note') else ''))
    elif F.get('words') != words_hash(scn): P.append('the script changed after the fact check. Check it again')
    for i in scn.get('claims') or []:
        st = K.get(i, {}).get('check', {}).get('status', 'not checked')
        if st != 'supported': P.append(f'claim {i} is "{st}"')
    return P
def approved(scn, hist):
    """a person signed the video, or (after the first reviewed posts) a person signed every claim in it"""
    if scn.get('audited_by'): return True, f'read by {scn["audited_by"]}'
    A = json.loads((ROOT / 'config.json').read_text())['accounts'].get(scn['account'], {}); f = ROOT / 'data/claims.json'; K = {c['id']: c for c in json.loads(f.read_text())} if f.exists() else {}; n = sum(h['account'] == scn['account'] for h in hist or [])
    ids = scn.get('claims') or []; open_ = [i for i in ids if not K.get(i, {}).get('approved_by') or scn['language'] not in K[i].get('languages', ['en'])]
    if n < A.get('review_first', 6): return False, f'one of the first {A.get("review_first", 6)} on {scn["account"]} ({n} posted): a person has to read it and fill in audited_by'
    if not ids: return False, 'no claims listed: a person has to read it and fill in audited_by'
    return (not open_), (f'claims still waiting for a diver: {", ".join(open_)}' if open_ else 'all claims were approved earlier')
def check(scn, hist=None, posting=False):
    C = json.loads((ROOT / 'config.json').read_text()); E, W = [], []; shots = scn.get('shots') or []
    for k in ['id', 'account', 'language', 'slug', 'title', 'format', 'topic', 'hook', 'mechanic', 'species', 'fish_cm', 'cover_text', 'caption', 'pinned_comment', 'claims', 'sources', 'shots']:
        if not scn.get(k): E.append(f'missing "{k}"')
    if E: return E, W
    A = C['accounts'].get(scn['account'])
    if not A: E.append(f'account "{scn["account"]}" is not in config.json'); return E, W
    if scn['language'] != A['language']: E.append(f'{scn["account"]} posts in "{A["language"]}", this is "{scn["language"]}"')
    if scn['format'] not in FORMATS: E.append(f'format must be one of {", ".join(FORMATS)}')
    if scn['species'] not in SPECIES: E.append(f'no artwork for "{scn["species"]}" yet. Drawn so far: {", ".join(SPECIES)}')
    else:
        lo, hi = SPECIES[scn['species']]
        if not lo <= scn['fish_cm'] <= hi: E.append(f'fish_cm {scn["fish_cm"]} is outside {lo} to {hi} for {scn["species"]}')
    say = spoken(scn); show = ' '.join((p.get('s') or '') for s in shots for p in s.get('say', [])); cap = scn['caption']; first = (shots[0].get('say') or [{}])[0].get('v', '')
    # the opening
    if '?' in first or re.search(QUESTION, first, re.I): E.append(f'the opening is a question ("{first}"). Open with a statement in the you-form')
    if len(first) > 45: W.append('the first phrase is long. The hook should land in about two seconds')
    if shots[0]['type'] not in ('stare', 'fire', *SCENES): W.append('open on the fish or on something strange')
    if not any(a.get('do') in ('bolt', 'leave', 'half_turn', 'turn_tail', 'come_to') for a in (shots[0].get('fish') if isinstance(shots[0].get('fish'), list) else [])) and shots[0]['type'] == 'stare' and not scn.get('air'): W.append('nothing goes wrong in the first shot. Let the fish react within three seconds')
    # the decision, when the format has one
    if scn.get('options'):
        if len(scn['options']) != 3: E.append('needs exactly three options')
        if scn.get('answer') not in ('A', 'B', 'C'): E.append('answer must be A, B or C')
        if not any(s.get('freeze') is not None and s.get('options_at') is not None for s in shots): E.append('no freeze with the three options on screen')
        if not any(s.get('mark_at') is not None for s in shots): E.append('no shot marks the answer (mark_at)')
        for o in scn['options']:
            if len(o) > 15: W.append(f'option "{o}" is long. Keep to 15 characters')
    elif scn['format'] in ('mistake', 'decision'): W.append('no A/B/C choice. That is the comment trigger')
    # the ending
    end = ' '.join(p.get('v', '') for p in shots[-1].get('say', []))
    if C['channel']['say_brand_at_end'] and C['channel']['name'].lower() not in end.lower(): E.append(f'say "{C["channel"]["name"]}" in the last shot')
    if not end.strip().endswith('?'): E.append('end the voice on one question')
    # the caption
    body = re.sub(r'#\w+', '', cap).strip(); tags = re.findall(r'#\w+', cap)
    if len(tags) > 5: E.append('more than five hashtags')
    if '?' in body.split('\n')[0]: E.append('the caption starts with a question. Repeat the opening statement')
    if body.count('?') != 1: E.append(f'the caption has {body.count("?")} questions. Use exactly one, at the end')
    if not re.search(r'buddy|alone|compagno|mai da sol|compa[nñ]ero|nunca sol|bin[oô]me|jamais seul', cap, re.I): E.append('the caption has no line about diving with a buddy')
    if len(body) > 900: W.append('long caption')
    for b, why in BANNED:
        if re.search(b, say + ' ' + show + ' ' + cap, re.I): E.append(f'{why}: /{b}/')
    if any(ord(c) in (0x2014, 0x2013) for c in say + show + cap): W.append('long dash in the copy. Use a full stop or a comma')
    if len(say) > 780: W.append(f'{len(say)} spoken characters. Aim for 550 to 700')
    for i, s in enumerate(shots):
        if s['type'] not in ('stare', 'pov', 'side', 'fire', 'tip', 'surface', *SCENES): E.append(f'shot {i}: unknown type {s["type"]}'); continue
        if s['type'] == 'fire' and s.get('hit') is not False and s.get('meters', 0) > 4: E.append(f'shot {i}: a clean hit at {s["meters"]} m teaches a bad range. Keep hits within 4 m')
        for p in s.get('say', []):
            if len((p.get('s') or '').replace('*', '')) > 60: W.append(f'shot {i}: long line on screen: "{p["s"]}"')
    # too much like something already posted
    for h in (hist or [])[-40:]:
        if h['id'] == scn['id'] or h.get('account') != scn['account']: continue
        a, b = words(say), words(h.get('say', '')); j = len(a & b) / max(1, len(a | b))
        if j > .55: E.append(f'too close to {h["id"]} ({j:.0%} of the words are the same). Write a new situation')
        if h.get('species') == scn['species'] and h.get('mechanic') == scn['mechanic'] and h.get('format') == scn['format'] and scn.get('sequel_of') != h['id']: W.append(f'same format, species and mechanic as {h["id"]}')
    if scn.get('sequel_of'):
        o = next((h for h in hist or [] if h['id'] == scn['sequel_of']), None)
        if o and o.get('species') == scn['species'] and o.get('habitat') == scn.get('habitat'): E.append('a sequel keeps the structure and changes the species or the habitat')
    # a person who dives has read it
    ok, why = approved(scn, hist)
    if not ok: (E if posting else W).append('not approved for posting: ' + why)
    for p in facts(scn): (E if posting else W).append('fact check: ' + p)
    return E, W
if __name__ == '__main__':
    if sys.argv[1:2] == ['--fact-check']:
        if len(sys.argv) != 5 or sys.argv[2] not in ('pass', 'fail'): raise SystemExit('python engine/check.py --fact-check pass|fail FILE "short note"')
        f = Path(sys.argv[3]); s = json.loads(f.read_text()); s['fact_check'] = {'result': sys.argv[2], 'date': dt.date.today().isoformat(), 'note': sys.argv[4], 'words': words_hash(s)}
        f.write_text(json.dumps(s, indent=1, ensure_ascii=False) + '\n'); print(s['id'], sys.argv[2]); sys.exit()
    posting = '--posting' in sys.argv; bad = 0
    for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
        E, W = check(json.loads(Path(f).read_text()), history(), posting); bad += bool(E); print(('FAIL ' if E else 'ok   ') + f); [print('   error:', e) for e in E]; [print('   note: ', w) for w in W]
    sys.exit(bool(bad))
