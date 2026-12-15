// scenes.js — builds all 105 scenes (15 worlds x 7) + 12 diff types (fresh).
// Deterministic: same seed -> same scenes, byte-identical renders.
import { LAYOUTS } from './layouts.js';
import { WORLDS } from './worlds.js';
import { ALL_PROPS, DIFF_TYPES } from './props.js';
import { sceneRng, shuffle, range, hashStr } from './rng.js';

const ALT_COLORS = ['#e84c3d', '#4a90d9', '#5cb85c', '#f2a541', '#b678e8', '#ff8fb3'];
const NO_SHADOW = new Set(['butterfly', 'bee', 'kite', 'balloon', 'eagle', 'fireworks', 'rocket', 'planet', 'ufo', 'satellite', 'parrot', 'pigeon']);

function altColor(color) {
  for (const c of ALT_COLORS) if (c.toLowerCase() !== String(color).toLowerCase()) return c;
  return '#e84c3d';
}

// Kinds that may sit in the sky band (slots with y < 250): flying, hanging
// or tiny light things. Everything else is a ground object — a crab or a
// bucket floating in the sky reads as a broken artefact.
// Round 4: flower, birdhouse and flag are OUT. A flower has a stem rooted
// in the ground (round-3 defect: flower at (360,120) floating in the sky);
// a birdhouse/flag pole hangs in mid-air with no tree or post under it.
const SKY_OK = new Set(['kite', 'balloon', 'butterfly', 'bee', 'parrot', 'eagle', 'rocket', 'planet', 'satellite', 'ufo', 'fireworks', 'moonFace', 'pigeon', 'lantern']);
export { SKY_OK };
// Upward extent of each prop's drawing in local units (how far above its
// anchor y the drawing reaches). Default 60 covers every other kind (the
// tallest of the rest is umbrella/slide at 58). The generator clamps scale
// so that even after the 'ukuran' diff (s x 1.4) the prop's top stays at
// y >= 40 — no more giraffe head touching the panel roof (round-3 defect:
// giraffe s=1.63 with its head at the roof).
const TOP_EXT = {
  giraffe: 82, mountain: 88, tree: 82, pine: 78, sandcastle: 72,
  building: 70, boat: 66, palm: 66, cake: 62, rocket: 58,
};
export function topExtent(kind) { return TOP_EXT[kind] ?? 60; }
// Max scale so the prop's top stays >= 40 even after a x1.4 'ukuran' diff.
function clampScale(kind, y, s) {
  return Math.min(s, (y - 40) / (topExtent(kind) * 1.4));
}
// Indoor / underwater worlds have no sky band: the whole panel is wall or water.
const NO_SKY_ZONE = new Set(['kitchen', 'library', 'sea']);

function buildScene(world, wIdx, sIdx) {
  const idx = wIdx * 7 + sIdx;
  const layout = LAYOUTS[idx % 4];
  const rng = sceneRng(world.id, sIdx, 'obj');
  const makeObj = (kind, slot, i) => {
    const def = ALL_PROPS[kind];
    const color = world.colors[kind] || '#4a90d9';
    return {
      kind, x: slot.x, y: slot.y, s: +clampScale(kind, slot.y, slot.s * range(rng, 0.92, 1.08)).toFixed(3),
      color, color2: altColor(color), seed: hashStr(`${world.id}:${sIdx}:${i}`),
      variant: 0, pattern: 0, expr: 'smile', shadow: true, rot: 0, flip: 1,
      count: undefined, r: def.r,
    };
  };
  // Big slots host the biggest kinds, small slots the smallest kinds, so the
  // layout's mass distribution (centre / left / right / split) is clearly
  // visible even at gallery-thumbnail scale.
  const assignBySize = (slotIdxs, kindList) => {
    const sorted = [...slotIdxs].sort((a, b) => layout.slots[b].s - layout.slots[a].s);
    const ks = [...kindList].sort((a, b) => ALL_PROPS[b].r - ALL_PROPS[a].r);
    const out = new Array(layout.slots.length);
    sorted.forEach((si, j) => { out[si] = ks[j % ks.length]; });
    return out;
  };
  let objects;
  if (NO_SKY_ZONE.has(world.id)) {
    const kinds = shuffle(rng, world.pool);
    const assign = assignBySize(layout.slots.map((_, i) => i), kinds);
    objects = layout.slots.map((slot, i) => makeObj(assign[i], slot, i));
  } else {
    const skySlots = layout.slots.map((slot, i) => ({ slot, i })).filter(({ slot }) => slot.y < 250);
    const groundSlots = layout.slots.map((slot, i) => ({ slot, i })).filter(({ slot }) => slot.y >= 250);
    const skyKinds = shuffle(rng, world.pool.filter((k) => SKY_OK.has(k)));
    const groundKinds = shuffle(rng, world.pool.filter((k) => !SKY_OK.has(k)));
    const placed = new Array(layout.slots.length);
    const skyAssign = assignBySize(skySlots.map(({ i }) => i), skyKinds);
    const groundAssign = assignBySize(groundSlots.map(({ i }) => i), groundKinds);
    skySlots.forEach(({ slot, i }) => { placed[i] = makeObj(skyAssign[i], slot, i); });
    groundSlots.forEach(({ slot, i }) => { placed[i] = makeObj(groundAssign[i], slot, i); });
    objects = placed;
  }
  const scene = {
    idx, worldId: world.id, worldName: world.name, emoji: world.emoji,
    name: world.names[sIdx], layoutId: layout.id, layoutLabel: layout.label,
    objects, diffs: [], seed: hashStr(`${world.id}:${sIdx}`),
  };
  assignDiffs(scene, world, layout);
  return scene;
}

