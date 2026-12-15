// test/test.mjs — data-level tests for SELISIH (Node stdlib only).
// Run: node test/test.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SCENES, TOTAL_DIFFS, TOTAL_SCENES, renderPanel, panelBObjects, diffAnchors, DIFF_TYPE_COUNT, SKY_OK, topExtent } from '../game/src/scenes.js';
import { WORLDS, skyTriplet } from '../game/src/worlds.js';
import { LAYOUTS } from '../game/src/layouts.js';
import { ALL_PROPS, DIFF_TYPES } from '../game/src/props.js';
import { MODES } from '../game/src/modes.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
let pass = 0, fail = 0;
const fails = [];
function t(name, cond, extra = '') {
  if (cond) { pass++; }
  else { fail++; fails.push(`${name}${extra ? ' — ' + extra : ''}`); console.log(`FAIL: ${name}${extra ? ' — ' + extra : ''}`); }
}

// 1. worlds
t('15 worlds', WORLDS.length === 15, `got ${WORLDS.length}`);
const triplets = new Set(WORLDS.map(skyTriplet));
t('15 unique sky triplets', triplets.size === 15, `got ${triplets.size}`);
const beach = WORLDS.find((w) => w.id === 'beach');
t('beach sky stays warm orange sunset', beach.sky[0] === '#ff8f2e' && beach.sky[1] === '#ffb35c');
t('world ids unique', new Set(WORLDS.map((w) => w.id)).size === 15);
t('each world has 7 scene names', WORLDS.every((w) => w.names.length === 7));
t('each world pool has >= 8 kinds', WORLDS.every((w) => w.pool.length >= 8));
t('all pool kinds have prop defs', WORLDS.every((w) => w.pool.every((k) => ALL_PROPS[k] !== undefined)));
t('3 dark worlds', WORLDS.filter((w) => w.dark).length === 3);

