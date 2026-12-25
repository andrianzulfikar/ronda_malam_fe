// Plays the real room in headless Chrome.
// Run: node tools/scene_test/browser_check.mjs <screenshot folder>
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../..'), out = process.argv[2] ?? tmpdir(), debugPort = 9378;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf' };
const server = createServer((q, r) => {
  try {
    const body = readFileSync(normalize(join(root, new URL(q.url, 'http://x').pathname)));
    r.writeHead(200, { 'content-type': types[extname(q.url)] ?? 'application/octet-stream' }).end(body);
  } catch { r.writeHead(404).end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.on('listening', ok));
const chrome = spawn(process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ronda-'))}`,
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--window-size=844,390', 'about:blank']);
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const limit = setTimeout(() => { console.error('timeout'); chrome.kill(); process.exit(1); }, 70000);
const strings = (code) => ({ locale: code, ...JSON.parse(readFileSync(join(root, `lib/l10n/app_${code}.arb`), 'utf8')) });
try {
  let tab;
  for (let i = 0; i < 40 && !tab; i++) {
    await wait(250);
    tab = await fetch(`http://127.0.0.1:${debugPort}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok) => { ws.onopen = ok; });
  const pending = new Map(), problems = [];
  let id = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) pending.get(m.id)(m);
    if (m.method === 'Runtime.exceptionThrown') problems.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !m.params.entry.url?.endsWith('favicon.ico')) problems.push(m.params.entry.text);
  };
  const call = (method, params = {}) => new Promise((ok) => { pending.set(++id, ok); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const { result } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description);
    return result.result.value;
  };
  const shot = async (name) => writeFileSync(join(out, `${name}.png`), Buffer.from((await call('Page.captureScreenshot')).result.data, 'base64'));
  await call('Runtime.enable'); await call('Log.enable'); await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
  // Collects what Flutter would receive.
  await call('Page.addScriptToEvaluateOnNewDocument', { source: 'window.sent=[];window.RondaBridge={postMessage:m=>sent.push(JSON.parse(m))}' });
  await call('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/assets/scene/index.html` });
  for (let i = 0; i < 80 && !(await run("window.sent?.some(m=>m.type==='ready')")); i++) await wait(150);
  const command = (c) => run(`rondaCommand(${JSON.stringify(c)})`);
  await command({ type: 'setup', strings: strings('id'), sound: true });
  await wait(700); await shot('a-menu');
  await command({ type: 'start' });
  // The guard stays above the stick and buttons in every front corner, on wide, small and upright screens.
  for (const [width, height] of [[844, 390], [640, 320], [390, 844]]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true });
    for (const x of [-8, 0, 8]) {
      await run(`Object.assign(rondaDebug.state,{x:${x},z:4.6,facing:0})`); await wait(300);
      const gap = await run(`Math.min(...['stick','actions'].map(i=>document.getElementById(i).getBoundingClientRect().top))-rondaDebug.view.toScreen(${x},0,4.6).y`);
      const head = await run(`rondaDebug.view.toScreen(${x},2.2,4.6).y`);
      assert.ok(gap > 0 && head > 0, `guard hidden at x=${x} on ${width}x${height}: gap ${gap}, head ${head}`);
      if (x === 8) await shot(`corner-${width}x${height}`);
    }
  }
  await call('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true });
  await command({ type: 'start' });
  await run("import('/tools/scene_test/bot.mjs').then(m=>{window.play=m.play})");
  await run('play(rondaDebug.state,s=>s.foes.length&&s.sweeping>.1).x'); await wait(250); await shot('b-pocong');
  await run('play(rondaDebug.state,s=>s.boss).x'); await wait(900); await shot('c-boss');
  await run('play(rondaDebug.state,s=>s.boss?.grounded>3).x'); await wait(250); await shot('d-grounded');
  await run('play(rondaDebug.state).x'); await wait(400);
  assert.equal(await run("document.getElementById('coverTitle').textContent"), strings('id').winTitle);
  const end = await run("sent.find(m=>m.type==='end')");
  assert.equal(end.won, true); assert.ok(end.coins >= 10);
  await command({ type: 'setup', strings: strings('en'), sound: false }); await wait(200); await shot('e-win-en');
  assert.equal(await run("document.getElementById('coverTitle').textContent"), strings('en').winTitle);
  await run("document.getElementById('home').click()");
  assert.ok(await run("sent.some(m=>m.type==='home')"));
  await command({ type: 'start' }); await command({ type: 'pause', on: true });
  const before = await run('rondaDebug.state.spirit'); await wait(400);
  assert.equal(await run('rondaDebug.state.spirit'), before, 'pause freezes the patrol');
  assert.deepEqual(await run("sent.filter(m=>m.type==='error')"), []);
  assert.deepEqual(problems, []);
  console.log('PASS', JSON.stringify(end));
} catch (e) { console.error('FAIL', e.message); process.exitCode = 1; } finally { clearTimeout(limit); chrome.kill(); server.close(); setTimeout(() => process.exit(), 300); }