function assignDiffs(scene, world, layout) {
  const rng = sceneRng(world.id, scene.idx % 7, 'diff');
  const target = scene.idx < 96 ? 10 : 9; // 96*10 + 9*9 = 1041
  const usedObj = new Set();
  const types = shuffle(rng, DIFF_TYPES);
  const addTambah = () => {
    const n = scene.diffs.filter((d) => d.type === 'tambah').length;
    if (n >= layout.spare.length) return false;
    const spare = layout.spare[n];
    const kind = world.pool[Math.floor(rng() * world.pool.length)];
    scene.diffs.push({ type: 'tambah', kind, x: spare.x, y: spare.y, s: +clampScale(kind, spare.y, spare.s).toFixed(3), color: world.colors[kind] || '#4a90d9' });
    return true;
  };
  for (const type of types) {
    if (scene.diffs.length >= target) break;
    if (type === 'tambah') { addTambah(); continue; }
    const cands = scene.objects
      .map((o, i) => ({ o, i }))
      .filter(({ o, i }) => !usedObj.has(i) && ALL_PROPS[o.kind].caps.includes(type));
    if (!cands.length) continue;
    const { i } = cands[Math.floor(rng() * cands.length)];
    usedObj.add(i);
    scene.diffs.push({ type, obj: i });
  }
  // Some worlds only support 9 distinct types: use the second spare slot.
  while (scene.diffs.length < target && addTambah()) { /* fill */ }
  // Last resort (never expected): a second diff of an already-used type on
  // a fresh object, so the 1041 total is exact.
  let guard = 0;
  while (scene.diffs.length < target && guard++ < 40) {
    const type = types[guard % types.length];
    if (type === 'tambah') continue;
    const cands = scene.objects
      .map((o, i) => ({ o, i }))
      .filter(({ o, i }) => !usedObj.has(i) && ALL_PROPS[o.kind].caps.includes(type));
    if (!cands.length) continue;
    const { i } = cands[Math.floor(rng() * cands.length)];
    usedObj.add(i);
    scene.diffs.push({ type, obj: i });
  }
}

// apply diffs to a cloned object list -> panel B objects (+added)
export function panelBObjects(scene) {
  const objs = scene.objects.map((o) => ({ ...o }));
  const added = [];
  for (const d of scene.diffs) {
    if (d.type === 'tambah') {
      added.push({
        kind: d.kind, x: d.x, y: d.y, s: d.s, color: d.color, color2: altColor(d.color),
        seed: hashStr(`add:${scene.idx}:${d.x}`), variant: 0, pattern: 0, expr: 'smile',
        shadow: true, rot: 0, flip: 1, count: undefined, r: ALL_PROPS[d.kind].r,
      });
      continue;
    }
    const o = objs[d.obj];
    if (!o) continue;
    switch (d.type) {
      case 'hilang': o.removed = true; break;
      case 'warna': o.color = o.color2; break;
      case 'ukuran': o.s = +(o.s * 1.4).toFixed(3); break;
      case 'pindah': o.x = Math.min(600, Math.max(40, o.x + 44)); o.y = Math.min(360, Math.max(40, o.y - 16)); break;
      case 'rotasi': o.rot = 28; break;
      case 'cermin': o.flip = -1; break;
      case 'bentuk': o.variant = 1; break;
      case 'jumlah': o.count = Math.max(1, (o.count ?? defaultCount(o.kind)) - 1); break;
      case 'pola': o.pattern = 1; break;
      case 'bayangan': o.shadow = false; break;
      case 'ekspresi': o.expr = 'sad'; break;
      default: break;
    }
  }
  return objs.filter((o) => !o.removed).concat(added);
}

