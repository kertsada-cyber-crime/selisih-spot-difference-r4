// test/shots.mjs — capture the 4 submission screenshots (Node stdlib only).
// Run: node test/shots.mjs   (writes screenshots/1-cover.jpg ... 4-gallery.jpg)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 9231;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=cover' },
  { name: '2-play.jpg', query: '?shot=play' },
  { name: '3-end.jpg', query: '?shot=end' },
  { name: '4-gallery.jpg', query: '?shot=gallery' },
];

const server = spawn('node', ['serve.ts', '--port', '8080'], { cwd: process.cwd(), stdio: 'ignore' });
const chrome = spawn(CHROME, [
  '--remote-debugging-port=9231', '--user-data-dir=/tmp/chrome-selisih-shots',
  '--window-size=1280,480', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });

async function main() {
  await sleep(1500);
  let wsUrl = null;
  for (let i = 0; i < 40 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((x) => x.type === 'page');
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch {}
    if (!wsUrl) await sleep(500);
  }
  if (!wsUrl) throw new Error('no CDP target');
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
  const send = (method, params) => new Promise((resolve) => { const mid = ++id; pending.set(mid, resolve); ws.send(JSON.stringify({ id: mid, method, params: params || {} })); });
  const evalJs = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (res.result?.exceptionDetails) return { error: res.result.exceptionDetails.text };
    return res.result?.result?.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 480, deviceScaleFactor: 1, mobile: false });
  mkdirSync('screenshots', { recursive: true });
  for (const shot of SHOTS) {
    await send('Page.navigate', { url: `http://127.0.0.1:8080/${shot.query}` });
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      if ((await evalJs(`window.__selisih ? 'y' : 'n'`)) === 'y') break;
    }
    await sleep(1200);
    const state = await evalJs(`(() => { const s = window.__selisih.state; return { screen: s.screen, score: s.score, found: s.found.size, cards: s.completed.size, end: s.endInfo, vp: window.innerWidth + 'x' + window.innerHeight, hudHidden: document.getElementById('hud').classList.contains('hidden'), docH: document.documentElement.scrollHeight }; })()`);
    const cap = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    const buf = Buffer.from(cap.result.data, 'base64');
    writeFileSync(`screenshots/${shot.name}`, buf);
    console.log(`${shot.name}: ${buf.length} bytes ${buf.length <= 262144 ? '(ok)' : '(OVER 256KiB!)'} state=${JSON.stringify(state)}`);
  }
  ws.close();
  chrome.kill();
  server.kill();
  process.exit(0);
}
main().catch((e) => { console.error('shots.mjs crashed:', e); chrome.kill(); server.kill(); process.exit(1); });
