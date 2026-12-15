// modes.js — 8 mode SELISIH (fresh).
export const MODES = [
  { id: 'normal', name: 'Normal', icon: '🔍', desc: 'Santai, tanpa timer. Cari semua perbedaan.' },
  { id: 'lentera', name: 'Lentera', icon: '🏮', desc: 'Gelap! Hanya lingkaran cahaya mengikuti kursor — satu per panel, sinkron.' },
  { id: 'kilat', name: 'Kilat', icon: '⚡', desc: '60 detik per adegan. Streak melipatgandakan skor.' },
  { id: 'cermin', name: 'Cermin', icon: '🪞', desc: 'Panel B dicerminkan horizontal. Koordinat klik tetap sama.' },
  { id: 'hati', name: 'Hati', icon: '❤️', desc: '3 nyawa. Salah klik −1 hati. Habis = coba lagi.' },
  { id: 'malam', name: 'Malam', icon: '🌙', desc: 'Selubung gelap + bintang. Lampu dan jendela bercahaya.' },
  { id: 'rush', name: 'Timed Rush', icon: '⏱️', desc: '60 detik total lintas adegan. Tiap temuan +5 detik.' },
  { id: 'zoom', name: 'Zoom', icon: '🔎', desc: 'Kaca pembesar 2× mengikuti kursor di kedua panel.' },
];
export function modeById(id) { return MODES.find((m) => m.id === id) || MODES[0]; }
