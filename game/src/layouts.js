// layouts.js — 4 layout templates (fresh). No two scenes in a world share the
// same composition frame: scenes cycle through all four templates.
// Slots are in a 640x400 panel. `spare` slots host the 'tambah' diff object.
export const LAYOUTS = [
  {
    id: 'panggung', label: 'Panggung Tengah',
    slots: [
      { x: 320, y: 215, s: 1.5 }, { x: 150, y: 235, s: 1.2 }, { x: 490, y: 235, s: 1.2 },
      { x: 110, y: 105, s: 0.9 }, { x: 530, y: 105, s: 0.9 }, { x: 320, y: 88, s: 0.8 },
      { x: 60, y: 300, s: 0.65 }, { x: 580, y: 300, s: 0.65 }, { x: 230, y: 325, s: 0.7 },
      { x: 410, y: 325, s: 0.7 }, { x: 180, y: 150, s: 0.7 }, { x: 460, y: 150, s: 0.7 },
      { x: 320, y: 335, s: 0.6 },
    ],
    spare: [{ x: 90, y: 190, s: 0.55 }, { x: 550, y: 190, s: 0.55 }],
  },
  {
    id: 'kiri-berat', label: 'Kiri Berat',
    slots: [
      { x: 140, y: 200, s: 1.55 }, { x: 250, y: 265, s: 1.25 }, { x: 95, y: 105, s: 0.9 },
      { x: 300, y: 105, s: 1.0 }, { x: 420, y: 180, s: 0.85 }, { x: 320, y: 215, s: 0.9 },
      { x: 520, y: 120, s: 0.8 }, { x: 560, y: 225, s: 0.9 }, { x: 480, y: 305, s: 0.7 },
      { x: 380, y: 325, s: 0.65 }, { x: 200, y: 335, s: 0.7 }, { x: 60, y: 320, s: 0.65 },
      { x: 580, y: 335, s: 0.6 },
    ],
    spare: [{ x: 470, y: 90, s: 0.55 }, { x: 540, y: 290, s: 0.55 }],
  },
  {
    id: 'kanan-berat', label: 'Kanan Berat',
    slots: [
      { x: 500, y: 200, s: 1.55 }, { x: 390, y: 265, s: 1.25 }, { x: 545, y: 105, s: 0.9 },
      { x: 340, y: 105, s: 1.0 }, { x: 220, y: 180, s: 0.85 }, { x: 320, y: 215, s: 0.9 },
      { x: 120, y: 120, s: 0.8 }, { x: 80, y: 225, s: 0.9 }, { x: 160, y: 305, s: 0.7 },
      { x: 260, y: 325, s: 0.65 }, { x: 440, y: 335, s: 0.7 }, { x: 580, y: 320, s: 0.65 },
      { x: 60, y: 335, s: 0.6 },
    ],
    spare: [{ x: 170, y: 90, s: 0.55 }, { x: 100, y: 290, s: 0.55 }],
  },
  {
    id: 'simetris', label: 'Simetris',
    slots: [
      { x: 160, y: 200, s: 1.3 }, { x: 480, y: 200, s: 1.3 }, { x: 320, y: 150, s: 1.1 },
      { x: 320, y: 285, s: 1.2 }, { x: 90, y: 320, s: 0.7 }, { x: 550, y: 320, s: 0.7 },
      { x: 120, y: 95, s: 0.85 }, { x: 520, y: 95, s: 0.85 }, { x: 240, y: 330, s: 0.65 },
      { x: 400, y: 330, s: 0.65 }, { x: 320, y: 90, s: 0.7 }, { x: 200, y: 140, s: 0.8 },
      { x: 440, y: 140, s: 0.8 },
    ],
    spare: [{ x: 60, y: 200, s: 0.55 }, { x: 580, y: 200, s: 0.55 }],
  },
];
