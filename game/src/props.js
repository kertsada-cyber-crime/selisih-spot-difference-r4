// props.js — SVG object builders for SELISIH (fresh, written from scratch).
// Every builder draws in local coords centred on (0,0), nominal radius ~55.
// o: { s, color, color2, variant, count, pattern, expr, seed }
// caps: which of the 12 diff types this kind supports.
import { mulberry32 } from './rng.js';

export const DIFF_TYPES = ['hilang', 'tambah', 'warna', 'ukuran', 'pindah', 'rotasi', 'cermin', 'bentuk', 'jumlah', 'pola', 'bayangan', 'ekspresi'];
export const UNIVERSAL = ['hilang', 'ukuran', 'pindah', 'rotasi', 'cermin', 'bayangan'];

// small face helper: eyes + mouth at (cx,cy), radius r, expr 'smile'|'sad'
export function face(cx, cy, r, expr = 'smile', ink = '#26221f') {
  const m = expr === 'sad'
    ? `<path d="M ${cx - r * 0.45} ${cy + r * 0.55} Q ${cx} ${cy + r * 0.05} ${cx + r * 0.45} ${cy + r * 0.55}" stroke="${ink}" stroke-width="${r * 0.12}" fill="none" stroke-linecap="round"/>`
    : `<path d="M ${cx - r * 0.45} ${cy + r * 0.1} Q ${cx} ${cy + r * 0.6} ${cx + r * 0.45} ${cy + r * 0.1}" stroke="${ink}" stroke-width="${r * 0.12}" fill="none" stroke-linecap="round"/>`;
  return `<circle cx="${cx - r * 0.38}" cy="${cy - r * 0.25}" r="${r * 0.13}" fill="${ink}"/><circle cx="${cx + r * 0.38}" cy="${cy - r * 0.25}" r="${r * 0.13}" fill="${ink}"/>`
    + `<circle cx="${cx - r * 0.38 + r * 0.05}" cy="${cy - r * 0.3}" r="${r * 0.045}" fill="#fff"/><circle cx="${cx + r * 0.38 + r * 0.05}" cy="${cy - r * 0.3}" r="${r * 0.045}" fill="#fff"/>` + m;
}
function ellipse(cx, cy, rx, ry, fill, op = 1) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}"/>`;
}
function circ(cx, cy, r, fill, extra = '') {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
}

// ---- nature: layered tree (canopy 3 lapis + trunk + shadow + fruit) ----
function treeDraw(o) {
  const c = o.color || '#2e8b57';
  const n = o.count ?? 5;
  const rng = mulberry32(o.seed || 7);
  let apples = '';
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, rr = 18 + rng() * 22;
    apples += circ(Math.cos(a) * rr, -18 + Math.sin(a) * rr * 0.7, 4.5, '#e84c3d');
  }
  return `<rect x="-7" y="-6" width="14" height="52" rx="6" fill="#7a4a21"/>`
    + `<rect x="-7" y="30" width="14" height="10" rx="4" fill="#5d3517"/>`
    + `<ellipse cx="0" cy="-52" rx="46" ry="30" fill="${c}"/>`
    + `<ellipse cx="-30" cy="-30" rx="34" ry="24" fill="${c}"/>`
    + `<ellipse cx="30" cy="-30" rx="34" ry="24" fill="${c}"/>`
    + `<ellipse cx="0" cy="-26" rx="40" ry="24" fill="${c}"/>`
    + `<ellipse cx="-16" cy="-58" rx="24" ry="14" fill="#ffffff" opacity="0.18"/>`
    + `<ellipse cx="14" cy="-34" rx="20" ry="12" fill="#000000" opacity="0.10"/>`
    + apples;
}
function pineDraw(o) {
  const c = o.color || '#1f7a4d';
  const snow = o.variant === 1;
  return `<rect x="-6" y="18" width="12" height="28" rx="4" fill="#6b4423"/>`
    + `<polygon points="0,-78 -42,6 42,6" fill="${c}"/>`
    + `<polygon points="0,-78 -30,-28 30,-28" fill="${c}"/>`
    + `<polygon points="0,-78 -18,-52 18,-52" fill="${snow ? '#ffffff' : c}"/>`
    + `<polygon points="-42,6 0,-78 -8,-40 -20,-8 -30,6" fill="#000000" opacity="0.14"/>`
    + `<path d="M -26 -18 Q 0 -10 26 -18 M -30 2 Q 0 10 30 2" stroke="#0d4d2c" stroke-width="2.5" fill="none"/>`
    + (snow ? `<ellipse cx="0" cy="-72" rx="10" ry="5" fill="#fff"/><ellipse cx="-14" cy="-34" rx="12" ry="4" fill="#fff"/><ellipse cx="16" cy="-6" rx="12" ry="4" fill="#fff"/>` : '');
}
function mountainDraw(o) {
  const c = o.color || '#7d8aa5';
  const flat = o.variant === 1;
  const peak = flat ? '0,-52' : '0,-88';
  return `<polygon points="-62,52 0,-88 62,52" fill="${c}"/>`
    + `<polygon points="0,-88 62,52 20,52" fill="#000000" opacity="0.16"/>`
    + `<polygon points="${peak} -22,-44 0,-30 22,-44" fill="#ffffff"/>`
    + `<path d="M -40 10 L -28 30 L -36 44 M 18 4 L 30 26 L 22 40 M -8 22 L 2 38" stroke="#5d6b84" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-30" cy="52" rx="26" ry="6" fill="#ffffff" opacity="0.5"/>`;
}
function bushDraw(o) {
  const c = o.color || '#3a9e4f';
  const n = o.count ?? 4;
  let berries = '';
  for (let i = 0; i < n; i++) berries += circ(-24 + i * 16, -8 - (i % 2) * 10, 4, '#d6336c');
  return circ(-22, 6, 20, c) + circ(0, -4, 24, c) + circ(22, 6, 20, c)
    + `<ellipse cx="-8" cy="-16" rx="16" ry="8" fill="#fff" opacity="0.16"/>` + berries;
}
function flowerDraw(o) {
  const c = o.color || '#ff6b9d';
  const n = o.count ?? 6;
  let petals = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    petals += `<ellipse cx="${Math.cos(a) * 16}" cy="${-14 + Math.sin(a) * 16}" rx="9" ry="13" fill="${c}" transform="rotate(${a * 180 / Math.PI} ${Math.cos(a) * 16} ${-14 + Math.sin(a) * 16})"/>`;
  }
  const pat = o.pattern === 1 ? `<circle cx="0" cy="-14" r="8" fill="#fff"/><circle cx="-3" cy="-16" r="2" fill="#f2a541"/><circle cx="3" cy="-12" r="2" fill="#f2a541"/>` : '';
  return `<path d="M 0 0 L 0 46" stroke="#2e8b57" stroke-width="6" stroke-linecap="round"/>`
    + `<ellipse cx="-12" cy="26" rx="12" ry="6" fill="#2e8b57" transform="rotate(-30 -12 26)"/>`
    + petals + circ(0, -14, 11, '#f2a541') + pat;
}
function rockDraw(o) {
  return `<ellipse cx="0" cy="26" rx="34" ry="12" fill="#8d99ae"/>`
    + `<path d="M -30 26 Q -34 -6 0 -16 Q 34 -6 30 26 Z" fill="#9aa5b1"/>`
    + `<path d="M -18 8 L -8 18 M 6 -2 L 16 12" stroke="#6c7a89" stroke-width="2.5" fill="none"/>`
    + `<ellipse cx="-8" cy="-10" rx="10" ry="4" fill="#7fb069" opacity="0.8"/>`;
}
function mushroomDraw(o) {
  const c = o.color || '#e84c3d';
  const dots = o.pattern === 1
    ? `<circle cx="-14" cy="-26" r="4" fill="#fff"/><circle cx="10" cy="-32" r="3.5" fill="#fff"/><circle cx="16" cy="-20" r="3" fill="#fff"/>`
    : `<ellipse cx="-14" cy="-26" rx="6" ry="3" fill="#fff"/><ellipse cx="10" cy="-30" rx="6" ry="3" fill="#fff"/>`;
  return `<rect x="-8" y="-8" width="16" height="36" rx="7" fill="#f6ead2"/>`
    + `<path d="M -38 -6 Q 0 -52 38 -6 Q 20 2 0 2 Q -20 2 -38 -6 Z" fill="${c}"/>` + dots;
}
export const NATURE = {
  tree: { r: 52, caps: [...UNIVERSAL, 'warna', 'jumlah', 'pola'], draw: treeDraw },
  pine: { r: 50, caps: [...UNIVERSAL, 'warna', 'bentuk'], draw: pineDraw },
  mountain: { r: 56, caps: [...UNIVERSAL, 'warna', 'bentuk'], draw: mountainDraw },
  bush: { r: 40, caps: [...UNIVERSAL, 'warna', 'jumlah'], draw: bushDraw },
  flower: { r: 40, caps: [...UNIVERSAL, 'warna', 'jumlah', 'pola'], draw: flowerDraw },
  rock: { r: 36, caps: [...UNIVERSAL, 'warna'], draw: rockDraw },
  mushroom: { r: 38, caps: [...UNIVERSAL, 'warna', 'pola'], draw: mushroomDraw },
};

