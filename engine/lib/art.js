// The artwork of the channel: seabream, reef, speargun, sea and cove. All drawn, nothing sampled.
// the film's light, hand and finish: clear sea seven metres down, sun from the upper left
window.W ||= {};
W.tones = () => ({ far: W.col('ground'), near: W.col('deep'), light: W.col('lit'), main: W.col('main'), rock: W.col('rock'), algae: W.col('algae'), weed: W.col('weed'), sand: W.col('sand') });
W.light = () => ({ x: -.45, y: -.85, warm: FX.shade(W.col('lit'), .3), cool: FX.mixHex(W.col('ground'), W.col('deep'), .5) });
W.shape = (pts, close = true) => { const p = new Path2D(); FX.curve(p, pts, close); return p; };
W.paint = (c, path, col) => { c.fillStyle = col; c.fill(path); };
W.rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
W.tab = (a, u) => { const n = a.length - 1, x = Math.max(0, Math.min(1, u)) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, p = a[Math.max(0, i - 1)], q = a[i], r = a[i + 1], s = a[Math.min(n, i + 2)];
  return q + f * ((r - p) + f * ((2 * p - 5 * q + 4 * r - s) + f * (3 * q - p - 3 * r + s))) / 2; };
W.finish = (c, f, v = .3) => { FX.vignette(c, f, v, W.col('deep')); FX.grain(c, f, .035); };
// a soft pool of shade for words to sit on
W.calm = (c, f, y0, y1, a) => { const D = W.col('deep'), H = y1 + 300; c.fillStyle = FX.lin(c, 0, 0, 0, H, [0, FX.rgba(D, a * .22)], [y0 * .5 / H, FX.rgba(D, a * .62)], [y0 / H, FX.rgba(D, a)], [y1 / H, FX.rgba(D, a * .86)], [(y1 + 150) / H, FX.rgba(D, a * .34)], [1, FX.rgba(D, 0)]); c.fillRect(0, 0, f.W, H); };

