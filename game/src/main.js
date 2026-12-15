// main.js — SELISIH game logic + UI (fresh, written from scratch).
import { SCENES, TOTAL_DIFFS, TOTAL_SCENES, renderPanel, renderThumb, diffAnchors, DIFF_TYPE_COUNT } from './scenes.js';
import { WORLDS } from './worlds.js';
import { MODES, modeById } from './modes.js';
import { mascotSVG } from './mascot.js';

const $ = (s) => document.querySelector(s);
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const DIFF_LABEL = { hilang: 'Hilang', tambah: 'Tambah', warna: 'Warna', ukuran: 'Ukuran', pindah: 'Pindah', rotasi: 'Rotasi', cermin: 'Cermin', bentuk: 'Bentuk', jumlah: 'Jumlah', pola: 'Pola', bayangan: 'Bayangan', ekspresi: 'Ekspresi' };

const state = {
  screen: 'cover', mode: 'normal', sceneIdx: 0,
  found: new Set(), score: 0, totalScore: 0, streak: 0, mistakes: 0,
  hintsLeft: 3, lives: 3, timeLeft: 0, timerId: null,
  completed: new Map(), // sceneIdx -> {stars, score, mistakes}
  endInfo: null,
};
const postcardsDone = () => state.completed.size;

function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function showScreen(name) {
  state.screen = name;
  for (const s of ['coverScreen', 'gridScreen', 'playScreen', 'galleryScreen', 'endScreen']) $('#' + s).classList.add('hidden');
  $('#' + name + 'Screen').classList.remove('hidden');
  // The HUD belongs to play only: on cover / grid / end / gallery it is
  // redundant (and its score 0 contradicts e.g. 14 open postcards).
  $('#hud').classList.toggle('hidden', name !== 'play');
  if (name !== 'play') stopTimer();
  renderHUD();
}

// ---------- HUD ----------
function pill(html, cls = '') { return `<span class="pill ${cls}">${html}</span>`; }
function renderHUD() {
  const sc = SCENES[state.sceneIdx];
  const row1 = [];
  row1.push(`<span class="brand">🔍 SELISIH</span>`);
  if (state.screen === 'play') {
    row1.push(pill(`ADEGAN ${state.sceneIdx + 1}/${TOTAL_SCENES}`));
    row1.push(pill(`⭐ SKOR <b>${fmt(state.score)}</b>`, 'score'));
    row1.push(pill(`🎯 ${state.found.size}/${sc.diffs.length}`));
    if (state.mode === 'kilat' || state.mode === 'rush') row1.push(pill(`⏱️ ${state.timeLeft} dtk`, 'time'));
    if (state.streak > 1) row1.push(pill(`🔥 ×${(1 + 0.25 * Math.min(state.streak - 1, 8)).toFixed(2)}`, 'streak'));
    if (state.mode === 'hati') row1.push(pill(`❤️ ${'♥'.repeat(state.lives)}${'♡'.repeat(3 - state.lives)}`, 'lives'));
  } else {
    row1.push(pill(`🗺️ 15 DUNIA`));
    row1.push(pill(`🖼️ ${TOTAL_SCENES} ADEGAN`));
    row1.push(pill(`🔎 ${fmt(TOTAL_DIFFS)} PERBEDAAN`));
    row1.push(pill(`⭐ SKOR ${fmt(state.totalScore)}`));
  }
  const row2 = [];
  row2.push(`<button class="pill btn" id="modeBtn">${modeById(state.mode).icon} ${modeById(state.mode).name} ▾</button>`);
  row2.push(`<button class="pill btn" id="hintBtn" ${state.screen !== 'play' || state.hintsLeft <= 0 ? 'disabled' : ''}>💡 HINT ${state.screen === 'play' ? state.hintsLeft : 3}</button>`);
  row2.push(`<button class="pill btn" id="gridBtn">🗺️ ADEGAN</button>`);
  row2.push(`<button class="pill btn" id="cardsBtn">🃏 KARTU POS ${postcardsDone()}/${TOTAL_SCENES}</button>`);
  row2.push(`<button class="pill btn" id="moreBtn">⋯</button>`);
  $('#hudRow1').innerHTML = row1.join('');
  $('#hudRow2').innerHTML = row2.join('');
  $('#modeBtn').onclick = toggleModeMenu;
  $('#hintBtn').onclick = useHint;
  $('#gridBtn').onclick = () => renderGrid();
  $('#cardsBtn').onclick = () => renderGallery();
  $('#moreBtn').onclick = toggleOverflowMenu;
  const mascot = $('#hudMascot');
  if (mascot) mascot.innerHTML = mascotSVG(state.screen === 'end' ? 'celebrate' : 'idle');
}

