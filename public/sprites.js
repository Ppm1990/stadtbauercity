'use strict';

/* Handgezeichnete SVG-Sprites (2,5D-Ansicht) für alle Gebäude. viewBox 0 0 64 64. */

function svg(inner) {
  return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>';
}

function shadow(cx, cy, rx, ry) {
  return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="rgba(0,0,0,0.25)"/>';
}

function windows(x, y, cols, rows, w, h, gap, color) {
  let s = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      s += '<rect x="' + (x + c * (w + gap)) + '" y="' + (y + r * (h + gap)) + '" width="' + w + '" height="' + h + '" rx="1" fill="' + color + '" stroke="rgba(0,0,0,0.3)" stroke-width="0.6"/>';
    }
  }
  return s;
}

function smokeStack(x, y, w, h) {
  return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#7f8c8d" stroke="#555" stroke-width="1"/>' +
    '<rect x="' + (x - 1) + '" y="' + (y - 2) + '" width="' + (w + 2) + '" height="3" fill="#c0392b"/>' +
    '<circle class="smoke" cx="' + (x + w / 2) + '" cy="' + (y - 4) + '" r="3" fill="#ecf0f1"/>' +
    '<circle class="smoke s2" cx="' + (x + w / 2) + '" cy="' + (y - 4) + '" r="2.4" fill="#dfe6e9"/>' +
    '<circle class="smoke s3" cx="' + (x + w / 2) + '" cy="' + (y - 4) + '" r="1.8" fill="#ffffff"/>';
}

function tree(x, y, s) {
  return '<rect x="' + (x - 1 * s) + '" y="' + y + '" width="' + (2 * s) + '" height="' + (6 * s) + '" fill="#795548"/>' +
    '<circle cx="' + x + '" cy="' + (y - 2 * s) + '" r="' + (6 * s) + '" fill="#27ae60"/>' +
    '<circle cx="' + (x - 4 * s) + '" cy="' + (y + 1 * s) + '" r="' + (4 * s) + '" fill="#2ecc71"/>' +
    '<circle cx="' + (x + 4 * s) + '" cy="' + (y + 1 * s) + '" r="' + (4 * s) + '" fill="#2ecc71"/>';
}