// the channel's fish as solids that can turn. One species per film: W.setFish('sarago' | 'orata' | 'dentice')
// sarago: white seabream (Diplodus sargus), dark bars and a black saddle. orata: gilthead (Sparus aurata), gold band between the eyes, dark blotch behind the gill. dentice: dentex (Dentex dentex), longer, blue-grey, small dark spots.
// o: L length in px, yaw (0 nose right, 90 at us, 180 nose left), ph swim phase, amp beat, bend, fin 0..1 dorsal raised, flap, mist 0..1, jaw
window.W ||= {};
{
  const T0 = [.009, .060, .108, .147, .176, .197, .210, .217, .218, .214, .205, .192, .175, .154, .131, .107, .084, .065, .053, .049, .054];
  const B0 = [.011, .050, .080, .106, .129, .149, .164, .175, .181, .183, .179, .170, .157, .139, .118, .096, .076, .060, .050, .048, .053];
  const D = [.011, .033, .046, .058, .068, .075, .080, .082, .082, .079, .074, .067, .059, .050, .041, .032, .025, .019, .015, .012, .008];
  const ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  W.SPECIES = { sarago: { deep: 1, cm: [12, 45] }, orata: { deep: .93, cm: [20, 60] }, dentice: { deep: .80, cm: [30, 90] }, fasciato: { deep: .97, cm: [15, 45] }, tanuta: { deep: .98, cm: [15, 50] } };
  let T = T0, B = B0, SP = 'sarago', SPOTS = [];
  W.setFish = n => { if (!W.SPECIES[n]) throw Error('no artwork yet for "' + n + '" (use ' + Object.keys(W.SPECIES).join(', ') + ')'); SP = n; const k = W.SPECIES[n].deep; T = T0.map(x => x * k); B = B0.map(x => x * k); const g = FX.rng(41); SPOTS = Array.from({ length: 46 }, () => [.24 + g() * .54, -.82 + g() * .95, .5 + g() * .5]); };
  W.breamAt = o => {   // the projector: s 0 snout to 1 tail root, v -1 back to 1 belly, side 1 or -1
    const a = (o.yaw ?? 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), L = o.L, ph = o.ph ?? 0, amp = o.amp ?? .02, bend = o.bend ?? 0;
    const off = s => amp * (.15 + s * s) * Math.sin(ph - s * 3.6) + bend * (s - .3) * Math.abs(s - .3);
    const pr = (x, y, z) => { const X = x * ca - z * sa, V = x * sa + z * ca, k = 1 / (1 - V * .42); return [X * k * L, y * k * L, V]; };
    const at = (s, v, side, out = 0) => { const h = v < 0 ? W.tab(T, s) : W.tab(B, s), w = W.tab(D, s) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.1)), .62); return pr(.5 - s * .8, v * h, side * (w + out) + off(s)); };
    return { ca, sa, off, pr, at };
  };
  W.bream = (c, o) => {
    const P = W.breamAt(o), { ca, sa, off, pr, at } = P, L = o.L, mist = o.mist ?? .12;
    const sil = SP === 'tanuta' ? [120, 134, 146] : SP === 'fasciato' ? [196, 202, 190] : SP === 'dentice' ? [168, 190, 202] : SP === 'orata' ? [205, 216, 214] : W.rgb(W.col('silver')), bar = W.rgb(W.col('bar')), sea = W.rgb(W.col('ground')), deep = W.rgb(W.col('deep')), lit = W.rgb(W.col('lit')), gold = W.rgb(W.col('accent'));
    const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
    const css = (q, al = 1) => { q = mix(q, sea, mist); return 'rgba(' + (q[0] | 0) + ',' + (q[1] | 0) + ',' + (q[2] | 0) + ',' + al + ')'; };
    const poly = (pts, fill, line, lw) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
    const wire = (pts, col, lw) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
    c.save(); c.lineJoin = c.lineCap = 'round';
    const grey = SP === 'dentice' ? [92, 122, 146] : mix(sil, bar, .42), pale = mix(sil, lit, .4);
    const membrane = (base, tip, col, al, rays, edge) => {   // a fin: skin between two rows of points, with its rays
      poly([...base, ...tip.slice().reverse()], css(col, al));
      for (let i = 0; i < tip.length; i += rays) wire([base[i], tip[i]], css(mix(col, bar, .45), .6), L * .0028);
      if (edge) wire(tip, css(bar, .85), L * edge);
    };
    const tail = () => {
      const sw = (o.amp ?? .02) * 1.7 * Math.cos((o.ph ?? 0) - 3.9), z0 = off(1), n = 12, base = [], tip = [];
      for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, r = Math.abs(u); base.push(pr(-.285, u * .050, z0)); tip.push(pr(-.30 - (.115 + .085 * Math.pow(r, 1.5)), u * .155, z0 - sw * (1 + r * .4) + (o.bend ?? 0) * .3)); }
      membrane(base, tip, mix(grey, sil, .25), .93, 1, .017);
    };
    const mid = () => {   // dorsal and anal, in the fish's middle plane
      const up = .55 + .45 * (o.fin ?? .5), b = [], t = [], n = 24;
      for (let i = 0; i <= n; i++) { const u = i / n, s = .215 + u * .575, h = W.tab([.018, .062, .078, .080, .074, .064, .055, .052, .054, .050, .022], u) * up * (i % 2 && u < .6 ? .86 : 1); b.push(pr(.5 - s * .8, -W.tab(T, s) * .96, off(s))); t.push(pr(.5 - s * .8 - .026 * (1.3 - up) - .012, -W.tab(T, s) - h, off(s))); }
      membrane(b, t, mix(grey, bar, .12), .86, 2, .004);
      const b2 = [], t2 = []; for (let i = 0; i <= 12; i++) { const u = i / 12, s = .60 + u * .19; b2.push(pr(.5 - s * .8, W.tab(B, s) * .96, off(s))); t2.push(pr(.5 - s * .8 - .025, W.tab(B, s) + W.tab([.012, .052, .050, .046, .040, .018], u), off(s))); }
      membrane(b2, t2, mix(grey, bar, .3), .88, 2, .004);
    };
    const pelvic = sd => { const s = .335, y = W.tab(B, s) * .93, z = sd * .022 + off(s); const b = [], t = []; for (let i = 0; i <= 6; i++) { const u = i / 6; b.push(pr(.5 - s * .8 - u * .035, y - u * .004, z)); t.push(pr(.5 - s * .8 - .055 - u * .075, y + .098 - u * .058, z + sd * .035)); } membrane(b, t, mix(grey, bar, .55), .92, 1, .003); };
    const pectoral = sd => {
      const s = .262, w = W.tab(D, s) * .97, fl = .55 + .3 * Math.sin((o.flap ?? 0)), b = [], t = [];
      for (let i = 0; i <= 8; i++) { const u = i / 8, len = .055 + .150 * Math.pow(1 - u, 1.5), y = .034 + u * .030; b.push(pr(.5 - s * .8, y, sd * w + off(s))); t.push(pr(.5 - s * .8 - len * Math.cos(fl), y + .012 + (u - .2) * .035 + len * .30, sd * (w + len * Math.sin(fl)) + off(s))); }
      membrane(b, t, mix(sil, gold, .10), .62, 1, .0025);
    };
    const toUs = sa > 0, near = ca >= 0 ? 1 : -1;
    if (toUs || Math.abs(sa) < .5) tail();
    mid(); pelvic(-near); if (Math.abs(ca) < .55) pectoral(-near);
    // the solid
    const N = o.fine ? 420 : Math.max(64, Math.min(L > 600 ? 190 : 126, Math.round(L / 4.4))), M = o.fine ? 96 : N > 80 ? 36 : 30, lx = -.30, ly = -.80, lz = .52, C1 = [.255, .355, .455, .560, .670], C2 = [.305, .405, .507, .615, .725];
    const ring = Array.from({ length: N + 1 }, (_, i) => { const s = Math.pow(i / N, 1.12), r = []; // rows of points, snout to tail
      for (let j = 0; j <= M; j++) { const q = j / M * FX.TAU, v = Math.sin(q), cz = Math.cos(q); r.push(at(s, v, cz >= 0 ? 1 : -1)); } return r; });
    const lw = Math.max(.8, L * .0014); c.lineWidth = lw;
    for (let k = 0; k < N; k++) {
      const i = toUs ? N - 1 - k : k, s = Math.pow((i + .5) / N, 1.12), ds = .012, dx = -.8 * 2 * ds;
      const ht = W.tab(T, s), hb = W.tab(B, s), wd = W.tab(D, s), dt = (W.tab(T, s + ds) - W.tab(T, s - ds)) / dx, db = (W.tab(B, s + ds) - W.tab(B, s - ds)) / dx, dw = (W.tab(D, s + ds) - W.tab(D, s - ds)) / dx, dz = (off(s + ds) - off(s - ds)) / dx;
      for (let j = 0; j < M; j++) {
        const q = (j + .5) / M * FX.TAU, v = Math.sin(q), cz = Math.cos(q), h = v < 0 ? ht : hb, dh = v < 0 ? dt : db;
        let ny = v / h, nz = cz / wd * .75, nx = -(ny * v * dh + nz * (Math.abs(cz) * Math.sign(cz) * dw + dz)); const m = Math.hypot(nx, ny, nz); nx /= m; ny /= m; nz /= m;
        const X = nx * ca - nz * sa, V = nx * sa + nz * ca; if (V < -.12) continue;
        const dif = Math.max(0, X * lx + ny * ly + V * lz), sp = Math.pow(Math.max(0, X * -.16 + ny * -.45 + V * .88), 26);
        let q0 = v < -.35 ? mix(sil, grey, ease(.35, 1, -v) * .85) : v > .25 ? mix(sil, pale, ease(.25, .9, v)) : sil;
        const vv = s + .02 * v * v - .012 * v, fade = 1 - ease(.18, .78, v); let dk = 0;
        for (const g of C1) dk = Math.max(dk, Math.exp(-Math.pow((vv - g) / .0135, 2)) * .82); for (const g of C2) dk = Math.max(dk, Math.exp(-Math.pow((vv - g) / .010, 2)) * .34);
        dk *= fade; dk = Math.max(dk, ease(.805, .835, s) * (1 - ease(.905, .935, s)) * (1 - ease(.15, .62, v)) * .95, (1 - ease(.02, .085, s)) * .42, ease(.10, .02, 0) * 0, Math.exp(-Math.pow((s - .222 + .035 * v * v) / .008, 2)) * ease(-.75, -.4, v) * (1 - ease(.2, .6, v)) * .55);
        if (SP === 'orata') { const e = (1 - ease(.02, .07, s)) * .3; q0 = mix(q0, [250, 196, 40], ease(-.42, -.62, v) * Math.exp(-Math.pow((s - .088) / .016, 2)) * .95); q0 = mix(q0, bar, .10 * Math.max(0, Math.sin(v * 30)) * ease(.26, .34, s) * (1 - ease(.0, .5, v))); dk = e; }
        if (SP === 'fasciato') { q0 = mix(q0, [206, 176, 84], .20 * Math.max(0, Math.sin(v * 34)) * ease(.26, .34, s)); dk = Math.max((1 - ease(.02, .085, s)) * .30, Math.exp(-Math.pow((vv - .268 + .05 * v) / .030, 2)) * (1 - ease(.05, .42, v)) * .96, ease(.80, .83, s) * (1 - ease(.92, .95, s)) * .97); }
        if (SP === 'tanuta') { q0 = mix(q0, [70, 84, 104], .35 * Math.max(0, Math.sin(v * 26)) * ease(.26, .34, s)); dk = (1 - ease(.02, .09, s)) * .3; }
        if (SP === 'dentice') { q0 = mix(q0, [62, 98, 132], ease(.1, .95, -v) * .62); q0 = mix(q0, [206, 150, 140], ease(.05, .5, v) * (1 - ease(.18, .34, s)) * .34); dk = (1 - ease(.02, .07, s)) * .26; }
        q0 = mix(q0, bar, dk);
        const sc = s > .2 ? 1 + .035 * Math.sin(v * 16 + 1.2) * ease(.2, .3, s) : 1, li = (.46 + .76 * dif) * sc;
        const up = Math.max(0, ny) * .34 + Math.max(0, V) * .13; let r = [q0[0] * (li + up * .8), q0[1] * (li + up), q0[2] * (li + up)]; r = mix(r, sea, .16 * (1 - Math.min(1, dif * 1.7))); r = mix(r, lit, Math.min(.62, sp * .62) * (1 - dk * .7));
        c.fillStyle = c.strokeStyle = css(r.map(x => Math.min(255, x)));
        const A = ring[i][j], Bq = ring[i][j + 1], Cq = ring[i + 1][j + 1], Dq = ring[i + 1][j];
        c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(Bq[0], Bq[1]); c.lineTo(Cq[0], Cq[1]); c.lineTo(Dq[0], Dq[1]); c.closePath(); c.fill(); c.stroke();
      }
    }
    if (toUs) { const cap = ring[0]; poly(cap, css(mix(sil, bar, .40))); }
    // soft marks on the skin: built from rings, so they stay smooth up close
    const blot = (sd, s0, v0, rs, rv, col, al) => { for (let k = 0; k < 6; k++) { const q = 1.25 - k * .2; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * FX.TAU, p = at(s0 + Math.cos(a) * rs * q, Math.max(-.97, v0 + Math.sin(a) * rv * q), sd, .001); c.lineTo(p[0], p[1]); } c.closePath(); c.fillStyle = css(col, al * .30); c.fill(); } };
    for (const sd of [-near, near]) { const show = sd * ca + .10 * sa; if (show < .06) continue; const al = Math.min(1, show * 3);
      if (SP === 'orata') { blot(sd, .268, -.50, .026, .20, bar, al * .95); blot(sd, .226, -.10, .015, .15, [214, 112, 66], al * .7); }
      if (SP === 'dentice') for (const [a, b, k] of SPOTS) blot(sd, a, b, .0062, .030, [26, 58, 110], al * k * .8); }
    // face, on each side that shows
    for (const sd of [-near, near]) {
      const show = sd * ca + .42 * sa; if (show < .02) continue;
      const al = Math.min(1, show * 6);
      const gill = []; for (let i = 0; i <= 18; i++) { const v = -.62 + i / 18 * 1.36; gill.push(at(.232 - .055 * Math.pow(v - .02, 2) * 1.6, v, sd, .001)); } wire(gill, css(mix(grey, bar, .55), .8 * al), L * .0055);
      const cheek = []; for (let i = 0; i <= 12; i++) { const v = -.1 + i / 12 * .72; cheek.push(at(.168 - .07 * Math.pow(v - .1, 2), v, sd, .001)); } wire(cheek, css(mix(sil, bar, .45), .5 * al), L * .003);
      const lat = []; for (let i = 0; i <= 24; i++) { const u = i / 24; lat.push(at(.24 + u * .60, -.52 + .30 * u * u + .1 * u, sd, .001)); } wire(lat, css(mix(sil, bar, .5), .35 * al), L * .0022);
      const E = .118, ev = -.30, C0 = at(E, ev, sd, .004), e1 = at(E - .02, ev, sd, .004), e2 = at(E + .02, ev, sd, .004), e3 = at(E, ev - .14, sd, .004), e4 = at(E, ev + .14, sd, .004);
      const ux = (e1[0] - e2[0]) / .032, uy = (e1[1] - e2[1]) / .032, vs = .28 * W.tab(T, E), vx = (e4[0] - e3[0]) / vs, vy = (e4[1] - e3[1]) / vs;
      const disc = (r, col, dx = 0, dy = 0) => { c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * FX.TAU, p = r * Math.cos(a) + dx, q = r * Math.sin(a) + dy; c.lineTo(C0[0] + p * ux + q * vx, C0[1] + p * uy + q * vy); } c.closePath(); c.fillStyle = col; c.fill(); };
      disc(.0305, css(mix(grey, bar, .5), al)); disc(.0268, css(mix(mix(gold, bar, .68), sil, .16), al)); disc(.0188, css([10, 14, 18], al)); disc(.0055, css([255, 255, 255], .95 * al), .008 * (ca >= 0 ? -1 : 1) * sd * near, -.009);
      disc(.0045, css(mix(bar, deep, .3), .8 * al), .052, .004);   // nostril
    }
    {   // the mouth: one line round the snout, only where it shows
      const j = o.jaw ?? 0, side = sd => { const q = []; for (let i = 0; i <= 8; i++) { const u = i / 8; q.push(at(.002 + u * (sa > .8 ? .036 : .058), .34 + (sa > .8 ? .05 : -.04) * u + j * .1 * u, sd, .002)); } return q; };
      const m = [near, -near].filter(sd => sd * ca + .42 * sa > .04).map(side), line = m.length > 1 ? [...m[1].reverse(), ...m[0]] : m[0] ?? [];
      if (line.length) { wire(line.map(p => [p[0], p[1] + L * .009]), css(mix(sil, lit, .3), .4), L * .006); wire(line, css(mix(bar, deep, .3), .92), L * .006); }
    }
    pelvic(near); pectoral(near);
    if (!(toUs || Math.abs(sa) < .5)) tail();
    c.restore();
  };
}