function toggleModeMenu() {
  const m = $('#modeMenu');
  if (!m.classList.contains('hidden')) { m.classList.add('hidden'); return; }
  m.innerHTML = MODES.map((md) => `<button class="menuitem ${md.id === state.mode ? 'active' : ''}" data-mode="${md.id}">${md.icon} <b>${md.name}</b><span>${md.desc}</span></button>`).join('');
  m.classList.remove('hidden');
  m.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => {
    state.mode = b.dataset.mode; m.classList.add('hidden');
    if (state.screen === 'play') startScene(state.sceneIdx);
    renderHUD(); toast(`${modeById(state.mode).icon} Mode ${modeById(state.mode).name} aktif`);
  });
}
function toggleOverflowMenu() {
  const m = $('#overflowMenu');
  if (!m.classList.contains('hidden')) { m.classList.add('hidden'); return; }
  m.innerHTML = `<button class="menuitem" id="ovReplay">↻ Ulangi Adegan</button><button class="menuitem" id="ovRandom">🎲 Adegan Acak</button><button class="menuitem" id="ovHow">❓ Cara Bermain</button><button class="menuitem" id="ovHome">🏠 Menu Utama</button>`;
  m.classList.remove('hidden');
  $('#ovReplay').onclick = () => { m.classList.add('hidden'); if (state.screen === 'play') startScene(state.sceneIdx); };
  $('#ovRandom').onclick = () => { m.classList.add('hidden'); startScene(Math.floor(Math.random() * TOTAL_SCENES)); };
  $('#ovHow').onclick = () => { m.classList.add('hidden'); howTo(); };
  $('#ovHome').onclick = () => { m.classList.add('hidden'); showScreen('cover'); renderCover(); };
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('#modeBtn') && !e.target.closest('#modeMenu')) $('#modeMenu').classList.add('hidden');
  if (!e.target.closest('#moreBtn') && !e.target.closest('#overflowMenu')) $('#overflowMenu').classList.add('hidden');
});

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._id);
  t._id = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- cover ----------
function renderCover() {
  const beach = SCENES[0], zoo = SCENES[14];
  $('#coverScreen').innerHTML = `
    <div class="cover">
      <div class="coverMascot">${mascotSVG('idle')}</div>
      <h1>SELISIH</h1>
      <p class="tagline">Cari Perbedaannya — 15 dunia, 105 adegan, ribuan selisih menanti!</p>
      <div class="bigNums"><span><b>105</b> ADEGAN</span><span><b>1.041</b> PERBEDAAN</span><span><b>12</b> JENIS</span><span><b>8</b> MODE</span></div>
      <div class="coverThumbs">
        <figure><div class="thumb">${renderThumb(beach, 'cover')}</div><figcaption>🏖️ ${beach.worldName} — ${beach.name}</figcaption></figure>
        <figure><div class="thumb">${renderThumb(zoo, 'cover')}</div><figcaption>🦁 ${zoo.worldName} — ${zoo.name}</figcaption></figure>
      </div>
      <div class="coverBtns">
        <button class="bigbtn" id="playBtn">▶ MULAI MAIN</button>
        <button class="bigbtn ghost" id="coverGridBtn">🗺️ PILIH ADEGAN</button>
        <button class="bigbtn ghost" id="coverCardsBtn">🃏 KARTU POS ${postcardsDone()}/${TOTAL_SCENES}</button>
      </div>
      <div class="modeChips">${MODES.map((m) => `<button class="chip ${m.id === state.mode ? 'active' : ''}" data-mode="${m.id}">${m.icon} ${m.name}</button>`).join('')}</div>
      <p class="how">Klik perbedaan di gambar A atau B → lingkaran emas di keduanya. Salah klik −skor & reset streak. <button class="linklike" id="howBtn">Cara Bermain</button></p>
    </div>`;
  $('#playBtn').onclick = () => startScene(firstUnfinished());
  $('#coverGridBtn').onclick = () => renderGrid();
  $('#coverCardsBtn').onclick = () => renderGallery();
  $('#howBtn').onclick = howTo;
  $('#coverScreen').querySelectorAll('.chip').forEach((c) => c.onclick = () => { state.mode = c.dataset.mode; renderCover(); renderHUD(); });
  showScreen('cover');
}
function firstUnfinished() {
  for (let i = 0; i < TOTAL_SCENES; i++) if (!state.completed.has(i)) return i;
  return 0;
}
function howTo() {
  toast('Klik perbedaan di panel A atau B. Temukan semuanya untuk membuka kartu pos!');
  alert('CARA BERMAIN\n\n• Dua gambar berdampingan — cari perbedaannya, klik di A atau B.\n• Temuan benar: +250 poin × streak (maks ×3). Salah klik: streak reset.\n• 💡 HINT: 3 per adegan, melingkari satu perbedaan.\n• Mode: Normal, Lentera, Kilat, Cermin, Hati, Malam, Timed Rush, Zoom.\n• Selesaikan adegan tanpa salah klik & tanpa hint = 3 bintang + kartu pos.\n• Keyboard: H = hint, Esc = menu.');
}