const SPRITES = {
  road: svg(
    '<rect x="0" y="0" width="64" height="64" fill="#4a4a52"/>' +
    '<rect x="0" y="0" width="64" height="6" fill="#3c3c44"/>' +
    '<rect x="0" y="58" width="64" height="6" fill="#3c3c44"/>' +
    '<rect x="29" y="6" width="6" height="12" fill="#f1c40f"/>' +
    '<rect x="29" y="26" width="6" height="12" fill="#f1c40f"/>' +
    '<rect x="29" y="46" width="6" height="12" fill="#f1c40f"/>'
  ),

  house: svg(
    shadow(32, 54, 22, 6) +
    '<polygon points="10,40 32,40 54,40 54,56 10,56" fill="#f5d7a1" stroke="#c9a86a" stroke-width="1"/>' +
    '<polygon points="54,40 60,34 60,50 54,56" fill="#e0bd85"/>' +
    '<polygon points="6,40 32,20 58,40" fill="#c0392b" stroke="#96281b" stroke-width="1"/>' +
    '<polygon points="32,20 58,40 60,34 34,16" fill="#e74c3c"/>' +
    '<rect x="44" y="22" width="5" height="9" fill="#a93226"/><rect x="45" y="20" width="3" height="3" fill="#7b241c"/>' +
    '<rect x="28" y="44" width="8" height="12" rx="1" fill="#6e4b2a"/>' +
    windows(14, 43, 2, 1, 7, 7, 5, '#aed6f1')
  ),

  rowhouse: svg(
    shadow(32, 54, 24, 6) +
    '<rect x="8" y="30" width="48" height="26" fill="#e8b4b8" stroke="#c98a8f" stroke-width="1"/>' +
    '<polygon points="4,30 32,14 60,30" fill="#8e44ad" stroke="#6c3483" stroke-width="1"/>' +
    '<polygon points="32,14 60,30 60,32 32,17" fill="#a569bd"/>' +
    '<rect x="28" y="44" width="8" height="12" rx="1" fill="#5d3a1a"/>' +
    windows(12, 34, 4, 2, 7, 6, 3, '#d6eaf8')
  ),

  tower: svg(
    shadow(32, 56, 18, 5) +
    '<rect x="18" y="8" width="28" height="48" fill="#85929e" stroke="#5d6d7e" stroke-width="1"/>' +
    '<polygon points="18,8 32,2 46,8" fill="#aab7b8"/>' +
    '<rect x="30" y="48" width="9" height="8" fill="#34495e"/>' +
    windows(22, 12, 3, 7, 5, 4, 2, '#f9e79f')
  ),

  plant: svg(
    shadow(32, 56, 26, 6) +
    '<rect x="6" y="30" width="34" height="26" fill="#95a5a6" stroke="#616a6b" stroke-width="1"/>' +
    '<polygon points="6,30 23,20 40,30" fill="#7f8c8d"/>' +
    '<rect x="12" y="38" width="8" height="8" fill="#5d6d7e"/>' +
    '<rect x="24" y="38" width="10" height="18" fill="#566573"/>' +
    smokeStack(44, 8, 8, 30) + smokeStack(54, 16, 6, 22) +
    '<circle cx="23" cy="25" r="2.5" fill="#e74c3c"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle>'
  ),

  water: svg(
    shadow(32, 56, 24, 6) +
    '<rect x="8" y="34" width="20" height="22" fill="#f0f3f4" stroke="#b2babb" stroke-width="1"/>' +
    '<polygon points="6,34 18,26 30,34" fill="#5dade2"/>' +
    '<rect x="12" y="42" width="6" height="14" fill="#85c1e9"/>' +
    windows(20, 38, 1, 1, 6, 6, 0, '#d6eaf8') +
    '<ellipse cx="44" cy="40" rx="13" ry="14" fill="#3498db" stroke="#2471a3" stroke-width="1.5"/>' +
    '<ellipse cx="44" cy="34" rx="13" ry="4" fill="#85c1e9"/>' +
    '<path d="M36 40 q4 -4 8 0 q4 4 8 0" stroke="#d6eaf8" stroke-width="1.6" fill="none"/>'
  ),

  pole: svg(
    shadow(32, 56, 8, 3) +
    '<rect x="30" y="14" width="4" height="42" fill="#8d6e63"/>' +
    '<rect x="20" y="18" width="24" height="4" fill="#8d6e63"/>' +
    '<rect x="22" y="15" width="4" height="5" fill="#eceff1"/>' +
    '<rect x="38" y="15" width="4" height="5" fill="#eceff1"/>' +
    '<path d="M24 18 Q32 26 40 18" stroke="#2c3e50" stroke-width="1.4" fill="none"/>'
  ),

  park: svg(
    '<rect x="0" y="0" width="64" height="64" fill="#58a05c"/>' +
    '<path d="M0 44 Q20 36 32 44 T64 40 L64 64 L0 64 Z" fill="#a9dfbf"/>' +
    tree(16, 30, 1.1) + tree(44, 24, 1.3) + tree(50, 46, 0.9) +
    '<rect x="26" y="46" width="12" height="4" rx="1.5" fill="#b08968"/><rect x="27" y="50" width="2" height="5" fill="#8d6e63"/><rect x="35" y="50" width="2" height="5" fill="#8d6e63"/>'
  ),

  school: svg(
    shadow(32, 56, 24, 6) +
    '<rect x="10" y="30" width="44" height="26" fill="#f7dc6f" stroke="#c9a227" stroke-width="1"/>' +
    '<polygon points="6,30 32,16 58,30" fill="#cd6155" stroke="#a93226" stroke-width="1"/>' +
    '<rect x="28" y="44" width="8" height="12" rx="1" fill="#7d3c98"/>' +
    windows(14, 35, 2, 1, 7, 8, 18, '#aed6f1') + windows(43, 35, 1, 1, 7, 8, 0, '#aed6f1') +
    '<rect x="46" y="6" width="2" height="16" fill="#7f8c8d"/>' +
    '<polygon points="48,6 58,9 48,13" fill="#e74c3c"/>' +
    '<circle cx="32" cy="24" r="4" fill="#fff" stroke="#a93226" stroke-width="1"/><path d="M32 21.5 v5 M29.5 24 h5" stroke="#a93226" stroke-width="1.2"/>'
  ),

  police: svg(
    shadow(32, 56, 24, 6) +
    '<rect x="10" y="30" width="44" height="26" fill="#ecf0f1" stroke="#aab7b8" stroke-width="1"/>' +
    '<rect x="10" y="40" width="44" height="6" fill="#2e86c1"/>' +
    '<polygon points="8,30 32,18 56,30" fill="#5d6d7e"/>' +
    '<rect x="28" y="46" width="8" height="10" fill="#34495e"/>' +
    windows(14, 33, 2, 1, 7, 5, 18, '#aed6f1') +
    '<polygon points="32,21 33.5,24.5 37,24.5 34.2,26.8 35.4,30 32,27.9 28.6,30 29.8,26.8 27,24.5 30.5,24.5" fill="#f1c40f" stroke="#b7950b" stroke-width="0.6"/>'
  ),

  fire: svg(
    shadow(32, 56, 24, 6) +
    '<rect x="10" y="28" width="44" height="28" fill="#e74c3c" stroke="#b03a2e" stroke-width="1"/>' +
    '<rect x="10" y="36" width="44" height="5" fill="#f9e79f"/>' +
    '<polygon points="8,28 32,16 56,28" fill="#c0392b"/>' +
    '<rect x="16" y="44" width="13" height="12" fill="#fdf2e9" stroke="#b03a2e" stroke-width="1"/>' +
    '<rect x="35" y="44" width="13" height="12" fill="#fdf2e9" stroke="#b03a2e" stroke-width="1"/>' +
    windows(14, 31, 4, 1, 6, 4, 3, '#fff') +
    '<polygon points="32,19 33.2,22 36.5,22 33.8,24 34.9,27 32,25.2 29.1,27 30.2,24 27.5,22 30.8,22" fill="#fff"/>'
  ),

  shop: svg(
    shadow(32, 56, 24, 6) +
    '<rect x="8" y="28" width="48" height="28" fill="#f4ecf7" stroke="#c39bd3" stroke-width="1"/>' +
    '<polygon points="6,28 14,20 58,20 58,28" fill="#e74c3c"/>' +
    '<rect x="8" y="24" width="48" height="8" fill="#e74c3c"/>' +
    '<rect x="14" y="24" width="6" height="8" fill="#fff"/><rect x="26" y="24" width="6" height="8" fill="#fff"/><rect x="38" y="24" width="6" height="8" fill="#fff"/><rect x="50" y="24" width="6" height="8" fill="#fff"/>' +
    '<rect x="12" y="38" width="22" height="18" fill="#aed6f1" stroke="#5dade2" stroke-width="1.5"/>' +
    '<rect x="40" y="42" width="10" height="14" fill="#8e44ad"/>' +
    '<circle cx="47" cy="49" r="1" fill="#f1c40f"/>'
  ),

  factory: svg(
    shadow(32, 56, 26, 6) +
    '<rect x="6" y="34" width="34" height="22" fill="#b03a2e" stroke="#7b241c" stroke-width="1"/>' +
    '<polygon points="6,34 14,28 22,34 30,28 38,34" fill="#922b21"/>' +
    windows(10, 40, 4, 1, 6, 6, 2, '#f9e79f') +
    smokeStack(44, 12, 8, 32) + smokeStack(54, 20, 6, 24) +
    '<rect x="12" y="48" width="10" height="8" fill="#566573"/>'
  ),

  cityhall: svg(
    shadow(32, 57, 26, 5) +
    '<rect x="8" y="48" width="48" height="8" fill="#d5dbdb"/>' +
    '<rect x="10" y="42" width="44" height="6" fill="#e5e8e8"/>' +
    '<rect x="12" y="26" width="40" height="16" fill="#f4f6f6" stroke="#b2babb" stroke-width="1"/>' +
    '<rect x="16" y="28" width="5" height="14" fill="#d5dbdb"/><rect x="24" y="28" width="5" height="14" fill="#d5dbdb"/><rect x="35" y="28" width="5" height="14" fill="#d5dbdb"/><rect x="43" y="28" width="5" height="14" fill="#d5dbdb"/>' +
    '<polygon points="32,8 46,24 18,24" fill="#f7dc6f" stroke="#c9a227" stroke-width="1"/>' +
    '<circle cx="32" cy="6" r="3" fill="#f1c40f"/>' +
    '<rect x="28" y="34" width="8" height="8" fill="#7d6608"/>'
  ),
};