// the reef: open water, far ridges, the big boulder, the sea floor; leaves, motes and sunbeams move on the story's clock
window.W ||= {};
W.boulder = (g, pts, seed, o = {}) => {   // one rock from its outline: planes, cracks, turf, crusts, light from the upper left
  { const q = [], n = FX.rng(seed + 90); pts.forEach((A, i) => { const B = pts[(i + 1) % pts.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), k = Math.max(1, Math.round(L / 46)); for (let j = 0; j < k; j++) q.push([A[0] + (B[0] - A[0]) * j / k + (j ? (n() - .5) * Math.min(26, L * .3) : 0), A[1] + (B[1] - A[1]) * j / k + (j ? (n() - .5) * Math.min(26, L * .3) : 0)]); }); pts = q; }
  const C = W.tones(), r = FX.rng(seed), p = W.shape(pts), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  const base = FX.mixHex(C.rock, C.far, o.mist ?? .15), lit = FX.mixHex(FX.shade(base, .38), C.light, .18), dark = FX.mixHex(FX.shade(base, -.62), C.near, .45);
  g.fillStyle = FX.lin(g, x0, y0, x0 + w * .55, y1, [0, lit], [.32, base], [.72, FX.shade(base, -.38)], [1, dark]); g.fill(p); g.save(); g.clip(p);
  const n = Math.round(w * h / 1500);
  for (let i = 0; i < 9 + w * h / 60000; i++) {   // big shoulders: each a lit top over its own shade
    const x = x0 + r() * w, y = y0 + (.06 + r() * .9) * h, a = 80 + r() * 170, b = a * (.42 + r() * .3), q = []; for (let j = 0; j < 9; j++) { const z = j / 9 * 6.28, d = .78 + r() * .4; q.push([x + Math.cos(z) * a * d, y + Math.sin(z) * b * d]); }
    const e = W.shape(q); g.save(); g.translate(8, 30); g.fillStyle = FX.rgba(FX.shade(dark, -.3), .30); g.fill(e); g.restore(); g.fillStyle = FX.lin(g, x - a * .3, y - b, x + a * .2, y + b, [0, FX.rgba(lit, .62)], [.4, FX.rgba(base, .5)], [1, FX.rgba(dark, .55)]); g.fill(e);
  }
  for (let i = 0; i < n * .5; i++) {   // broken planes
    const x = x0 + r() * w, y = y0 + r() * h, s = 16 + r() * r() * 110, k = (y - y0) / h, a = r() * 6.3, q = []; for (let j = 0; j < 6; j++) { const b = a + j / 6 * 6.28, d = s * (.55 + r() * .6); q.push([x + Math.cos(b) * d * 1.25, y + Math.sin(b) * d * .7]); }
    g.fillStyle = FX.rgba(r() < .5 - k * .22 ? lit : dark, .05 + r() * .13); g.fill(W.shape(q));
  }
  const crusts = [C.algae, FX.shade(C.algae, -.3), C.weed, FX.mixHex(C.sand, C.rock, .4), FX.mixHex(W.col('accent'), C.rock, .62), FX.mixHex('#b0607a', C.rock, .45)];
  for (let i = 0; i < n * .8; i++) {   // algae and crusts, thicker where light falls
    const x = x0 + r() * w, k = r() * r(), y = y0 + k * h * 1.05, col = FX.mixHex(crusts[r() * crusts.length | 0], C.far, (o.mist ?? .15) + k * .25), s = 4 + r() * r() * 34; g.fillStyle = FX.rgba(FX.shade(col, .18 - k * .7), .22 + r() * .4);
    const q = []; for (let j = 0; j < 7; j++) { const b = j / 7 * 6.28, d = s * (.6 + r() * .7); q.push([x + Math.cos(b) * d * 1.3, y + Math.sin(b) * d * .75]); } g.fill(W.shape(q));
  }
  for (let i = 0; i < 5 + w / 130; i++) {   // cracks: they fork, thin out and end
    const run = (x, y, a, lw, n) => { for (let j = 0; j < n; j++) { const X = x + Math.cos(a) * (14 + r() * 26), Y = y + Math.sin(a) * (14 + r() * 26); g.strokeStyle = FX.rgba(lit, .16); g.lineWidth = lw * .8; g.beginPath(); g.moveTo(x + 2, y + lw * .7); g.lineTo(X + 2, Y + lw * .7); g.stroke(); g.strokeStyle = FX.rgba(FX.shade(C.near, -.5), .5); g.lineWidth = lw * (1 - j / n) + .6; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (n > 5 && r() < .16) run(X, Y, a + (r() < .5 ? .9 : -.9), lw * .55, 4); x = X; y = Y; a += (r() - .5) * .9; } };
    g.lineCap = 'round'; run(x0 + r() * w, y0 + (.1 + r() * .8) * h, .9 + (r() - .5) * 1.9, 3 + r() * 4, 8 + (r() * 7 | 0));
  }
  FX.surface(g, 'stone', x0, y0, w, h);
  g.fillStyle = FX.lin(g, x0, y0, x0 + w * .3, y0 + h * .5, [0, FX.rgba(C.light, .26)], [1, FX.rgba(C.light, 0)]); g.fillRect(x0, y0, w, h);
  g.lineWidth = 26; g.strokeStyle = FX.rgba(C.light, .14); g.stroke(p); g.restore();
  // turf along the lit edge
  for (let i = 0; i < pts.length; i++) { const A = pts[i], B = pts[(i + 1) % pts.length]; if (B[0] <= A[0]) continue; const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    for (let j = 0; j < L / 5; j++) { const k = r(), x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k + 8, s = 10 + r() * 26; g.strokeStyle = FX.rgba(FX.mixHex(FX.shade(crusts[r() * 3 | 0], (r() - .3) * .5), C.far, o.mist ?? .15), .75); g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 10, y - s * .6, x + (r() - .4) * 22, y - s); g.stroke(); } }
};
W.rockA = [[610, 1800], [585, 1560], [640, 1390], [612, 1210], [650, 1040], [640, 880], [690, 720], [780, 610], [900, 560], [1040, 520], [1240, 540], [1330, 900], [1330, 1800]];
W.sea = (c, d, f) => {   // open water and far ridges
  const C = W.tones(), z = d.cam?.zoom ?? 1;
  c.fillStyle = FX.lin(c, 0, 0, 0, f.H, [0, FX.mixHex(C.main, C.light, .5)], [.16, FX.mixHex(C.main, C.far, .18)], [.5, FX.mixHex(C.far, C.main, .28)], [1, FX.mixHex(C.far, C.near, .55)]); c.fillRect(0, 0, f.W, f.H);
  FX.glow(c, 250, -120, 900, C.light, .75);
  const far = FX.lens('ridges', f, 1500, 1000, 13, g => { const r = FX.rng(41);
    for (let k = 0; k < 3; k++) { const y = 330 + k * 150, col = FX.mixHex(FX.mixHex(C.rock, C.weed, .4), C.far, .84 - k * .14), q = [[-60, 1040]]; for (let x = -60; x <= 1560; x += 90) q.push([x, y + Math.sin(x * .006 + k * 2.1) * 70 + (r() - .5) * 90]); q.push([1560, 1040]); g.fillStyle = FX.lin(g, 0, y - 80, 0, y + 420, FX.shade(col, .16), FX.mixHex(col, C.far, .5)); g.fill(W.shape(q));
      for (let i = 0; i < 50; i++) { g.fillStyle = FX.rgba(FX.shade(col, (r() - .45) * .5), .5); const x = r() * 1500, yy = y + 60 + r() * 300; g.beginPath(); g.ellipse(x, yy, 14 + r() * 50, 6 + r() * 20, 0, 0, FX.TAU); g.fill(); } } });
  const x = -210 - (d.cam?.x ?? 0) * .25 * z, w = 1500 * (1 + (z - 1) * .3); c.drawImage(far, x - (w - 1500) / 2, 640, w, 1250 * (1 + (z - 1) * .3));
};
W.beams = (c, f, t, a = 1, x0 = 180) => {   // sunbeams: uneven, slow, painted small and spread soft
  const C = W.tones(), g = FX.mk(108, 192); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const n = FX.noise(i * 3.7, t * .16), m = FX.noise(i * 1.9 + 20, t * .11), x = (x0 - 340 + i * 140 + m * 70) / 10, w0 = 1.4 + (i * 37 % 50) / 16, dx = -4 + i * 5.6, L = 192 * (.60 + .13 * ((i * 5) % 3)), al = a * (.11 + .15 * (n + .55)); if (al <= 0) continue;
    for (let q = 1; q > .1; q -= .22) { g.fillStyle = FX.lin(g, 0, 0, 0, L, [0, FX.rgba(C.light, al * .5)], [.45, FX.rgba(C.light, al * .28)], [1, FX.rgba(C.light, 0)]); g.beginPath(); g.moveTo(x - w0 * q, -2); g.lineTo(x + w0 * q, -2); g.lineTo(x + dx + w0 * 3.6 * q, L); g.lineTo(x + dx - w0 * 3.6 * q, L); g.fill(); } }
  c.save(); c.globalCompositeOperation = 'screen'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(g.canvas, 0, 0, f.W, f.H); c.restore();
};
W.motes = (c, f, t, n = 46, seed = 5) => { const r = FX.rng(seed), C = W.tones(); for (let i = 0; i < n; i++) { const a = r(), b = r(), s = 1 + r() * r() * 4.5, v = 6 + r() * 14, x = ((a * 1200 + t * v + Math.sin(t * .5 + i) * 14) % 1200) - 60, y = ((b * 2000 - t * v * .4 + 4000) % 2000) - 40; c.fillStyle = FX.rgba(C.light, .10 + .30 * r()); c.beginPath(); c.arc(x, y, s, 0, FX.TAU); c.fill(); } };
W.leaves = (c, f, t, list) => {   // ribbon seagrass; list of [x, y, count, height, seed, mist]
  const C = W.tones(); for (const [X, Y, n, H, seed, mist] of list) { const r = FX.rng(seed); for (let i = 0; i < n; i++) { const x = X + (r() - .5) * n * 11, h = H * (.55 + r() * .6), w = 5 + r() * 6, ph = r() * 6, le = (Math.sin(t * .9 + x * .006 + ph * .25) * .16 + Math.sin(t * .43 + ph) * .07 + (r() - .5) * .35) * h, col = FX.mixHex(FX.shade(FX.mixHex(C.weed, C.algae, r() * .6), (r() - .35) * .45), C.far, mist);
    c.fillStyle = FX.lin(c, 0, Y, 0, Y - h, [0, FX.shade(col, -.45)], [.6, col], [1, FX.mixHex(col, C.light, .25)]); c.beginPath(); c.moveTo(x - w, Y); c.quadraticCurveTo(x - w + le * .15, Y - h * .55, x + le, Y - h); c.quadraticCurveTo(x + w + le * .3, Y - h * .5, x + w, Y); c.fill(); } }
};
W.dapple = (c, t, clip, a, box = [560, 480, 540, 960]) => {   // the net of light that ripples throw on rock
  const w = 45, h = 80, g = FX.mk(w, h), im = g.createImageData(w, h), D = im.data;
  for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const u = x * .136, v = y * .184, q = FX.noise(u * .6 + 9, v * .6 - t * .2) * .8, n = 1 - Math.abs(FX.noise(u + q + t * .16, v - t * .1)), m = 1 - Math.abs(FX.noise(u * 1.25 - t * .13 + 40, v * 1.2 + q)), k = Math.pow(Math.max(0, n * m), 7); D[i - 3] = D[i - 2] = D[i - 1] = 255; D[i] = 255 * Math.min(1, k * a) * (1 - y / h) ** .7; }
  g.putImageData(im, 0, 0); c.save(); c.clip(clip); c.globalCompositeOperation = 'overlay'; c.imageSmoothingQuality = 'high'; c.drawImage(g.canvas, ...box); c.restore();
};
// things of the plan
W.rock = (c, o, f, haze = 0) => {   // box 720 by 1290, drawn at 1,1 in film pixels
  const t = o.time ?? 0, k = o.w / 720; c.scale(k, k); c.translate(-970, -1165);
  c.drawImage(W.layer('rockA', f, 860, 1400, g => { g.translate(-560, -460); W.boulder(g, W.rockA, 8, { mist: .12 }); 
    const C = W.tones(); g.fillStyle = FX.rad(g, 835, 1130, 10, 150, [0, FX.shade(C.near, -.55)], [.6, FX.rgba(FX.shade(C.near, -.4), .85)], [1, FX.rgba(C.near, 0)]); g.beginPath(); g.ellipse(835, 1130, 130, 92, -.25, 0, FX.TAU); g.fill();   // a hole in the rock
    W.boulder(g, [[700, 1230], [730, 1185], [810, 1190], [880, 1172], [950, 1200], [985, 1260], [860, 1300], [740, 1290]], 14, { mist: .1 }); }), 560, 460, 860, 1400);
  W.dapple(c, t, W.shape(W.rockA), .95);
  if (haze) { c.fillStyle = FX.rgba(FX.mixHex(W.col('ground'), W.col('main'), .3), haze); c.fill(W.shape(W.rockA)); }   // the water between us and it
};
W.school = (c, o) => {   // damselfish and a wrasse, far off
  const C = W.tones(), t = o.time ?? 0, r = FX.rng(19); c.scale(o.w / 460, o.w / 460); c.globalAlpha *= o.show;
  for (let i = 0; i < 13; i++) { const x = (r() - .5) * 430 + Math.sin(t * .35 + i) * 14, y = (r() - .5) * 210 + Math.sin(t * .6 + i * 2.1) * 8, s = 15 + r() * 13, b = Math.sin(t * 7 + i * 1.7) * .22, col = FX.mixHex(W.col('bar'), C.far, .42 + r() * .22), m = r() < .75 ? 1 : -1; c.save(); c.translate(x, y); c.scale(m * s, s); c.fillStyle = col; c.beginPath(); c.moveTo(1, 0); c.bezierCurveTo(.6, -.62, -.2, -.6, -.75, -.1); c.lineTo(-1.55, -.55 + b); c.lineTo(-1.2, b * .6); c.lineTo(-1.55, .5 + b); c.lineTo(-.75, .1); c.bezierCurveTo(-.2, .55, .6, .5, 1, 0); c.fill(); c.restore(); }
};
W.floor = (c, d, f) => {   // the ledge close to us, and its seagrass
  const t = d.t ?? 0; W.leaves(c, f, t, [[150, 1700, 34, 250, 3, .34], [470, 1730, 26, 200, 9, .3]]);
  c.drawImage(W.layer('ledge', f, 1200, 420, g => { W.boulder(g, [[-20, 460], [-20, 150], [120, 95], [260, 128], [400, 70], [560, 120], [700, 88], [880, 150], [1040, 110], [1220, 170], [1220, 460]], 23, { mist: .06 }); }), -60, 1560, 1200, 420);
};
W.bubbles = (c, t, x, y, n, seed, s = 1) => { const r = FX.rng(seed), C = W.tones(); for (let i = 0; i < n; i++) { const t0 = r() * .5, v = 240 + r() * 200, q = t - t0, R = (4 + r() * 11) * s, dx = (r() - .5) * 60 * s; if (q <= 0 || q > 2.6) continue; const px = x + dx + Math.sin(q * 6 + i) * 12 * s, py = y - v * q * s, a = Math.min(1, q * 8) * Math.max(0, 1 - q / 2.6); c.strokeStyle = FX.rgba(C.light, .8 * a); c.lineWidth = 2; c.fillStyle = FX.rgba(C.light, .18 * a); c.beginPath(); c.ellipse(px, py, R * 1.15, R * .85, 0, 0, FX.TAU); c.fill(); c.stroke(); c.fillStyle = FX.rgba('#ffffff', .9 * a); c.beginPath(); c.arc(px - R * .4, py - R * .3, R * .22, 0, FX.TAU); c.fill(); } };