// ---------- grid ----------
function renderGrid() {
  const groups = WORLDS.map((w, wi) => {
    const cells = w.names.map((n, si) => {
      const idx = wi * 7 + si;
      const done = state.completed.get(idx);
      return `<button class="cell ${done ? 'done' : ''}" data-idx="${idx}"><span class="cellEmoji">${w.emoji}</span><span class="cellName">${n}</span><span class="cellMeta">${SCENES[idx].diffs.length} selisih ${done ? '⭐'.repeat(done.stars) : ''}</span></button>`;
    }).join('');
    return `<div class="worldGroup"><h3>${w.emoji} ${w.name}</h3><div class="cells">${cells}</div></div>`;
  }).join('');
  $('#gridScreen').innerHTML = `<div class="gridWrap"><h2>🗺️ Pilih Adegan <span class="sub">${postcardsDone()}/${TOTAL_SCENES} kartu pos terbuka</span></h2>${groups}<button class="bigbtn ghost" id="gridBack">← Kembali</button></div>`;
  $('#gridScreen').querySelectorAll('.cell').forEach((c) => c.onclick = () => startScene(+c.dataset.idx));
  $('#gridBack').onclick = () => { showScreen('cover'); renderCover(); };
  showScreen('grid');
}

// ---------- play ----------
function startScene(idx) {
  stopTimer();
  state.sceneIdx = idx;
  state.found = new Set();
  state.score = 0; state.streak = 0; state.mistakes = 0;
  state.hintsLeft = 3; state.lives = 3;
  const sc = SCENES[idx];
  $('#sceneTitle').innerHTML = `<span>${sc.emoji} ${sc.worldName}</span><b>${sc.name}</b><span class="layoutTag">${sc.layoutLabel}</span>`;
  $('#wrapA').innerHTML = renderPanel(sc, 'A');
  $('#wrapB').innerHTML = renderPanel(sc, 'B');
  $('#panelB').classList.toggle('mirrored', state.mode === 'cermin');
  $('#panels').dataset.mode = state.mode;
  $('#lanternOverlay').classList.add('hidden');
  $('#lanternOverlayB').classList.add('hidden');
  $('#nightOverlay').classList.add('hidden');
  $('#zoomLens').classList.add('hidden');
  renderDots();
  showScreen('play');
  if (state.mode === 'kilat') { state.timeLeft = 60; tickTimer(); }
  if (state.mode === 'rush') { if (!state.rushLeft) state.rushLeft = 60; state.timeLeft = state.rushLeft; tickTimer(); }
  if (state.mode === 'lentera') { $('#lanternOverlay').classList.remove('hidden'); $('#lanternOverlayB').classList.remove('hidden'); }
  if (state.mode === 'malam') $('#nightOverlay').classList.remove('hidden');
}
function renderDots() {
  const sc = SCENES[state.sceneIdx];
  const dots = sc.diffs.map((d, i) => `<span class="dot ${state.found.has(i) ? 'found' : ''}" title="${DIFF_LABEL[d.type]}"></span>`).join('');
  $('#dotsA').innerHTML = dots;
  $('#dotsB').innerHTML = dots;
}
function stopTimer() { if (state.timerId) { clearInterval(state.timerId); state.timerId = null; } }
function tickTimer() {
  stopTimer();
  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    if (state.mode === 'rush') state.rushLeft = state.timeLeft;
    renderHUD();
    if (state.timeLeft <= 0) {
      stopTimer();
      if (state.mode === 'rush') return endRush();
      toast('⏱️ Waktu habis!');
      endScene(false);
    }
  }, 1000);
}