function flameSvg() {
  return svg(
    '<g>' +
    '<path d="M32 8 C40 20 46 26 46 38 a14 14 0 0 1 -28 0 C18 26 24 20 32 8 Z" fill="#e67e22"/>' +
    '<path d="M32 22 C37 29 41 33 41 40 a9 9 0 0 1 -18 0 C23 33 27 29 32 22 Z" fill="#f1c40f"/>' +
    '<path d="M32 32 C35 36 37 38 37 42 a5 5 0 0 1 -10 0 C27 38 29 36 32 32 Z" fill="#fff"/>' +
    '</g>'
  );
}

function happyFace(level) {
  const color = level >= 66 ? '#2ecc71' : level >= 33 ? '#f39c12' : '#e74c3c';
  let mouth;
  if (level >= 66) mouth = '<path d="M20 38 Q32 50 44 38" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>';
  else if (level >= 33) mouth = '<rect x="22" y="40" width="20" height="3" rx="1.5" fill="#333"/>';
  else mouth = '<path d="M20 46 Q32 34 44 46" stroke="#333" stroke-width="3" fill="none" stroke-linecap="round"/>';
  return svg(
    '<circle cx="32" cy="32" r="24" fill="' + color + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/>' +
    '<circle cx="24" cy="26" r="3.5" fill="#333"/><circle cx="40" cy="26" r="3.5" fill="#333"/>' + mouth
  );
}

window.SPRITES = SPRITES;
window.flameSvg = flameSvg;
window.happyFace = happyFace;