W.perch = (c, d, f) => {   // the diver's own rock, low on the left, and the ledge under it
  W.leaves(c, f, d.t ?? 0, [[620, 1720, 22, 230, 12, .16]]); if (!d.only) W.floor(c, d, f);
  c.drawImage(W.layer('perch', f, 780, 760, g => { W.boulder(g, [[-40, 860], [-40, 90], [70, 60], [180, 84], [300, 74], [400, 140], [470, 240], [520, 360], [590, 480], [660, 610], [700, 860]], 31, { mist: .05 }); }), -60, 1210, 780, 760);
};

// the speargun as the diver sees it: a dark barrel running away from us, two amber rubbers, a steel shaft
window.W ||= {};
W.gunLine = o => { const [mx, my] = o.muzzle, [nx, ny] = o.near, dx = mx - nx, dy = my - ny, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; return (k, off) => { const q = k / (k + (1 - k) * .34 || 1e-6), w = o.wide + (o.slim - o.wide) * q; return [nx + dx * q - uy * off * w, ny + dy * q + ux * off * w, w]; }; };
W.gun = (c, o) => {   // muzzle, near: screen points; wide, slim: half widths at each end; loaded: shaft on the barrel
  const P = W.gunLine(o), S = FX.mixHex(W.col('bar'), W.col('suit'), .22), A = W.col('accent'), Lt = W.col('lit'), st = W.col('silver'), B = W.col('bar'), D = W.col('deep');
  const strip = (a, b, l, r, fill) => { const q = []; for (let i = 0; i <= 14; i++) q.push(P(a + (b - a) * i / 14, typeof l === 'function' ? l(i / 14) : l)); for (let i = 14; i >= 0; i--) q.push(P(a + (b - a) * i / 14, typeof r === 'function' ? r(i / 14) : r)); c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); };
  const across = (...s) => { const a = P(.5, -1), b = P(.5, 1); return FX.lin(c, a[0], a[1], b[0], b[1], ...s); };
  c.save(); c.lineCap = c.lineJoin = 'round';
  strip(0, .965, -1, 1, FX.shade(S, -.45)); strip(0, .965, -.93, .8, across([0, FX.shade(S, .34)], [.22, FX.shade(S, .16)], [.55, S], [1, FX.shade(S, -.4)]));
  strip(0, .965, -.62, -.44, FX.rgba(Lt, .17)); strip(0, .96, -.17, .17, FX.shade(B, -.45)); strip(0, .96, -.25, -.17, FX.rgba(Lt, .22));   // the lit shoulder and the shaft's groove
  for (const k of [.16, .30, .46]) strip(k, k + .012, -.98, .9, FX.rgba(D, .55));   // line wraps
  // muzzle
  const m0 = P(.945, 0), m1 = P(1, 0), w = m1[2]; strip(.93, 1.0, u => -1.0 - .55 * Math.sin(u * 2.4), u => 1.0 + .55 * Math.sin(u * 2.4), FX.shade(B, .12)); strip(.935, .985, -1.2, -.72, FX.rgba(Lt, .35)); c.fillStyle = FX.shade(D, -.5); for (const s of [-.95, .95]) { const p = P(.962, s); c.beginPath(); c.arc(p[0], p[1], w * .26, 0, FX.TAU); c.fill(); }
  // rubbers: stretched back to the shaft when loaded, slack when shot
  const loaded = o.loaded ?? 1, hook = loaded ? .46 : .80;
  for (const s of [-1, 1]) for (const [q, h] of [[.10, hook], [-.12, hook - (loaded ? .05 : .04)]]) { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14, k = .962 + (h - .962) * u; pts.push(P(k, s * ((.98 + q) * (1 - Math.pow(u, 4) * .82) + (loaded ? 0 : Math.sin(u * 3.1) * .5)))); }
    const w0 = pts[0][2] * .30, w1 = pts[14][2] * .30; for (const [col, g, d] of [[FX.shade(A, -.55), 1.3, 0], [A, 1, 0], [FX.shade(A, .45), .32, -.22]]) { c.fillStyle = col; const L = [], R = []; pts.forEach((p, i) => { const n = pts[Math.min(14, i + 1)], b = pts[Math.max(0, i - 1)], ex = n[0] - b[0], ey = n[1] - b[1], el = Math.hypot(ex, ey) || 1, ww = (w0 + (w1 - w0) * i / 14), hx = -ey / el, hy = ex / el; L.push([p[0] + hx * ww * (g / 2 + d), p[1] + hy * ww * (g / 2 + d)]); R.push([p[0] - hx * ww * (g / 2 - d), p[1] - hy * ww * (g / 2 - d)]); }); c.beginPath(); [...L, ...R.reverse()].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); } }
  if (loaded) {   // the shaft, its notches and its tip past the muzzle
    strip(.02, 1, -.105, .105, FX.shade(st, -.35)); strip(.02, 1, -.085, .03, FX.shade(st, .25)); strip(.40, .425, -.2, .2, FX.shade(st, -.1)); strip(.45, .475, -.2, .2, FX.shade(st, -.1));
    const a = P(1, -.1), b = P(1, .1), v = P(.9, 0), dx = m1[0] - v[0], dy = m1[1] - v[1], l = Math.hypot(dx, dy), e = o.tip ?? 62, tx = m1[0] + dx / l * e, ty = m1[1] + dy / l * e; c.fillStyle = FX.shade(st, .1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(tx - 2, ty + 10); c.lineTo(tx, ty); c.lineTo(tx + 3, ty + 10); c.lineTo(b[0], b[1]); c.fill();
    c.strokeStyle = FX.shade(st, -.3); c.lineWidth = w * .12; c.beginPath(); c.moveTo(m1[0] + dx / l * e * .7, m1[1] + dy / l * e * .7); c.lineTo(m1[0] + dx / l * e * .18 + w * .28, m1[1] + dy / l * e * .18); c.stroke();
  }
  c.restore();
};

