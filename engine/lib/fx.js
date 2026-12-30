// Small canvas toolkit for the artwork: colour, gradients, noise, soft layers, film finish.
window.W ||= {};
{
  const hex2 = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const rng = seed => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const perm = (() => { const r = rng(77), p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } return [...p, ...p]; })();
  const G = Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * 6.2832), Math.sin(i / 16 * 6.2832)]);
  const noise = (x, y = 0) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, f = t => t * t * t * (t * (t * 6 - 15) + 10), g = (a, b, dx, dy) => { const q = G[perm[(perm[(X + a) & 255] + Y + b) & 255] & 15]; return q[0] * dx + q[1] * dy; }, a = f(u), b = f(v);
    const p = g(0, 0, u, v), q = g(1, 0, u - 1, v), r = g(0, 1, u, v - 1), s = g(1, 1, u - 1, v - 1); return Math.max(-1, Math.min(1, (p + (q - p) * a + (r + (s - r) * a - p - (q - p) * a) * b) * 1.5)); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c.getContext('2d'); };
  const stops = (g, s) => { s.forEach((q, i) => Array.isArray(q) ? g.addColorStop(Math.max(0, Math.min(1, q[0])), q[1]) : g.addColorStop(s.length < 2 ? 0 : i / (s.length - 1), q)); return g; };
  const cache = new Map();
  const curve = (c, P, close = false) => { const n = P.length; if (n < 2) return; const at = i => close ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; c.moveTo(P[0][0], P[0][1]);
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); } if (close) c.closePath(); };
  const rgba = (h, a) => h.startsWith('rgba') ? h : 'rgba(' + hex2(h).join(',') + ',' + Math.max(0, Math.min(1, a)) + ')';
  const lin = (c, x0, y0, x1, y1, ...s) => stops(c.createLinearGradient(x0, y0, x1, y1), s), rad = (c, x, y, r0, r1, ...s) => stops(c.createRadialGradient(x, y, r0, x, y, r1), s);
  const speck = (name, n, lo, hi) => { if (!cache.has(name)) { const g = mk(256, 256), im = g.createImageData(256, 256), r = rng(n); for (let i = 0; i < im.data.length; i += 4) { const v = r() < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = lo + r() * (hi - lo); } g.putImageData(im, 0, 0); cache.set(name, g.canvas); } return cache.get(name); };
  window.FX = { TAU: Math.PI * 2, mk, rng, noise, curve, rgba, lin, rad,
    shade: (h, k) => toHex(hex2(h).map(v => k < 0 ? v * (1 + k) : v + (255 - v) * k)), mixHex: (a, b, k) => { const p = hex2(a), q = hex2(b); return toHex(p.map((v, i) => v + (q[i] - v) * k)); },
    glow: (c, x, y, r, col, a) => { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rad(c, x, y, 0, r, [0, rgba(col, a)], [.35, rgba(col, a * .45)], [1, rgba(col, 0)]); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); },
    surface: (g, kind, x, y, w, h) => { g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .35; g.fillStyle = g.createPattern(speck('stone', 3, 0, 60), 'repeat'); g.fillRect(x, y, w, h); g.restore(); },
    lens: (name, f, w, h, blur, draw) => { const k = 'lens' + name; if (!cache.has(k)) { const a = mk(w, h); draw(a); const b = mk(w, h); b.filter = 'blur(' + blur + 'px)'; b.drawImage(a.canvas, 0, 0); cache.set(k, b.canvas); } return cache.get(k); },
    vignette: (c, f, a, col) => { c.fillStyle = rad(c, f.W / 2, f.H * .48, f.W * .45, f.H * .66, [0, rgba(col, 0)], [.6, rgba(col, a * .45)], [1, rgba(col, a * 1.5)]); c.fillRect(0, 0, f.W, f.H); },
    grain: (c, f, a) => { const r = rng(Math.round((f.T ?? 0) * 30) + 5), dx = r() * 256 | 0, dy = r() * 256 | 0; c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; c.translate(-dx, -dy); c.fillStyle = c.createPattern(speck('grain', 9, 120, 255), 'repeat'); c.fillRect(0, 0, f.W + 256, f.H + 256); c.restore(); } };
  W.palette = { ground: '#0d5877', main: '#2fb4c8', second: '#f5fbf7', accent: '#ffb52e', deep: '#052c42', rock: '#6e6a55', algae: '#8a8f3a', weed: '#2f6b4a', silver: '#cfd8d6', bar: '#23292e', suit: '#35525f', lit: '#d6fff2', sand: '#cbbd92' };
  W.col = n => W.palette[n] ?? n;
  W.layer = (name, f, w, h, draw) => { const k = 'layer' + name; if (!cache.has(k)) { const g = mk(w, h); draw(g); cache.set(k, g.canvas); } return cache.get(k); };
}
