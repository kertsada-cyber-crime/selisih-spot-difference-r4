// worlds.js — 15 world SELISIH (fresh). Each world has a UNIQUE sky triplet
// (no two worlds share the same three sky colours), explicit colours, no
// hue-rotate. Dark worlds get a bright ground + glowing lights so objects
// stay readable.
import { range, int } from './rng.js';

function cloud(x, y, s, c = '#ffffff', op = 0.92) {
  return `<g opacity="${op}" fill="${c}"><ellipse cx="${x}" cy="${y}" rx="${34 * s}" ry="${15 * s}"/><ellipse cx="${x - 22 * s}" cy="${y + 4 * s}" rx="${22 * s}" ry="${11 * s}"/><ellipse cx="${x + 22 * s}" cy="${y + 4 * s}" rx="${24 * s}" ry="${12 * s}"/><ellipse cx="${x}" cy="${y - 8 * s}" rx="${18 * s}" ry="${9 * s}"/></g>`;
}
function bird(x, y, s, c = '#3a3a3a') {
  return `<path d="M ${x - 10 * s} ${y} Q ${x - 4 * s} ${y - 7 * s} ${x} ${y} Q ${x + 4 * s} ${y - 7 * s} ${x + 10 * s} ${y}" stroke="${c}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`;
}
function star4(x, y, r, c = '#ffffff') {
  return `<path d="M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z" fill="${c}"/>`;
}
function tuft(x, y, s, c = '#3a9e4f') {
  return `<path d="M ${x} ${y} L ${x - 6 * s} ${y - 14 * s} M ${x} ${y} L ${x} ${y - 17 * s} M ${x} ${y} L ${x + 6 * s} ${y - 13 * s}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
}
function flowerSmall(x, y, s, c) {
  return `<circle cx="${x}" cy="${y}" r="${4 * s}" fill="${c}"/><circle cx="${x - 5 * s}" cy="${y}" r="${3 * s}" fill="${c}"/><circle cx="${x + 5 * s}" cy="${y}" r="${3 * s}" fill="${c}"/><circle cx="${x}" cy="${y - 5 * s}" r="${3 * s}" fill="${c}"/><circle cx="${x}" cy="${y + 5 * s}" r="${3 * s}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${2.5 * s}" fill="#ffd166"/>`;
}
function bubble(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#bfe3f2" opacity="0.55"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="#fff" opacity="0.8"/>`;
}
function sunFace(x, y, r, expr = 'smile') {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rays += `<path d="M ${x + Math.cos(a) * (r + 4)} ${y + Math.sin(a) * (r + 4)} L ${x + Math.cos(a) * (r + 14)} ${y + Math.sin(a) * (r + 14)}" stroke="#f2a541" stroke-width="4" stroke-linecap="round"/>`;
  }
  return rays + `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd94d"/>`
    + `<circle cx="${x - r * 0.35}" cy="${y - r * 0.15}" r="${r * 0.09}" fill="#26221f"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.15}" r="${r * 0.09}" fill="#26221f"/>`
    + `<circle cx="${x - r * 0.45}" cy="${y + r * 0.25}" r="${r * 0.12}" fill="#ff9d9d" opacity="0.7"/><circle cx="${x + r * 0.45}" cy="${y + r * 0.25}" r="${r * 0.12}" fill="#ff9d9d" opacity="0.7"/>`
    + (expr === 'sad'
      ? `<path d="M ${x - r * 0.35} ${y + r * 0.5} Q ${x} ${y + r * 0.2} ${x + r * 0.35} ${y + r * 0.5}" stroke="#26221f" stroke-width="${r * 0.07}" fill="none" stroke-linecap="round"/>`
      : `<path d="M ${x - r * 0.35} ${y + r * 0.15} Q ${x} ${y + r * 0.5} ${x + r * 0.35} ${y + r * 0.15}" stroke="#26221f" stroke-width="${r * 0.07}" fill="none" stroke-linecap="round"/>`);
}
function moonFace(x, y, r) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#f5f2ea"/>`
    + `<circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.14}" fill="#d8d2c2"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.3}" r="${r * 0.18}" fill="#d8d2c2"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.1}" fill="#d8d2c2"/>`
    + `<circle cx="${x - r * 0.3}" cy="${y - r * 0.1}" r="${r * 0.08}" fill="#26221f"/><circle cx="${x + r * 0.3}" cy="${y - r * 0.1}" r="${r * 0.08}" fill="#26221f"/>`
    + `<path d="M ${x - r * 0.3} ${y + r * 0.2} Q ${x} ${y + r * 0.45} ${x + r * 0.3} ${y + r * 0.2}" stroke="#26221f" stroke-width="${r * 0.06}" fill="none" stroke-linecap="round"/>`;
}