W.gunSide = (c, x, y, ang, T, o = {}) => {   // grip at x, y; barrel along ang (radians); T the diver's height
  const u = T / 1000, S = FX.mixHex(W.col('bar'), W.col('suit'), .22), B = W.col('bar'), A = W.col('accent'), st = W.col('silver'), L = (o.len ?? 1) * 590 * u; c.save(); c.translate(x, y); c.rotate(ang); if (o.flip) c.scale(1, -1); c.lineCap = c.lineJoin = 'round';
  const rr = (a, b, w, h, r, col) => { c.beginPath(); c.roundRect(a, b, w, h, r); c.fillStyle = col; c.fill(); };
  rr(-120 * u, -30 * u, 190 * u, 24 * u, 11 * u, FX.shade(B, .06)); c.beginPath(); c.moveTo(-16 * u, -12 * u); c.lineTo(14 * u, -12 * u); c.lineTo(4 * u, 46 * u); c.quadraticCurveTo(-12 * u, 54 * u, -26 * u, 44 * u); c.closePath(); c.fillStyle = FX.shade(B, -.2); c.fill();
  c.strokeStyle = FX.shade(B, .1); c.lineWidth = 5 * u; c.beginPath(); c.arc(24 * u, 4 * u, 17 * u, -.5, 2.6); c.stroke();
  rr(60 * u, -28 * u, L - 60 * u, 17 * u, 8 * u, S); c.fillStyle = FX.rgba(W.col('lit'), .45); c.fillRect(66 * u, -27 * u, L - 80 * u, 4 * u); rr(L - 26 * u, -37 * u, 38 * u, 34 * u, 9 * u, FX.shade(B, .05));
  const hk = o.shot ? .84 : .46; c.strokeStyle = FX.shade(A, -.4); c.lineWidth = 15 * u; c.beginPath(); c.moveTo(L - 4 * u, -20 * u); c.lineTo(L * hk, -34 * u); c.stroke(); c.strokeStyle = A; c.lineWidth = 11 * u; c.stroke();
  if (!o.shot) { c.strokeStyle = FX.shade(st, .2); c.lineWidth = 5 * u; c.beginPath(); c.moveTo(20 * u, -34 * u); c.lineTo(L + 74 * u, -34 * u); c.stroke(); c.lineWidth = 3 * u; c.beginPath(); c.moveTo(L + 60 * u, -34 * u); c.lineTo(L + 34 * u, -43 * u); c.stroke(); }
  c.fillStyle = FX.shade(B, -.1); c.beginPath(); c.arc(92 * u, 6 * u, 24 * u, 0, FX.TAU); c.fill(); c.strokeStyle = A; c.lineWidth = 4 * u; c.beginPath(); c.arc(92 * u, 6 * u, 15 * u, 0, FX.TAU); c.stroke();
  c.restore();
};

