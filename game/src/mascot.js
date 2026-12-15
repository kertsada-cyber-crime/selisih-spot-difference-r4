// mascot.js — Si Lensa, burung hantu detektif berkaca pembesar (fresh).
export function mascotSVG(pose = 'idle') {
  const jump = pose === 'celebrate' ? ' transform="translate(0 -8)"' : '';
  const arm = pose === 'hint'
    ? `<path d="M 34 30 L 52 12" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M 34 30 Q 44 40 38 48" stroke="#8a5a2b" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Si Lensa"><g${jump}>`
    + `<ellipse cx="60" cy="108" rx="34" ry="7" fill="#000" opacity="0.12"/>`
    + `<ellipse cx="60" cy="66" rx="34" ry="38" fill="#8a5a2b"/>`
    + `<ellipse cx="60" cy="76" rx="20" ry="20" fill="#f5f2ea" opacity="0.55"/>`
    + `<polygon points="34,38 28,14 50,28" fill="#8a5a2b"/><polygon points="86,38 92,14 70,28" fill="#8a5a2b"/>`
    + `<circle cx="46" cy="52" r="15" fill="#f5f2ea"/><circle cx="74" cy="52" r="15" fill="#f5f2ea"/>`
    + `<circle cx="46" cy="52" r="6.5" fill="#26221f"/><circle cx="74" cy="52" r="6.5" fill="#26221f"/>`
    + `<circle cx="48" cy="50" r="2.2" fill="#fff"/><circle cx="76" cy="50" r="2.2" fill="#fff"/>`
    + `<path d="M 56 66 L 60 72 L 64 66 Z" fill="#f2a541"/>`
    + `<path d="M 48 82 Q 60 88 72 82" stroke="#5d3517" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    + `<path d="M 26 62 Q 14 70 22 82" stroke="#8a5a2b" stroke-width="7" fill="none" stroke-linecap="round"/>`
    + arm
    + `<circle cx="86" cy="30" r="17" fill="#bfe3f2" opacity="0.45" stroke="#5d6b84" stroke-width="4"/>`
    + `<path d="M 98 42 L 110 54" stroke="#5d6b84" stroke-width="5" stroke-linecap="round"/>`
    + `<path d="M 44 20 L 76 20 L 72 12 L 48 12 Z" fill="#2c3a55"/>`
    + `</g></svg>`;
}