function defaultCount(kind) {
  return { tree: 5, bush: 4, flower: 6, fruitPyramid: 3, bookshelf: 6, cake: 3, fruitBowl: 5, lantern: 3, train: 2, balloon: 3, building: 6 }[kind] ?? 3;
}

// render one panel as SVG string. side: 'A' | 'B'. `ns` namespaces the
// gradient ids so two renders of the same scene (cover thumb vs play panel)
// never share an id — a url(#...) pointing into a display:none subtree
// paints nothing in Chrome.
export function renderPanel(scene, side, ns = 'play') {
  const world = WORLDS.find((w) => w.id === scene.worldId);
  const rng = sceneRng(world.id, scene.idx % 7, side === 'A' ? 'bgA' : 'bgB');
  const gid = `sk${side}${scene.idx}-${ns}`;
  const objs = side === 'A' ? scene.objects : panelBObjects(scene);
  let inner = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="${world.sky[0]}"/><stop offset="0.55" stop-color="${world.sky[1]}"/><stop offset="1" stop-color="${world.sky[2]}"/></linearGradient>`
    + `<linearGradient id="wall${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${world.sky[0]}"/><stop offset="1" stop-color="${world.sky[2]}"/></linearGradient></defs>`
    + `<rect x="0" y="0" width="640" height="400" fill="url(#${gid})"/>`
    + `<rect x="0" y="${world.groundY}" width="640" height="${400 - world.groundY}" fill="${world.ground[0]}"/>`
    + `<rect x="0" y="${world.groundY}" width="640" height="7" fill="${world.ground[1]}"/>`;
  // library wall uses wall gradient: bg() references url(#wall) — rewrite to this panel's id
  // The second bg() argument is the scene's index inside its world (0-6):
  // worlds shift their big background features by it, so the 7 scenes of
  // one world read as different compositions (same for A and B).
  inner += world.bg(rng, scene.idx % 7).replaceAll('url(#wall)', `url(#wall${gid})`);
  for (const o of objs) {
    const def = ALL_PROPS[o.kind];
    const shadow = o.shadow !== false && !NO_SHADOW.has(o.kind)
      ? `<ellipse cx="${o.x}" cy="${Math.min(392, o.y + 52 * o.s)}" rx="${34 * o.s}" ry="${8 * o.s}" fill="#000" opacity="0.13"/>` : '';
    const flip = o.flip === -1 ? -1 : 1;
    inner += shadow
      + `<g data-kind="${o.kind}" transform="translate(${o.x} ${o.y}) rotate(${o.rot || 0}) scale(${flip * o.s} ${o.s})">${def.draw({ ...o, count: o.count ?? defaultCount(o.kind) })}</g>`;
  }
  const rim = world.dark ? ' style="filter: drop-shadow(0 0 3px rgba(255,255,255,0.35))"' : '';
  return `<svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" data-side="${side}"${rim}>${inner}</svg>`;
}

// mini thumbnail for postcards (160x100)
export function renderThumb(scene, ns = 'thumb') {
  return renderPanel(scene, 'A', ns).replace('viewBox="0 0 640 400"', 'viewBox="0 0 640 400" width="160" height="100"');
}

// click anchor for a diff (panel A coords; pindah diffs also accept B coords)
export function diffAnchors(scene) {
  return scene.diffs.map((d) => {
    if (d.type === 'tambah') return { x: d.x, y: d.y, r: 30, type: d.type };
    const a = scene.objects[d.obj];
    const r = Math.max(26, a.r * a.s * 0.85);
    let bx = a.x, by = a.y;
    if (d.type === 'pindah') { bx = Math.min(600, Math.max(40, a.x + 44)); by = Math.min(360, Math.max(40, a.y - 16)); }
    return { x: a.x, y: a.y, bx, by, r, type: d.type };
  });
}

export const SCENES = WORLDS.flatMap((w, wi) => w.names.map((_, si) => buildScene(w, wi, si)));
export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
export const TOTAL_SCENES = SCENES.length;
export const DIFF_TYPE_COUNT = (() => {
  const c = {};
  for (const s of SCENES) for (const d of s.diffs) c[d.type] = (c[d.type] || 0) + 1;
  return c;
})();
