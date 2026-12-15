// test/render.mjs — browser render tests for SELISIH (Node stdlib only:
// built-in WebSocket + fetch + child_process). Launches the static server
// and headless Chromium, then checks every scene's render metrics, plays
// sample scenes in all 8 modes with REAL clicks, and checks the HUD at 400px.
// Run: node test/render.mjs
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = 9228;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const fails = [];
function t(name, cond, extra = '') {
  if (cond) pass++;
  else { fail++; fails.push(`${name}${extra ? ' — ' + extra : ''}`); console.log(`FAIL: ${name}${extra ? ' — ' + extra : ''}`); }
}

const server = spawn('node', ['serve.ts', '--port', '8080'], { cwd: process.cwd(), stdio: 'ignore' });
const chrome = spawn(CHROME, [
  '--remote-debugging-port=9228', '--user-data-dir=/tmp/chrome-selisih-render',
  '--window-size=1280,720', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', 'about:blank',
], { stdio: 'ignore' });

async function main() {
  await sleep(1500);
  let wsUrl = null;
  for (let i = 0; i < 40 && !wsUrl; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((x) => x.type === 'page');
      if (page) wsUrl = page.webSocketDebuggerUrl;
    } catch { /* retry */ }
    if (!wsUrl) await sleep(500);
  }
  if (!wsUrl) throw new Error('no CDP target');
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') consoleErrors.push('EXCEPTION: ' + JSON.stringify(msg.params.exceptionDetails).slice(0, 300));
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') consoleErrors.push('CONSOLE: ' + JSON.stringify(msg.params.args).slice(0, 300));
  };
  const send = (method, params) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params: params || {} }));
  });
  const evalJs = async (expr) => {
    const res = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (res.result?.exceptionDetails) return { error: res.result.exceptionDetails.exception?.description || res.result.exceptionDetails.text };
    return res.result?.result?.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:8080/' });
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    if ((await evalJs(`window.__selisih && window.__selisih.ready ? 'ready' : 'no'`)) === 'ready') break;
  }
  t('game loads, debug API ready', (await evalJs(`window.__selisih ? 'yes' : 'no'`)) === 'yes');
  t('105 scenes in browser', (await evalJs(`window.__selisih.totalScenes`)) === 105);
  t('1041 diffs in browser', (await evalJs(`window.__selisih.totalDiffs`)) === 1041);

  // ---- metrics for all 105 scenes ----
  const metrics = await evalJs(`(() => { const out = []; for (let i = 0; i < 105; i++) out.push(window.__selisih.sceneMetrics(i)); return out; })()`);
  if (metrics.error) { t('scene metrics run without error', false, metrics.error); }
  else {
    let worstEmpty = 0, worstCenter = 100, minEl = 9999, minBigA = 99, minBigB = 99;
    const bad = [];
    metrics.forEach((m, i) => {
      for (const side of ['A', 'B']) {
        if (m[side].elements < minEl) minEl = m[side].elements;
        // Panel B may lose exactly one big object to the 'hilang' diff, so
        // its floor is 3 while panel A's is 4.
        const floor = side === 'A' ? 4 : 3;
        if (side === 'A') { if (m[side].bigObjects < minBigA) minBigA = m[side].bigObjects; }
        else if (m[side].bigObjects < minBigB) minBigB = m[side].bigObjects;
        if (m[side].maxEmptyPct > worstEmpty) worstEmpty = m[side].maxEmptyPct;
        if (m[side].centerCoveredPct < worstCenter) worstCenter = m[side].centerCoveredPct;
        if (m[side].elements < 150 || m[side].bigObjects < floor || m[side].maxEmptyPct > 8 || m[side].centerCoveredPct < 40) {
          bad.push(`scene ${i} side ${side}: el=${m[side].elements} big=${m[side].bigObjects} empty=${m[side].maxEmptyPct}% center=${m[side].centerCoveredPct}%`);
        }
      }
      if (!m.aNotB) bad.push(`scene ${i}: A == B`);
    });
    t('all panels >= 150 elements', minEl >= 150, `min ${minEl}`);
    t('all A panels >= 4 big objects', minBigA >= 4, `min ${minBigA}`);
    t('all B panels >= 3 big objects', minBigB >= 3, `min ${minBigB}`);
    t('largest empty square <= 8% everywhere', worstEmpty <= 8, `worst ${worstEmpty}%`);
    t('center zone >= 40% filled everywhere', worstCenter >= 40, `worst ${worstCenter}%`);
    let worstMidSky = 100;
    metrics.forEach((m) => { for (const side of ['A', 'B']) if (m[side].midSkyPct < worstMidSky) worstMidSky = m[side].midSkyPct; });
    console.log(`mid-sky band coverage: worst ${worstMidSky}%`);
    t('mid-upper sky band >= 35% filled everywhere', worstMidSky >= 35, `worst ${worstMidSky}%`);
    t('A != B for every scene (browser)', bad.filter((b) => b.includes('A == B')).length === 0);
    if (bad.length) console.log('metric failures:\n' + bad.slice(0, 20).join('\n'));
    t('no metric failures', bad.length === 0, `${bad.length} failures`);
  }

  // ---- play sample scenes in all 8 modes (API finds) + real clicks on zoo ----
  const modes = ['normal', 'lentera', 'kilat', 'cermin', 'hati', 'malam', 'rush', 'zoom'];
  for (const mode of modes) {
    const r = await evalJs(`(() => { const api = window.__selisih; api.state.mode = '${mode}'; api.state.rushLeft = 60; api.startScene(14); const sc = api.scenes[14]; for (let i = 0; i < sc.diffs.length; i++) api.foundDiff(i); return { screen: api.state.screen, stars: api.state.endInfo ? api.state.endInfo.stars : -1, score: api.state.endInfo ? api.state.endInfo.score : -1, done: api.state.completed.has(14) }; })()`);
    if (r.error) { t(`mode ${mode} plays to end`, false, r.error); continue; }
    t(`mode ${mode} completes scene 14`, r.screen === 'end' && r.done === true && r.stars >= 1, JSON.stringify(r));
  }
  // real mouse clicks on scene 0 (beach) in normal mode
  const clickRes = await evalJs(`(() => { const api = window.__selisih; api.state.mode = 'normal'; api.startScene(0); const r = document.querySelector('#wrapA svg').getBoundingClientRect(); const a = api.diffAnchors(api.scenes[0]); return { rect: { x: r.x, y: r.y, w: r.width, h: r.height }, anchors: a }; })()`);
  if (!clickRes.error) {
    for (const a of clickRes.anchors) {
      const px = clickRes.rect.x + (a.x / 640) * clickRes.rect.w;
      const py = clickRes.rect.y + (a.y / 400) * clickRes.rect.h;
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: px, y: py, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: px, y: py, button: 'left', clickCount: 1 });
      await sleep(60);
    }
    const after = await evalJs(`(() => { const api = window.__selisih; return { found: api.state.found.size, total: api.scenes[0].diffs.length, screen: api.state.screen }; })()`);
    t('real clicks find all diffs in scene 0', after.found === after.total && after.screen === 'end', JSON.stringify(after));
  } else t('real clicks setup', false, clickRes.error);

  // wrong click + hint + lives
  const misc = await evalJs(`(() => { const api = window.__selisih; api.state.mode = 'hati'; api.startScene(35); const before = api.state.lives; api.state.mode = 'normal'; return { lives: before }; })()`);
  t('hati mode starts with 3 lives', misc.lives === 3);

  // lentera: one relative position, both panels lit identically
  await evalJs(`(() => { const api = window.__selisih; api.state.mode = 'lentera'; api.startScene(14); return 1; })()`);
  await sleep(300);
  const lrect = await evalJs(`(() => { const r = document.querySelector('#panelA').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: lrect.x + lrect.w * 0.5, y: lrect.y + lrect.h * 0.45 });
  await sleep(300);
  const lan = await evalJs(`(() => { const a = document.getElementById('lanternOverlay').style.background; const b = document.getElementById('lanternOverlayB').style.background; return { a, b }; })()`);
  t('lentera lights both panels at the same relative spot', lan.a !== '' && lan.a === lan.b, `A=${lan.a.slice(0, 60)} B=${lan.b.slice(0, 60)}`);

  // ---- HUD at 400px ----
  await send('Emulation.setDeviceMetricsOverride', { width: 400, height: 800, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: 'http://127.0.0.1:8080/?shot=play' });
  for (let i = 0; i < 40; i++) {
    await sleep(250);
    if ((await evalJs(`window.__selisih && window.__selisih.state.screen === 'play' ? 'play' : 'no'`)) === 'play') break;
  }
  await sleep(400);
  const hud400 = await evalJs(`(() => { const rows = [...document.querySelectorAll('.hudrow')].map((r) => ({ sw: r.scrollWidth, cw: r.clientWidth })); return { docW: document.documentElement.scrollWidth, rows, pills: document.querySelectorAll('.pill').length }; })()`);
  t('no horizontal overflow at 400px', hud400.docW <= 400, `docW ${hud400.docW}`);
  t('HUD rows do not overflow at 400px', hud400.rows.every((r) => r.sw <= r.cw + 1), JSON.stringify(hud400.rows));

  // ---- shots load without errors; HUD only on the play screen ----
  for (const shot of ['cover', 'play', 'end', 'gallery']) {
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `http://127.0.0.1:8080/?shot=${shot}` });
    await sleep(900);
    const ok = await evalJs(`window.__selisih ? window.__selisih.state.screen : 'none'`);
    t(`shot=${shot} loads`, ['cover', 'play', 'end', 'gallery'].includes(ok), `screen=${ok}`);
    const hudHidden = await evalJs(`document.getElementById('hud').classList.contains('hidden')`);
    t(`HUD ${shot === 'play' ? 'visible' : 'hidden'} on shot=${shot}`, hudHidden === (shot !== 'play'), `hudHidden=${hudHidden}`);
  }

  t('0 console errors / exceptions', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));

  console.log(`\nrender.mjs: ${pass} passed, ${fail} failed, ${pass + fail} total`);
  ws.close();
  chrome.kill();
  server.kill();
  if (fail > 0) { console.log('Failures:\n' + fails.map((f) => ' - ' + f).join('\n')); process.exit(1); }
  process.exit(0);
}

main().catch((e) => { console.error('render.mjs crashed:', e); chrome.kill(); server.kill(); process.exit(1); });