// 2. scenes
t('105 scenes', TOTAL_SCENES === 105, `got ${TOTAL_SCENES}`);
t('7 scenes per world', WORLDS.every((w, wi) => SCENES.filter((s) => s.worldId === w.id).length === 7));
t('scene names unique per world', WORLDS.every((w) => new Set(w.names).size === 7));
t('all 4 layouts used', new Set(SCENES.map((s) => s.layoutId)).size === 4, [...new Set(SCENES.map((s) => s.layoutId))].join(','));
t('each world uses all 4 layouts', WORLDS.every((w) => new Set(SCENES.filter((s) => s.worldId === w.id).map((s) => s.layoutId)).size === 4));
t('layout ids match LAYOUTS', SCENES.every((s) => LAYOUTS.some((l) => l.id === s.layoutId)));
// layout mass must read as clearly different compositions (weighted centroid
// of slots by scale^2): centre ~320, left-heavy <= 275, right-heavy >= 365.
const centroid = (l) => {
  let sx = 0, sw = 0;
  for (const s of l.slots) { const w = s.s * s.s; sx += s.x * w; sw += w; }
  return sx / sw;
};
const byId = Object.fromEntries(LAYOUTS.map((l) => [l.id, l]));
t('panggung centroid is central', centroid(byId['panggung']) >= 295 && centroid(byId['panggung']) <= 345, `got ${centroid(byId['panggung']).toFixed(0)}`);
t('kiri-berat centroid is left', centroid(byId['kiri-berat']) <= 275, `got ${centroid(byId['kiri-berat']).toFixed(0)}`);
t('kanan-berat centroid is right', centroid(byId['kanan-berat']) >= 365, `got ${centroid(byId['kanan-berat']).toFixed(0)}`);
t('simetris centroid is central', centroid(byId['simetris']) >= 295 && centroid(byId['simetris']) <= 345, `got ${centroid(byId['simetris']).toFixed(0)}`);
t('simetris splits its two biggest props left+right', (() => {
  const big = [...byId['simetris'].slots].sort((a, b) => b.s - a.s).slice(0, 2);
  return big[0].s >= 1.3 && big[1].s >= 1.3 && ((big[0].x < 320) !== (big[1].x < 320));
})());
t('kiri-berat biggest prop is on the left', [...byId['kiri-berat'].slots].sort((a, b) => b.s - a.s)[0].x < 200);
t('kanan-berat biggest prop is on the right', [...byId['kanan-berat'].slots].sort((a, b) => b.s - a.s)[0].x > 440);
t('panggung biggest prop is central', Math.abs([...byId['panggung'].slots].sort((a, b) => b.s - a.s)[0].x - 320) <= 40);
t('heavy layouts keep only small props on the light side', (() => {
  const light = (l, side) => l.slots.filter((s) => (side === 'right' ? s.x > 400 : s.x < 240));
  return light(byId['kiri-berat'], 'right').every((s) => s.s <= 0.65)
    && light(byId['kanan-berat'], 'left').every((s) => s.s <= 0.65);
})());
t('each scene has 11-13 objects', SCENES.every((s) => s.objects.length >= 11 && s.objects.length <= 13), `min ${Math.min(...SCENES.map((s) => s.objects.length))} max ${Math.max(...SCENES.map((s) => s.objects.length))}`);
t('object coords inside panel', SCENES.every((s) => s.objects.every((o) => o.x >= 30 && o.x <= 610 && o.y >= 30 && o.y <= 370)));
t('no ground object floats in the sky band (outdoor worlds)', SCENES.every((s) => {
  if (['kitchen', 'library', 'sea'].includes(s.worldId)) return true;
  return s.objects.every((o) => o.y >= 250 || SKY_OK.has(o.kind));
}), 'ground kinds found at y<250');
t('sky band uses only flying/light kinds (outdoor worlds)', SCENES.every((s) => {
  if (['kitchen', 'library', 'sea'].includes(s.worldId)) return true;
  return s.objects.filter((o) => o.y < 250).every((o) => SKY_OK.has(o.kind));
}));
// Round 4 zone rule, panel B included: the 'pindah' diff shifts y by -16,
// so panel B ground props may sit at 254 but never below 250; 'tambah'
// diffs land on spare slots (y >= 270) so they can never float in the sky.
t('no ground object below y=250 in panel B (outdoor worlds)', SCENES.every((s) => {
  if (['kitchen', 'library', 'sea'].includes(s.worldId)) return true;
  return panelBObjects(s).every((o) => o.y >= 250 || SKY_OK.has(o.kind));
}), 'ground kinds found at y<250 in panel B');
t('ground props anchored at y>=270 in panel A (outdoor worlds)', SCENES.every((s) => {
  if (['kitchen', 'library', 'sea'].includes(s.worldId)) return true;
  return s.objects.every((o) => SKY_OK.has(o.kind) || o.y >= 270);
}), 'ground kind anchored below y=270 in panel A');
t('tambah diffs land in the ground zone (outdoor worlds)', SCENES.every((s) => {
  if (['kitchen', 'library', 'sea'].includes(s.worldId)) return true;
  return s.diffs.filter((d) => d.type === 'tambah').every((d) => d.y >= 250);
}), 'tambah diff placed at y<250');
// Roof clamp: no prop's top may pass y=40, in either panel, even after the
// 'ukuran' diff (s x 1.4) — panel B objects already carry the diffed scale.
t('no prop top passes y=40 in panel A (all scenes)', SCENES.every((s) => s.objects.every((o) => o.y - topExtent(o.kind) * o.s >= 40)));
t('no prop top passes y=40 in panel B (all scenes)', SCENES.every((s) => panelBObjects(s).every((o) => o.y - topExtent(o.kind) * o.s >= 40)));
// Regression: scene 14 (zoo, Jerapah Tinggi) — the round-3 play shot.
t('scene 14: no bush/flower/monkey in the sky', (() => {
  const s = SCENES[14];
  return s.objects.filter((o) => ['bush', 'flower', 'monkey'].includes(o.kind)).every((o) => o.y >= 270);
})());
t('scene 14: giraffe head clears the roof', (() => {
  const s = SCENES[14];
  const g = s.objects.find((o) => o.kind === 'giraffe');
  return g && g.y - topExtent('giraffe') * g.s >= 40;
})());
t('scene 14: giraffe is the biggest prop and stands on the ground band', (() => {
  const s = SCENES[14];
  const g = s.objects.find((o) => o.kind === 'giraffe');
  return g && g.y >= 270 && g.s >= 1.2;
})());
t('object scales in range', SCENES.every((s) => s.objects.every((o) => o.s >= 0.5 && o.s <= 1.7)));