function panelCoords(evt, panelEl) {
  const svg = panelEl.querySelector('svg');
  const r = svg.getBoundingClientRect();
  let x = (evt.clientX - r.left) * (640 / r.width);
  const y = (evt.clientY - r.top) * (400 / r.height);
  if (panelEl.id === 'panelB' && state.mode === 'cermin') x = 640 - x;
  return { x, y };
}
function onPanelClick(evt) {
  if (state.screen !== 'play') return;
  const panelEl = evt.currentTarget;
  const { x, y } = panelCoords(evt, panelEl);
  const anchors = diffAnchors(SCENES[state.sceneIdx]);
  for (let i = 0; i < anchors.length; i++) {
    if (state.found.has(i)) continue;
    const a = anchors[i];
    const dA = Math.hypot(x - a.x, y - a.y);
    const dB = a.bx !== undefined ? Math.hypot(x - a.bx, y - a.by) : 9999;
    if (dA <= a.r || dB <= a.r) return foundDiff(i, a);
  }
  wrongClick(evt);
}
function foundDiff(i, a) {
  const sc = SCENES[state.sceneIdx];
  state.found.add(i);
  state.streak += 1;
  const mult = 1 + 0.25 * Math.min(state.streak - 1, 8);
  const pts = Math.round(250 * mult);
  state.score += pts;
  state.totalScore += pts;
  if (state.mode === 'rush') { state.timeLeft = Math.min(99, state.timeLeft + 5); state.rushLeft = state.timeLeft; }
  drawRing('wrapA', a.x, a.y, a.r);
  drawRing('wrapB', a.bx ?? a.x, a.by ?? a.y, a.r);
  renderDots(); renderHUD();
  toast(`✅ ${DIFF_LABEL[sc.diffs[i].type]}! +${fmt(pts)} (streak ${state.streak} ×${mult.toFixed(2)})`);
  if (state.found.size === sc.diffs.length) endScene(true);
}
function drawRing(wrapId, x, y, r) {
  const svg = document.getElementById(wrapId).querySelector('svg');
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', Math.max(30, r * 0.9));
  c.setAttribute('class', 'ring');
  svg.appendChild(c);
  const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  dot.setAttribute('cx', x); dot.setAttribute('cy', y - Math.max(30, r * 0.9) - 8);
  dot.setAttribute('r', 5); dot.setAttribute('class', 'ringdot');
  svg.appendChild(dot);
  return c;
}
function wrongClick(evt) {
  state.mistakes += 1;
  state.streak = 0;
  const panels = $('#panels');
  panels.classList.remove('shake'); void panels.offsetWidth; panels.classList.add('shake');
  if (state.mode === 'hati') {
    state.lives -= 1;
    renderHUD();
    if (state.lives <= 0) { toast('💔 Nyawa habis!'); return endScene(false); }
  }
  renderHUD();
  toast('❌ Bukan di situ! Streak reset.');
}
function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const sc = SCENES[state.sceneIdx];
  const rest = sc.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!rest.length) return;
  state.hintsLeft -= 1;
  const i = rest[Math.floor(Math.random() * rest.length)];
  const a = diffAnchors(sc)[i];
  const rA = drawRing('wrapA', a.x, a.y, a.r);
  const rB = drawRing('wrapB', a.bx ?? a.x, a.by ?? a.y, a.r);
  rA.classList.add('hint'); rB.classList.add('hint');
  setTimeout(() => { rA.remove(); rB.remove(); }, 1500);
  renderHUD();
  toast(`💡 Hint: ${DIFF_LABEL[sc.diffs[i].type]} — sisa ${state.hintsLeft}`);
}
function endScene(won) {
  stopTimer();
  const sc = SCENES[state.sceneIdx];
  const stars = won ? (state.mistakes === 0 && state.hintsLeft === 3 ? 3 : state.mistakes <= 2 ? 2 : 1) : 0;
  if (won) {
    const timeBonus = state.mode === 'kilat' ? state.timeLeft * 10 : state.mode === 'rush' ? 0 : Math.max(0, 30 - state.mistakes) * 10;
    state.score += timeBonus;
    state.totalScore += timeBonus;
    state.completed.set(state.sceneIdx, { stars, score: state.score, mistakes: state.mistakes });
  }
  state.endInfo = { won, stars, score: state.score, sceneIdx: state.sceneIdx, mode: state.mode };
  const next = (state.sceneIdx + 1) % TOTAL_SCENES;
  $('#endScreen').innerHTML = `
    <div class="end">
      <div class="endRow">
      <div class="endMain">
      <div class="endMascot">${mascotSVG(won ? 'celebrate' : 'idle')}</div>
      <h2>${won ? '🎉 ADEGAN SELESAI!' : '😢 BELUM BERHASIL'}</h2>
      <p class="endScene">${sc.emoji} ${sc.worldName} — ${sc.name}</p>
      <div class="endStars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <div class="endScore">SKOR <b>${fmt(state.score)}</b></div>
      <p class="endMeta">${state.found.size}/${sc.diffs.length} perbedaan • ${state.mistakes} salah klik • Mode ${modeById(state.mode).name}</p>
      ${won ? `<p class="endCard">🃏 Kartu pos <b>${sc.name}</b> terbuka! (${postcardsDone()}/${TOTAL_SCENES})</p>` : ''}
      </div>
      <div class="endThumb">${renderThumb(sc, 'end')}</div>
      </div>
      <div class="coverBtns">
        ${won ? `<button class="bigbtn" id="nextBtn">▶ ADEGAN BERIKUTNYA</button>` : ''}
        <button class="bigbtn ghost" id="retryBtn">↻ ULANGI ADEGAN</button>
        <button class="bigbtn ghost" id="endGridBtn">🗺️ PILIH ADEGAN</button>
        <button class="bigbtn ghost" id="endCardsBtn">🃏 KARTU POS</button>
      </div>
    </div>`;
  const nb = $('#nextBtn'); if (nb) nb.onclick = () => startScene(next);
  $('#retryBtn').onclick = () => startScene(state.sceneIdx);
  $('#endGridBtn').onclick = () => renderGrid();
  $('#endCardsBtn').onclick = () => renderGallery();
  showScreen('end');
}
function endRush() {
  stopTimer();
  const rushScore = state.score;
  state.endInfo = { won: true, stars: 3, score: rushScore, mode: 'rush', rush: true };
  $('#endScreen').innerHTML = `
    <div class="end">
      <div class="endMascot">${mascotSVG('celebrate')}</div>
      <h2>⏱️ RUSH SELESAI!</h2>
      <div class="endStars">⭐⭐⭐</div>
      <div class="endScore">SKOR RUSH <b>${fmt(rushScore)}</b></div>
      <p class="endMeta">${postcardsDone()} kartu pos terbuka • Total skor ${fmt(state.totalScore)}</p>
      <div class="coverBtns">
        <button class="bigbtn" id="rushAgain">▶ RUSH LAGI</button>
        <button class="bigbtn ghost" id="rushGrid">🗺️ PILIH ADEGAN</button>
        <button class="bigbtn ghost" id="rushCards">🃏 KARTU POS</button>
      </div>
    </div>`;
  $('#rushAgain').onclick = () => { state.rushLeft = 60; startScene(Math.floor(Math.random() * TOTAL_SCENES)); };
  $('#rushGrid').onclick = () => renderGrid();
  $('#rushCards').onclick = () => renderGallery();
  showScreen('end');
}