// ---- beach ----
// Palm redrawn (round 2): fronds LONG (78-88px) and wide-spreading, thick
// 7px drooping spines whose tips fall BELOW the crown, leaflets long (24px)
// and thick (4px) on both sides so the silhouette reads as a palm — wide
// canopy, thin curved trunk — even at small slot scales, never a pine.
function palmDraw(o) {
  const c = o.color || '#2f9e5f';
  const dark = '#1e7a45';
  let fronds = '';
  const dirs = [-82, -58, -34, -12, 12, 34, 58, 82];
  for (const deg of dirs) {
    const a = (deg - 90) * Math.PI / 180;
    const len = 78 + ((Math.abs(deg) % 3) * 4);
    const ex = Math.cos(a) * len, ey = Math.sin(a) * len * 0.42 + 36; // tip droops below crown
    const mx = Math.cos(a) * len * 0.55, my = Math.sin(a) * len * 0.42 - 10;
    // thick drooping spine
    fronds += `<path d="M 0 -58 Q ${mx} ${my} ${ex} ${ey}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    // leaflets: long and thick on both sides, shortening toward the tip
    for (let t = 0.2; t <= 0.95; t += 0.15) {
      const bx = ex * t, by = -58 + (ey + 58) * t;
      const ll = 24 * (1 - t * 0.5);
      const nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2);
      fronds += `<path d="M ${bx} ${by} L ${bx + nx * ll} ${by + ny * ll + 5}" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`;
      fronds += `<path d="M ${bx} ${by} L ${bx - nx * ll} ${by - ny * ll + 5}" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`;
    }
  }
  return `<path d="M -7 46 Q -13 -10 -2 -56 Q 4 -58 6 -52 Q 2 -8 10 46 Z" fill="#8a5a2b"/>`
    + `<path d="M -4 30 Q 0 0 2 -40 M -5 8 Q 0 -14 3 -30" stroke="#6b4423" stroke-width="2.5" fill="none"/>`
    + fronds
    + circ(-9, -50, 7.5, '#6b4423') + circ(8, -46, 7.5, '#6b4423') + circ(0, -59, 7.5, '#6b4423');
}
function umbrellaDraw(o) {
  const c = o.color || '#ff5d5d';
  const c2 = o.color2 || '#ffd166';
  const stripe = o.pattern === 1;
  let panels = '';
  const cols = stripe ? [c, c2, c, c2, c, c2] : [c, c, c, c, c, c];
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    panels += `<path d="M 0 -58 L ${Math.cos(a0) * 58} ${-58 + Math.sin(a0) * 58 * 0.62} A 58 36 0 0 0 ${Math.cos(a1) * 58} ${-58 + Math.sin(a1) * 58 * 0.62} Z" fill="${cols[i]}"/>`;
  }
  return `<rect x="-2.5" y="-58" width="5" height="112" rx="2.5" fill="#8a6d3b"/>`
    + panels
    + `<path d="M -58 -36 Q 0 -14 58 -36" stroke="#000" opacity="0.12" stroke-width="3" fill="none"/>`
    + circ(0, -58, 5, '#ffd166');
}
function sandcastleDraw(o) {
  const c = o.color || '#f2cf8f';
  const tall = o.variant === 1;
  return `<ellipse cx="0" cy="34" rx="46" ry="10" fill="#e0b96f"/>`
    + `<rect x="-34" y="-6" width="68" height="42" rx="6" fill="${c}"/>`
    + `<rect x="-24" y="${tall ? -58 : -34}" width="16" height="${tall ? 54 : 30}" rx="4" fill="${c}"/>`
    + `<rect x="8" y="${tall ? -48 : -30}" width="16" height="${tall ? 44 : 26}" rx="4" fill="${c}"/>`
    + `<polygon points="-16,${tall ? -58 : -34} -8,${tall ? -72 : -48} 0,${tall ? -58 : -34}" fill="#ff5d5d"/>`
    + `<polygon points="16,${tall ? -48 : -30} 24,${tall ? -62 : -44} 32,${tall ? -48 : -30}" fill="#4a90d9"/>`
    + `<path d="M -34 8 L 34 8 M -34 22 L 34 22" stroke="#d9a95c" stroke-width="2.5"/>`
    + `<circle cx="-20" cy="-20" r="3" fill="#8a5a2b"/><circle cx="20" cy="-16" r="3" fill="#8a5a2b"/>`;
}
function boatDraw(o) {
  const c = o.color || '#ffffff';
  return `<path d="M -46 18 L 46 18 L 34 44 L -34 44 Z" fill="#b5533c"/>`
    + `<path d="M -46 18 L 46 18 L 40 30 L -40 30 Z" fill="#d96a4a"/>`
    + `<rect x="-3" y="-66" width="5" height="86" fill="#6b4423"/>`
    + `<polygon points="2,-64 2,-6 44,-6" fill="${c}"/>`
    + `<polygon points="-2,-58 -2,-6 -38,-6" fill="${o.color2 || '#ff8c42'}"/>`
    + `<polygon points="2,-66 12,-60 2,-54" fill="#e84c3d"/>`;
}
function whaleDraw(o) {
  const c = o.color || '#5b7fa6';
  return `<path d="M -52 6 Q -52 -26 0 -30 Q 52 -26 52 6 Q 40 26 0 26 Q -40 26 -52 6 Z" fill="${c}"/>`
    + `<path d="M 40 -8 L 62 -26 L 56 -2 L 64 8 Z" fill="${c}"/>`
    + `<path d="M -46 -14 Q -58 -34 -40 -38 Q -34 -22 -46 -14" fill="${c}"/>`
    + `<ellipse cx="0" cy="12" rx="34" ry="12" fill="#dce9f5" opacity="0.85"/>`
    + circ(34, -12, 4, '#26221f') + circ(34, -12, 1.5, '#fff')
    + `<path d="M -6 -30 Q -2 -44 2 -30 M 8 -30 Q 12 -46 16 -30" stroke="#bfe3f2" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function crabDraw(o) {
  const c = o.color || '#ff6b4a';
  return `<ellipse cx="-24" cy="18" rx="10" ry="7" fill="${c}"/><ellipse cx="24" cy="18" rx="10" ry="7" fill="${c}"/>`
    + `<ellipse cx="0" cy="6" rx="30" ry="20" fill="${c}"/>`
    + `<path d="M -30 -8 L -44 -26 M -18 -12 L -26 -30 M 18 -12 L 26 -30 M 30 -8 L 44 -26" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`
    + circ(-34, -26, 7, '#e84c3d') + circ(34, -26, 7, '#e84c3d')
    + circ(-10, -2, 3.5, '#26221f') + circ(10, -2, 3.5, '#26221f')
    + `<path d="M -8 8 Q 0 13 8 8" stroke="#7a2410" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}
function bucketDraw(o) {
  const c = o.color || '#e84c3d';
  return `<path d="M -26 -18 L 26 -18 L 20 34 L -20 34 Z" fill="${c}"/>`
    + `<path d="M -26 -18 Q 0 -40 26 -18" stroke="#8a6d3b" stroke-width="4" fill="none"/>`
    + `<rect x="-28" y="-24" width="56" height="8" rx="4" fill="#c93a2c"/>`
    + `<path d="M -20 34 L 20 34 L 16 44 L -16 44 Z" fill="#f2cf8f"/>`
    + `<rect x="-6" y="-44" width="5" height="22" fill="#8a6d3b"/><rect x="8" y="-40" width="5" height="18" fill="#4a90d9"/>`;
}
function shellDraw(o) {
  const c = o.color || '#ffb3c7';
  return `<path d="M -30 18 Q -34 -22 0 -30 Q 34 -22 30 18 Q 0 28 -30 18 Z" fill="${c}"/>`
    + `<path d="M -20 14 Q -22 -14 0 -26 M 0 20 Q 0 -14 0 -28 M 20 14 Q 22 -14 0 -26" stroke="#e88aa5" stroke-width="2.5" fill="none"/>`;
}
function starfishDraw(o) {
  const c = o.color || '#ff9f43';
  return `<path d="M 0 -34 L 9 -10 L 34 -8 L 15 7 L 21 32 L 0 19 L -21 32 L -15 7 L -34 -8 L -9 -10 Z" fill="${c}"/>`
    + `<circle cx="0" cy="0" r="3" fill="#e67e22"/><circle cx="-12" cy="-6" r="2.5" fill="#e67e22"/><circle cx="12" cy="-6" r="2.5" fill="#e67e22"/><circle cx="0" cy="12" r="2.5" fill="#e67e22"/>`;
}
function beachballDraw(o) {
  const c = o.color || '#ff5d5d';
  const dots = o.pattern === 1;
  return circ(0, 0, 34, '#fff')
    + `<path d="M 0 -34 A 34 34 0 0 1 34 0 L 0 0 Z" fill="${c}"/>`
    + `<path d="M 0 -34 A 34 34 0 0 0 -34 0 L 0 0 Z" fill="#4a90d9"/>`
    + `<path d="M -34 0 A 34 34 0 0 0 0 34 L 0 0 Z" fill="#ffd166"/>`
    + (dots ? circ(0, 0, 8, '#26221f') : circ(0, 0, 8, '#fff'));
}
function islandDraw(o) {
  return `<ellipse cx="0" cy="22" rx="52" ry="12" fill="#f2cf8f"/>`
    + `<ellipse cx="0" cy="26" rx="52" ry="7" fill="#e0b96f"/>`
    + `<path d="M -4 18 Q -8 -8 0 -26 Q 6 -8 4 18 Z" fill="#8a5a2b"/>`
    + `<path d="M 0 -26 Q -26 -30 -34 -8 Q -16 -12 -6 -16 M 0 -26 Q 26 -32 34 -10 Q 16 -12 6 -16" stroke="#2f9e5f" stroke-width="6" fill="none" stroke-linecap="round"/>`;
}
export const BEACH = {
  palm: { r: 58, caps: [...UNIVERSAL, 'warna'], draw: palmDraw },
  umbrella: { r: 54, caps: [...UNIVERSAL, 'warna', 'pola'], draw: umbrellaDraw },
  sandcastle: { r: 52, caps: [...UNIVERSAL, 'warna', 'bentuk'], draw: sandcastleDraw },
  boat: { r: 54, caps: [...UNIVERSAL, 'warna'], draw: boatDraw },
  whale: { r: 54, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: whaleDraw },
  crab: { r: 44, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: crabDraw },
  bucket: { r: 42, caps: [...UNIVERSAL, 'warna'], draw: bucketDraw },
  shell: { r: 34, caps: [...UNIVERSAL, 'warna'], draw: shellDraw },
  starfish: { r: 36, caps: [...UNIVERSAL, 'warna'], draw: starfishDraw },
  beachball: { r: 38, caps: [...UNIVERSAL, 'warna', 'pola'], draw: beachballDraw },
  island: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: islandDraw },
};

// ---- zoo animals: detailed faces (iris + shine, brows, nostrils, whiskers) ----
function giraffeDraw(o) {
  const c = o.color || '#f2b544';
  const spots = o.pattern === 1
    ? `<circle cx="-8" cy="-34" r="7" fill="#a5672a"/><circle cx="14" cy="-20" r="6" fill="#a5672a"/><circle cx="-14" cy="-8" r="6" fill="#a5672a"/>`
    : `<polygon points="-10,-40 -2,-30 -12,-24" fill="#a5672a"/><polygon points="12,-26 22,-18 12,-12" fill="#a5672a"/><polygon points="-18,-14 -8,-8 -18,-2" fill="#a5672a"/>`;
  return `<path d="M -26 46 L -26 6 Q -26 -8 -18 -14 L -6 -34 L 6 -34 L 16 -12 Q 24 0 24 46 L 12 46 L 12 8 L -14 8 L -14 46 Z" fill="${c}"/>`
    + `<path d="M -6 -34 L -2 -62 L 14 -62 L 18 -34 Z" fill="${c}"/>`
    + `<ellipse cx="6" cy="-66" rx="15" ry="11" fill="${c}"/>`
    + `<circle cx="-2" cy="-76" r="3.5" fill="#a5672a"/><circle cx="12" cy="-76" r="3.5" fill="#a5672a"/>`
    + `<rect x="-4" y="-82" width="4" height="8" fill="#a5672a"/><rect x="10" y="-82" width="4" height="8" fill="#a5672a"/>`
    + `<ellipse cx="-8" cy="-62" rx="5" ry="7" fill="#f7d9a0"/><ellipse cx="19" cy="-62" rx="5" ry="7" fill="#f7d9a0"/>`
    + spots
    + circ(2, -68, 2.6, '#26221f') + circ(11, -68, 2.6, '#26221f')
    + `<path d="M 0 -60 Q 6 -57 12 -60" stroke="#7a4a21" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + `<path d="M 24 20 Q 34 30 30 44" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}
function elephantDraw(o) {
  const c = o.color || '#8d9bb5';
  return `<ellipse cx="-14" cy="8" rx="42" ry="34" fill="${c}"/>`
    + `<ellipse cx="34" cy="-14" rx="24" ry="26" fill="${c}"/>`
    + `<ellipse cx="26" cy="-16" rx="13" ry="16" fill="#aab6cc"/>`
    + `<path d="M 52 -2 Q 62 22 50 40 Q 44 46 44 38 Q 52 24 46 4 Z" fill="${c}"/>`
    + `<path d="M 30 6 Q 22 8 20 2" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + circ(40, -22, 3.5, '#26221f') + circ(40, -22, 1.2, '#fff')
    + `<path d="M 34 -32 Q 40 -36 46 -32" stroke="#5d6b84" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<path d="M -8 34 L -8 46 M 8 36 L 8 46 M 24 32 L 24 46 M -30 28 L -30 46" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`
    + `<path d="M -46 -2 Q -56 6 -48 14" stroke="#e8ecf2" stroke-width="3" fill="none"/>`;
}
function lionDraw(o) {
  const ex = o.expr || 'smile';
  let mane = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    mane += `<circle cx="${Math.cos(a) * 30}" cy="${-6 + Math.sin(a) * 30}" r="13" fill="${i % 2 ? '#c97b1e' : '#e09a2b'}"/>`;
  }
  return mane
    + circ(0, -6, 26, '#f2b544')
    + `<ellipse cx="-8" cy="-26" rx="6" ry="8" fill="#f2b544"/><ellipse cx="8" cy="-26" rx="6" ry="8" fill="#f2b544"/>`
    + `<ellipse cx="-8" cy="-26" rx="3" ry="5" fill="#e88aa5"/><ellipse cx="8" cy="-26" rx="3" ry="5" fill="#e88aa5"/>`
    + circ(-10, -12, 3.4, '#26221f') + circ(10, -12, 3.4, '#26221f')
    + circ(-9, -13, 1.2, '#fff') + circ(11, -13, 1.2, '#fff')
    + `<path d="M -16 -20 Q -10 -23 -4 -20 M 4 -20 Q 10 -23 16 -20" stroke="#7a4a21" stroke-width="2" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="0" rx="8" ry="6" fill="#f7d9a0"/>`
    + `<ellipse cx="0" cy="-2" rx="4" ry="3" fill="#8a5a2b"/>`
    + (ex === 'sad'
      ? `<path d="M -8 12 Q 0 6 8 12" stroke="#7a4a21" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
      : `<path d="M -8 8 Q 0 14 8 8" stroke="#7a4a21" stroke-width="2.5" fill="none" stroke-linecap="round"/>`)
    + `<path d="M -14 2 L -26 -2 M -14 6 L -26 6 M 14 2 L 26 -2 M 14 6 L 26 6" stroke="#7a4a21" stroke-width="1.8" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="44" rx="30" ry="10" fill="#f2b544"/>`;
}
function zebraDraw(o) {
  const c = '#f5f2ea';
  let stripes = '';
  for (let i = 0; i < 5; i++) stripes += `<path d="M ${-28 + i * 14} -20 L ${-20 + i * 14} 34" stroke="#26221f" stroke-width="5" stroke-linecap="round"/>`;
  return `<ellipse cx="0" cy="14" rx="40" ry="28" fill="${c}"/>` + stripes
    + `<ellipse cx="36" cy="-22" rx="16" ry="20" fill="${c}"/>`
    + `<path d="M 28 -38 L 30 -30 M 40 -40 L 42 -32" stroke="#26221f" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M 28 -36 L 36 -44 L 42 -36" stroke="#26221f" stroke-width="4" fill="none"/>`
    + `<ellipse cx="24" cy="-36" rx="4" ry="6" fill="#26221f"/><ellipse cx="40" cy="-38" rx="4" ry="6" fill="#26221f"/>`
    + circ(42, -26, 3.2, '#26221f') + circ(42, -26, 1.1, '#fff')
    + `<ellipse cx="48" cy="-8" rx="7" ry="5" fill="#d8d2c2"/>`
    + `<path d="M -10 38 L -10 48 M 10 38 L 10 48 M -30 34 L -30 48 M 30 34 L 30 48" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`;
}
function pandaDraw(o) {
  return `<ellipse cx="0" cy="10" rx="38" ry="32" fill="#f5f2ea"/>`
    + circ(-16, -34, 12, '#26221f') + circ(16, -34, 12, '#26221f')
    + circ(0, -22, 30, '#f5f2ea')
    + `<ellipse cx="-12" cy="-24" rx="8" ry="10" fill="#26221f"/><ellipse cx="12" cy="-24" rx="8" ry="10" fill="#26221f"/>`
    + circ(-12, -24, 3.4, '#26221f') + circ(12, -24, 3.4, '#26221f')
    + circ(-11, -25, 1.2, '#fff') + circ(13, -25, 1.2, '#fff')
    + `<ellipse cx="0" cy="-12" rx="5" ry="4" fill="#26221f"/>`
    + `<path d="M -6 -4 Q 0 0 6 -4" stroke="#26221f" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-26" cy="14" rx="10" ry="14" fill="#26221f"/><ellipse cx="26" cy="14" rx="10" ry="14" fill="#26221f"/>`;
}
function monkeyDraw(o) {
  const c = o.color || '#a5672a';
  return `<ellipse cx="0" cy="8" rx="34" ry="30" fill="${c}"/>`
    + circ(0, -24, 28, '#c98d4b')
    + `<ellipse cx="-20" cy="-24" rx="8" ry="10" fill="#c98d4b"/><ellipse cx="20" cy="-24" rx="8" ry="10" fill="#c98d4b"/>`
    + `<ellipse cx="-20" cy="-24" rx="4" ry="6" fill="#f7d9a0"/><ellipse cx="20" cy="-24" rx="4" ry="6" fill="#f7d9a0"/>`
    + `<ellipse cx="0" cy="-16" rx="16" ry="12" fill="#f7d9a0"/>`
    + circ(-9, -28, 3.4, '#26221f') + circ(9, -28, 3.4, '#26221f')
    + `<ellipse cx="0" cy="-14" rx="3.5" ry="2.8" fill="#8a5a2b"/>`
    + `<path d="M -7 -6 Q 0 -2 7 -6" stroke="#7a4a21" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<path d="M 30 24 Q 44 30 40 44" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
}
function flamingoDraw(o) {
  const c = o.color || '#ff8fb3';
  return `<path d="M -6 10 Q -10 -26 2 -34" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="16" rx="24" ry="18" fill="${c}"/>`
    + `<path d="M -2 6 Q -14 -6 -26 2 Q -12 8 -4 12 Z" fill="${c}"/>`
    + circ(6, -38, 10, c)
    + `<path d="M 12 -36 L 26 -30 L 12 -28 Z" fill="#f2a541"/>`
    + circ(4, -40, 2.6, '#26221f')
    + `<path d="M -4 32 L -4 48 M 6 32 L 6 48" stroke="#f2a541" stroke-width="4" stroke-linecap="round"/>`;
}
function fenceDraw(o) {
  let bars = '';
  for (let i = -2; i <= 2; i++) bars += `<rect x="${i * 18 - 4}" y="-30" width="8" height="64" rx="3" fill="#b07a3e"/>`;
  return `<rect x="-52" y="-12" width="104" height="8" rx="4" fill="#b07a3e"/><rect x="-52" y="12" width="104" height="8" rx="4" fill="#8a5a2b"/>` + bars;
}
function catDraw(o) {
  const c = o.color || '#f2a541';
  return `<ellipse cx="0" cy="16" rx="30" ry="22" fill="${c}"/>`
    + circ(0, -18, 24, c)
    + `<polygon points="-18,-32 -22,-52 -6,-38" fill="${c}"/><polygon points="18,-32 22,-52 6,-38" fill="${c}"/>`
    + `<polygon points="-18,-36 -20,-46 -10,-38" fill="#e88aa5"/><polygon points="18,-36 20,-46 10,-38" fill="#e88aa5"/>`
    + face(0, -18, 20, o.expr || 'smile')
    + `<path d="M 28 6 Q 44 -4 40 14" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + `<path d="M -16 -8 L -28 -10 M 16 -8 L 28 -10" stroke="#7a4a21" stroke-width="1.8" stroke-linecap="round"/>`;
}
// ---- garden ----
function fountainDraw(o) {
  return `<ellipse cx="0" cy="30" rx="48" ry="12" fill="#bfe3f2"/>`
    + `<ellipse cx="0" cy="28" rx="38" ry="8" fill="#7cc3e8"/>`
    + `<rect x="-8" y="-20" width="16" height="52" rx="6" fill="#9aa5b1"/>`
    + `<ellipse cx="0" cy="-22" rx="26" ry="8" fill="#bfe3f2"/>`
    + `<path d="M 0 -22 Q -6 -40 0 -52 Q 6 -40 0 -22" fill="#7cc3e8"/>`
    + `<path d="M -18 -14 Q -30 -4 -24 8 M 18 -14 Q 30 -4 24 8" stroke="#bfe3f2" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}
function benchDraw(o) {
  const c = o.color || '#8a5a2b';
  return `<rect x="-46" y="-6" width="92" height="9" rx="4" fill="${c}"/><rect x="-46" y="8" width="92" height="9" rx="4" fill="${c}"/>`
    + `<rect x="-46" y="-34" width="92" height="8" rx="4" fill="${c}"/>`
    + `<rect x="-40" y="-28" width="7" height="66" fill="#6b4423"/><rect x="33" y="-28" width="7" height="66" fill="#6b4423"/>`
    + `<rect x="-40" y="34" width="7" height="10" fill="#4a3421"/><rect x="33" y="34" width="7" height="10" fill="#4a3421"/>`;
}
function birdhouseDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-5" y="6" width="10" height="40" fill="#8a5a2b"/>`
    + `<rect x="-26" y="-34" width="52" height="42" rx="4" fill="${c}"/>`
    + `<polygon points="-32,-32 0,-56 32,-32" fill="#7a4a21"/>`
    + circ(0, -14, 9, '#4a3421') + circ(0, -14, 4, '#26221f')
    + `<circle cx="-18" cy="-4" r="3" fill="#ffd166"/><circle cx="18" cy="-4" r="3" fill="#ffd166"/>`;
}
function butterflyDraw(o) {
  const c = o.color || '#b678e8';
  const dots = o.pattern === 1 ? `<circle cx="-14" cy="-14" r="4" fill="#fff"/><circle cx="14" cy="10" r="4" fill="#fff"/>` : `<circle cx="-14" cy="-14" r="4" fill="#ffd166"/><circle cx="14" cy="10" r="4" fill="#ffd166"/>`;
  return `<ellipse cx="-16" cy="-12" rx="14" ry="18" fill="${c}" transform="rotate(-24 -16 -12)"/>`
    + `<ellipse cx="16" cy="-12" rx="14" ry="18" fill="${c}" transform="rotate(24 16 -12)"/>`
    + `<ellipse cx="-14" cy="14" rx="11" ry="13" fill="${c}" transform="rotate(18 -14 14)"/>`
    + `<ellipse cx="14" cy="14" rx="11" ry="13" fill="${c}" transform="rotate(-18 14 14)"/>`
    + dots
    + `<ellipse cx="0" cy="0" rx="5" ry="18" fill="#4a3421"/>`
    + `<path d="M -3 -16 Q -8 -28 -14 -30 M 3 -16 Q 8 -28 14 -30" stroke="#4a3421" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}
function beeDraw(o) {
  return `<ellipse cx="0" cy="0" rx="20" ry="14" fill="#f2c531"/>`
    + `<path d="M -6 -13 L -6 13 M 6 -13 L 6 13" stroke="#26221f" stroke-width="5"/>`
    + `<ellipse cx="-12" cy="-14" rx="10" ry="6" fill="#fff" opacity="0.75" transform="rotate(-30 -12 -14)"/>`
    + `<ellipse cx="10" cy="-14" rx="10" ry="6" fill="#fff" opacity="0.75" transform="rotate(30 10 -14)"/>`
    + circ(14, -3, 2.6, '#26221f');
}
function kiteDraw(o) {
  const c = o.color || '#ff5d5d';
  return `<polygon points="0,-36 26,0 0,36 -26,0" fill="${c}"/>`
    + `<polygon points="0,-36 0,36 26,0" fill="${o.color2 || '#ffd166'}" opacity="0.85"/>`
    + `<path d="M -26 0 L 26 0 M 0 -36 L 0 36" stroke="#fff" stroke-width="2.5"/>`
    + `<path d="M 0 36 Q -6 48 2 56 Q -4 62 0 70" stroke="#8a6d3b" stroke-width="2.5" fill="none"/>`
    + `<polygon points="2,52 -4,58 8,58" fill="#4a90d9"/><polygon points="0,66 -6,72 6,72" fill="#ff5d5d"/>`;
}
function wateringCanDraw(o) {
  const c = o.color || '#4a90d9';
  return `<path d="M -20 -14 L 20 -14 L 16 34 L -16 34 Z" fill="${c}"/>`
    + `<path d="M 20 -6 L 40 -22" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`
    + `<circle cx="42" cy="-24" r="7" fill="#7cc3e8"/>`
    + `<path d="M -20 -6 Q -34 4 -28 18" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + `<path d="M 44 -16 L 48 -6 M 50 -20 L 54 -10" stroke="#bfe3f2" stroke-width="2.5" stroke-linecap="round"/>`;
}
export const ZOO = {
  giraffe: { r: 56, caps: [...UNIVERSAL, 'warna', 'pola', 'ekspresi'], draw: giraffeDraw },
  elephant: { r: 52, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: elephantDraw },
  lion: { r: 52, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: lionDraw },
  zebra: { r: 52, caps: [...UNIVERSAL, 'warna'], draw: zebraDraw },
  panda: { r: 48, caps: [...UNIVERSAL, 'ekspresi'], draw: pandaDraw },
  monkey: { r: 50, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: monkeyDraw },
  flamingo: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: flamingoDraw },
  fence: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: fenceDraw },
  cat: { r: 44, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: catDraw },
};
export const GARDEN = {
  fountain: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: fountainDraw },
  bench: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: benchDraw },
  birdhouse: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: birdhouseDraw },
  butterfly: { r: 38, caps: [...UNIVERSAL, 'warna', 'pola'], draw: butterflyDraw },
  bee: { r: 34, caps: [...UNIVERSAL], draw: beeDraw },
  kite: { r: 46, caps: [...UNIVERSAL, 'warna', 'pola'], draw: kiteDraw },
  wateringCan: { r: 42, caps: [...UNIVERSAL, 'warna'], draw: wateringCanDraw },
};

