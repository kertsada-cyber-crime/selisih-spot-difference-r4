// rng.js — seeded RNG (mulberry32) + small helpers. No dependencies.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function range(rng, lo, hi) { return lo + rng() * (hi - lo); }
export function int(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
// deterministic per-scene rng
export function sceneRng(worldId, sceneIdx, salt) {
  return mulberry32(hashStr(`${worldId}:${sceneIdx}:${salt}`));
}