// ---------- gallery (postcards) ----------
function renderGallery() {
  const cards = SCENES.map((sc, i) => {
    const done = state.completed.get(i);
    if (done) {
      return `<div class="card done"><div class="cardThumb">${renderThumb(sc, 'gal')}</div><div class="cardName">${sc.emoji} ${sc.name}</div><div class="cardMeta">✓ SELESAI ${'⭐'.repeat(done.stars)}</div></div>`;
    }
    return `<div class="card locked"><div class="cardThumb lockedThumb">🔒</div><div class="cardName">${sc.emoji} ${sc.name}</div><div class="cardMeta">Belum terbuka</div></div>`;
  }).join('');
  $('#galleryScreen').innerHTML = `<div class="gridWrap"><h2>🃏 Kartu Pos <span class="sub">${postcardsDone()}/${TOTAL_SCENES} terbuka</span></h2><p class="galSub">Selesaikan adegan untuk membuka kartu posnya.</p><div class="cards">${cards}</div><button class="bigbtn ghost" id="galBack">← Kembali</button></div>`;
  $('#galBack').onclick = () => { showScreen('cover'); renderCover(); };
  $('#galleryScreen').querySelectorAll('.card.done').forEach((c, k) => {
    c.onclick = () => startScene([...state.completed.keys()][k]);
  });
  showScreen('gallery');
}