// ---- rainforest ----
function parrotDraw(o) {
  const c = o.color || '#e84c3d';
  return `<ellipse cx="0" cy="6" rx="20" ry="26" fill="${c}"/>`
    + `<ellipse cx="0" cy="14" rx="12" ry="16" fill="#ffd166"/>`
    + circ(0, -22, 16, '#2e8b57')
    + `<path d="M 14 -24 L 28 -18 L 14 -12 Z" fill="#f2a541"/>`
    + circ(4, -26, 3, '#26221f') + circ(4, -26, 1.1, '#fff')
    + `<path d="M -6 -38 Q 0 -48 8 -38" stroke="#2e8b57" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<path d="M -14 26 Q -20 42 -12 48 M -2 30 Q -4 44 4 50" stroke="#2e8b57" stroke-width="5" fill="none" stroke-linecap="round"/>`;
}
function waterfallDraw(o) {
  return `<path d="M -40 -40 L 40 -40 L 34 40 L -34 40 Z" fill="#7a6a55"/>`
    + `<path d="M -40 -40 L 40 -40 L 36 -18 L -36 -18 Z" fill="#8d9e6a"/>`
    + `<path d="M -22 -16 L -18 34 L -8 34 L -12 -16 Z M 2 -16 L 6 34 L 16 34 L 12 -16 Z" fill="#bfe3f2"/>`
    + `<ellipse cx="0" cy="38" rx="34" ry="7" fill="#bfe3f2"/>`
    + `<path d="M -30 -28 Q 0 -34 30 -28" stroke="#5d6b84" stroke-width="2.5" fill="none"/>`;
}
function fernDraw(o) {
  const c = o.color || '#2e8b57';
  let leaves = '';
  for (let i = -3; i <= 3; i++) leaves += `<path d="M 0 30 Q ${i * 14} -20 ${i * 20} -38" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return leaves + `<path d="M 0 30 Q 0 -10 0 -46" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}
