"""The learning loop, per account.
  python engine/learn.py add metrics.json          store numbers: [{id, hours, views, reach, likes, comments, shares, saves, follows, profile_visits, avg_watch_s, skipped_3s}]
  python engine/learn.py note "text" [--id SL-001]  store a correction, local name or species request from the comments
  python engine/learn.py plan [--date YYYY-MM-DD]   judge every post older than 72 hours, apply the rules, and say what to make next
A post is only ever compared with the middle post (median) of its own account."""
import datetime as dt, json, math, sys
from pathlib import Path
from statistics import median
ROOT = Path(__file__).resolve().parent.parent; D = ROOT / 'data'; SPECIES = ['sarago', 'orata', 'dentice', 'fasciato', 'tanuta']
read = lambda n, d: json.loads((D / n).read_text()) if (D / n).exists() else d
write = lambda n, x: (D / n).write_text(json.dumps(x, indent=1, ensure_ascii=False))
WEIGHT = {'views': .35, 'shares': .30, 'saves': .15, 'comments': .10, 'follows': .10}      # views carry reach, the other four are per 1,000 views
HOOKS = ['mistake_visible', 'failure_first', 'fish_reacts', 'danger_first', 'myth_statement']

def add(rows):
    M = read('metrics.json', []); known = {h['id'] for h in read('history.json', [])}; n = 0
    for r in rows:
        if r.get('id') not in known: print('skipped, not in history:', r.get('id')); continue
        if r.get('hours') is None or not r.get('views'): print('skipped, needs hours and views:', r['id']); continue
        M = [m for m in M if (m['id'], m['hours']) != (r['id'], r['hours'])] + [r]; n += 1
    write('metrics.json', M); print(f'{n} rows stored, {len(M)} in total')

def note(text, i=None):
    N = read('comments.json', []); N.append({'date': dt.date.today().isoformat(), 'id': i, 'note': text}); write('comments.json', N); print('noted')

def day(x): return dt.datetime.fromisoformat(str(x).replace('Z', '+00:00')).date()

