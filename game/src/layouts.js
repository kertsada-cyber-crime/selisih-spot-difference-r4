// layouts.js — 4 layout templates (fresh). The four frames must read as
// CLEARLY different compositions even at gallery-thumbnail scale (160x100):
// the big props' mass sits in the middle (Panggung), on the left
// (Kiri Berat), on the right (Kanan Berat), or split left+right with no
// centre mass (Simetris). The light side of the heavy layouts holds only
// small props (s <= 0.65) so the mass shift is unmistakable.
// Slots are in a 640x400 panel. `spare` slots host the 'tambah' diff object.
export const LAYOUTS = [
  {
    id: 'panggung', label: 'Panggung Tengah',
    slots: [
      { x: 320, y: 205, s: 1.55 }, { x: 140, y: 240, s: 1.15 }, { x: 500, y: 240, s: 1.15 },
      { x: 110, y: 105, s: 0.85 }, { x: 530, y: 105, s: 0.85 }, { x: 320, y: 85, s: 0.75 },
      { x: 60, y: 300, s: 0.6 }, { x: 580, y: 300, s: 0.6 }, { x: 230, y: 325, s: 0.7 },
      { x: 410, y: 325, s: 0.7 }, { x: 180, y: 150, s: 0.7 }, { x: 460, y: 150, s: 0.7 },
      { x: 320, y: 340, s: 0.6 },
    ],
    spare: [{ x: 90, y: 190, s: 0.55 }, { x: 550, y: 190, s: 0.55 }],
  },
  {
    id: 'kiri-berat', label: 'Kiri Berat',
    slots: [
      { x: 120, y: 195, s: 1.55 }, { x: 240, y: 270, s: 1.4 }, { x: 100, y: 100, s: 1.1 },
      { x: 280, y: 120, s: 0.95 }, { x: 290, y: 210, s: 0.9 }, { x: 60, y: 320, s: 0.6 },
      { x: 200, y: 335, s: 0.65 }, { x: 480, y: 120, s: 0.6 }, { x: 560, y: 220, s: 0.55 },
      { x: 520, y: 310, s: 0.55 }, { x: 590, y: 330, s: 0.55 }, { x: 420, y: 330, s: 0.55 },
      { x: 430, y: 180, s: 0.55 },
    ],
    spare: [{ x: 470, y: 90, s: 0.55 }, { x: 540, y: 290, s: 0.55 }],
  },
  {
    id: 'kanan-berat', label: 'Kanan Berat',
    slots: [
      { x: 520, y: 195, s: 1.55 }, { x: 400, y: 270, s: 1.4 }, { x: 540, y: 100, s: 1.1 },
      { x: 360, y: 120, s: 0.95 }, { x: 350, y: 210, s: 0.9 }, { x: 580, y: 320, s: 0.6 },
      { x: 440, y: 335, s: 0.65 }, { x: 160, y: 120, s: 0.6 }, { x: 80, y: 220, s: 0.55 },
      { x: 120, y: 310, s: 0.55 }, { x: 50, y: 330, s: 0.55 }, { x: 220, y: 330, s: 0.55 },
      { x: 210, y: 180, s: 0.55 },
    ],
    spare: [{ x: 170, y: 90, s: 0.55 }, { x: 100, y: 290, s: 0.55 }],
  },
  {
    id: 'simetris', label: 'Simetris',
    slots: [
      { x: 150, y: 200, s: 1.5 }, { x: 490, y: 200, s: 1.5 }, { x: 320, y: 120, s: 0.95 },
      { x: 320, y: 290, s: 1.2 }, { x: 90, y: 320, s: 0.7 }, { x: 550, y: 320, s: 0.7 },
      { x: 120, y: 95, s: 0.85 }, { x: 520, y: 95, s: 0.85 }, { x: 240, y: 330, s: 0.65 },
      { x: 400, y: 330, s: 0.65 }, { x: 320, y: 210, s: 1.0 }, { x: 200, y: 140, s: 0.75 },
      { x: 440, y: 140, s: 0.75 },
    ],
    spare: [{ x: 60, y: 200, s: 0.55 }, { x: 580, y: 200, s: 0.55 }],
  },
];