function frogDraw(o) {
  const c = o.color || '#3a9e4f';
  return `<ellipse cx="0" cy="12" rx="34" ry="22" fill="${c}"/>`
    + circ(-16, -14, 12, c) + circ(16, -14, 12, c)
    + circ(-16, -16, 5, '#fff') + circ(16, -16, 5, '#fff')
    + circ(-16, -16, 2.6, '#26221f') + circ(16, -16, 2.6, '#26221f')
    + `<path d="M -14 8 Q 0 18 14 8" stroke="#1e5c2e" stroke-width="3" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-28" cy="26" rx="12" ry="7" fill="${c}"/><ellipse cx="28" cy="26" rx="12" ry="7" fill="${c}"/>`;
}
function orchidDraw(o) {
  const c = o.color || '#c678e8';
  return `<path d="M 0 40 L 0 -6" stroke="#2e8b57" stroke-width="5" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="-22" rx="12" ry="16" fill="${c}"/><ellipse cx="-16" cy="-12" rx="12" ry="9" fill="${c}" transform="rotate(-30 -16 -12)"/><ellipse cx="16" cy="-12" rx="12" ry="9" fill="${c}" transform="rotate(30 16 -12)"/>`
    + `<ellipse cx="0" cy="-8" rx="8" ry="10" fill="#ffd166"/>`
    + `<ellipse cx="-14" cy="20" rx="12" ry="6" fill="#2e8b57" transform="rotate(-28 -14 20)"/>`;
}
function vineDraw(o) {
  const c = o.color || '#3a9e4f';
  return `<path d="M -20 -46 Q -30 0 -14 44 M 4 -46 Q 14 0 0 44 M 26 -40 Q 34 4 22 40" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-24" cy="-20" rx="10" ry="6" fill="${c}" transform="rotate(-40 -24 -20)"/><ellipse cx="8" cy="6" rx="10" ry="6" fill="${c}" transform="rotate(30 8 6)"/><ellipse cx="28" cy="-14" rx="10" ry="6" fill="${c}" transform="rotate(-25 28 -14)"/>`;
}
// ---- mountain ----
function cabinDraw(o) {
  const c = o.color || '#a5672a';
  const roof = o.variant === 1;
  return `<rect x="-36" y="-8" width="72" height="44" rx="4" fill="${c}"/>`
    + (roof
      ? `<path d="M -42 -8 L 0 -44 L 42 -8 Z" fill="#e84c3d"/>`
      : `<polygon points="-44,-8 44,-8 36,-30 -36,-30" fill="#e84c3d"/>`)
    + `<rect x="-10" y="12" width="20" height="24" rx="3" fill="#5d3517"/>`
    + `<rect x="-28" y="2" width="14" height="14" fill="#ffe9a8"/><rect x="14" y="2" width="14" height="14" fill="#ffe9a8"/>`
    + `<path d="M -28 9 L -14 9 M 14 9 L 28 9" stroke="#8a6d3b" stroke-width="2"/>`
    + `<path d="M 26 -30 L 26 -44" stroke="#6b4423" stroke-width="6"/>`;
}
function snowmanDraw(o) {
  const ex = o.expr || 'smile';
  return circ(0, 26, 26, '#f5f7fa') + circ(0, -8, 19, '#f5f7fa') + circ(0, -34, 14, '#f5f7fa')
    + `<path d="M -20 -46 L 20 -46 L 16 -56 L -16 -56 Z" fill="#26221f"/><rect x="-24" y="-48" width="48" height="6" rx="3" fill="#26221f"/>`
    + circ(-5, -36, 2.4, '#26221f') + circ(5, -36, 2.4, '#26221f')
    + `<path d="M 0 -32 L 14 -30 L 0 -28 Z" fill="#ff8c42"/>`
    + (ex === 'sad' ? `<path d="M -6 -22 Q 0 -26 6 -22" stroke="#26221f" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<path d="M -6 -24 Q 0 -20 6 -24" stroke="#26221f" stroke-width="2" fill="none" stroke-linecap="round"/>`)
    + `<path d="M -14 -6 Q 0 -2 14 -6 M -12 14 Q 0 18 12 14" stroke="#26221f" stroke-width="2" fill="none"/>`
    + `<circle cx="-8" cy="2" r="2.5" fill="#26221f"/><circle cx="8" cy="2" r="2.5" fill="#26221f"/><circle cx="0" cy="12" r="2.5" fill="#26221f"/>`
    + `<path d="M -18 -4 L -34 -14 M 18 -4 L 34 -14" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/>`;
}
function sledDraw(o) {
  const c = o.color || '#e84c3d';
  return `<path d="M -40 18 Q -46 34 -30 34 L 34 34 Q 44 34 40 22 L 36 12 Z" fill="${c}"/>`
    + `<path d="M -40 18 L 40 22" stroke="#c93a2c" stroke-width="4"/>`
    + `<rect x="-30" y="34" width="64" height="5" rx="2.5" fill="#8a5a2b"/>`
    + `<path d="M 30 12 Q 34 2 26 -4" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}
function eagleDraw(o) {
  return `<ellipse cx="0" cy="0" rx="26" ry="16" fill="#6b4423"/>`
    + `<path d="M -22 -2 Q -48 -22 -52 -6 Q -34 2 -22 6 Z" fill="#8a5a2b"/>`
    + `<path d="M 22 -2 Q 48 -22 52 -6 Q 34 2 22 6 Z" fill="#8a5a2b"/>`
    + circ(18, -10, 11, '#f5f2ea')
    + `<path d="M 26 -12 L 36 -8 L 26 -4 Z" fill="#f2a541"/>`
    + circ(20, -12, 2.6, '#26221f')
    + `<path d="M -8 8 Q 0 14 8 8" stroke="#f5f2ea" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function flagDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-3" y="-44" width="5" height="90" fill="#6b4423"/>`
    + `<path d="M 2 -44 L 44 -44 L 36 -30 L 44 -16 L 2 -16 Z" fill="${c}"/>`
    + (o.pattern === 1 ? `<circle cx="22" cy="-30" r="6" fill="#fff"/>` : `<path d="M 10 -36 L 34 -36 M 10 -24 L 34 -24" stroke="#fff" stroke-width="3"/>`);
}
function backpackDraw(o) {
  const c = o.color || '#4a90d9';
  return `<rect x="-22" y="-28" width="44" height="56" rx="14" fill="${c}"/>`
    + `<rect x="-22" y="-6" width="44" height="18" rx="8" fill="${o.color2 || '#ff8c42'}"/>`
    + `<path d="M -12 -28 Q 0 -40 12 -28" stroke="#2c5f8a" stroke-width="6" fill="none"/>`
    + `<rect x="-8" y="2" width="16" height="4" rx="2" fill="#fff"/>`;
}
function foxDraw(o) {
  const c = o.color || '#e8734a';
  return `<ellipse cx="0" cy="14" rx="30" ry="22" fill="${c}"/>`
    + circ(0, -18, 23, c)
    + `<polygon points="-18,-32 -22,-52 -6,-38" fill="${c}"/><polygon points="18,-32 22,-52 6,-38" fill="${c}"/>`
    + `<polygon points="-18,-36 -20,-46 -10,-38" fill="#26221f"/><polygon points="18,-36 20,-46 10,-38" fill="#26221f"/>`
    + `<ellipse cx="0" cy="-6" rx="12" ry="9" fill="#f5f2ea"/>`
    + circ(-9, -22, 3, '#26221f') + circ(9, -22, 3, '#26221f')
    + `<ellipse cx="0" cy="-10" rx="4" ry="3" fill="#26221f"/>`
    + `<path d="M 28 4 Q 44 -6 42 12" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}
// ---- night city (bright, readable on dark) ----
function buildingDraw(o) {
  const c = o.color || '#3a4a6b';
  const lit = o.count ?? 6;
  let wins = '';
  const rng = mulberry32(o.seed || 3);
  for (let i = 0; i < lit; i++) {
    const wx = -26 + (i % 3) * 20, wy = -52 + Math.floor(i / 3) * 22;
    wins += `<rect x="${wx}" y="${wy}" width="12" height="14" fill="${rng() > 0.5 ? '#ffe9a8' : '#ffd166'}"/>`;
  }
  return `<rect x="-36" y="-64" width="72" height="110" fill="${c}"/>`
    + `<rect x="-36" y="-64" width="72" height="8" fill="#2c3a55"/>`
    + `<rect x="-36" y="-64" width="8" height="110" fill="#ffffff" opacity="0.12"/>`
    + wins
    + `<rect x="-6" y="28" width="16" height="18" rx="3" fill="#ffd166"/>`
    + `<ellipse cx="0" cy="-70" rx="6" ry="4" fill="#ff5d5d"/>`;
}
function streetlampDraw(o) {
  return `<rect x="-3" y="-52" width="6" height="98" fill="#2c3a55"/>`
    + `<path d="M 0 -52 Q 18 -56 22 -44" stroke="#2c3a55" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="24" cy="-40" rx="16" ry="12" fill="#ffe9a8" opacity="0.45"/>`
    + circ(24, -40, 8, '#ffe9a8')
    + `<ellipse cx="0" cy="50" rx="14" ry="4" fill="#2c3a55"/>`;
}
function carDraw(o) {
  const c = o.color || '#e84c3d';
  return `<path d="M -44 8 L -40 -10 Q -38 -18 -28 -18 L -18 -32 Q -14 -38 0 -38 L 14 -38 Q 22 -38 28 -30 L 36 -18 Q 44 -16 44 8 Z" fill="${c}"/>`
    + `<path d="M -14 -30 L -6 -30 L -4 -18 L -16 -18 Z" fill="#bfe3f2"/><path d="M 4 -30 L 16 -30 L 22 -18 L 4 -18 Z" fill="#bfe3f2"/>`
    + circ(-24, 12, 10, '#26221f') + circ(24, 12, 10, '#26221f')
    + circ(-24, 12, 4, '#9aa5b1') + circ(24, 12, 4, '#9aa5b1')
    + `<ellipse cx="42" cy="-6" rx="4" ry="6" fill="#ffe9a8"/>`;
}
function taxiDraw(o) {
  return carDraw({ ...o, color: '#f2c531' })
    + `<rect x="-14" y="-44" width="28" height="8" rx="3" fill="#26221f"/>`
    + `<rect x="-12" y="-42" width="24" height="4" fill="#ffe9a8"/>`;
}
function trafficLightDraw(o) {
  return `<rect x="-4" y="-52" width="8" height="98" fill="#2c3a55"/>`
    + `<rect x="-12" y="-52" width="24" height="48" rx="8" fill="#26221f"/>`
    + circ(0, -40, 6, o.variant === 1 ? '#5cb85c' : '#e84c3d')
    + circ(0, -28, 6, '#ffd166' + (o.variant === 1 ? '' : ''))
    + circ(0, -16, 6, o.variant === 1 ? '#e84c3d' : '#5cb85c');
}
function busDraw(o) {
  const c = o.color || '#4a90d9';
  const round = o.variant === 1;
  return `<rect x="-52" y="-28" width="104" height="56" rx="${round ? 22 : 6}" fill="${c}"/>`
    + `<rect x="-44" y="-20" width="18" height="16" fill="#bfe3f2"/><rect x="-20" y="-20" width="18" height="16" fill="#bfe3f2"/><rect x="4" y="-20" width="18" height="16" fill="#bfe3f2"/><rect x="28" y="-20" width="16" height="16" fill="#bfe3f2"/>`
    + `<path d="M -52 6 L 52 6" stroke="#2c5f8a" stroke-width="3"/>`
    + circ(-30, 30, 10, '#26221f') + circ(30, 30, 10, '#26221f')
    + circ(-30, 30, 4, '#9aa5b1') + circ(30, 30, 4, '#9aa5b1');
}
function bicycleDraw(o) {
  const c = o.color || '#e84c3d';
  return circ(-26, 22, 14, 'none', 'stroke="#26221f" stroke-width="4"') + circ(26, 22, 14, 'none', 'stroke="#26221f" stroke-width="4"')
    + `<path d="M -26 22 L -4 -8 L 26 22 M -4 -8 L 14 -8 L 26 22 M -4 -8 L -14 22" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<path d="M -10 -14 L 16 -14" stroke="#26221f" stroke-width="4" stroke-linecap="round"/>`;
}
function shopDraw(o) {
  const c = o.color || '#ff8c42';
  return `<rect x="-40" y="-30" width="80" height="70" fill="#f2e2c4"/>`
    + `<path d="M -44 -30 L 44 -30 L 36 -50 L -36 -50 Z" fill="${c}"/>`
    + `<path d="M -36 -50 L -28 -30 M -12 -50 L -8 -30 M 12 -50 L 8 -30 M 36 -50 L 28 -30" stroke="#fff" stroke-width="4"/>`
    + `<rect x="-30" y="0" width="24" height="18" fill="#bfe3f2"/><rect x="6" y="0" width="24" height="18" fill="#bfe3f2"/>`
    + `<rect x="-8" y="16" width="16" height="24" fill="#8a5a2b"/>`
    + `<rect x="-34" y="-26" width="68" height="10" rx="4" fill="#ffd166"/>`;
}
// ---- space ----
function rocketDraw(o) {
  const c = o.color || '#e8ecf2';
  return `<path d="M 0 -58 Q 22 -30 20 6 L -20 6 Q -22 -30 0 -58 Z" fill="${c}"/>`
    + `<path d="M 0 -58 Q 10 -40 8 -6 L -8 -6 Q -10 -40 0 -58" fill="${o.color2 || '#e84c3d'}" opacity="0.8"/>`
    + `<path d="M -20 0 L -38 22 L -20 14 Z M 20 0 L 38 22 L 20 14 Z" fill="#e84c3d"/>`
    + circ(0, -28, 9, '#7cc3e8') + circ(0, -28, 5, '#bfe3f2')
    + `<path d="M -8 8 L 0 34 L 8 8 Z" fill="#ff8c42"/>`
    + `<path d="M -4 34 L 0 48 L 4 34" stroke="#ffd166" stroke-width="4" fill="none" stroke-linecap="round"/>`;
}
function planetDraw(o) {
  const c = o.color || '#e8734a';
  const ring = o.variant === 1;
  return circ(0, 0, 34, c)
    + `<path d="M -30 -8 Q 0 -2 30 -12 M -32 8 Q 0 14 32 4" stroke="#c95a30" stroke-width="4" fill="none"/>`
    + circ(-12, -12, 5, '#f2a541') + circ(10, 12, 4, '#f2a541')
    + (ring ? `<ellipse cx="0" cy="4" rx="52" ry="12" fill="none" stroke="#ffd166" stroke-width="5" transform="rotate(-18 0 4)"/>` : '');
}
function astronautDraw(o) {
  return `<ellipse cx="0" cy="12" rx="26" ry="30" fill="#e8ecf2"/>`
    + circ(0, -26, 20, '#e8ecf2')
    + circ(0, -26, 14, '#2c3a55')
    + circ(0, -26, 9, '#bfe3f2')
    + `<rect x="-34" y="-2" width="12" height="24" rx="6" fill="#e8ecf2"/><rect x="22" y="-2" width="12" height="24" rx="6" fill="#e8ecf2"/>`
    + `<path d="M -14 40 L -14 52 M 14 40 L 14 52" stroke="#e8ecf2" stroke-width="12" stroke-linecap="round"/>`
    + `<rect x="-12" y="8" width="24" height="14" rx="3" fill="#4a90d9"/>`;
}
function satelliteDraw(o) {
  const c = o.color || '#9aa5b1';
  return `<rect x="-14" y="-12" width="28" height="24" rx="4" fill="${c}"/>`
    + `<rect x="-44" y="-8" width="26" height="16" fill="#4a90d9"/><rect x="18" y="-8" width="26" height="16" fill="#4a90d9"/>`
    + `<path d="M 0 -12 L 0 -30" stroke="${c}" stroke-width="4"/>`
    + circ(0, -34, 5, '#ff5d5d')
    + `<rect x="-8" y="0" width="16" height="6" fill="#ffd166"/>`;
}
function alienDraw(o) {
  const c = o.color || '#7ed957';
  return `<ellipse cx="0" cy="6" rx="30" ry="26" fill="${c}"/>`
    + `<ellipse cx="0" cy="-26" rx="24" ry="22" fill="${c}"/>`
    + `<path d="M -10 -44 L -14 -56 M 10 -44 L 14 -56" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`
    + circ(-10, -56, 4, '#ffd166') + circ(10, -56, 4, '#ffd166')
    + `<ellipse cx="-10" cy="-28" rx="6" ry="8" fill="#26221f" transform="rotate(-18 -10 -28)"/>`
    + `<ellipse cx="10" cy="-28" rx="6" ry="8" fill="#26221f" transform="rotate(18 10 -28)"/>`
    + `<path d="M -6 -8 Q 0 -4 6 -8" stroke="#1e5c2e" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}