// ---------- lentera (synced per-panel light) + zoom (unified mouse handler) ----------
function bindPanelsMouse() {
  const panels = $('#panels');
  panels.onmousemove = (evt) => {
    if (state.screen !== 'play') return;
    if (state.mode === 'lentera') {
      // ONE relative position, computed from the panel under the cursor,
      // applied to BOTH overlays — the two lights stay mirrored/synced.
      const panel = evt.target.closest('.panel');
      if (!panel) return;
      const r = panel.getBoundingClientRect();
      const x = ((evt.clientX - r.left) / r.width) * 100;
      const y = ((evt.clientY - r.top) / r.height) * 100;
      const bg = `radial-gradient(circle 130px at ${x}% ${y}%, transparent 0%, transparent 55%, rgba(0,0,0,0.96) 100%)`;
      document.getElementById('lanternOverlay').style.background = bg;
      document.getElementById('lanternOverlayB').style.background = bg;
      return;
    }
    if (state.mode === 'zoom') {
      const lens = $('#zoomLens');
      const inner = $('#zoomInner');
      const panel = evt.target.closest('.panel');
      if (!panel) { lens.classList.add('hidden'); return; }
      const svg = panel.querySelector('svg');
      const r = svg.getBoundingClientRect();
      let x = (evt.clientX - r.left) * (640 / r.width);
      const y = (evt.clientY - r.top) * (400 / r.height);
      if (panel.id === 'panelB' && state.mode === 'cermin') x = 640 - x;
      const wrapRect = panels.getBoundingClientRect();
      lens.style.left = (evt.clientX - wrapRect.left - 90) + 'px';
      lens.style.top = (evt.clientY - wrapRect.top - 90) + 'px';
      const clone = svg.cloneNode(true);
      clone.setAttribute('width', '1280'); clone.setAttribute('height', '800');
      clone.style.transform = `translate(${90 - x * 2}px, ${90 - y * 2}px)`;
      inner.innerHTML = '';
      inner.appendChild(clone);
      lens.classList.remove('hidden');
    }
  };
  panels.onmouseleave = () => $('#zoomLens').classList.add('hidden');
}

// ---------- shots (?shot=cover|play|end|gallery) ----------
function applyShot(shot) {
  if (shot === 'play') {
    state.mode = 'normal';
    startScene(14); // Kebun Binatang — Jerapah Tinggi (rich world)
    const anchors = diffAnchors(SCENES[14]);
    for (let i = 0; i < 4; i++) foundDiff(i, anchors[i]);
  } else if (shot === 'end') {
    state.mode = 'kilat';
    startScene(84); // Festival Lampion — Lampion Merah
    const anchors = diffAnchors(SCENES[84]);
    for (let i = 0; i < SCENES[84].diffs.length; i++) foundDiff(i, anchors[i]);
  } else if (shot === 'gallery') {
    for (let i = 0; i < 14; i++) state.completed.set(i, { stars: i % 3 === 0 ? 3 : 2, score: 1200 + i * 137, mistakes: 0 });
    renderGallery();
  } else {
    renderCover();
  }
  renderHUD();
}