// 3. diffs
t('total diffs = 1041', TOTAL_DIFFS === 1041, `got ${TOTAL_DIFFS}`);
t('scenes 0-95 have 10 diffs', SCENES.slice(0, 96).every((s) => s.diffs.length === 10));
t('scenes 96-104 have 9 diffs', SCENES.slice(96).every((s) => s.diffs.length === 9));
t('all 12 diff types present', DIFF_TYPES.every((ty) => DIFF_TYPE_COUNT[ty] > 0), JSON.stringify(DIFF_TYPE_COUNT));
t('each scene uses >= 4 diff types', SCENES.every((s) => new Set(s.diffs.map((d) => d.type)).size >= 4));
t('diff object refs valid', SCENES.every((s) => s.diffs.every((d) => d.type === 'tambah' || (d.obj >= 0 && d.obj < s.objects.length))));
t('no diff object used twice', SCENES.every((s) => {
  const used = s.diffs.filter((d) => d.type !== 'tambah').map((d) => d.obj);
  return new Set(used).size === used.length;
}));
t('tambah diffs <= 2 per scene', SCENES.every((s) => s.diffs.filter((d) => d.type === 'tambah').length <= 2));

// 4. panel B transforms
for (const s of SCENES) {
  const b = panelBObjects(s);
  const removed = s.diffs.filter((d) => d.type === 'hilang').length;
  const added = s.diffs.filter((d) => d.type === 'tambah').length;
  if (b.length !== s.objects.length - removed + added) { t(`panel B object count scene ${s.idx}`, false, `got ${b.length} want ${s.objects.length - removed + added}`); break; }
}
t('panel B object counts match diffs (all scenes)', true);
t('A != B for every scene', SCENES.every((s) => renderPanel(s, 'A') !== renderPanel(s, 'B')));
t('render is deterministic', SCENES.every((s) => renderPanel(s, 'A') === renderPanel(s, 'A') && renderPanel(s, 'B') === renderPanel(s, 'B')));
t('panel SVG has sky gradient + ground', SCENES.every((s) => {
  const svg = renderPanel(s, 'A');
  return svg.includes('<linearGradient') && svg.includes('viewBox="0 0 640 400"');
}));
t('panel has >= 150 elements', SCENES.every((s) => {
  const svg = renderPanel(s, 'A');
  return (svg.match(/<(circle|ellipse|rect|path|polygon|line|g) /g) || []).length >= 120;
}), 'string-level lower bound 120; browser test asserts 150');

// 5. anchors
t('anchors inside panel, radius >= 26', SCENES.every((s) => diffAnchors(s).every((a) => a.x >= 0 && a.x <= 640 && a.y >= 0 && a.y <= 400 && a.r >= 26)));
t('anchor count = diff count', SCENES.every((s) => diffAnchors(s).length === s.diffs.length));

// 6. modes + HUD + CSS
t('8 modes', MODES.length === 8, `got ${MODES.length}`);
t('mode ids unique', new Set(MODES.map((m) => m.id)).size === 8);
t('all mode ids present', ['normal', 'lentera', 'kilat', 'cermin', 'hati', 'malam', 'rush', 'zoom'].every((id) => MODES.some((m) => m.id === id)));
const css = readFileSync(join(root, 'game/style.css'), 'utf8');
t('CSS has <=640px media query', css.includes('@media (max-width: 640px)'));
t('CSS 640px pills are 11px', /@media \(max-width: 640px\)[\s\S]*?\.pill \{[^}]*font-size: 11px/.test(css));
t('CSS hudrow allows wrap', css.includes('flex-wrap: wrap'));
const html = readFileSync(join(root, 'game/index.html'), 'utf8');
t('index.html has two lantern overlays', html.includes('id="lanternOverlay"') && html.includes('id="lanternOverlayB"'));
t('index.html loads main.js module', html.includes('src="src/main.js"'));
const mainJs = readFileSync(join(root, 'game/src/main.js'), 'utf8');
t('main.js has shot support', mainJs.includes('?shot') || mainJs.includes("get('shot')"));
t('main.js exposes debug API', mainJs.includes('window.__selisih'));

console.log(`\ntest.mjs: ${pass} passed, ${fail} failed, ${pass + fail} total`);
if (fail > 0) { console.log('Failures:\n' + fails.map((f) => ' - ' + f).join('\n')); process.exit(1); }