function ufoDraw(o) {
  const c = o.color || '#9aa5b1';
  return `<ellipse cx="0" cy="6" rx="44" ry="14" fill="${c}"/>`
    + `<ellipse cx="0" cy="-8" rx="24" ry="16" fill="#bfe3f2" opacity="0.9"/>`
    + circ(-24, 2, 5, '#ffd166') + circ(0, 6, 5, '#ff5d5d') + circ(24, 2, 5, '#5cb85c')
    + `<ellipse cx="0" cy="18" rx="20" ry="6" fill="#ffd166" opacity="0.5"/>`;
}
export const RAINFOREST = {
  parrot: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: parrotDraw },
  waterfall: { r: 52, caps: [...UNIVERSAL, 'warna'], draw: waterfallDraw },
  fern: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: fernDraw },
  frog: { r: 44, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: frogDraw },
  orchid: { r: 40, caps: [...UNIVERSAL, 'warna'], draw: orchidDraw },
  vine: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: vineDraw },
};
export const MOUNTAIN = {
  cabin: { r: 50, caps: [...UNIVERSAL, 'warna', 'bentuk'], draw: cabinDraw },
  snowman: { r: 50, caps: [...UNIVERSAL, 'ekspresi'], draw: snowmanDraw },
  sled: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: sledDraw },
  eagle: { r: 46, caps: [...UNIVERSAL], draw: eagleDraw },
  flag: { r: 46, caps: [...UNIVERSAL, 'warna', 'pola'], draw: flagDraw },
  backpack: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: backpackDraw },
  fox: { r: 46, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: foxDraw },
};
export const CITY = {
  building: { r: 54, caps: [...UNIVERSAL, 'warna', 'jumlah'], draw: buildingDraw },
  streetlamp: { r: 46, caps: [...UNIVERSAL], draw: streetlampDraw },
  car: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: carDraw },
  taxi: { r: 48, caps: [...UNIVERSAL], draw: taxiDraw },
  trafficLight: { r: 46, caps: [...UNIVERSAL, 'bentuk'], draw: trafficLightDraw },
  bus: { r: 52, caps: [...UNIVERSAL, 'warna', 'bentuk'], draw: busDraw },
  bicycle: { r: 42, caps: [...UNIVERSAL, 'warna'], draw: bicycleDraw },
  shop: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: shopDraw },
};
export const SPACE = {
  rocket: { r: 54, caps: [...UNIVERSAL, 'warna'], draw: rocketDraw },
  planet: { r: 50, caps: [...UNIVERSAL, 'warna', 'bentuk'], draw: planetDraw },
  astronaut: { r: 50, caps: [...UNIVERSAL], draw: astronautDraw },
  satellite: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: satelliteDraw },
  alien: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: alienDraw },
  ufo: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: ufoDraw },
};