W.at = (c, cam, fn) => { c.save(); c.translate(540, 960); c.scale(cam.zoom, cam.zoom); c.translate(-540 - cam.x, -960 - cam.y); fn(); c.restore(); };

W.streaks = (c, f, a) => {   // running backwards: soft bands sliding up, and two arrows
  const L = W.col('lit'), t = a.t; c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 9; i++) { const y = ((i * 263 - t * 1500) % 2200 + 2200) % 2200 - 140, h = 26 + (i * 41 % 70); c.fillStyle = FX.lin(c, 0, y, 0, y + h, [0, FX.rgba(L, 0)], [.5, FX.rgba(L, .20 * a.k)], [1, FX.rgba(L, 0)]); c.fillRect(0, y, f.W, h); } c.restore();
  c.save(); c.globalAlpha = a.k; c.fillStyle = W.col('second'); c.translate(190, 344); c.scale(.62, .62); for (const x of [-10, 86]) { c.beginPath(); c.moveTo(x, -62); c.lineTo(x - 88, 0); c.lineTo(x, 62); c.closePath(); c.fill(); } c.restore();
};


// above the water: a bright cove, limestone cliffs, a small swell that hides what is under it
window.W ||= {};
W.swell = (x, t, k) => Math.sin(x * .0062 + t * 1.5 + k) * 11 + Math.sin(x * .0141 - t * 2.0 + k * 2.3) * 5 + FX.noise(x * .01 + k * 9, t * .6) * 7;
W.air = (c, d, f) => {
  const C = W.tones(), t = d.t, sky = FX.mixHex(C.main, C.light, .52); c.fillStyle = FX.lin(c, 0, 0, 0, 1130, [0, FX.mixHex(C.main, C.light, .22)], [.6, sky], [1, FX.shade(C.light, .45)]); c.fillRect(0, 0, f.W, 1140); FX.glow(c, 930, 130, 640, FX.shade(C.light, .7), .9); FX.glow(c, 930, 130, 230, '#ffffff', .95);
  c.drawImage(FX.lens('clouds', f, 1300, 700, 16, g => { const r = FX.rng(12); for (const [X, Y, s] of [[230, 520, 1], [900, 400, .8], [640, 610, .7]]) for (let i = 0; i < 26; i++) { const x = X + (r() - .5) * 420 * s, y = Y + (r() - .6) * 80 * s, q = (26 + r() * 48) * s; g.fillStyle = FX.lin(g, 0, y - q, 0, y + q, FX.rgba('#ffffff', .75), FX.rgba(FX.mixHex(C.light, C.main, .3), .5)); g.beginPath(); g.arc(x, y, q, 0, FX.TAU); g.fill(); } }), -110 + t * 4, 330, 1300, 700);
  c.drawImage(FX.lens('cliffs', f, 1300, 430, 9, g => { const r = FX.rng(33); for (const [q, m] of [[[[-60, 440], [-60, 190], [120, 150], [330, 210], [560, 260], [760, 330], [900, 440]], .45], [[[640, 440], [760, 330], [880, 215], [1010, 120], [1150, 60], [1380, 30], [1380, 440]], .22]]) { const p = W.shape(q), b = FX.mixHex(FX.mixHex(C.sand, C.rock, .3), sky, m); g.fillStyle = FX.lin(g, 0, 40, 0, 430, FX.shade(b, .3), FX.shade(b, -.15)); g.fill(p); g.save(); g.clip(p); for (let i = 0; i < 90; i++) { const x = r() * 1380, y = 60 + r() * 380; g.strokeStyle = FX.rgba(FX.shade(b, r() < .5 ? .35 : -.3), .30); g.lineWidth = 3 + r() * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90 + r() * 170, y - 16 + r() * 40); g.stroke(); } g.fillStyle = FX.lin(g, 0, 40, 0, 300, FX.rgba(FX.mixHex(C.weed, sky, m + .15), .75), FX.rgba(FX.mixHex(C.weed, sky, m + .2), 0)); g.fillRect(-60, 0, 1500, 440); g.restore(); } }), -110, 720, 1300, 430);
  // the sea from the horizon to the diver
  c.fillStyle = FX.lin(c, 0, 1120, 0, 1500, [0, FX.mixHex(C.main, C.light, .35)], [.25, C.main], [1, FX.mixHex(C.main, C.far, .55)]); c.fillRect(0, 1120, f.W, 420);
  for (let i = 0; i < 90; i++) { const r = FX.rng(i + 200), k = r(), y = 1126 + k * k * 330, w = 20 + k * 130, x = ((r() * 1300 + t * (8 + 26 * k)) % 1300) - 110, a = .25 + .5 * (FX.noise(i, t * 1.3) + .4); if (a <= 0) continue; const up = r() < .55; c.fillStyle = FX.rgba(up ? FX.shade(C.light, .5) : C.far, up ? a * .75 : a * .45); c.beginPath(); c.ellipse(x, y, w * .5, 1.5 + k * 5, 0, 0, FX.TAU); c.fill(); }
};
W.nearSea = (c, d, f) => {   // the swell in front of the diver, clear at its lip, deep below
  const C = W.tones(), t = d.t, line = (y, k) => { c.beginPath(); c.moveTo(-10, 1940); for (let x = -10; x <= 1100; x += 18) c.lineTo(x, y + W.swell(x, t, k) + 16 * Math.exp(-Math.pow((x - 430) / 210, 2)) * Math.sin(t * 3 + 1)); c.lineTo(1100, 1940); c.closePath(); };
  line(1430, 0); c.fillStyle = FX.lin(c, 0, 1415, 0, 1920, [0, FX.rgba(FX.mixHex(C.main, C.light, .35), .72)], [.10, FX.rgba(C.main, .90)], [.34, FX.mixHex(C.main, C.far, .55)], [1, FX.mixHex(C.far, C.near, .45)]); c.fill();
  c.strokeStyle = FX.rgba(FX.shade(C.light, .6), .8); c.lineWidth = 4; c.beginPath(); for (let x = -10; x <= 1100; x += 18) c.lineTo(x, 1430 + W.swell(x, t, 0) + 16 * Math.exp(-Math.pow((x - 430) / 210, 2)) * Math.sin(t * 3 + 1)); c.stroke();
  c.save(); c.globalCompositeOperation = 'soft-light'; for (const [y, k, a] of [[1560, 2, .5], [1700, 4, .45], [1830, 6, .4]]) { line(y, k); c.fillStyle = FX.lin(c, 0, y, 0, y + 90, FX.rgba('#ffffff', a), FX.rgba('#ffffff', 0)); c.fill(); } c.restore();
  const r = FX.rng(88); for (let i = 0; i < 70; i++) { const k = r(), y = 1470 + k * 440, w = 40 + k * 150, x = ((r() * 1400 + t * (20 + 30 * k)) % 1400) - 160, a = .15 + .5 * (FX.noise(i + 40, t * 1.1) + .35), up = r() < .5; if (a <= 0) continue; c.fillStyle = FX.rgba(up ? C.light : C.near, a * (up ? .5 : .28)); c.beginPath(); c.moveTo(x - w * .5, y); c.quadraticCurveTo(x, y - 5 - k * 8, x + w * .5, y); c.quadraticCurveTo(x, y + 4 + k * 5, x - w * .5, y); c.fill(); }
  // foam where she broke through, and drops
  const s = Math.max(0, t - .25), rr = FX.rng(17); for (let i = 0; i < 44; i++) { const an = rr() * FX.TAU, d0 = 130 + Math.min(1, s * 1.1) * 110 + rr() * 70, x = 430 + Math.cos(an) * d0 * 1.25, y = 1452 + Math.sin(an) * d0 * .16, al = .75 * Math.max(.18, 1 - s / 3.6); c.fillStyle = FX.rgba('#ffffff', al * (.4 + rr() * .6)); c.beginPath(); c.ellipse(x, y + W.swell(x, t, 0) * .6, 6 + rr() * 22, 2 + rr() * 5, 0, 0, FX.TAU); c.fill(); }
  for (let i = 0; i < 46; i++) { const a = rr(), vx = (rr() - .5) * 620, vy = 520 + rr() * 720, q = t - .16 - rr() * .16, x = 430 + (a - .5) * 260 + vx * q, y = 1440 - vy * q + 1300 * q * q; if (q < 0 || y > 1470) continue; c.fillStyle = FX.rgba(FX.shade(C.light, .55), .9); c.beginPath(); c.ellipse(x, y, 3 + a * 6, 4 + a * 9, 0, 0, FX.TAU); c.fill(); }
};