def account(name, A, C, today):
    L = C['learning']; H = sorted([h for h in read('history.json', []) if h['account'] == name], key=lambda h: h['posted_at']); by = {h['id']: h for h in H}; best = {}
    for m in read('metrics.json', []):
        if m['id'] in by and m['hours'] >= L['judge_after_hours'] and (m['id'] not in best or m['hours'] < best[m['id']]['hours']): best[m['id']] = m      # every post at the same age, 72 hours
    val = {i: {'views': m['views'], **{k: 1000 * m[k] / m['views'] for k in ('shares', 'saves', 'comments', 'follows') if m.get(k) is not None}} for i, m in best.items()}
    mid = {k: median([v[k] for v in val.values() if k in v]) for k in WEIGHT if any(k in v for v in val.values())}; score = {}
    if len(val) >= L['min_posts_for_a_median']:
        for i, v in val.items():
            s = w = 0
            for k, x in v.items():
                soft = .5 if k != 'views' else 0      # one extra share on a tiny post must not look like a hit
                r = (x + soft) / (mid[k] + soft) if mid.get(k, 0) + soft > 0 else 1; s += WEIGHT[k] * math.log(max(.1, min(10, r))); w += WEIGHT[k]
            score[i] = round(math.exp(s / w), 2)
    word = lambda s: 'hit' if s >= L['hit'] else 'normal' if s >= L['normal'] else 'heavy miss' if s <= L['heavy_miss'] else 'below normal'
    F = {}
    for f in C['formats']['launch'] + C['formats']['next_to_test']:
        seq = [(h, score[h['id']]) for h in H if h['format'] == f and h['id'] in score]; posts = sum(h['format'] == f for h in H); state, why, until = ('testing' if posts else 'untested'), '', None
        run = 0
        for h, s in seq:
            run = run + 1 if s >= L['normal'] else 0
            if run >= 2: state, why = 'proven', f'two in a row at or above normal, last seen with {h["id"]}'
        if len(seq) >= 2 and all(s <= L['heavy_miss'] for _, s in seq[-2:]):
            end = day(seq[-1][0]['posted_at']) + dt.timedelta(days=L['pause_days'])
            if today < end: state, why, until = 'paused', 'two heavy misses in a row', end.isoformat()
            else: state, why = 'testing', 'the pause is over, try it once more'
        F[f] = {'state': state, 'posts': posts, 'judged': len(seq), 'average': round(math.exp(sum(math.log(s) for _, s in seq) / len(seq)), 2) if seq else None, 'why': why, **({'until': until} if until else {})}
    # hits earn a sequel: same structure, another species or habitat, within five days. A sequel that works may travel.
    sequels, port = [], []
    for h in H:
        if score.get(h['id'], 0) < L['hit']: continue
        kids = [k for k in H if k.get('sequel_of') == h['id']]
        if not kids and (today - day(h['posted_at'])).days <= 3 + L['sequel_within_days'] + 1: sequels.append(h)
        if any(score.get(k['id'], 0) >= L['normal'] for k in kids): port.append(h['id'])
    waiting = [json.loads(p.read_text()) for p in sorted((ROOT / 'scenarios/queue').glob('*.json'))]; waiting = [q for q in waiting if q['account'] == name]; sequels = [h for h in sequels if not any(q.get('sequel_of') == h['id'] for q in waiting)]
    # what to make next
    use = lambda k, v: sum(h.get(k) == v for h in H) + sum(q.get(k) == v for q in waiting); blocked = set(C['formats']['needs_new_art']); live = [f for f in F if F[f]['state'] != 'paused' and f not in blocked]
    proven = sorted([f for f in live if F[f]['state'] == 'proven'], key=lambda f: -(F[f]['average'] or 0)); testing = [f for f in live if F[f]['state'] == 'testing' and f not in C['formats']['launch']]
    launch = sorted([f for f in live if f in C['formats']['launch'] and f not in proven], key=lambda f: (use('format', f), C['formats']['launch'].index(f))); fresh = testing[:1] or [f for f in live if F[f]['state'] == 'untested' and f not in C['formats']['launch']][:1]
    recent = [(h.get('species'), h.get('mechanic')) for h in (H + waiting)[-4:]]; plan = []
    for n, slot in enumerate(A['slots'][:A['per_day']]):
        sp = sorted(SPECIES, key=lambda s: (use('species', s) + sum(p.get('species') == s for p in plan), SPECIES.index(s)))[0]; hook = sorted(HOOKS, key=lambda s: (use('hook', s) + sum(p.get('hook') == s for p in plan), HOOKS.index(s)))[0]
        if n < len(sequels): h = sequels[n]; plan.append({'slot': slot, 'job': 'sequel', 'sequel_of': h['id'], 'format': h['format'], 'mechanic': h['mechanic'], 'hook': h['hook'], 'species': next(s for s in sorted(SPECIES, key=lambda s: use('species', s)) if s != h['species']), 'why': f'{h["id"]} was a hit ({score[h["id"]]}x normal). Same structure, new species, within {L["sequel_within_days"]} days'}); continue
        used = [p['format'] for p in plan]
        if proven and (n == 0 or not (launch or fresh)): f = proven[0]; job, why = 'proven', f'best proven format ({F[f]["average"]}x normal)'
        else:
            q = [f for f in (launch or fresh or proven or live) if f not in used] or launch or proven or live or ['mistake']; f = q[0]; job, why = ('launch test', 'the launch formats rotate evenly until one is proven') if f in C['formats']['launch'] else ('new test', 'the only new format running on this account')
        plan.append({'slot': slot, 'job': job, 'format': f, 'species': sp, 'hook': hook, 'why': why})
    traits = {}
    for t in ('hook', 'mechanic', 'species', 'topic', 'slot'):
        g = {}
        for i, s in score.items():
            if by[i].get(t): g.setdefault(by[i][t], []).append(s)
        traits[t] = {k: {'posts': len(x), 'average': round(math.exp(sum(map(math.log, x)) / len(x)), 2)} for k, x in sorted(g.items(), key=lambda q: -len(q[1]))}
    return {'posts': len(H), 'judged': len(score), 'still_too_young_or_no_numbers': len(H) - len(val), 'middle_post': {k: round(v, 2) for k, v in mid.items()}, 'verdicts': {i: {'x_normal': s, 'verdict': word(s)} for i, s in sorted(score.items(), key=lambda q: -q[1])}, 'formats': F, 'traits_hints_only': traits, 'ready_to_port': port, 'avoid_repeating': recent, 'in_queue': [q['id'] for q in waiting], 'make_next': plan,
            'how_sure': f'no verdicts before {L["min_posts_for_a_median"]} judged posts. One flop means little.' if len(score) < L['min_posts_for_a_median'] else 'usable for format choices. Trait averages stay hints until 5 posts each.'}

def plan(today):
    C = json.loads((ROOT / 'config.json').read_text()); out = {'updated': today.isoformat(), 'accounts': {n: account(n, A, C, today) for n, A in C['accounts'].items() if A['active']}, 'open_comment_notes': read('comments.json', [])[-15:]}
    write('learnings.json', out); print(json.dumps(out, indent=1, ensure_ascii=False))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['add']: add(json.loads(Path(a[1]).read_text()))
    elif a[:1] == ['note']: note(a[1], a[a.index('--id') + 1] if '--id' in a else None)
    elif a[:1] == ['plan']: plan(dt.date.fromisoformat(a[a.index('--date') + 1]) if '--date' in a else dt.date.today())
    else: print(__doc__)