// ---------- debug / test API ----------
function sceneMetrics(idx) {
  const sc = SCENES[idx];
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-3000px;top:0;width:640px;height:400px;';
  host.innerHTML = renderPanel(sc, 'A', 'm') + renderPanel(sc, 'B', 'm');
  host.querySelectorAll('svg').forEach((s) => { s.style.width = '640px'; s.style.height = '400px'; });
  document.body.appendChild(host);
  const out = {};
  for (const side of ['A', 'B']) {
    const svg = host.querySelector(`svg[data-side="${side}"]`);
    const els = svg.querySelectorAll('*');
    const rect = svg.getBoundingClientRect();
    // grid 28x18 coverage
    const cols = 28, rows = 18, cw = 640 / cols, ch = 400 / rows;
    const covered = Array.from({ length: rows }, () => new Array(cols).fill(false));
    let big = 0;
    for (const g of svg.querySelectorAll('g[data-kind]')) {
      const b = g.getBoundingClientRect();
      const area = b.width * b.height;
      // Visually large: substantial area + a large span in at least one axis.
      // Gates are set for naturally narrow props (coral 52x78, flag 44x84,
      // eagle 87x31): area >= 2500 is the real size criterion, the shape
      // gates only exclude thin lines and specks.
      const chunky = b.width >= 45 && b.height >= 35;
      const tall = b.height >= 80 && b.width >= 22;
      const wide = b.width >= 85 && b.height >= 28;
      if (area >= 2500 && (chunky || tall || wide)) big++;
    }
    for (const e of els) {
      if (e.tagName === 'defs' || e.closest('defs')) continue;
      const b = e.getBoundingClientRect();
      if (!b.width || !b.height) continue;
      // The full-panel sky gradient rect would mark every cell covered:
      // exclude near-full-panel backdrops so coverage measures real content.
      if (b.width * b.height >= 0.95 * 640 * 400) continue;
      const x0 = Math.max(0, Math.floor((b.left - rect.left) / cw)), x1 = Math.min(cols - 1, Math.floor((b.right - rect.left) / cw));
      const y0 = Math.max(0, Math.floor((b.top - rect.top) / ch)), y1 = Math.min(rows - 1, Math.floor((b.bottom - rect.top) / ch));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) covered[y][x] = true;
    }
    // largest empty square (cells)
    const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
    let maxSq = 0;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!covered[y][x]) {
        dp[y][x] = (y && x) ? Math.min(dp[y - 1][x], dp[y][x - 1], dp[y - 1][x - 1]) + 1 : 1;
        if (dp[y][x] > maxSq) maxSq = dp[y][x];
      }
    }
    // center zone coverage (x 40-60%, y 35-65%)
    let cc = 0, ct = 0;
    for (let y = 6; y <= 11; y++) for (let x = 11; x <= 17; x++) { ct++; if (covered[y][x]) cc++; }
    // mid-upper sky band coverage (x 28-72%, y 11-44%): clouds/birds/stars
    // must fill the wide band above the props instead of leaving it empty.
    let mc = 0, mt = 0;
    for (let y = 2; y <= 7; y++) for (let x = 8; x <= 20; x++) { mt++; if (covered[y][x]) mc++; }
    out[side] = {
      elements: els.length, bigObjects: big,
      maxEmptySquareCells: maxSq, maxEmptyPct: +((maxSq * maxSq * cw * ch) / (640 * 400) * 100).toFixed(2),
      centerCoveredPct: +(cc / ct * 100).toFixed(1),
      midSkyPct: +(mc / mt * 100).toFixed(1),
    };
  }
  const a = host.querySelector('svg[data-side="A"]').outerHTML;
  const b = host.querySelector('svg[data-side="B"]').outerHTML;
  out.aNotB = a !== b;
  host.remove();
  return out;
}

window.__selisih = {
  ready: true, scenes: SCENES, totalDiffs: TOTAL_DIFFS, totalScenes: TOTAL_SCENES,
  diffTypeCount: DIFF_TYPE_COUNT, state, renderPanel, diffAnchors, sceneMetrics,
  startScene, foundDiff: (i) => foundDiff(i, diffAnchors(SCENES[state.sceneIdx])[i]),
  applyShot, renderCover, renderGrid, renderGallery,
};

// ---------- init ----------
$('#panelA').addEventListener('click', onPanelClick);
$('#panelB').addEventListener('click', onPanelClick);
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === 'Escape') { showScreen('cover'); renderCover(); }
});
bindPanelsMouse();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) document.body.classList.add('shot'); // compact 1280x480 framing
renderCover();
renderHUD();
if (shot) applyShot(shot);
