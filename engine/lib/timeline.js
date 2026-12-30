// Scenario + voice timings -> a timed storyboard. Pure data: used by the page, the sound mix and the checks.
(root => {
  const CPS = 14.2, FAST = 17.5;   // characters a second, when there is no recording to measure
  const spoken = s => (s.say || []).map(p => p.v).filter(Boolean).join(' ');
  const ACTIONS = { fish: ['hold', 'face', 'half_turn', 'side_on', 'come_to', 'bolt', 'leave', 'turn_tail'], gun: ['hidden', 'low', 'rise', 'aim', 'lower', 'aim_hard'] };
  function timeline(scn, voice = {}) {
    let start = 0; const shots = [], events = [];
    (scn.shots || []).forEach((s, i) => {
      const lead = s.lead ?? scn.pace?.lead ?? .2, tail = s.tail ?? scn.pace?.tail ?? .4, V = voice[i] || {}, text = spoken(s), vd = V.dur ?? (text ? text.length / (scn.pace ? FAST : CPS) + (text.match(/[.!?…]/g) || []).length * .16 : 0);
      const phrases = []; let at = 0; const total = (s.say || []).reduce((n, p) => n + (p.v || '').length + 1, 0) || 1;
      (s.say || []).forEach((p, j) => { const t0 = p.at ?? (V.starts?.[j] != null ? lead + V.starts[j] : lead + vd * at / total); at += (p.v || '').length + 1; phrases.push({ t0, show: p.s ?? null }); });
      const dur = Math.round(Math.max(s.min ?? 1.6, vd ? lead + vd + tail : 0) * 30) / 30;
      phrases.forEach((p, j) => p.t1 = phrases.slice(j + 1).find(q => q.show != null)?.t0 ?? dur + 1);
      const T = v => { if (typeof v === 'number') return v; const m = /^(p(\d+)|end|start)\s*([+-]\s*[\d.]+)?$/.exec(String(v).trim()); if (!m) throw Error('shot ' + i + ': cannot read the time "' + v + '"'); const b = m[1] === 'end' ? dur : m[1] === 'start' ? 0 : phrases[+m[2]]?.t0; if (b == null) throw Error('shot ' + i + ': there is no phrase ' + m[1]); return Math.max(0, b + (m[3] ? parseFloat(m[3].replace(/\s/g, '')) : 0)); };
      const R = { ...s, T, i, start, dur, lead, phrases, voice: text ? { at: start + lead, dur: vd, text } : null };
      for (const k of ['fish', 'gun']) R[k] = (Array.isArray(s[k]) ? s[k] : s[k] ? [{ at: 0, do: s[k] }] : []).map(a => { if (!ACTIONS[k].includes(a.do)) throw Error('shot ' + i + ': unknown ' + k + ' action "' + a.do + '" (use ' + ACTIONS[k].join(', ') + ')'); return { ...a, at: T(a.at ?? 0) }; });
      for (const k of ['freeze', 'fire', 'mark_at', 'options_at', 'prompt_at', 'tear', 'pull_at', 'open_at']) if (s[k] != null && s[k] !== false) R[k] = T(s[k] === true ? (k === 'fire' ? .55 : 0) : s[k]);
      if (R.tear != null) R.fish.push({ at: R.tear, do: 'bolt' });
      const ev = (t, kind, x = {}) => events.push({ t: Math.round((start + t) * 1000) / 1000, kind, ...x });
      for (const [k, at] of s.sfx || []) ev(T(at), k);
      if (s.type === 'stare') ev(.45, 'whoosh', { gain: .5 });
      if (s.rewind) { ev(0, 'rewind'); ev(.97, 'tock'); }
      if (R.freeze != null) { ev(R.freeze, 'tock'); for (let q = R.freeze + 2.3; q < dur - .3; q += .72) ev(q, 'heart'); }
      if (R.options_at != null) [0, 1, 2].slice(0, (scn.options || []).length).forEach(j => ev(R.options_at + j * .3, 'tick'));
      if (R.mark_at != null) ev(R.mark_at, 'ping');
      R.fish.forEach(a => { if (a.do === 'bolt') { ev(a.at, 'whoosh', { gain: .9 }); ev(a.at + .15, 'bubbles'); } if (a.do === 'side_on') ev(a.at, 'swell'); });
      if (R.fire != null) { ev(R.fire, 'shot'); ev(R.fire + .22, s.hit === false ? 'bubbles' : 'thump'); ev(R.fire + .4, 'bubbles'); }
      if (s.type === 'tip') { ev(.35, 'thump', { gain: .7 }); if (R.open_at != null) ev(R.open_at, 'tock'); if (R.pull_at != null) ev(R.pull_at, 'whoosh', { gain: .5 }); }
      if (s.type === 'surface' && scn.shots[i - 1]?.type !== 'surface') ev(0, 'surface');
      ev(0, 'bed', { mood: s.mood ?? (s.type === 'surface' ? 'air' : R.freeze != null ? 'still' : s.type === 'fire' ? 'open' : 'deep'), dur });
      shots.push(R); start = Math.round((start + dur) * 1000) / 1000;
    });
    return { dur: start, shots, events, options: scn.options || [], answer: scn.answer };
  }
  root.buildTimeline = timeline; root.SCENARIO_ACTIONS = ACTIONS;
})(typeof window === 'undefined' ? globalThis : window);