// generic sky filler: clouds in 3 zones + a second cloud row filling the
// mid-upper sky band (y ~110-165, spread full width) + giant cloud + birds /
// stars. Cloud positions are rng-driven, so every scene's sky reads
// differently (also at thumbnail scale); the mid row closes the wide empty
// band that used to sit above the props.
function skyFill(rng, w, opts = {}) {
  const { clouds = true, birds = 5, stars = 0, cloudColor = '#ffffff', dark = false } = opts;
  let s = '';
  if (clouds) {
    s += cloud(50 + rng() * 90, 36 + rng() * 28, 1.0 + rng() * 0.3, cloudColor);
    s += cloud(260 + rng() * 120, 26 + rng() * 24, 1.5 + rng() * 0.4, cloudColor, 0.85);
    s += cloud(490 + rng() * 90, 40 + rng() * 30, 1.1 + rng() * 0.3, cloudColor);
    s += cloud(60 + rng() * 110, 118 + rng() * 26, 0.75 + rng() * 0.25, cloudColor, 0.7);
    s += cloud(250 + rng() * 110, 126 + rng() * 26, 0.85 + rng() * 0.25, cloudColor, 0.7);
    s += cloud(440 + rng() * 110, 118 + rng() * 26, 0.8 + rng() * 0.25, cloudColor, 0.7);
    s += `<rect x="0" y="168" width="640" height="6" fill="${cloudColor}" opacity="0.3"/>`;
    s += `<rect x="0" y="182" width="640" height="4" fill="${cloudColor}" opacity="0.2"/>`;
  }
  for (let i = 0; i < birds; i++) s += bird(60 + rng() * 520, 40 + rng() * 150, 0.8 + rng() * 0.7, dark ? '#cfd4ff' : '#3a3a3a');
  for (let i = 0; i < stars; i++) s += star4(30 + rng() * 580, 20 + rng() * 180, 3 + rng() * 5, rng() > 0.5 ? '#fff' : '#ffe9a8');
  return s;
}
function groundFill(rng, w, y0, y1, kind) {
  let s = '';
  const n = 20;
  for (let i = 0; i < n; i++) {
    const x = 20 + rng() * 600, y = y0 + rng() * (y1 - y0);
    if (kind === 'grass') s += tuft(x, y, 0.8 + rng() * 0.7, rng() > 0.5 ? '#3a9e4f' : '#2e8b57');
    else if (kind === 'flower') s += (rng() > 0.5 ? flowerSmall(x, y, 0.9, ['#ff6b9d', '#ffd166', '#b678e8'][int(rng, 0, 2)]) : tuft(x, y, 0.9));
    else if (kind === 'pebble') s += `<ellipse cx="${x}" cy="${y}" rx="${4 + rng() * 5}" ry="${3 + rng() * 3}" fill="${rng() > 0.5 ? '#9aa5b1' : '#8d99ae'}"/>`;
    else if (kind === 'star') s += star4(x, y, 3 + rng() * 4, rng() > 0.5 ? '#ffe9a8' : '#fff');
    else if (kind === 'bubble') s += bubble(x, y, 3 + rng() * 6);
    else if (kind === 'snow') s += `<circle cx="${x}" cy="${y}" r="${3 + rng() * 4}" fill="#fff"/>`;
    else s += tuft(x, y, 0.9);
  }
  return s;
}

