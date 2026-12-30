// node render.mjs <scenario.json> <outdir> [stills|video|timeline] [voice.json]
// Draws the scenario in headless Chromium and pipes the frames to ffmpeg. Two workers share the frames.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn, execFileSync, execSync } from 'node:child_process';
import os from 'node:os';
const HERE = dirname(fileURLToPath(import.meta.url)), [file, outdir, mode = 'video', voiceFile] = process.argv.slice(2), FPS = 30;
const scn = JSON.parse(readFileSync(file)), voice = voiceFile && existsSync(voiceFile) ? JSON.parse(readFileSync(voiceFile)).shots : {};
mkdirSync(outdir, { recursive: true });
(0, eval)(readFileSync(join(HERE, 'lib/timeline.js'), 'utf8'));
const cfgFile = join(HERE, '../config.json'); scn.brand ??= existsSync(cfgFile) ? (c => c.say_brand_at_end ? c.name : '')(JSON.parse(readFileSync(cfgFile)).channel) : '';
const tl = globalThis.buildTimeline(scn, voice); writeFileSync(join(outdir, 'timeline.json'), JSON.stringify(tl, null, 1));
if (mode === 'timeline') { console.log(JSON.stringify({ seconds: tl.dur, shots: tl.shots.map(s => [s.type, s.start, s.dur]) })); process.exit(0); }
async function browserLib() { const spots = ['playwright', 'playwright-core']; try { spots.push(...['playwright', 'playwright-core'].map(n => join(execSync('npm root -g').toString().trim(), n, 'index.mjs'))); } catch {} for (const s of spots) { try { return (await import(s.startsWith('/') ? pathToFileURL(s).href : s)).chromium; } catch {} } console.error('Playwright is missing. Run: npm install && npx playwright install chromium'); process.exit(2); }
const chromium = await browserLib(), b64 = f => readFileSync(f).toString('base64');
const exe = process.env.CHROMIUM_PATH || (existsSync('/opt/pw-browsers') ? readdirSync('/opt/pw-browsers').filter(d => d.startsWith('chromium-')).flatMap(d => ['chrome-linux/chrome', 'chrome-linux64/chrome'].map(x => join('/opt/pw-browsers', d, x))).find(existsSync) : undefined);
const art = { diver: JSON.parse(readFileSync(join(HERE, 'art/diver.json'))), img: Object.fromEntries(readdirSync(join(HERE, 'art')).filter(f => f.endsWith('.webp')).map(f => [f.slice(0, -5), 'data:image/webp;base64,' + b64(join(HERE, 'art', f))])) };
const html = readFileSync(join(HERE, 'page.html'), 'utf8').replace(/FONT(\d+)/g, (_, w) => 'data:font/woff2;base64,' + b64(join(HERE, 'fonts/manrope-latin-' + w + '-normal.woff2')));
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-sandbox', '--font-render-hinting=none', '--force-color-profile=srgb'] });
async function page() { const p = await browser.newPage(); p.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; }); await p.setContent(html); for (const f of ['fx', 'art', 'timeline', 'scenes', 'shots']) await p.addScriptTag({ content: readFileSync(join(HERE, 'lib/' + f + '.js'), 'utf8') });
  await p.evaluate(async ([s, v, a]) => { await STUDIO.load(s, v, a); window.C = document.getElementById('c').getContext('2d', { willReadFrequently: true }); window.shot = (t, q = .93) => { STUDIO.draw(C, t); return document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1]; }; }, [scn, voice, art]); return p; }
const p0 = await page();
if (mode === 'stills') { // one sheet: each shot near its start, middle and end
  const times = process.env.TIMES ? process.env.TIMES.split(',').map(Number) : tl.shots.flatMap(s => [s.start + Math.min(.5, s.dur * .15), s.start + s.dur * .55, s.start + s.dur - .1]); const dir = join(outdir, 'stills'); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  for (const [i, t] of times.entries()) writeFileSync(join(dir, String(i).padStart(2, '0') + '_' + t.toFixed(2) + '.jpg'), Buffer.from(await p0.evaluate(q => shot(q), t), 'base64'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-pattern_type', 'glob', '-i', join(dir, '*.jpg'), '-vf', 'scale=300:-1,tile=6x' + Math.ceil(times.length / 6) + ':padding=6:color=gray', '-frames:v', '1', join(outdir, 'sheet.jpg')]); console.log(join(outdir, 'sheet.jpg'));
} else {
  const N = Math.round(tl.dur * FPS), K = Math.max(1, Math.min(4, +process.env.WORKERS || os.cpus().length)), parts = [];
  await Promise.all(Array.from({ length: K }, async (_, k) => { const p = k ? await page() : p0, a = Math.floor(N * k / K), b = Math.floor(N * (k + 1) / K), f = join(outdir, 'part' + k + '.mp4'); parts[k] = f;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-maxrate', '6500k', '-bufsize', '13000k', '-pix_fmt', 'yuv420p', '-g', '60', '-color_range', 'tv', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => ff.on('close', c => c ? no(Error('ffmpeg ' + c)) : ok()));
    for (let i = a; i < b; i++) { const buf = Buffer.from(await p.evaluate(t => shot(t), i / FPS), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await done; }));
  writeFileSync(join(outdir, 'parts.txt'), parts.map(f => "file '" + f.split('/').pop() + "'").join('\n')); execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', join(outdir, 'parts.txt'), '-c', 'copy', '-movflags', '+faststart', join(outdir, 'silent.mp4')]); parts.forEach(f => rmSync(f)); rmSync(join(outdir, 'parts.txt')); console.log('frames', N);
}
if (mode !== 'stills' || process.env.COVER) { const fr = tl.shots.find(s => s.freeze != null) ?? tl.shots[0], t = fr.start + (fr.freeze ?? 0) + .2; writeFileSync(join(outdir, 'cover.jpg'), Buffer.from(await p0.evaluate(([t, x]) => { STUDIO.cover(C, t, x); return document.getElementById('c').toDataURL('image/jpeg', .92).split(',')[1]; }, [t, scn.cover_text || 'Would you *shoot?*']), 'base64')); }
await browser.close();