// ---- underwater ----
function fishDraw(o) {
  const c = o.color || '#ff8c42';
  const dots = o.pattern === 1 ? circ(-6, 0, 5, '#fff') + circ(6, -4, 3, '#fff') : `<path d="M -14 0 L 2 0" stroke="#e8734a" stroke-width="3"/>`;
  return `<ellipse cx="0" cy="0" rx="30" ry="18" fill="${c}"/>`
    + `<polygon points="-28,0 -46,-14 -46,14" fill="${c}"/>`
    + `<path d="M -6 -16 Q 0 -26 8 -14" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + dots + circ(16, -4, 3.5, '#26221f') + circ(16, -4, 1.2, '#fff');
}
function coralDraw(o) {
  const c = o.color || '#ff6b9d';
  return `<path d="M -24 44 Q -30 0 -22 -30 Q -14 -10 -8 4 M -6 44 Q -8 -6 0 -38 Q 8 -8 10 10 M 12 44 Q 16 0 26 -24 Q 30 0 28 44 Z" fill="${c}"/>`
    + circ(-22, -30, 5, '#ffd166') + circ(0, -38, 5, '#ffd166') + circ(26, -24, 5, '#ffd166');
}
function kelpDraw(o) {
  const c = o.color || '#2e8b57';
  return `<path d="M -18 44 Q -30 0 -16 -40 Q -6 -10 -8 44 Z" fill="${c}"/>`
    + `<path d="M 2 44 Q -8 -10 6 -52 Q 16 -12 14 44 Z" fill="${c}"/>`
    + `<path d="M 20 44 Q 12 0 28 -30 Q 34 4 30 44 Z" fill="${c}"/>`;
}
function chestDraw(o) {
  const c = o.color || '#a5672a';
  return `<rect x="-36" y="-6" width="72" height="40" rx="6" fill="${c}"/>`
    + `<path d="M -36 -6 Q -36 -34 0 -34 Q 36 -34 36 -6 Z" fill="#c98d4b"/>`
    + `<rect x="-6" y="-30" width="12" height="60" fill="#ffd166"/>`
    + `<rect x="-10" y="-4" width="20" height="14" rx="3" fill="#ffd166"/>`
    + circ(-24, 14, 5, '#ff5d5d') + circ(24, 14, 5, '#5cb85c') + circ(0, -20, 4, '#bfe3f2');
}
function octopusDraw(o) {
  const c = o.color || '#b678e8';
  let arms = '';
  for (let i = -3; i <= 3; i++) arms += `<path d="M ${i * 10} 14 Q ${i * 13} 34 ${i * 10 + (i % 2 ? 6 : -6)} 48" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  return arms + `<ellipse cx="0" cy="-6" rx="30" ry="26" fill="${c}"/>`
    + circ(-11, -12, 4.5, '#26221f') + circ(11, -12, 4.5, '#26221f')
    + circ(-10, -13, 1.5, '#fff') + circ(12, -13, 1.5, '#fff')
    + `<path d="M -8 2 Q 0 8 8 2" stroke="#5b2a86" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}
function diverDraw(o) {
  const c = o.color || '#ff8c42';
  return `<ellipse cx="0" cy="0" rx="26" ry="30" fill="${c}"/>`
    + circ(0, -32, 18, '#ffd166')
    + `<ellipse cx="0" cy="-32" rx="12" ry="8" fill="#bfe3f2"/>`
    + `<path d="M -30 4 L -48 -12 M 30 4 L 48 -12" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`
    + `<path d="M -12 28 L -20 48 M 12 28 L 20 48" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`
    + `<rect x="-8" y="10" width="16" height="14" rx="3" fill="#4a90d9"/>`;
}
function seahorseDraw(o) {
  const c = o.color || '#f2a541';
  return `<path d="M 10 -40 Q 30 -30 22 -6 Q 16 14 4 22 Q -8 28 -6 40 Q -2 48 6 44" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>`
    + circ(16, -38, 12, c)
    + `<path d="M 24 -44 L 30 -52" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`
    + circ(18, -40, 2.6, '#26221f')
    + `<path d="M -2 -20 L -18 -28 M 2 -8 L -14 -14" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
}
function anchorDraw(o) {
  const c = o.color || '#5d6b84';
  return circ(0, -34, 9, 'none', `stroke="${c}" stroke-width="6"`)
    + `<rect x="-4" y="-26" width="8" height="66" fill="${c}"/>`
    + `<rect x="-18" y="-14" width="36" height="7" rx="3" fill="${c}"/>`
    + `<path d="M -26 18 Q -30 40 -6 40 Q -2 28 -8 20 M 26 18 Q 30 40 6 40 Q 2 28 8 20" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}
// ---- kitchen ----
function potDraw(o) {
  const c = o.color || '#5d6b84';
  return `<ellipse cx="0" cy="-30" rx="34" ry="10" fill="#7d8aa5"/>`
    + `<path d="M -34 -30 L 34 -30 L 28 30 L -28 30 Z" fill="${c}"/>`
    + `<path d="M -34 -22 L -48 -14 M 34 -22 L 48 -14" stroke="#2c3a55" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M -18 -34 Q -12 -48 -4 -34 M 6 -34 Q 12 -50 18 -34" stroke="#bfe3f2" stroke-width="4" fill="none" stroke-linecap="round"/>`
    + `<circle cx="0" cy="-34" r="4" fill="#ffd166"/>`;
}
function teapotDraw(o) {
  const c = o.color || '#e84c3d';
  return `<ellipse cx="0" cy="0" rx="32" ry="26" fill="${c}"/>`
    + `<path d="M -8 -24 Q 0 -34 8 -24 L 6 -16 L -6 -16 Z" fill="#c93a2c"/>`
    + `<path d="M 28 -6 Q 46 -10 44 8" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`
    + `<path d="M -30 -4 Q -46 0 -40 14" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="0" cy="26" rx="20" ry="5" fill="#c93a2c"/>`;
}
function cakeDraw(o) {
  const c = o.color || '#ff8fb3';
  const round = o.variant !== 1;
  const n = o.count ?? 3;
  let candles = '';
  for (let i = 0; i < n; i++) {
    const cx = -18 + i * 18;
    candles += `<rect x="${cx - 2}" y="-46" width="4" height="14" fill="#4a90d9"/><path d="M ${cx} -52 Q ${cx + 3} -58 ${cx} -62" stroke="#f2a541" stroke-width="3" fill="none"/>`;
  }
  return candles
    + (round
      ? `<ellipse cx="0" cy="-32" rx="34" ry="10" fill="${c}"/><path d="M -34 -32 L 34 -32 L 30 28 L -30 28 Z" fill="${c}"/>`
      : `<rect x="-32" y="-32" width="64" height="60" rx="4" fill="${c}"/>`)
    + `<path d="M -34 -24 Q -20 -16 -8 -24 Q 4 -16 16 -24 Q 26 -20 34 -24" stroke="#fff" stroke-width="4" fill="none"/>`
    + circ(-14, 6, 4, '#ffd166') + circ(10, 12, 4, '#5cb85c') + circ(0, -8, 4, '#e84c3d');
}
function fruitBowlDraw(o) {
  const n = o.count ?? 5;
  let fruits = '';
  const cols = ['#e84c3d', '#f2a541', '#5cb85c', '#b678e8', '#ff8c42'];
  for (let i = 0; i < n; i++) fruits += circ(-24 + i * 12, -14 - (i % 2) * 8, 8, cols[i % 5]);
  return fruits
    + `<path d="M -38 -4 Q 0 14 38 -4 L 30 30 Q 0 42 -30 30 Z" fill="#4a90d9"/>`
    + `<path d="M -38 -4 Q 0 14 38 -4" stroke="#2c5f8a" stroke-width="4" fill="none"/>`;
}
function stoveDraw(o) {
  return `<rect x="-36" y="-36" width="72" height="72" rx="6" fill="#5d6b84"/>`
    + circ(-18, -16, 11, '#26221f') + circ(18, -16, 11, '#26221f') + circ(-18, 14, 11, '#26221f') + circ(18, 14, 11, '#26221f')
    + circ(-18, -16, 6, '#7d8aa5') + circ(18, -16, 6, '#7d8aa5') + circ(-18, 14, 6, '#7d8aa5') + circ(18, 14, 6, '#7d8aa5')
    + `<rect x="-30" y="40" width="60" height="8" rx="3" fill="#2c3a55"/>`;
}
function chefHatDraw(o) {
  return `<ellipse cx="0" cy="18" rx="30" ry="10" fill="#f5f2ea"/>`
    + circ(-18, -8, 18, '#f5f2ea') + circ(0, -18, 20, '#f5f2ea') + circ(18, -8, 18, '#f5f2ea')
    + `<path d="M -30 14 L 30 14" stroke="#d8d2c2" stroke-width="3"/>`;
}
function panDraw(o) {
  const c = o.color || '#26221f';
  return circ(0, 0, 30, c)
    + circ(0, 0, 20, '#3a342e')
    + `<rect x="28" y="-4" width="30" height="8" rx="4" fill="#8a6d3b"/>`
    + `<ellipse cx="-8" cy="-8" rx="8" ry="5" fill="#f2a541"/>`
    + `<ellipse cx="8" cy="6" rx="7" ry="4" fill="#e84c3d"/>`;
}
function mugDraw(o) {
  const c = o.color || '#4a90d9';
  const handleRight = o.variant !== 1;
  return `<rect x="-24" y="-22" width="48" height="52" rx="6" fill="${c}"/>`
    + (handleRight ? `<path d="M 24 -10 Q 44 -10 44 4 Q 44 18 24 18" stroke="${c}" stroke-width="7" fill="none"/>` : `<path d="M -24 -10 Q -44 -10 -44 4 Q -44 18 -24 18" stroke="${c}" stroke-width="7" fill="none"/>`)
    + (o.pattern === 1 ? circ(0, 4, 8, '#fff') : `<path d="M -18 0 L 18 0 M -18 12 L 18 12" stroke="#fff" stroke-width="3"/>`)
    + `<path d="M -8 -24 Q -4 -36 2 -24 M 8 -24 Q 12 -38 16 -24" stroke="#bfe3f2" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
function fridgeDraw(o) {
  const c = o.color || '#bfe3f2';
  return `<rect x="-28" y="-52" width="56" height="104" rx="8" fill="${c}"/>`
    + `<path d="M -28 -10 L 28 -10" stroke="#8d99ae" stroke-width="3"/>`
    + `<rect x="14" y="-44" width="5" height="22" rx="2.5" fill="#5d6b84"/><rect x="14" y="0" width="5" height="22" rx="2.5" fill="#5d6b84"/>`
    + `<rect x="-20" y="-40" width="16" height="12" fill="#ffd166"/><rect x="-20" y="-24" width="12" height="10" fill="#ff8fb3"/>`;
}
function cookieJarDraw(o) {
  return `<ellipse cx="0" cy="-26" rx="24" ry="9" fill="#e84c3d"/>`
    + `<rect x="-24" y="-26" width="48" height="52" rx="10" fill="#bfe3f2" opacity="0.9"/>`
    + circ(-10, -4, 9, '#a5672a') + circ(10, 8, 9, '#a5672a') + circ(12, -12, 7, '#a5672a')
    + circ(-10, -4, 2, '#5d3517') + circ(10, 8, 2, '#5d3517');
}
export const SEA = {
  whale: { r: 54, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: whaleDraw },
  fish: { r: 44, caps: [...UNIVERSAL, 'warna', 'pola'], draw: fishDraw },
  coral: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: coralDraw },
  kelp: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: kelpDraw },
  chest: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: chestDraw },
  octopus: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: octopusDraw },
  diver: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: diverDraw },
  seahorse: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: seahorseDraw },
  anchor: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: anchorDraw },
};
export const KITCHEN = {
  pot: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: potDraw },
  teapot: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: teapotDraw },
  cake: { r: 50, caps: [...UNIVERSAL, 'warna', 'bentuk', 'jumlah'], draw: cakeDraw },
  fruitBowl: { r: 46, caps: [...UNIVERSAL, 'jumlah'], draw: fruitBowlDraw },
  stove: { r: 50, caps: [...UNIVERSAL], draw: stoveDraw },
  chefHat: { r: 44, caps: [...UNIVERSAL], draw: chefHatDraw },
  pan: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: panDraw },
  mug: { r: 44, caps: [...UNIVERSAL, 'warna', 'pola', 'bentuk'], draw: mugDraw },
  fridge: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: fridgeDraw },
  cookieJar: { r: 44, caps: [...UNIVERSAL], draw: cookieJarDraw },
};

// ---- market ----
function stallDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-40" y="-10" width="80" height="46" fill="#8a5a2b"/>`
    + `<path d="M -46 -10 L 46 -10 L 38 -34 L -38 -34 Z" fill="${c}"/>`
    + (o.pattern === 1
      ? `<circle cx="-24" cy="-22" r="5" fill="#fff"/><circle cx="0" cy="-22" r="5" fill="#fff"/><circle cx="24" cy="-22" r="5" fill="#fff"/>`
      : `<path d="M -30 -34 L -22 -10 M -6 -34 L -2 -10 M 18 -34 L 14 -10 M 38 -34 L 30 -10" stroke="#fff" stroke-width="4"/>`)
    + circ(-24, -2, 7, '#f2a541') + circ(-8, -2, 7, '#e84c3d') + circ(8, -2, 7, '#5cb85c') + circ(24, -2, 7, '#b678e8')
    + `<rect x="-40" y="20" width="80" height="8" fill="#6b4423"/>`;
}
function fruitPyramidDraw(o) {
  const n = o.count ?? 3;
  let rows = '';
  const cols = ['#f2a541', '#e84c3d', '#5cb85c'];
  for (let r = 0; r < n; r++) {
    for (let i = 0; i <= r; i++) rows += circ(-r * 11 + i * 22, 18 - r * 17, 9, cols[(r + i) % 3]);
  }
  return `<ellipse cx="0" cy="34" rx="40" ry="8" fill="#c98d4b"/>` + rows;
}
function basketDraw(o) {
  const c = o.color || '#c98d4b';
  return `<path d="M -32 -6 L 32 -6 L 26 34 L -26 34 Z" fill="${c}"/>`
    + `<path d="M -32 6 L 32 6 M -30 18 L 30 18" stroke="#a5672a" stroke-width="3"/>`
    + `<path d="M -32 -6 Q 0 -30 32 -6" stroke="#a5672a" stroke-width="5" fill="none"/>`
    + circ(-14, -14, 7, '#e84c3d') + circ(0, -18, 7, '#f2a541') + circ(14, -14, 7, '#5cb85c');
}
function vendorDraw(o) {
  const c = o.color || '#4a90d9';
  return `<ellipse cx="0" cy="30" rx="26" ry="18" fill="${c}"/>`
    + circ(0, -14, 20, '#f7c9a0')
    + `<path d="M -20 -14 Q -20 -34 0 -34 Q 20 -34 20 -14 Q 10 -24 0 -24 Q -10 -24 -20 -14" fill="#5d3517"/>`
    + circ(-7, -14, 2.6, '#26221f') + circ(7, -14, 2.6, '#26221f')
    + `<path d="M -6 -4 Q 0 0 6 -4" stroke="#7a4a21" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<rect x="-26" y="8" width="52" height="8" rx="4" fill="#f2e2c4"/>`;
}
function scaleDraw(o) {
  return `<rect x="-4" y="-40" width="8" height="80" fill="#5d6b84"/>`
    + `<ellipse cx="0" cy="44" rx="22" ry="5" fill="#5d6b84"/>`
    + circ(0, -26, 14, '#f5f2ea') + circ(0, -26, 11, 'none', 'stroke="#5d6b84" stroke-width="2"')
    + `<path d="M 0 -26 L 6 -36" stroke="#e84c3d" stroke-width="2.5"/>`
    + `<ellipse cx="-24" cy="6" rx="18" ry="5" fill="#bfe3f2"/>`
    + circ(-24, -2, 6, '#e84c3d');
}
function breadDraw(o) {
  const c = o.color || '#e8a34c';
  return `<ellipse cx="0" cy="0" rx="36" ry="20" fill="${c}"/>`
    + `<path d="M -18 -14 L -10 4 M 0 -18 L 6 2 M 18 -14 L 12 4" stroke="#c97b1e" stroke-width="3" stroke-linecap="round"/>`
    + `<ellipse cx="-10" cy="-12" rx="12" ry="5" fill="#f7d9a0" opacity="0.7"/>`;
}
function sackDraw(o) {
  const c = o.color || '#d9c9a3';
  return `<path d="M -24 -26 Q -28 10 -20 34 L 20 34 Q 28 10 24 -26 Q 12 -34 0 -30 Q -12 -34 -24 -26 Z" fill="${c}"/>`
    + `<path d="M -24 -26 Q 0 -18 24 -26" stroke="#a5672a" stroke-width="4" fill="none"/>`
    + `<path d="M -12 0 L 12 0 M -10 14 L 10 14" stroke="#a5672a" stroke-width="3"/>`;
}
// ---- station ----
function trainDraw(o) {
  const c = o.color || '#e84c3d';
  const n = o.count ?? 2;
  let cars = '';
  for (let i = 0; i < n; i++) cars += `<rect x="${-52 + i * 36}" y="-18" width="32" height="40" rx="5" fill="${i === 0 ? c : '#4a90d9'}"/><rect x="${-46 + i * 36}" y="-12" width="20" height="12" fill="#bfe3f2"/>`;
  return cars
    + `<path d="M -58 26 L 58 26" stroke="#5d6b84" stroke-width="5"/>`
    + `<path d="M -58 36 L 58 36" stroke="#8d99ae" stroke-width="3"/>`;
}
function clockDraw(o) {
  return circ(0, 0, 30, '#f5f2ea') + circ(0, 0, 26, 'none', 'stroke="#26221f" stroke-width="3"')
    + `<path d="M 0 0 L 0 -18 M 0 0 L 12 6" stroke="#26221f" stroke-width="3.5" stroke-linecap="round"/>`
    + circ(-16, 0, 2, '#26221f') + circ(16, 0, 2, '#26221f') + circ(0, -16, 2, '#26221f') + circ(0, 16, 2, '#26221f');
}
function signDraw(o) {
  const c = o.color || '#4a90d9';
  return `<rect x="-4" y="-6" width="8" height="52" fill="#6b4423"/>`
    + `<rect x="-40" y="-34" width="80" height="30" rx="6" fill="${c}"/>`
    + `<path d="M -30 -26 L -14 -12 L -30 -10" stroke="#fff" stroke-width="3" fill="none"/>`
    + `<circle cx="24" cy="-19" r="7" fill="#ffd166"/>`;
}
function suitcaseDraw(o) {
  const c = o.color || '#b678e8';
  return `<rect x="-30" y="-18" width="60" height="46" rx="8" fill="${c}"/>`
    + `<path d="M -12 -18 Q -12 -30 0 -30 Q 12 -30 12 -18" stroke="#7a4a86" stroke-width="5" fill="none"/>`
    + `<path d="M -30 4 L 30 4" stroke="#7a4a86" stroke-width="3"/>`
    + `<rect x="-4" y="0" width="8" height="10" rx="2" fill="#ffd166"/>`;
}
function lampPostDraw(o) {
  return `<rect x="-3" y="-52" width="6" height="98" fill="#2c3a55"/>`
    + `<path d="M 0 -52 Q 16 -56 20 -46" stroke="#2c3a55" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<rect x="12" y="-46" width="16" height="12" rx="4" fill="#ffe9a8"/>`
    + `<ellipse cx="20" cy="-40" rx="12" ry="8" fill="#ffe9a8" opacity="0.35"/>`;
}
function conductorDraw(o) {
  return `<ellipse cx="0" cy="28" rx="26" ry="18" fill="#2c3a55"/>`
    + circ(0, -14, 20, '#f7c9a0')
    + `<path d="M -20 -16 L 20 -16 L 16 -30 L -16 -30 Z" fill="#2c3a55"/>`
    + `<rect x="-20" y="-20" width="40" height="6" fill="#e84c3d"/>`
    + circ(-7, -14, 2.6, '#26221f') + circ(7, -14, 2.6, '#26221f')
    + `<path d="M -6 -4 Q 0 0 6 -4" stroke="#7a4a21" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}
function pigeonDraw(o) {
  const c = o.color || '#8d99ae';
  return `<ellipse cx="0" cy="6" rx="24" ry="16" fill="${c}"/>`
    + circ(18, -12, 12, c)
    + `<path d="M 28 -14 L 38 -10 L 28 -8 Z" fill="#f2a541"/>`
    + circ(20, -14, 2.6, '#26221f')
    + `<path d="M -6 20 L -6 34 M 6 20 L 6 34" stroke="#e8734a" stroke-width="4" stroke-linecap="round"/>`;
}
function mapDraw(o) {
  return `<rect x="-34" y="-24" width="68" height="48" rx="4" fill="#f2e2c4"/>`
    + `<path d="M -20 -24 L -8 24 M 8 -24 L 20 24" stroke="#b678e8" stroke-width="2.5"/>`
    + `<path d="M -34 0 Q -10 -10 10 2 Q 26 8 34 0" stroke="#4a90d9" stroke-width="3" fill="none"/>`
    + `<path d="M 0 -24 L 0 24" stroke="#e84c3d" stroke-width="2" stroke-dasharray="4 4"/>`
    + `<circle cx="0" cy="0" r="5" fill="#e84c3d"/>`;
}
// ---- library ----
function bookshelfDraw(o) {
  const n = o.count ?? 6;
  const cols = ['#e84c3d', '#4a90d9', '#5cb85c', '#f2a541', '#b678e8', '#ff8fb3'];
  let books = '';
  for (let i = 0; i < n; i++) books += `<rect x="${-30 + i * 10}" y="-30" width="9" height="34" fill="${cols[i % 6]}"/>`;
  let books2 = '';
  for (let i = 0; i < 5; i++) books2 += `<rect x="${-30 + i * 10}" y="14" width="9" height="30" fill="${cols[(i + 2) % 6]}"/>`;
  return `<rect x="-38" y="-38" width="76" height="84" rx="4" fill="#8a5a2b"/>`
    + books + books2
    + `<rect x="-38" y="4" width="76" height="6" fill="#6b4423"/>`
    + `<rect x="-38" y="-38" width="76" height="5" fill="#6b4423"/>`;
}
function bookStackDraw(o) {
  const cols = ['#e84c3d', '#4a90d9', '#5cb85c', '#f2a541'];
  let s = '';
  for (let i = 0; i < 4; i++) s += `<rect x="${-30 + (i % 2) * 6}" y="${18 - i * 13}" width="${56 - (i % 2) * 8}" height="11" rx="3" fill="${cols[i]}"/>`;
  return s + `<path d="M -20 -36 Q 0 -46 22 -36 L 20 -30 Q 0 -38 -18 -30 Z" fill="#f5f2ea"/>`;
}
function globeDraw(o) {
  const oval = o.variant === 1;
  return `<rect x="-3" y="0" width="6" height="44" fill="#8a5a2b"/>`
    + `<ellipse cx="0" cy="46" rx="20" ry="5" fill="#6b4423"/>`
    + `<circle cx="0" cy="-16" r="30" fill="#7cc3e8" ${oval ? 'transform="scale(1.25 0.85) translate(-6 3)"' : ''}/>`
    + `<path d="M -18 -28 Q -4 -34 4 -24 Q -6 -14 -18 -20 Z M -8 2 Q 6 -4 16 6 Q 4 14 -8 10 Z" fill="#5cb85c"/>`;
}
function lampDraw(o) {
  const c = o.color || '#f2a541';
  return `<ellipse cx="0" cy="40" rx="22" ry="6" fill="#8a5a2b"/>`
    + `<rect x="-3" y="-6" width="6" height="46" fill="#6b4423"/>`
    + `<path d="M 0 -34 L 26 -6 L -26 -6 Z" fill="${c}"/>`
    + `<ellipse cx="0" cy="-6" rx="14" ry="4" fill="#ffe9a8"/>`;
}
function chairDraw(o) {
  const c = o.color || '#b678e8';
  return `<rect x="-28" y="-34" width="8" height="66" fill="#8a5a2b"/><rect x="20" y="-34" width="8" height="66" fill="#8a5a2b"/>`
    + `<rect x="-28" y="-34" width="56" height="26" rx="6" fill="${c}"/>`
    + `<rect x="-32" y="0" width="64" height="10" rx="4" fill="${c}"/>`
    + `<rect x="-28" y="32" width="7" height="14" fill="#6b4423"/><rect x="21" y="32" width="7" height="14" fill="#6b4423"/>`;
}
function scrollDraw(o) {
  return `<rect x="-30" y="-22" width="60" height="44" rx="4" fill="#f2e2c4"/>`
    + `<rect x="-36" y="-24" width="8" height="48" rx="4" fill="#8a5a2b"/><rect x="28" y="-24" width="8" height="48" rx="4" fill="#8a5a2b"/>`
    + `<path d="M -22 -10 L 20 -10 M -22 0 L 20 0 M -22 10 L 12 10" stroke="#a5672a" stroke-width="2.5"/>`;
}
function owlDraw(o) {
  const c = o.color || '#8a5a2b';
  return `<ellipse cx="0" cy="4" rx="28" ry="30" fill="${c}"/>`
    + `<polygon points="-20,-20 -26,-38 -10,-26" fill="${c}"/><polygon points="20,-20 26,-38 10,-26" fill="${c}"/>`
    + circ(-10, -8, 9, '#f5f2ea') + circ(10, -8, 9, '#f5f2ea')
    + circ(-10, -8, 4.5, '#26221f') + circ(10, -8, 4.5, '#26221f')
    + circ(-9, -9, 1.5, '#fff') + circ(11, -9, 1.5, '#fff')
    + `<path d="M -4 2 L 0 8 L 4 2 Z" fill="#f2a541"/>`
    + `<ellipse cx="0" cy="18" rx="12" ry="10" fill="#f5f2ea" opacity="0.5"/>`;
}
function plantDraw(o) {
  const c = o.color || '#2e8b57';
  return `<path d="M -22 -6 L 22 -6 L 18 34 L -18 34 Z" fill="#e8734a"/>`
    + `<path d="M 0 0 Q -18 -22 -26 -40 M 0 0 Q 0 -30 4 -46 M 0 0 Q 16 -20 24 -38" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`
    + `<ellipse cx="-26" cy="-40" rx="9" ry="5" fill="${c}" transform="rotate(-40 -26 -40)"/><ellipse cx="4" cy="-46" rx="9" ry="5" fill="${c}"/><ellipse cx="24" cy="-38" rx="9" ry="5" fill="${c}" transform="rotate(40 24 -38)"/>`;
}
// ---- festival ----
function lanternDraw(o) {
  const c = o.color || '#e84c3d';
  const n = o.count ?? 3;
  let s = '';
  for (let i = 0; i < n; i++) {
    const cx = -26 + i * 26;
    s += `<ellipse cx="${cx}" cy="0" rx="14" ry="18" fill="${c}"/><path d="M ${cx - 14} -8 Q ${cx} -2 ${cx - 14} 8 M ${cx + 14} -8 Q ${cx} -2 ${cx + 14} 8" stroke="#c93a2c" stroke-width="2" fill="none"/><rect x="${cx - 5}" y="-24" width="10" height="6" fill="#ffd166"/><rect x="${cx - 4}" y="18" width="8" height="8" fill="#ffd166"/>`;
  }
  return `<path d="M -40 -30 L 40 -30" stroke="#8a5a2b" stroke-width="4"/>` + s
    + `<ellipse cx="0" cy="0" rx="40" ry="24" fill="#ffd166" opacity="0.18"/>`;
}
function foodStallDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-40" y="-8" width="80" height="44" fill="#8a5a2b"/>`
    + `<path d="M -46 -8 L 46 -8 L 38 -32 L -38 -32 Z" fill="${c}"/>`
    + `<path d="M -30 -32 L -24 -8 M -6 -32 L -4 -8 M 18 -32 L 16 -8 M 38 -32 L 32 -8" stroke="#ffd166" stroke-width="4"/>`
    + circ(-22, 4, 7, '#f2a541') + circ(0, 4, 7, '#5cb85c') + circ(22, 4, 7, '#ff8fb3')
    + `<rect x="-34" y="20" width="68" height="6" fill="#6b4423"/>`;
}
function drumDraw(o) {
  const c = o.color || '#e84c3d';
  return `<ellipse cx="0" cy="-24" rx="30" ry="10" fill="#f2e2c4"/>`
    + `<path d="M -30 -24 L 30 -24 L 26 26 L -26 26 Z" fill="${c}"/>`
    + `<path d="M -30 -10 L 30 -10 M -28 8 L 28 8" stroke="#ffd166" stroke-width="3"/>`
    + `<path d="M -38 -30 L -28 -18 M 38 -30 L 28 -18" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>`
    + circ(-38, -32, 5, '#8a5a2b') + circ(38, -32, 5, '#8a5a2b');
}
function fanDraw(o) {
  const c = o.color || '#ff8fb3';
  return `<path d="M 0 20 L -34 -18 Q 0 -44 34 -18 Z" fill="${c}"/>`
    + `<path d="M 0 20 L -18 -24 M 0 20 L 0 -40 M 0 20 L 18 -24" stroke="#e88aa5" stroke-width="2.5"/>`
    + `<path d="M -34 -18 Q 0 -44 34 -18" stroke="#c93a2c" stroke-width="3" fill="none"/>`
    + circ(0, 20, 6, '#8a5a2b');
}
function mooncakeDraw(o) {
  return `<ellipse cx="0" cy="0" rx="32" ry="20" fill="#c98d4b"/>`
    + `<ellipse cx="0" cy="0" rx="24" ry="13" fill="#e8b96a"/>`
    + `<path d="M -10 -8 Q 0 -14 10 -8 Q 0 -2 -10 -8 Z" fill="#a5672a"/>`
    + circ(-14, 2, 3, '#a5672a') + circ(14, 2, 3, '#a5672a');
}
function fireworksDraw(o) {
  const c = o.color || '#ffd166';
  let rays = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    rays += `<path d="M 0 0 L ${Math.cos(a) * 34} ${Math.sin(a) * 34}" stroke="${i % 2 ? c : '#ff8fb3'}" stroke-width="4" stroke-linecap="round"/>`;
  }
  return rays + circ(0, 0, 7, '#fff') + circ(0, 0, 3, c);
}
function maskDraw(o) {
  const c = o.color || '#e84c3d';
  return `<path d="M -30 -10 Q -30 -30 0 -30 Q 30 -30 30 -10 Q 30 14 0 20 Q -30 14 -30 -10 Z" fill="${c}"/>`
    + `<ellipse cx="-14" cy="-10" rx="8" ry="5" fill="#f5f2ea"/><ellipse cx="14" cy="-10" rx="8" ry="5" fill="#f5f2ea"/>`
    + `<path d="M -6 6 Q 0 10 6 6" stroke="#ffd166" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<path d="M -30 -26 L -38 -40 M -20 -30 L -24 -44 M 20 -30 L 24 -44 M 30 -26 L 38 -40" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>`;
}
function teaCupDraw(o) {
  const c = o.color || '#5cb85c';
  return `<path d="M -24 -12 L 24 -12 L 18 26 L -18 26 Z" fill="${c}"/>`
    + `<path d="M 24 -4 Q 40 -4 40 8 Q 40 18 24 18" stroke="${c}" stroke-width="6" fill="none"/>`
    + `<ellipse cx="0" cy="30" rx="22" ry="5" fill="#8a5a2b"/>`
    + `<path d="M -8 -14 Q -4 -26 2 -14 M 8 -14 Q 12 -28 16 -14" stroke="#bfe3f2" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
// ---- farm ----
function barnDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-40" y="-20" width="80" height="60" fill="${c}"/>`
    + `<polygon points="-46,-18 0,-52 46,-18" fill="#8a5a2b"/>`
    + `<rect x="-12" y="8" width="24" height="32" fill="#6b4423"/>`
    + `<path d="M -12 8 L 12 40 M 12 8 L -12 40" stroke="#f2e2c4" stroke-width="3"/>`
    + `<rect x="-32" y="-6" width="14" height="14" fill="#ffe9a8"/><rect x="18" y="-6" width="14" height="14" fill="#ffe9a8"/>`;
}
function cowDraw(o) {
  return `<ellipse cx="0" cy="8" rx="40" ry="28" fill="#f5f2ea"/>`
    + `<ellipse cx="-14" cy="-6" rx="10" ry="8" fill="#26221f"/><ellipse cx="12" cy="16" rx="9" ry="7" fill="#26221f"/>`
    + circ(34, -16, 20, '#f5f2ea')
    + `<ellipse cx="26" cy="-26" rx="6" ry="9" fill="#f5f2ea"/><ellipse cx="42" cy="-26" rx="6" ry="9" fill="#f5f2ea"/>`
    + `<ellipse cx="26" cy="-26" rx="3" ry="5" fill="#e88aa5"/><ellipse cx="42" cy="-26" rx="3" ry="5" fill="#e88aa5"/>`
    + `<ellipse cx="38" cy="-4" rx="11" ry="8" fill="#e8b96a"/>`
    + circ(40, -20, 3, '#26221f') + circ(40, -20, 1.1, '#fff')
    + `<path d="M -10 32 L -10 46 M 10 32 L 10 46 M -30 28 L -30 46 M 30 28 L 30 46" stroke="#f5f2ea" stroke-width="11" stroke-linecap="round"/>`;
}
function pigDraw(o) {
  const c = o.color || '#ffb3c7';
  return `<ellipse cx="0" cy="8" rx="36" ry="26" fill="${c}"/>`
    + circ(30, -14, 18, c)
    + `<polygon points="18,-28 16,-42 28,-32" fill="${c}"/><polygon points="42,-28 44,-42 32,-32" fill="${c}"/>`
    + `<ellipse cx="42" cy="-10" rx="9" ry="7" fill="#e88aa5"/>`
    + circ(26, -18, 3, '#26221f') + circ(38, -18, 3, '#26221f')
    + `<path d="M -6 30 L -6 44 M 6 30 L 6 44" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
}
function chickenDraw(o) {
  return `<ellipse cx="0" cy="8" rx="26" ry="22" fill="#f5f2ea"/>`
    + circ(16, -14, 14, '#f5f2ea')
    + `<path d="M 12 -28 L 16 -38 L 20 -28 Z M 20 -28 L 24 -38 L 28 -28 Z" fill="#e84c3d"/>`
    + `<path d="M 28 -16 L 40 -12 L 28 -8 Z" fill="#f2a541"/>`
    + circ(18, -16, 2.8, '#26221f')
    + `<path d="M -14 4 Q -26 -8 -30 6 Q -18 10 -10 12 Z" fill="#e84c3d"/>`
    + `<path d="M -6 28 L -6 40 M 6 28 L 6 40" stroke="#f2a541" stroke-width="4" stroke-linecap="round"/>`;
}
function hayDraw(o) {
  const c = o.color || '#f2c531';
  return `<ellipse cx="0" cy="20" rx="36" ry="20" fill="${c}"/>`
    + `<path d="M -30 12 Q 0 -30 30 12" stroke="#d9a521" stroke-width="4" fill="none"/>`
    + `<path d="M -20 16 Q -10 -6 0 16 M 8 16 Q 18 -2 26 12" stroke="#d9a521" stroke-width="3" fill="none"/>`
    + `<ellipse cx="0" cy="-6" rx="14" ry="6" fill="#e8b96a"/>`;
}
function windmillDraw(o) {
  return `<path d="M -16 44 L -8 -24 L 8 -24 L 16 44 Z" fill="#f2e2c4"/>`
    + `<path d="M 0 -24 L -28 -52 M 0 -24 L 28 -52 M 0 -24 L -28 4 M 0 -24 L 28 4" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>`
    + circ(0, -24, 8, '#e84c3d')
    + `<rect x="-4" y="-16" width="8" height="12" fill="#4a90d9"/>`;
}
function horseDraw(o) {
  const c = o.color || '#a5672a';
  return `<ellipse cx="0" cy="8" rx="38" ry="26" fill="${c}"/>`
    + `<path d="M 22 -10 L 30 -40 L 44 -38 L 40 -4 Z" fill="${c}"/>`
    + `<ellipse cx="38" cy="-42" rx="12" ry="14" fill="${c}"/>`
    + `<path d="M 30 -52 L 34 -40 M 40 -54 L 42 -42" stroke="#5d3517" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M 30 -40 Q 22 -30 30 -22" stroke="#5d3517" stroke-width="5" fill="none"/>`
    + circ(40, -46, 2.8, '#26221f')
    + `<path d="M -10 30 L -10 46 M 10 30 L 10 46 M -28 26 L -28 46 M 28 26 L 28 46" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`
    + `<path d="M -34 0 Q -46 10 -40 24" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
}
function tractorDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-30" y="-30" width="34" height="40" rx="6" fill="${c}"/>`
    + `<rect x="-24" y="-24" width="20" height="16" fill="#bfe3f2"/>`
    + `<rect x="4" y="-6" width="30" height="18" rx="4" fill="${c}"/>`
    + circ(-16, 22, 16, '#26221f') + circ(24, 22, 11, '#26221f')
    + circ(-16, 22, 7, '#9aa5b1') + circ(24, 22, 5, '#9aa5b1')
    + `<path d="M 30 -30 L 36 -40" stroke="#5d6b84" stroke-width="4"/>`;
}
function dogDraw(o) {
  const c = o.color || '#c98d4b';
  return `<ellipse cx="0" cy="12" rx="32" ry="22" fill="${c}"/>`
    + circ(28, -12, 19, c)
    + `<ellipse cx="16" cy="-16" rx="7" ry="12" fill="#8a5a2b"/><ellipse cx="40" cy="-16" rx="7" ry="12" fill="#8a5a2b"/>`
    + circ(24, -16, 3, '#26221f') + circ(36, -16, 3, '#26221f')
    + `<ellipse cx="34" cy="-2" rx="6" ry="5" fill="#5d3517"/>`
    + `<path d="M 28 4 Q 34 10 40 4" stroke="#5d3517" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<path d="M -28 2 Q -42 -8 -38 8" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}
// ---- playground ----
function slideDraw(o) {
  const c = o.color || '#e84c3d';
  return `<rect x="-8" y="-52" width="8" height="76" fill="#8a5a2b"/>`
    + `<path d="M -8 -52 L 34 -52 L 34 -40 L -2 -40 Z" fill="${c}"/>`
    + `<path d="M -2 -40 L 44 22 L 30 22 L -2 -28 Z" fill="${c}"/>`
    + `<path d="M 34 -52 L 44 22" stroke="#c93a2c" stroke-width="3"/>`
    + `<rect x="-16" y="-58" width="50" height="7" rx="3" fill="#4a90d9"/>`;
}
function swingDraw(o) {
  const c = o.color || '#4a90d9';
  return `<path d="M -30 -52 L 30 -52" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>`
    + `<path d="M -24 -52 L -24 24 M 24 -52 L 24 24" stroke="#5d6b84" stroke-width="6" stroke-linecap="round"/>`
    + `<path d="M -28 -52 L -28 40 M 28 -52 L 28 40" stroke="#5d6b84" stroke-width="4" stroke-linecap="round"/>`
    + `<rect x="-26" y="24" width="52" height="9" rx="4" fill="${c}"/>`
    + `<path d="M -28 40 L -34 52 M 28 40 L 34 52" stroke="#5d6b84" stroke-width="4" stroke-linecap="round"/>`;
}
function seesawDraw(o) {
  const c = o.color || '#f2a541';
  return `<polygon points="-8,20 8,20 4,44 -4,44" fill="#8a5a2b"/>`
    + `<rect x="-52" y="8" width="104" height="9" rx="4" fill="${c}" transform="rotate(-8 0 12)"/>`
    + `<rect x="-52" y="-6" width="10" height="14" rx="4" fill="#4a90d9" transform="rotate(-8 -47 0)"/>`
    + `<rect x="42" y="12" width="10" height="14" rx="4" fill="#e84c3d" transform="rotate(-8 47 18)"/>`;
}
function sandboxDraw(o) {
  return `<rect x="-46" y="6" width="92" height="30" rx="6" fill="#c98d4b"/>`
    + `<ellipse cx="0" cy="6" rx="40" ry="8" fill="#f2cf8f"/>`
    + `<path d="M -20 -22 L -12 6 L -4 -22 Z M 4 -26 L 12 6 L 20 -26 Z" fill="#f2cf8f"/>`
    + `<circle cx="-16" cy="-26" r="4" fill="#e84c3d"/><circle cx="12" cy="-30" r="4" fill="#4a90d9"/>`;
}
function carouselDraw(o) {
  const c = o.color || '#b678e8';
  return `<ellipse cx="0" cy="34" rx="44" ry="8" fill="#8a5a2b"/>`
    + `<path d="M -34 30 L 0 -40 L 34 30 Z" fill="${c}"/>`
    + `<path d="M -34 30 L 0 -40 L 0 30 Z" fill="#ff8fb3" opacity="0.7"/>`
    + circ(0, -46, 6, '#ffd166')
    + `<rect x="-3" y="-40" width="6" height="72" fill="#ffd166"/>`;
}
function balloonDraw(o) {
  const c = o.color || '#ff5d5d';
  const n = o.count ?? 3;
  let bs = '';
  for (let i = 0; i < n; i++) {
    const cx = -28 + i * 28;
    bs += `<ellipse cx="${cx}" cy="-16" rx="15" ry="19" fill="${['#ff5d5d', '#4a90d9', '#f2a541'][i % 3]}"/><path d="M ${cx} 4 Q ${cx - 6} 20 ${cx} 34" stroke="#8a6d3b" stroke-width="2" fill="none"/>`;
  }
  return bs + `<ellipse cx="0" cy="44" rx="24" ry="5" fill="#c98d4b"/>`;
}
function iceCreamDraw(o) {
  const c = o.color || '#ff8fb3';
  return `<path d="M -22 -6 L 22 -6 L 0 44 Z" fill="#e8b96a"/>`
    + `<path d="M -14 8 L 10 -2 M -8 20 L 12 10" stroke="#c98d4b" stroke-width="2.5"/>`
    + circ(0, -16, 22, c)
    + `<ellipse cx="0" cy="-34" rx="12" ry="8" fill="#f5f2ea"/>`
    + circ(0, -40, 5, '#e84c3d')
    + circ(-8, -18, 3, '#fff') + circ(8, -12, 3, '#fff');
}
function teddyDraw(o) {
  const c = o.color || '#c98d4b';
  return `<ellipse cx="0" cy="10" rx="30" ry="28" fill="${c}"/>`
    + circ(0, -20, 20, c)
    + circ(-16, -36, 8, c) + circ(16, -36, 8, c)
    + circ(-16, -36, 4, '#f7d9a0') + circ(16, -36, 4, '#f7d9a0')
    + `<ellipse cx="0" cy="-14" rx="10" ry="8" fill="#f7d9a0"/>`
    + circ(-7, -24, 2.8, '#26221f') + circ(7, -24, 2.8, '#26221f')
    + `<ellipse cx="0" cy="-16" rx="3.5" ry="2.8" fill="#5d3517"/>`
    + `<path d="M -26 20 L -36 34 M 26 20 L 36 34" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
}
export const MARKET = {
  stall: { r: 50, caps: [...UNIVERSAL, 'warna', 'pola'], draw: stallDraw },
  fruitPyramid: { r: 48, caps: [...UNIVERSAL, 'jumlah'], draw: fruitPyramidDraw },
  basket: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: basketDraw },
  vendor: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: vendorDraw },
  scale: { r: 46, caps: [...UNIVERSAL], draw: scaleDraw },
  bread: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: breadDraw },
  sack: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: sackDraw },
};
export const STATION = {
  train: { r: 52, caps: [...UNIVERSAL, 'warna', 'jumlah'], draw: trainDraw },
  clock: { r: 42, caps: [...UNIVERSAL], draw: clockDraw },
  sign: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: signDraw },
  suitcase: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: suitcaseDraw },
  lampPost: { r: 48, caps: [...UNIVERSAL], draw: lampPostDraw },
  conductor: { r: 48, caps: [...UNIVERSAL, 'ekspresi'], draw: conductorDraw },
  pigeon: { r: 42, caps: [...UNIVERSAL, 'warna'], draw: pigeonDraw },
  map: { r: 46, caps: [...UNIVERSAL], draw: mapDraw },
};
export const LIBRARY = {
  bookshelf: { r: 52, caps: [...UNIVERSAL, 'warna', 'jumlah'], draw: bookshelfDraw },
  bookStack: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: bookStackDraw },
  globe: { r: 48, caps: [...UNIVERSAL, 'bentuk'], draw: globeDraw },
  lamp: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: lampDraw },
  chair: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: chairDraw },
  scroll: { r: 44, caps: [...UNIVERSAL], draw: scrollDraw },
  owl: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: owlDraw },
  plant: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: plantDraw },
};
export const FESTIVAL = {
  lantern: { r: 50, caps: [...UNIVERSAL, 'warna', 'jumlah'], draw: lanternDraw },
  foodStall: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: foodStallDraw },
  drum: { r: 48, caps: [...UNIVERSAL, 'warna'], draw: drumDraw },
  fan: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: fanDraw },
  mooncake: { r: 42, caps: [...UNIVERSAL], draw: mooncakeDraw },
  fireworks: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: fireworksDraw },
  mask: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: maskDraw },
  teaCup: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: teaCupDraw },
};
export const FARM = {
  barn: { r: 52, caps: [...UNIVERSAL, 'warna'], draw: barnDraw },
  cow: { r: 52, caps: [...UNIVERSAL, 'ekspresi'], draw: cowDraw },
  pig: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: pigDraw },
  chicken: { r: 46, caps: [...UNIVERSAL], draw: chickenDraw },
  hay: { r: 46, caps: [...UNIVERSAL, 'warna'], draw: hayDraw },
  windmill: { r: 52, caps: [...UNIVERSAL], draw: windmillDraw },
  horse: { r: 52, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: horseDraw },
  tractor: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: tractorDraw },
  dog: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: dogDraw },
};
export const PLAYGROUND = {
  slide: { r: 52, caps: [...UNIVERSAL, 'warna'], draw: slideDraw },
  swing: { r: 52, caps: [...UNIVERSAL, 'warna'], draw: swingDraw },
  seesaw: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: seesawDraw },
  sandbox: { r: 48, caps: [...UNIVERSAL], draw: sandboxDraw },
  carousel: { r: 50, caps: [...UNIVERSAL, 'warna'], draw: carouselDraw },
  balloon: { r: 48, caps: [...UNIVERSAL, 'jumlah'], draw: balloonDraw },
  iceCream: { r: 44, caps: [...UNIVERSAL, 'warna'], draw: iceCreamDraw },
  teddy: { r: 48, caps: [...UNIVERSAL, 'warna', 'ekspresi'], draw: teddyDraw },
};

// ---- moon face object (night city) ----
function moonDraw(o) {
  return `<circle cx="0" cy="0" r="34" fill="#f5f2ea"/>`
    + `<circle cx="-10" cy="-8" r="6" fill="#d8d2c2"/><circle cx="10" cy="12" r="8" fill="#d8d2c2"/><circle cx="14" cy="-14" r="4" fill="#d8d2c2"/>`
    + `<circle cx="-10" cy="-4" r="3" fill="#26221f"/><circle cx="10" cy="-4" r="3" fill="#26221f"/>`
    + `<path d="M -10 8 Q 0 14 10 8" stroke="#26221f" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}
export const MOON = {
  moonFace: { r: 40, caps: [...UNIVERSAL], draw: moonDraw },
};

// ---- registry ----
export const ALL_PROPS = {
  ...NATURE, ...BEACH, ...ZOO, ...GARDEN, ...RAINFOREST, ...MOUNTAIN,
  ...CITY, ...SPACE, ...SEA, ...KITCHEN, ...MARKET, ...STATION,
  ...LIBRARY, ...FESTIVAL, ...FARM, ...PLAYGROUND, ...MOON,
};
export function propDef(kind) { return ALL_PROPS[kind]; }