export const WORLDS = [
  {
    id: 'beach', name: 'Pantai Senja', emoji: '🏖️', dark: false,
    sky: ['#ff8f2e', '#ffb35c', '#ffe3b3'], ground: ['#f2cf8f', '#e0b96f'], groundY: 268,
    pool: ['palm', 'umbrella', 'sandcastle', 'boat', 'crab', 'bucket', 'shell', 'starfish', 'beachball', 'island', 'tree', 'flower', 'kite', 'butterfly'],
    colors: { palm: '#2f9e5f', umbrella: '#ff5d5d', sandcastle: '#f2cf8f', boat: '#ffffff', crab: '#ff6b4a', bucket: '#e84c3d', shell: '#ffb3c7', starfish: '#ff9f43', beachball: '#ff5d5d', island: '#2f9e5f', tree: '#2f9e5f', flower: '#ff6b9d', kite: '#ff5d5d', butterfly: '#b678e8' },
    names: ['Senja di Pantai', 'Pasir & Ombak', 'Payung Merah', 'Perahu Layar', 'Istana Pasir', 'Kepiting Kecil', 'Bola Pantai'],
    bg(rng, v = 3) {
      let s = '';
      // sea band in the MIDDLE (y 150-268) filled: waves + sailboat + whale + island
      // The big sea features slide across the panel per scene (v = 0..6),
      // so the 7 beach thumbnails read as different compositions.
      const boatX = 200 + v * 40, islX = 70 + v * 18, whaleX = 430 + v * 20;
      s += `<rect x="0" y="150" width="640" height="118" fill="#2e9fd9"/>`;
      s += `<rect x="0" y="150" width="640" height="10" fill="#7cc3e8"/>`;
      for (let i = 0; i < 5; i++) s += `<path d="M ${i * 140 - 20} ${176 + (i % 2) * 26} Q ${i * 140 + 30} ${166 + (i % 2) * 26} ${i * 140 + 80} ${176 + (i % 2) * 26}" stroke="#bfe3f2" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      s += `<g transform="translate(${boatX - 320} 0)"><path d="M -46 196 L 46 196 L 34 222 L -34 222 Z" fill="#b5533c"/><rect x="317" y="128" width="5" height="70" fill="#6b4423"/><polygon points="322,130 322,188 364,188" fill="#fff"/><polygon points="318,136 318,188 282,188" fill="#ff8c42"/></g>`;
      s += `<g transform="translate(${islX - 120} 0)"><ellipse cx="120" cy="216" rx="52" ry="12" fill="#f2cf8f"/><path d="M 116 212 Q 112 192 120 174 Q 126 192 124 212 Z" fill="#8a5a2b"/><path d="M 120 174 Q 96 170 88 190 Q 106 186 114 180 M 120 174 Q 144 168 152 188 Q 134 186 126 180" stroke="#2f9e5f" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
      s += `<g transform="translate(${whaleX - 512} 0)"><path d="M 470 210 Q 470 188 512 184 Q 554 188 554 210 Q 542 224 512 224 Q 482 224 470 210 Z" fill="#5b7fa6"/><path d="M 500 182 Q 504 168 508 182 M 514 182 Q 518 166 522 182" stroke="#bfe3f2" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
      s += skyFill(rng, this, { birds: 6 });
      s += sunFace(560, 62, 30);
      s += groundFill(rng, this, 280, 392, 'pebble');
      return s;
    },
  },
  {
    id: 'garden', name: 'Taman Pagi', emoji: '🌷', dark: false,
    sky: ['#3f9be0', '#7cc3f0', '#d6efff'], ground: ['#7cc46a', '#5da84e'], groundY: 290,
    pool: ['tree', 'fountain', 'bench', 'birdhouse', 'butterfly', 'bee', 'kite', 'wateringCan', 'flower', 'bush', 'mushroom', 'rock'],
    colors: { tree: '#2e8b57', fountain: '#9aa5b1', bench: '#8a5a2b', birdhouse: '#e84c3d', butterfly: '#b678e8', bee: '#f2c531', kite: '#ff5d5d', wateringCan: '#4a90d9', flower: '#ff6b9d', bush: '#3a9e4f', mushroom: '#e84c3d', rock: '#9aa5b1' },
    names: ['Pagi di Taman', 'Air Mancur', 'Kupu-Kupu', 'Rumah Burung', 'Bangku Taman', 'Layang-Layang', 'Bunga Mekar'],
    bg(rng, v = 3) {
      let s = skyFill(rng, this, { birds: 6 }) + sunFace(90 + v * 70, 58, 28);
      s += `<ellipse cx="${110 + v * 20}" cy="300" rx="180" ry="26" fill="#6ab85c"/><ellipse cx="${520 - v * 18}" cy="306" rx="170" ry="24" fill="#6ab85c"/>`;
      s += groundFill(rng, this, 300, 392, 'flower');
      return s;
    },
  },
  {
    id: 'zoo', name: 'Kebun Binatang', emoji: '🦁', dark: false,
    sky: ['#e8a13c', '#f2c169', '#fdeec2'], ground: ['#d9b96a', '#c2a054'], groundY: 292,
    pool: ['giraffe', 'elephant', 'lion', 'zebra', 'panda', 'monkey', 'flamingo', 'fence', 'tree', 'bush', 'flower', 'rock', 'balloon', 'butterfly'],
    colors: { giraffe: '#f2b544', elephant: '#8d9bb5', lion: '#f2b544', zebra: '#f5f2ea', panda: '#f5f2ea', monkey: '#a5672a', flamingo: '#ff8fb3', fence: '#b07a3e', tree: '#2e8b57', bush: '#3a9e4f', flower: '#ff6b9d', rock: '#9aa5b1', balloon: '#ff5d5d', butterfly: '#b678e8' },
    names: ['Jerapah Tinggi', 'Gajah Besar', 'Singa Bersurai', 'Zebra Belang', 'Panda Lucu', 'Monyet Lincah', 'Flamingo Merah Muda'],
    bg(rng, v = 3) {
      let s = skyFill(rng, this, { birds: 4 }) + sunFace(500 - v * 60, 56, 28);
      s += `<ellipse cx="${120 + v * 25}" cy="300" rx="190" ry="24" fill="#c8a85e"/><ellipse cx="${520 - v * 20}" cy="304" rx="160" ry="22" fill="#c8a85e"/>`;
      s += groundFill(rng, this, 302, 392, 'grass');
      return s;
    },
  },
  {
    id: 'rainforest', name: 'Hutan Hujan', emoji: '🌿', dark: false,
    sky: ['#2f8f5b', '#5cb87f', '#cdeeda'], ground: ['#3a7a4a', '#2c5c38'], groundY: 296,
    pool: ['parrot', 'waterfall', 'fern', 'frog', 'orchid', 'vine', 'tree', 'pine', 'mushroom', 'butterfly', 'monkey', 'flower'],
    colors: { parrot: '#e84c3d', waterfall: '#7a6a55', fern: '#2e8b57', frog: '#3a9e4f', orchid: '#c678e8', vine: '#3a9e4f', tree: '#1f7a4d', pine: '#1f7a4d', mushroom: '#e84c3d', butterfly: '#b678e8', monkey: '#a5672a', flower: '#ff6b9d' },
    names: ['Air Terjun', 'Burung Beo', 'Katak Hijau', 'Anggrek Liar', 'Pakis Raksasa', 'Akar Gantung', 'Hujan Rintik'],
    bg(rng) {
      let s = skyFill(rng, this, { clouds: false, birds: 8 });
      // background trees fill the sky band so the forest never feels empty
      s += `<ellipse cx="70" cy="180" rx="46" ry="60" fill="#1f7a4d"/><rect x="62" y="220" width="14" height="80" fill="#6b4423"/>`;
      s += `<ellipse cx="580" cy="170" rx="52" ry="66" fill="#2e8b57"/><rect x="572" y="214" width="14" height="86" fill="#6b4423"/>`;
      s += `<ellipse cx="330" cy="150" rx="40" ry="48" fill="#1f7a4d"/>`;
      // mid-canopy blobs close the empty middle band (y 100-200)
      s += `<ellipse cx="200" cy="150" rx="56" ry="46" fill="#2e8b57"/><rect x="194" y="180" width="12" height="60" fill="#6b4423"/>`;
      s += `<ellipse cx="460" cy="140" rx="52" ry="42" fill="#1f7a4d"/><rect x="454" y="168" width="12" height="66" fill="#6b4423"/>`;
      for (let i = 0; i < 6; i++) s += `<circle cx="${60 + rng() * 520}" cy="${180 + rng() * 90}" r="${2 + rng() * 3}" fill="#ffe9a8"/>`;
      s += `<ellipse cx="110" cy="300" rx="170" ry="26" fill="#2c5c38"/><ellipse cx="530" cy="306" rx="170" ry="24" fill="#2c5c38"/>`;
      s += groundFill(rng, this, 306, 392, 'grass');
      return s;
    },
  },
  {
    id: 'mountain', name: 'Pegunungan Salju', emoji: '🏔️', dark: false,
    sky: ['#7fa8d9', '#b3cde8', '#f2f7ff'], ground: ['#eef4fb', '#dbe7f5'], groundY: 300,
    pool: ['mountain', 'cabin', 'snowman', 'sled', 'eagle', 'flag', 'backpack', 'fox', 'pine', 'rock', 'balloon'],
    colors: { mountain: '#7d8aa5', cabin: '#a5672a', snowman: '#f5f7fa', sled: '#e84c3d', eagle: '#6b4423', flag: '#e84c3d', backpack: '#4a90d9', fox: '#e8734a', pine: '#1f7a4d', rock: '#9aa5b1', balloon: '#ff5d5d' },
    names: ['Puncak Salju', 'Pondok Kayu', 'Manusia Salju', 'Kereta Luncur', 'Elang Terbang', 'Bendera Puncak', 'Rubah Salju'],
    bg(rng) {
      let s = skyFill(rng, this, { birds: 3 }) + sunFace(92, 56, 26);
      s += `<polygon points="60,300 170,180 280,300" fill="#aab8cc"/><polygon points="170,180 200,214 160,214 190,244 150,244" fill="#fff"/><polygon points="420,300 520,196 620,300" fill="#93a7c2"/><polygon points="520,196 545,224 510,224 536,250 500,250" fill="#fff"/>`;
      s += groundFill(rng, this, 310, 392, 'snow');
      return s;
    },
  },
  {
    id: 'city', name: 'Kota Malam', emoji: '🌃', dark: true,
    sky: ['#1b2340', '#2c3a6b', '#5a4a8a'], ground: ['#4b4a72', '#3a3960'], groundY: 296,
    pool: ['building', 'streetlamp', 'car', 'taxi', 'trafficLight', 'bus', 'bicycle', 'shop', 'cat', 'moonFace', 'fireworks'],
    colors: { building: '#3a4a6b', streetlamp: '#2c3a55', car: '#e84c3d', taxi: '#f2c531', trafficLight: '#26221f', bus: '#4a90d9', bicycle: '#e84c3d', shop: '#ff8c42', cat: '#f2a541', moonFace: '#f5f2ea', fireworks: '#ffd166' },
    names: ['Lampu Kota', 'Gedung Bercahaya', 'Taksi Kuning', 'Bus Malam', 'Toko Buka', 'Lampu Lalu Lintas', 'Kucing Jalanan'],
    bg(rng) {
      let s = skyFill(rng, this, { clouds: false, birds: 0, stars: 48, dark: true }) + moonFace(540, 60, 26);
      // Distant skyline fills the mid band (y 140-296) that the ground
      // props no longer reach: lit windows read as a night city.
      const tops = [190, 150, 200, 140, 185, 155, 195, 145, 180, 155];
      for (let i = 0; i < 10; i++) {
        const x = i * 64, top = tops[i];
        s += `<rect x="${x}" y="${top}" width="60" height="${296 - top}" fill="#232c4e"/>`;
        for (let wy = top + 14; wy < 280; wy += 26) {
          for (let wx = x + 10; wx < x + 50; wx += 20) {
            if (rng() > 0.45) s += `<rect x="${wx}" y="${wy}" width="9" height="11" fill="${rng() > 0.5 ? '#ffe9a8' : '#ffd166'}"/>`;
          }
        }
      }
      s += `<rect x="0" y="296" width="640" height="8" fill="#ffd166" opacity="0.8"/>`;
      s += `<path d="M 0 330 L 640 330" stroke="#ffe9a8" stroke-width="4" stroke-dasharray="26 18" opacity="0.9"/>`;
      s += `<path d="M 0 366 L 640 366" stroke="#ffe9a8" stroke-width="3" stroke-dasharray="20 22" opacity="0.6"/>`;
      s += groundFill(rng, this, 310, 392, 'star');
      return s;
    },
  },
  {
    id: 'space', name: 'Luar Angkasa', emoji: '🚀', dark: true,
    sky: ['#050514', '#14143a', '#3a2a6b'], ground: ['#9a8ac2', '#7a6aa8'], groundY: 300,
    pool: ['rocket', 'planet', 'astronaut', 'satellite', 'alien', 'ufo', 'rock', 'flag'],
    colors: { rocket: '#e8ecf2', planet: '#e8734a', astronaut: '#e8ecf2', satellite: '#9aa5b1', alien: '#7ed957', ufo: '#9aa5b1', rock: '#9a8ac2', flag: '#e84c3d' },
    names: ['Roket Meluncur', 'Planet Cincin', 'Astronot Melayang', 'Satelit', 'Alien Hijau', 'UFO', 'Batu Bulan'],
    bg(rng) {
      let s = skyFill(rng, this, { clouds: false, birds: 0, stars: 52, dark: true });
      s += `<ellipse cx="150" cy="90" rx="70" ry="26" fill="#b678e8" opacity="0.5"/><ellipse cx="480" cy="60" rx="86" ry="30" fill="#ff8fb3" opacity="0.4"/><ellipse cx="330" cy="140" rx="60" ry="22" fill="#4a90d9" opacity="0.45"/>`;
      s += `<circle cx="90" cy="180" r="16" fill="#9a8ac2"/><circle cx="560" cy="200" r="12" fill="#9a8ac2"/><circle cx="420" cy="90" r="8" fill="#bfe3f2"/>`;
      s += `<path d="M 200 120 L 260 90" stroke="#ffe9a8" stroke-width="3" stroke-linecap="round"/><circle cx="262" cy="88" r="6" fill="#ffe9a8"/>`;
      s += `<ellipse cx="120" cy="330" rx="60" ry="14" fill="#6b5a9a"/><ellipse cx="520" cy="350" rx="70" ry="16" fill="#6b5a9a"/>`;
      s += groundFill(rng, this, 310, 392, 'star');
      return s;
    },
  },
  {
    id: 'sea', name: 'Bawah Laut', emoji: '🐋', dark: false,
    sky: ['#0a6ea8', '#1899c2', '#7fd4e8'], ground: ['#e8d9a8', '#d9c69a'], groundY: 320,
    pool: ['whale', 'fish', 'coral', 'kelp', 'chest', 'octopus', 'diver', 'seahorse', 'anchor', 'shell', 'starfish'],
    colors: { whale: '#5b7fa6', fish: '#ff8c42', coral: '#ff6b9d', kelp: '#2e8b57', chest: '#a5672a', octopus: '#b678e8', diver: '#ff8c42', seahorse: '#f2a541', anchor: '#5d6b84', shell: '#ffb3c7', starfish: '#ff9f43' },
    names: ['Paus Besar', 'Ikan Nemo', 'Karang Warna', 'Rumput Laut', 'Harta Karun', 'Gurita', 'Penyelam'],
    bg(rng) {
      let s = '';
      s += `<polygon points="60,0 110,0 90,150 40,150" fill="#7fd4e8" opacity="0.35"/><polygon points="300,0 350,0 390,170 340,170" fill="#bfe3f2" opacity="0.3"/><polygon points="520,0 560,0 540,130 500,130" fill="#7fd4e8" opacity="0.3"/>`;
      for (let i = 0; i < 16; i++) s += bubble(40 + rng() * 560, 60 + rng() * 200, 3 + rng() * 6);
      s += `<ellipse cx="90" cy="120" rx="26" ry="16" fill="#ff8c42"/><polygon points="64,120 48,108 48,132" fill="#ff8c42"/><circle cx="106" cy="116" r="3" fill="#26221f"/>`;
      s += `<ellipse cx="540" cy="90" rx="22" ry="13" fill="#ffd166"/><polygon points="518,90 504,80 504,100" fill="#ffd166"/><circle cx="554" cy="87" r="2.5" fill="#26221f"/>`;
      s += `<ellipse cx="140" cy="336" rx="150" ry="18" fill="#d9c69a"/><ellipse cx="500" cy="342" rx="150" ry="16" fill="#d9c69a"/>`;
      s += groundFill(rng, this, 330, 392, 'pebble');
      return s;
    },
  },
  {
    id: 'kitchen', name: 'Dapur Hangat', emoji: '🍳', dark: false,
    sky: ['#f2b879', '#f7cf9e', '#fdeecd'], ground: ['#d9a95c', '#c98d4b'], groundY: 300,
    pool: ['pot', 'teapot', 'cake', 'fruitBowl', 'stove', 'chefHat', 'pan', 'mug', 'fridge', 'cookieJar', 'flower'],
    colors: { pot: '#5d6b84', teapot: '#e84c3d', cake: '#ff8fb3', fruitBowl: '#4a90d9', stove: '#5d6b84', chefHat: '#f5f2ea', pan: '#26221f', mug: '#4a90d9', fridge: '#bfe3f2', cookieJar: '#bfe3f2', flower: '#ff6b9d' },
    names: ['Kue Ulang Tahun', 'Tekoo Teh', 'Panci Besar', 'Mangkuk Buah', 'Kompor', 'Topi Koki', 'Kulkas'],
    bg(rng) {
      let s = '';
      s += `<path d="M 0 26 L 640 26 M 0 52 L 640 52" stroke="#e8a34c" stroke-width="3" opacity="0.6"/>`;
      for (let i = 0; i < 6; i++) s += `<path d="M ${40 + i * 110} 40 L ${40 + i * 110} 76" stroke="#e8a34c" stroke-width="8"/>`;
      // mid-wall band (y 80-170) is bare wall without this: bunting + a long
      // shelf of spice jars spread across the full width.
      s += `<path d="M 0 84 L 640 84" stroke="#8a5a2b" stroke-width="3"/>`;
      for (let i = 0; i < 8; i++) {
        const x = 40 + i * 80;
        s += `<polygon points="${x},84 ${x + 22},84 ${x + 11},106" fill="${['#e84c3d', '#4a90d9', '#5cb85c', '#f2a541'][i % 4]}"/>`;
      }
      s += `<rect x="0" y="128" width="640" height="8" fill="#8a5a2b"/>`;
      for (let i = 0; i < 8; i++) {
        const x = 50 + i * 78;
        s += `<rect x="${x}" y="100" width="26" height="28" rx="4" fill="${['#e84c3d', '#4a90d9', '#5cb85c', '#f2a541', '#b678e8', '#ff8fb3', '#7cc3e8', '#e8b96a'][i]}"/><rect x="${x + 4}" y="94" width="18" height="7" rx="2" fill="#8a5a2b"/><rect x="${x + 5}" y="108" width="16" height="12" rx="2" fill="#fff" opacity="0.35"/>`;
      }
      // Big window fills the bare mid-wall band (y 160-265) with sky, sun
      // and a green hill outside — the kitchen's centre used to be empty.
      s += `<rect x="240" y="160" width="160" height="105" rx="8" fill="#7cc3e8"/>`;
      s += `<ellipse cx="280" cy="182" rx="18" ry="8" fill="#fff" opacity="0.9"/><ellipse cx="356" cy="176" rx="14" ry="7" fill="#fff" opacity="0.8"/>`;
      s += `<circle cx="362" cy="196" r="16" fill="#ffd94d"/>`;
      s += `<ellipse cx="320" cy="270" rx="86" ry="22" fill="#7cc46a"/>`;
      s += `<path d="M 320 160 L 320 265 M 240 212 L 400 212" stroke="#8a5a2b" stroke-width="5"/>`;
      s += `<rect x="240" y="160" width="160" height="105" rx="8" fill="none" stroke="#8a5a2b" stroke-width="6"/>`;
      s += `<rect x="0" y="300" width="640" height="8" fill="#8a5a2b"/>`;
      s += `<ellipse cx="120" cy="330" rx="120" ry="12" fill="#c98d4b"/><ellipse cx="520" cy="336" rx="120" ry="12" fill="#c98d4b"/>`;
      for (let i = 0; i < 8; i++) s += flowerSmall(40 + rng() * 560, 320 + rng() * 60, 0.9, ['#ff6b9d', '#ffd166'][i % 2]);
      return s;
    },
  },
  {
    id: 'market', name: 'Pasar Pagi', emoji: '🧺', dark: false,
    sky: ['#f28c4b', '#f7b26b', '#ffe6c2'], ground: ['#d9c9a3', '#c2b184'], groundY: 296,
    pool: ['stall', 'fruitPyramid', 'basket', 'vendor', 'scale', 'bread', 'sack', 'flower', 'bush', 'cat', 'kite', 'butterfly'],
    colors: { stall: '#e84c3d', fruitPyramid: '#f2a541', basket: '#c98d4b', vendor: '#4a90d9', scale: '#5d6b84', bread: '#e8a34c', sack: '#d9c9a3', flower: '#ff6b9d', bush: '#3a9e4f', cat: '#f2a541', kite: '#ff5d5d', butterfly: '#b678e8' },
    names: ['Kios Buah', 'Piramida Apel', 'Keranjang Rotan', 'Pedagang Ramah', 'Timbangan', 'Roti Hangat', 'Karung Beras'],
    bg(rng) {
      let s = skyFill(rng, this, { birds: 4 }) + sunFace(88, 54, 26);
      s += `<ellipse cx="140" cy="304" rx="170" ry="22" fill="#c2b184"/><ellipse cx="510" cy="308" rx="160" ry="20" fill="#c2b184"/>`;
      s += groundFill(rng, this, 306, 392, 'pebble');
      return s;
    },
  },
  {
    id: 'station', name: 'Stasiun', emoji: '🚉', dark: false,
    sky: ['#8a97a8', '#b3bec9', '#e8ecef'], ground: ['#b3bec9', '#9aa5b1'], groundY: 296,
    pool: ['train', 'clock', 'sign', 'suitcase', 'lampPost', 'conductor', 'pigeon', 'map', 'bench', 'flower', 'balloon'],
    colors: { train: '#e84c3d', clock: '#f5f2ea', sign: '#4a90d9', suitcase: '#b678e8', lampPost: '#2c3a55', conductor: '#2c3a55', pigeon: '#8d99ae', map: '#f2e2c4', bench: '#8a5a2b', flower: '#ff6b9d', balloon: '#ff5d5d' },
    names: ['Kereta Datang', 'Jam Stasiun', 'Papan Petunjuk', 'Koper Ungu', 'Kondektur', 'Merpati', 'Peta Jalur'],
    bg(rng) {
      let s = skyFill(rng, this, { birds: 3 }) + sunFace(548, 54, 26);
      // Station canopy roof + columns fill the mid band (y 148-296).
      s += `<rect x="0" y="148" width="640" height="16" fill="#5d6b84"/><rect x="0" y="148" width="640" height="4" fill="#8d99ae"/>`;
      s += `<rect x="96" y="164" width="10" height="132" fill="#5d6b84"/><rect x="315" y="164" width="10" height="132" fill="#5d6b84"/><rect x="534" y="164" width="10" height="132" fill="#5d6b84"/>`;
      s += `<rect x="272" y="168" width="96" height="26" rx="4" fill="#4a90d9"/><rect x="282" y="176" width="76" height="4" fill="#fff" opacity="0.7"/><rect x="292" y="184" width="56" height="4" fill="#fff" opacity="0.5"/>`;
      s += `<rect x="0" y="296" width="640" height="10" fill="#8d99ae"/>`;
      s += `<path d="M 0 340 L 640 340" stroke="#7d8aa5" stroke-width="4" stroke-dasharray="30 16"/>`;
      s += groundFill(rng, this, 310, 392, 'pebble');
      return s;
    },
  },
  {
    id: 'library', name: 'Pustaka', emoji: '📚', dark: false,
    sky: ['#b98a5a', '#d3ab7d', '#f2e2c4'], ground: ['#a5672a', '#8a5a2b'], groundY: 300,
    pool: ['bookshelf', 'bookStack', 'globe', 'lamp', 'chair', 'scroll', 'owl', 'plant', 'cat', 'flower'],
    colors: { bookshelf: '#8a5a2b', bookStack: '#e84c3d', globe: '#7cc3e8', lamp: '#f2a541', chair: '#b678e8', scroll: '#f2e2c4', owl: '#8a5a2b', plant: '#2e8b57', cat: '#f2a541', flower: '#ff6b9d' },
    names: ['Rak Buku', 'Tumpukan Buku', 'Globe Dunia', 'Lampu Baca', 'Burung Hantu', 'Gulungan Kuno', 'Kursi Baca'],
    bg(rng) {
      let s = '';
      s += `<rect x="0" y="0" width="640" height="300" fill="url(#wall)"/>`;
      for (let i = 0; i < 5; i++) {
        s += `<rect x="${60 + i * 120}" y="60" width="70" height="90" rx="4" fill="#8a5a2b"/><rect x="${68 + i * 120}" y="68" width="54" height="74" fill="#d3ab7d"/>`;
        for (let b = 0; b < 4; b++) s += `<rect x="${72 + i * 120 + b * 13}" y="76" width="9" height="58" fill="${['#e84c3d', '#4a90d9', '#5cb85c', '#f2a541'][b]}"/>`;
      }
      // posters + hanging lamps fill the wall band
      s += `<rect x="30" y="170" width="60" height="80" rx="6" fill="#f2e2c4"/><circle cx="60" cy="200" r="18" fill="#4a90d9"/><rect x="42" y="226" width="36" height="5" fill="#b678e8"/>`;
      s += `<rect x="550" y="170" width="60" height="80" rx="6" fill="#f2e2c4"/><polygon points="580,186 596,216 564,216" fill="#e84c3d"/><rect x="566" y="224" width="28" height="5" fill="#5cb85c"/>`;
      s += `<path d="M 200 0 L 200 44 M 440 0 L 440 44" stroke="#6b4423" stroke-width="4"/><ellipse cx="200" cy="56" rx="18" ry="12" fill="#ffd166"/><ellipse cx="440" cy="56" rx="18" ry="12" fill="#ffd166"/><ellipse cx="200" cy="56" rx="28" ry="18" fill="#ffd166" opacity="0.25"/><ellipse cx="440" cy="56" rx="28" ry="18" fill="#ffd166" opacity="0.25"/>`;
      s += `<ellipse cx="320" cy="352" rx="90" ry="14" fill="#c98d4b"/>`;
      s += `<rect x="0" y="300" width="640" height="8" fill="#5d3517"/>`;
      s += `<ellipse cx="130" cy="332" rx="130" ry="12" fill="#8a5a2b"/><ellipse cx="510" cy="338" rx="130" ry="12" fill="#8a5a2b"/>`;
      return s;
    },
  },
  {
    id: 'festival', name: 'Festival Lampion', emoji: '🏮', dark: true,
    sky: ['#3a1a5e', '#6b2a7a', '#c25a8a'], ground: ['#7a4a30', '#5d3517'], groundY: 300,
    pool: ['lantern', 'foodStall', 'drum', 'fan', 'mooncake', 'fireworks', 'mask', 'teaCup', 'kite', 'flower'],
    colors: { lantern: '#e84c3d', foodStall: '#e84c3d', drum: '#e84c3d', fan: '#ff8fb3', mooncake: '#c98d4b', fireworks: '#ffd166', mask: '#e84c3d', teaCup: '#5cb85c', kite: '#ff5d5d', flower: '#ff6b9d' },
    names: ['Lampion Merah', 'Kios Makanan', 'Gendang', 'Kipas', 'Kue Bulan', 'Kembang Api', 'Topeng'],
    bg(rng) {
      let s = skyFill(rng, this, { clouds: false, birds: 0, stars: 22, dark: true });
      s += moonFace(320, 108, 30);
      s += `<path d="M 0 30 Q 320 70 640 30" stroke="#8a5a2b" stroke-width="4" fill="none"/>`;
      for (let i = 0; i < 7; i++) {
        const x = 60 + i * 86;
        s += `<ellipse cx="${x}" cy="52" rx="13" ry="17" fill="${['#e84c3d', '#ffd166', '#ff8fb3'][i % 3]}"/><ellipse cx="${x}" cy="52" rx="24" ry="28" fill="${['#e84c3d', '#ffd166', '#ff8fb3'][i % 3]}" opacity="0.18"/>`;
      }
      // Two lower lantern strings fill the mid band (y 140-250) that the
      // ground props no longer reach; the full moon is the Mid-Autumn mark.
      for (const y0 of [150, 212]) {
        const y1 = y0 + 40;
        s += `<path d="M 0 ${y0} Q 320 ${y1 + 40} 640 ${y0}" stroke="#8a5a2b" stroke-width="4" fill="none"/>`;
        for (let i = 0; i < 7; i++) {
          const x = 60 + i * 86;
          const y = Math.round(y0 + 40 * (1 - ((x - 320) / 320) ** 2));
          s += `<ellipse cx="${x}" cy="${y}" rx="13" ry="17" fill="${['#e84c3d', '#ffd166', '#ff8fb3'][(i + 1) % 3]}"/><ellipse cx="${x}" cy="${y}" rx="24" ry="28" fill="${['#e84c3d', '#ffd166', '#ff8fb3'][(i + 1) % 3]}" opacity="0.18"/>`;
        }
      }
      s += `<ellipse cx="140" cy="330" rx="150" ry="18" fill="#5d3517"/><ellipse cx="510" cy="336" rx="150" ry="16" fill="#5d3517"/>`;
      s += groundFill(rng, this, 312, 392, 'star');
      return s;
    },
  },
  {
    id: 'farm', name: 'Peternakan', emoji: '🐄', dark: false,
    sky: ['#a8d84a', '#c8e87a', '#f2f9d8'], ground: ['#8bc34a', '#6da33a'], groundY: 292,
    pool: ['barn', 'cow', 'pig', 'chicken', 'hay', 'windmill', 'horse', 'tractor', 'dog', 'fence', 'flower', 'tree', 'kite', 'butterfly'],
    colors: { barn: '#e84c3d', cow: '#f5f2ea', pig: '#ffb3c7', chicken: '#f5f2ea', hay: '#f2c531', windmill: '#f2e2c4', horse: '#a5672a', tractor: '#e84c3d', dog: '#c98d4b', fence: '#b07a3e', flower: '#ff6b9d', tree: '#2e8b57', kite: '#ff5d5d', butterfly: '#b678e8' },
    names: ['Lumbung Merah', 'Sapi', 'Babi Pink', 'Ayam', 'Jerami', 'Kincir Angin', 'Kuda'],
    bg(rng) {
      let s = skyFill(rng, this, { birds: 5 }) + sunFace(540, 54, 27);
      // Distant tree line fills the mid band (y 170-290) behind the props.
      s += `<ellipse cx="150" cy="238" rx="48" ry="52" fill="#5da84e"/><rect x="144" y="260" width="12" height="40" fill="#6b4423"/>`;
      s += `<ellipse cx="320" cy="226" rx="54" ry="56" fill="#5da84e"/><rect x="314" y="252" width="12" height="48" fill="#6b4423"/>`;
      s += `<ellipse cx="500" cy="238" rx="46" ry="50" fill="#6b9e4a"/><rect x="494" y="260" width="12" height="40" fill="#6b4423"/>`;
      s += `<ellipse cx="140" cy="300" rx="180" ry="24" fill="#6da33a"/><ellipse cx="510" cy="304" rx="170" ry="22" fill="#6da33a"/>`;
      s += groundFill(rng, this, 302, 392, 'flower');
      return s;
    },
  },
  {
    id: 'playground', name: 'Taman Bermain', emoji: '🎠', dark: false,
    sky: ['#ff7fb0', '#ffa8cc', '#ffe3f0'], ground: ['#a8d84a', '#8bc34a'], groundY: 292,
    pool: ['slide', 'swing', 'seesaw', 'sandbox', 'carousel', 'balloon', 'iceCream', 'teddy', 'kite', 'beachball', 'flower', 'tree'],
    colors: { slide: '#e84c3d', swing: '#4a90d9', seesaw: '#f2a541', sandbox: '#c98d4b', carousel: '#b678e8', balloon: '#ff5d5d', iceCream: '#ff8fb3', teddy: '#c98d4b', kite: '#ff5d5d', beachball: '#ff5d5d', flower: '#ff6b9d', tree: '#2e8b57' },
    names: ['Perosotan', 'Ayunan', 'Jungkat-Jungkit', 'Bak Pasir', 'Komidi Putar', 'Balon', 'Es Krim'],
    bg(rng) {
      let s = skyFill(rng, this, { birds: 4 }) + sunFace(92, 56, 27);
      s += `<ellipse cx="150" cy="300" rx="180" ry="24" fill="#8bc34a"/><ellipse cx="500" cy="304" rx="170" ry="22" fill="#8bc34a"/>`;
      s += groundFill(rng, this, 302, 392, 'flower');
      return s;
    },
  },
];

export function worldById(id) { return WORLDS.find((w) => w.id === id); }
export function skyTriplet(w) { return w.sky.join('/'); }
