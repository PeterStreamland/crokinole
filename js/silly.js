// Disguises people can wear, and what their discs do after being knocked off the board. Looks only: nothing here
// can change a shot or a score.

const TAU = Math.PI * 2, INK = '#1a0b2c';
const cl = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = k => k * k * (3 - 2 * k);
const shape = (c, pts, fill, line = 0.12) => { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } };
const ell = (c, x, y, a, b, fill, line = 0.12, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot, 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
const path = (c, pts, w, col) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.stroke(); };
/** Speech and sound effects, shifted or shrunk to stay inside c.room, the part of the scene that is on screen. */
const words = (c, x, y, text, size, col = '#fff') => {
  const [l, r, top] = c.room, font = s => { c.font = `${s}px "Jersey 10", sans-serif`; return c.measureText(text).width / 2 + 0.25; };
  let half = font(size);
  if (half * 2 > r - l) { size *= (r - l) / (half * 2); half = font(size); }
  x = Math.max(l + half, Math.min(r - half, x)); y = Math.max(top + size * 0.5, y);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 0.4; c.strokeStyle = INK; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y);
};

/**
 * Where the parts of a face are, in head units: the head is a circle of radius 1 at 0,0 with its crown at y = -1.
 * eyes: [x, y, lens radius] each. nose: [x, y, r]. lip: [x, y, half the width of a moustache]. edge: [x, y] where the
 * face ends. box: [x0, y0, x1, y1] around the whole head. This is a disc's face; js/cast.js has one per character.
 */
const DISC = { eyes: [[-0.36, -0.12, 0.33], [0.36, -0.12, 0.33]], nose: [0, 0.16, 0.25], lip: [0, 0.47, 0.66], edge: [0.98, -0.2], box: [-0.98, -1.08, 1, 0.96] };

/** wear(c, at) draws a disguise. sits: 'brow' pulls a hat down to the forehead, 'top' balances it on the crown. */
/** The twirly moustache that marks out an evil twin. On a disc it goes higher up, because there is no nose in the way. */
export function villain(c, { lip: [x, y, w] } = { lip: [0, 0.3, 0.62] }) {
  const k = w * 1.2, col = '#17101c';
  for (const s of [-1, 1]) {
    const p = (a, b) => [x + s * a * k, y + b * k];
    shape(c, [p(0, -0.14), p(0.3, -0.1), p(0.62, 0.06), p(0.95, -0.04), p(0.7, 0.24), p(0.34, 0.26), p(0, 0.08)], col, 0);
    path(c, [p(0.6, 0.14), p(0.92, 0.04), p(1.1, -0.2), p(1.04, -0.46), p(0.82, -0.5), p(0.76, -0.32)], 0.13 * k / 0.74, col);
  }
}

const plunger = (c, cup, rim, stick) => { path(c, [[0.08, -1.2], [0.24, -2]], 0.26, INK); path(c, [[0.08, -1.2], [0.24, -2]], 0.15, stick); shape(c, [[-0.6, -0.7], [-0.52, -1.04], [-0.2, -1.32], [0.3, -1.32], [0.56, -1.04], [0.64, -0.7]], cup); ell(c, 0.02, -0.68, 0.66, 0.14, rim, 0.1); };

export const DISGUISES = [
  { id: 'none', name: 'No disguise', wear() {} },
  { id: 'tache', name: 'Perfectly Normal Man', wear(c, { eyes, nose, lip } = DISC) {
    const [[ax, ay, ar], [bx, by, br]] = eyes, [nx, ny, nr] = nose, [lx, ly, w] = lip, mo = (x, y) => [lx + x * w, ly + y * w];
    for (const [x, y, r] of eyes) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = 0.15; c.strokeStyle = INK; c.stroke(); path(c, [[x - r * 0.75, y - r * 1.45], [x + r * 0.75, y - r * 1.5]], 0.19, '#2b1a14'); }
    path(c, [[ax + ar, ay], [bx - br, by]], 0.14, INK);
    ell(c, nx, ny, nr * 0.8, nr * 1.08, '#f0a088', 0.09); shape(c, [mo(0, -0.16), mo(0.46, -0.22), mo(1, 0.17), mo(0.4, 0.23), mo(0, 0.08), mo(-0.4, 0.23), mo(-1, 0.17), mo(-0.46, -0.22)], '#2b1a14', 0.05);
  } },
  { id: 'cone', name: 'Traffic Cone', need: { stat: 'wins', n: 1, text: 'Win a match' }, sits: 'top', wear(c) {
    shape(c, [[-0.46, -0.66], [-0.13, -1.86], [0.13, -1.86], [0.46, -0.66]], '#ff6a1c'); shape(c, [[-0.37, -1], [-0.28, -1.32], [0.28, -1.32], [0.37, -1]], '#fff', 0); shape(c, [[-0.82, -0.52], [-0.82, -0.7], [0.82, -0.7], [0.82, -0.52]], '#e0510e');
  } },
  { id: 'bag', name: 'Bag of Shame', need: { stat: 'losses', n: 1, text: 'Lose a match' }, wear(c, { eyes, lip, box } = DISC) {
    const [x0, y0, x1, y1] = box, X = u => x0 + (x1 - x0) * u, Y = v => y0 + (y1 - y0) * v, gap = eyes[1][0] - eyes[0][0], [lx, ly, w] = lip;
    shape(c, [[0, 0.99], [0.02, 0.03], [0.19, 0.08], [0.34, 0.01], [0.5, 0.07], [0.67, 0], [0.84, 0.07], [0.98, 0.02], [1, 0.99], [0.75, 0.95], [0.5, 1], [0.25, 0.95]].map(([u, v]) => [X(u), Y(v)]), '#c99a5c');
    for (const [x, y] of eyes) { ell(c, x, y, gap * 0.44, gap * 0.4, '#fff', 0.09); ell(c, x + gap * 0.08, y + 0.02, gap * 0.18, gap * 0.2, INK, 0); }
    path(c, [[lx - w * 0.55, ly + 0.12], [lx, ly], [lx + w * 0.55, ly + 0.12]], 0.12, INK); path(c, [[X(0.09), Y(0.24)], [X(0.14), Y(0.72)]], 0.07, '#8d6430');
  } },
  { id: 'pants', name: 'Pants on Head', need: { stat: 'died', n: 10, text: 'Get 10 discs knocked off' }, wear(c) {
    shape(c, [[-0.98, -0.34], [-0.86, -0.98], [-0.3, -1.3], [0.3, -1.3], [0.86, -0.98], [0.98, -0.34], [0.5, -0.44], [0.2, -0.76], [-0.2, -0.76], [-0.5, -0.44]], '#f6f2e8'); path(c, [[-0.8, -0.4], [-0.5, -0.5]], 0.1, '#d8402f'); path(c, [[0.8, -0.4], [0.5, -0.5]], 0.1, '#d8402f');
    path(c, [[0, -1.22], [0, -0.86]], 0.08, '#a9a08c'); ell(c, 0.3, -1.04, 0.14, 0.09, '#b98a3a', 0);
  } },
  { id: 'clown', name: 'Absolute Clown', need: { stat: 'twenties', n: 5, text: 'Sink 5 twenties' }, wear(c, { nose: [nx, ny, nr] } = DISC) {
    for (const s of [-1, 1]) for (const [x, y, r] of [[0.86, -0.66, 0.38], [1.02, -0.28, 0.32], [0.62, -0.98, 0.32]]) ell(c, s * x, y, r, r, '#35c94e', 0.09);
    ell(c, nx, ny, nr, nr, '#ff2b2b', 0.1); ell(c, nx - nr * 0.28, ny - nr * 0.32, nr * 0.28, nr * 0.28, '#ffd0d0', 0); shape(c, [[-0.26, -1], [0, -1.7], [0.26, -1]], '#ffd21f'); ell(c, 0, -1.72, 0.14, 0.14, '#ff2b2b', 0.08);
  } },
  { id: 'pirate', name: 'Budget Pirate', need: { stat: 'wins', n: 3, text: 'Win 3 matches' }, wear(c, { eyes: [, [ex, ey, er]], edge } = DISC) {
    shape(c, [[-1.16, -0.48], [-0.86, -0.92], [-0.52, -1.18], [0, -1.62], [0.52, -1.18], [0.86, -0.92], [1.16, -0.48], [0.5, -0.66], [0, -0.7], [-0.5, -0.66]], '#231a35'); path(c, [[-1.02, -0.54], [-0.5, -0.76], [0, -0.8], [0.5, -0.76], [1.02, -0.54]], 0.1, '#ffc92e');
    ell(c, 0, -1.14, 0.21, 0.2, '#fff', 0); ell(c, -0.08, -1.14, 0.05, 0.06, INK, 0); ell(c, 0.08, -1.14, 0.05, 0.06, INK, 0); path(c, [[-0.24, -0.92], [0.24, -0.86]], 0.08, '#fff');
    path(c, [[-0.9, -0.42], [ex, ey], edge], 0.09, INK); ell(c, ex, ey, er * 0.9, er * 0.82, INK, 0);
  } },
  { id: 'viking', name: 'Angry Viking', need: { stat: 'ditched', n: 15, text: 'Knock off 15 discs' }, wear(c, { eyes: [[ax], [bx]], nose: [, ny] } = DISC) {
    const mid = (ax + bx) / 2;
    for (const s of [-1, 1]) shape(c, [[s * 0.76, -0.86], [s * 1.18, -0.98], [s * 1.26, -1.6], [s * 1.5, -1.06], [s * 1.26, -0.58], [s * 0.8, -0.5]], '#f3e6c2');
    shape(c, [[-0.94, -0.44], [-0.84, -0.94], [-0.44, -1.28], [0, -1.38], [0.44, -1.28], [0.84, -0.94], [0.94, -0.44]], '#9aa3b8'); shape(c, [[-0.98, -0.36], [-0.98, -0.56], [0.98, -0.56], [0.98, -0.36]], '#c98a2e'); for (const [w, s] of [[0.32, INK], [0.19, '#c98a2e']]) path(c, [[0, -1.3], [mid * 0.55, -0.95], [mid, -0.5], [mid, ny - 0.1]], w, s);
  } },
  { id: 'plunger', name: 'Plumbing Accident', need: { stat: 'win_pool8', n: 1, text: 'Win at Carrooka 8' }, sits: 'top', wear(c) { plunger(c, '#d8402f', '#a82a1e', '#d79a4c'); } },
  { id: 'trophy', name: 'The Golden Plunger', need: { stat: 'cup_won', n: 1, text: 'Win the tournament' }, sits: 'top', wear(c) {
    plunger(c, '#ffd21f', '#c98a10', '#ffe98a'); path(c, [[-0.36, -0.86], [-0.24, -1.1]], 0.1, '#fffbe0');
    for (const [x, y] of [[-0.72, -1.5], [0.86, -1.24]]) { path(c, [[x - 0.15, y], [x + 0.15, y]], 0.07, '#fff'); path(c, [[x, y - 0.15], [x, y + 0.15]], 0.07, '#fff'); }
  } },
  { id: 'sleuth', name: 'The Great Detective', need: { stat: 'boss_gold', n: 1, text: 'Solve the case in Story mode' }, wear(c, { eyes: [, [ex, ey, er]] } = DISC) {
    shape(c, [[-1.22, -0.36], [-0.8, -0.72], [0.8, -0.72], [1.22, -0.36], [0.6, -0.52], [-0.6, -0.52]], '#7a5a32'); shape(c, [[-0.86, -0.6], [-0.78, -1.06], [-0.4, -1.4], [0, -1.48], [0.4, -1.4], [0.78, -1.06], [0.86, -0.6]], '#a8804a');
    for (const x of [-0.45, 0, 0.45]) path(c, [[x, -0.66], [x * 0.75, -1.34]], 0.06, '#6d4a26'); for (const y of [-0.86, -1.1]) path(c, [[-0.74, y], [0.74, y]], 0.06, '#c8a468');
    shape(c, [[-0.34, -1.42], [-0.44, -1.72], [0, -1.54], [0.44, -1.72], [0.34, -1.42], [0, -1.48]], '#7a5a32', 0.06);
    c.beginPath(); c.arc(ex, ey, er * 1.25, 0, TAU); c.lineWidth = 0.14; c.strokeStyle = '#e0b040'; c.stroke(); path(c, [[ex + er * 0.95, ey + er * 0.95], [ex + er * 2, ey + er * 2.2]], 0.16, '#5a3a2a');
  } },
  { id: 'foil', name: 'Tin Foil Hat', need: { stat: 'winOnline', n: 1, text: 'Win an online match' }, wear(c) {
    shape(c, [[-1, -0.4], [-0.72, -0.8], [-0.4, -1.1], [-0.06, -1.82], [0.12, -1.24], [0.5, -1.02], [0.74, -0.74], [1, -0.42], [0.4, -0.56], [0, -0.48], [-0.5, -0.58]], '#c3ccd8'); path(c, [[-0.5, -0.76], [-0.1, -1.2], [-0.04, -1.6]], 0.08, '#fff'); path(c, [[0.1, -0.7], [0.3, -0.96], [0.6, -0.68]], 0.08, '#7f8a9c');
  } },
  { id: 'crown', name: 'Burger King', need: { stat: 'winHard', n: 1, text: 'Beat the Hard computer' }, wear(c) {
    shape(c, [[-0.86, -0.5], [-0.98, -1.4], [-0.5, -1], [-0.26, -1.62], [0, -1.04], [0.26, -1.62], [0.5, -1], [0.98, -1.4], [0.86, -0.5]], '#ffc92e'); for (const [x, y, s] of [[-0.5, -0.74, '#e0304a'], [0, -0.76, '#2b8bff'], [0.5, -0.74, '#35c94e']]) ell(c, x, y, 0.13, 0.13, s, 0.06);
  } },
];

// Death sequences ---------------------------------------------------------
// Drawn in units of one disc radius with the disc at 0,0, in a box 7 wide reaching 4.8 up and 2.2 down.
// play(c, t, tok): t runs 0 to 1. tok(x, y, { rot, sx, sy, mood }) stamps the disc, face, disguise and all.
export const BOX = { w: 7, h: 7, x: 3.5, y: 4.8 };

const puff = (c, x, y, k, col = '#efe9ff') => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = 0.4 + k * 1.1; ell(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 0.52 * (1 - k), 0.52 * (1 - k), col, 0.08); } };
const water = (c, k, y = 0.9) => { if (k <= 0) return; ell(c, 0, y, 2.5 * k, 0.75 * k, '#2c56c4'); ell(c, 0, y, 1.8 * k, 0.48 * k, '#1c3590', 0); path(c, [[-1.4 * k, y - 0.2], [-0.8 * k, y - 0.3]], 0.1, '#a9c4ff'); };
const splash = (c, k, y = 0.6) => { if (k <= 0 || k >= 1) return; for (let i = -3; i <= 3; i++) ell(c, i * 0.32 * (1 + k * 1.5), y - Math.sin(k * Math.PI) * (2.4 - Math.abs(i) * 0.42), 0.2 * (1.2 - k), 0.28 * (1.2 - k), '#bcd6ff', 0.07); };

export const DEATHS = [
  { id: 'keel', name: 'Gives Up the Ghost', secs: 3, sounds: [[0.02, 'wobble'], [0.28, 'thud'], [0.42, 'ghost']], play(c, t, tok) {
    const f = ease(cl(t, 0.22, 0.3)), out = 1 - cl(t, 0.9, 1);
    tok(Math.sin(t * 60) * 0.25 * (1 - f), 0.7 * f, { sx: (f ? 1 : Math.max(0.15, Math.abs(Math.cos(t * 42)))) * out, sy: (1 - 0.52 * f) * out, mood: f ? 'dead' : 'scared' });
    const g = cl(t, 0.36, 0.95);
    if (g > 0 && g < 1) {
      c.save(); c.translate(Math.sin(g * 14) * 0.5, 0.1 - g * 3.2); c.scale(0.95, 0.95);
      for (const s of [-1, 1]) shape(c, [[s * 0.6, -0.1], [s * (1.5 + 0.2 * Math.sin(g * 60)), -0.8 - 0.4 * Math.sin(g * 60)], [s * 1.35, 0.1], [s * 0.7, 0.35]], '#ffffff', 0.09);
      shape(c, [[-0.75, 0.9], [-0.78, -0.2], [-0.5, -0.78], [0, -0.95], [0.5, -0.78], [0.78, -0.2], [0.75, 0.9], [0.4, 0.62], [0, 0.92], [-0.4, 0.62]], '#e4f0ff');
      ell(c, -0.28, -0.24, 0.13, 0.17, INK, 0); ell(c, 0.28, -0.24, 0.13, 0.17, INK, 0); path(c, [[-0.25, 0.3], [0, 0.18], [0.25, 0.3]], 0.11, INK);
      c.beginPath(); c.ellipse(0, -1.32, 0.52, 0.17, 0, 0, TAU); c.lineWidth = 0.16; c.strokeStyle = '#ffc92e'; c.stroke(); c.restore();
    }
  } },
  { id: 'drama', name: 'Drama Queen', secs: 4.2, sounds: [[0.02, 'gasp'], [0.26, 'thud'], [0.44, 'gasp'], [0.66, 'thud'], [0.8, 'gasp'], [0.88, 'thud']], play(c, t, tok) {
    const sauce = cl(t, 0.27, 0.9), down = (a, b) => ease(cl(t, a, b)), fall = t < 0.42 ? down(0.2, 0.27) : t < 0.5 ? 1 - down(0.42, 0.48) : t < 0.76 ? down(0.6, 0.67) : t < 0.86 ? 1 - 0.6 * down(0.76, 0.8) : 0.4 + 0.6 * down(0.85, 0.89);
    const reel = (1 - fall) * Math.sin(t * 38) * 0.8, end = 1 - cl(t, 0.95, 1);
    ell(c, 0.3, 1.12, 2.3 * sauce * end, 0.55 * sauce * end, '#d8201c', 0.1);
    tok(reel + fall * 0.4, 0.62 * fall, { rot: fall * 1.45 + reel * 0.4, sx: end, sy: end, mood: fall > 0.9 ? 'dead' : 'scared' });
    if (t < 0.2) words(c, 0, -2, 'AAARGH!', 1.5); else if (t > 0.29 && t < 0.4) words(c, 0, -1.5, 'ow.', 1.3); else if (t > 0.45 && t < 0.6) words(c, 0, -2, 'AND ALSO', 1.4); else if (t > 0.77 && t < 0.86) words(c, 0, -1.7, 'tell my mum', 1.15);
  } },
  { id: 'funeral', name: 'Tiny Funeral', secs: 4.4, need: { stat: 'died', n: 10, text: 'Get 10 discs knocked off' }, sounds: [[0.12, 'thud'], [0.26, 'bell'], [0.44, 'bell'], [0.62, 'bell'], [0.8, 'pop']], play(c, t, tok) {
    const end = cl(t, 0.95, 1), sink = ease(cl(t, 0.03, 0.2)), up = ease(cl(t, 0.2, 0.28)), walk = ease(cl(t, 0.3, 0.42)), bow = Math.max(0, Math.sin(cl(t, 0.46, 0.7) * TAU * 1.5)) * 0.35;
    if (sink < 1) { c.save(); c.beginPath(); c.rect(-3, -5, 6, 5.9); c.clip(); tok(0, sink * 2, { mood: 'scared' }); c.restore(); }
    c.save(); c.scale(1 - end, 1 - end);
    shape(c, [[-0.85, 0.7], [-0.85, 0.7 - 1.9 * up], [-0.5, 0.7 - 2.45 * up], [0.5, 0.7 - 2.45 * up], [0.85, 0.7 - 1.9 * up], [0.85, 0.7]], '#a7a9bd'); if (up === 1) { words(c, 0, -0.86, 'RIP', 1.05, '#fff'); path(c, [[-0.45, -0.2], [0.45, -0.2]], 0.1, '#6d6f86'); }
    ell(c, 0, 1, 1.7 * sink, 0.5 * sink, '#6b4028');
    for (const s of [-1, 1]) if (walk > 0) { c.save(); c.translate(s * (3.6 - walk * 1.45), 0.55 + 0.12 * Math.abs(Math.sin(walk * 12))); c.rotate(-s * bow); c.scale(0.62, 0.62); tok(0, 0, { mood: 'calm', bald: true }); shape(c, [[-0.95, -0.62], [-0.95, -0.82], [-0.55, -0.82], [-0.55, -1.7], [0.55, -1.7], [0.55, -0.82], [0.95, -0.82], [0.95, -0.62]], '#1f1a2c'); c.restore(); }
    const f = cl(t, 0.54, 0.62); if (f > 0) { const y = -0.4 + f * 1.2; path(c, [[-0.5, y], [0.1, y + 0.1]], 0.12, '#2f9a3f'); ell(c, 0.2, y + 0.1, 0.2, 0.2, '#ff4a6d', 0.07); }
    // One last thought from below.
    const h = ease(cl(t, 0.78, 0.84)); if (h > 0) { c.save(); c.beginPath(); c.rect(-3, -5, 6, 6.05); c.clip(); c.translate(0.75, 1.9 - h * 1.95); path(c, [[0, 1.2], [0, 0.4]], 0.46, INK); path(c, [[0, 1.2], [0, 0.4]], 0.3, '#f0b98e'); ell(c, 0, 0.2, 0.34, 0.32, '#f0b98e', 0.09); for (const [x, y] of [[-0.3, -0.56], [0.26, -0.58]]) { path(c, [[x * 0.4, 0], [x, y]], 0.28, INK); path(c, [[x * 0.4, 0], [x, y]], 0.15, '#f0b98e'); } c.restore(); }
    c.restore();
  } },
  { id: 'gull', name: 'Seagull', secs: 3, need: { stat: 'ditched', n: 10, text: 'Knock off 10 discs' }, sounds: [[0.05, 'squawk'], [0.36, 'squawk'], [0.66, 'splat']], play(c, t, tok) {
    const dive = ease(cl(t, 0.05, 0.38)), off = ease(cl(t, 0.42, 0.85)), x = -4.8 + dive * 4.8 + off * 5, y = -4.4 + dive * 2.9 - off * 3.4, flap = Math.sin(t * 70);
    if (off <= 0) tok(Math.sin(t * 40) * 0.12, 0, { mood: 'scared' }); else if (off < 1) tok(x, y + 1.45, { rot: Math.sin(t * 40) * 0.3, mood: 'scared' });
    if (off < 1) {
      c.save(); c.translate(x, y);
      shape(c, [[-0.2, -0.2], [-1.2, -0.7 - flap * 0.9], [-2.1, -0.4 - flap * 1.3], [-1.1, 0.12], [-0.2, 0.3]], '#aab4c8'); shape(c, [[0.3, -0.2], [0.2, -1 - flap * 0.8], [-0.5, -1.5 - flap * 1.2], [-0.6, -0.4], [-0.3, 0.2]], '#c9d1e0');
      ell(c, 0, 0.1, 1.1, 0.55, '#ffffff'); ell(c, 0.98, -0.42, 0.48, 0.44, '#ffffff'); shape(c, [[1.32, -0.5], [2, -0.22], [1.32, -0.12]], '#ffb21f', 0.09); path(c, [[0.92, -0.72], [1.26, -0.56]], 0.11, INK); ell(c, 1.1, -0.44, 0.1, 0.1, INK, 0); path(c, [[-0.1, 0.6], [-0.1, 0.95]], 0.13, '#ffb21f'); path(c, [[0.3, 0.6], [0.3, 0.95]], 0.13, '#ffb21f'); c.restore();
    }
    const p = cl(t, 0.54, 0.66); if (p > 0 && p < 1) ell(c, 0.6, -3.6 + p * 4.4, 0.18, 0.34, '#fff', 0.08);
    const s = cl(t, 0.66, 0.7) * (1 - cl(t, 0.94, 1)); if (s > 0) { for (const [a, b, r] of [[0, 0.9, 0.7], [0.75, 0.7, 0.3], [-0.72, 1.05, 0.32], [0.45, 1.25, 0.26]]) ell(c, 0.6 + a * s, b, r * s, r * 0.55 * s, '#fbfbf2', 0.08); ell(c, 0.6, 0.9, 0.24 * s, 0.14 * s, '#5f6b3a', 0); }
  } },
  { id: 'plank', name: 'Walk the Plank', secs: 4, need: { stat: 'wins', n: 2, text: 'Win 2 matches' }, sounds: [[0.3, 'wobble'], [0.52, 'splash'], [0.88, 'burp']], play(c, t, tok) {
    const sea = ease(cl(t, 0, 0.1)) * (1 - cl(t, 0.94, 1)), walk = cl(t, 0.08, 0.32), wob = t > 0.32 && t < 0.42 ? Math.sin(t * 130) * 0.16 : 0, drop = cl(t, 0.42, 0.52), back = cl(t, 0.52, 0.62);
    water(c, sea, 1.35);
    if (drop < 1) { const x = -2.4 + walk * 2.5 + drop * 0.5; c.save(); if (drop > 0) { c.beginPath(); c.rect(-4, -5, 8, 6.5); c.clip(); } tok(x, -1.6 - Math.abs(Math.sin(walk * 13)) * 0.22 + wob - Math.sin(drop * 2.4) * 0.8 + drop * drop * 4.4, { rot: drop * 3 + wob, mood: 'scared' }); c.restore(); }
    if (back < 1) shape(c, [[-3.5 - back * 3, -0.62], [0.55 - back * 4, -0.55 + wob], [0.55 - back * 4, -0.25 + wob], [-3.5 - back * 3, -0.25]], '#9a6034');
    splash(c, cl(t, 0.5, 0.66), 1.1);
    const s = cl(t, 0.6, 0.84); if (s > 0 && s < 1) { const x = 2.2 - s * 4.4, up = Math.sin(s * Math.PI); c.save(); c.beginPath(); c.rect(-4, -5, 8, 6.45); c.clip(); shape(c, [[x - 0.8, 1.6], [x - 0.2, 1.5 - up * 1.3], [x + 0.6, 1.5 - up * 2], [x + 0.45, 1.6]], '#6d7c96'); c.restore(); path(c, [[x + 0.9, 1.45], [x + 1.6, 1.4]], 0.12, '#dbe8ff'); }
    if (t > 0.86 && t < 0.96) words(c, 0, -0.3, 'BURP', 1.6);
  } },
  { id: 'bog', name: 'Flushed', secs: 3.6, need: { stat: 'twenties', n: 10, text: 'Sink 10 twenties' }, sounds: [[0.22, 'splat'], [0.34, 'flush'], [0.8, 'pop']], play(c, t, tok) {
    const k = ease(cl(t, 0, 0.1)) * (1 - ease(cl(t, 0.93, 1))), jump = cl(t, 0.1, 0.24), swirl = cl(t, 0.3, 0.72), shake = swirl > 0 && swirl < 1 ? Math.sin(t * 160) * 0.05 : 0;
    c.save(); c.translate(shake, 1.6); c.scale(k, k); c.translate(0, -1.6);
    shape(c, [[-1.15, -2.9], [1.15, -2.9], [1.05, -0.9], [-1.05, -0.9]], '#f4f4fb'); shape(c, [[-1.3, -3.2], [1.3, -3.2], [1.3, -2.85], [-1.3, -2.85]], '#ffffff'); path(c, [[0.55, -2.4], [0.95, -2.4 + (swirl > 0 && swirl < 0.5 ? 0.4 : 0)]], 0.18, '#ffc92e');
    shape(c, [[-1.5, 0], [-1.1, 1.1], [-0.6, 1.4], [-0.75, 2], [0.75, 2], [0.6, 1.4], [1.1, 1.1], [1.5, 0]], '#e6e7f3'); ell(c, 0, -0.1, 1.66, 0.8, '#ffffff'); ell(c, 0, -0.1, 1.22, 0.54, '#3f7bd8');
    if (swirl > 0 && swirl < 1) for (let i = 0; i < 3; i++) { const a = t * 40 + i * TAU / 3; path(c, [[Math.cos(a) * 1, -0.1 + Math.sin(a) * 0.42], [Math.cos(a + 0.7) * 0.7, -0.1 + Math.sin(a + 0.7) * 0.3]], 0.1, '#cfe2ff'); }
    c.restore();
    if (swirl < 1) { const a = swirl * 22, r = 0.55 * (1 - swirl), s = (1 - 0.35 * jump) * (1 - swirl * 0.95); tok(Math.cos(a) * r * (jump === 1 ? 1 : 0) + shake, jump < 1 ? -Math.sin(jump * Math.PI) * 2.1 - 0.35 * jump : -0.35 + Math.sin(a) * r * 0.45, { sx: s, sy: s, rot: a, mood: 'scared' }); }
    const b = cl(t, 0.76, 0.86); if (b > 0) { const f = 1 - cl(t, 0.92, 1); c.save(); c.translate(0, -0.35 - Math.sin(b * 2.2) * 0.75); c.scale(f, f); shape(c, [[-0.2, 0.32], [-0.62, 0.16], [-0.34, -0.12], [-0.42, -0.4], [-0.08, -0.46], [0.06, -0.86], [0.34, -0.42], [0.36, -0.1], [0.62, 0.14], [0.3, 0.34]], '#7a4a22'); ell(c, -0.14, -0.06, 0.1, 0.12, '#fff', 0); ell(c, 0.16, -0.06, 0.1, 0.12, '#fff', 0); ell(c, -0.13, -0.05, 0.05, 0.06, INK, 0); ell(c, 0.17, -0.05, 0.05, 0.06, INK, 0); c.restore(); }
  } },
  { id: 'boom', name: 'Kaboom', secs: 3.4, need: { stat: 'ditched', n: 25, text: 'Knock off 25 discs' }, sounds: [[0.03, 'fuse'], [0.4, 'boom']], play(c, t, tok) {
    const k = cl(t, 0.4, 0.6);
    if (t < 0.4) { const u = t / 0.4, w = 1 + 0.14 * Math.sin(u * u * 70); path(c, [[0.1, -0.9], [0.35, -1.5], [0.05 + 0.3 * u, -2.1 + u * 0.7]], 0.17, '#e8dcc0'); tok(Math.sin(t * 90) * 0.1, 0, { sx: w, sy: w, mood: 'scared' }); const fx = 0.05 + 0.3 * u, fy = -2.1 + u * 0.9; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 50; path(c, [[fx, fy], [fx + Math.cos(a) * 0.45, fy + Math.sin(a) * 0.45]], 0.12, i % 2 ? '#ffc92e' : '#ff6a1c'); } return; }
    if (k < 1) for (const [r, col] of [[3.4, '#ff5a1c'], [2.5, '#ffb01f'], [1.5, '#fff6c0']]) { const q = r * (0.45 + 0.6 * Math.sin(Math.min(1, k * 1.7) * 1.57)) * (1 - cl(k, 0.6, 1)); if (q > 0.1) shape(c, Array.from({ length: 18 }, (_, i) => { const a = i / 18 * TAU, d = q * (i % 2 ? 0.62 : 1); return [Math.cos(a) * d, -0.6 + Math.sin(a) * d]; }), col, 0.08); }
    if (k > 0.08 && k < 0.8) words(c, 0, -0.7, 'BOOM', 1.9, '#d8201c');
    const f = 1 - cl(t, 0.93, 1); if (k > 0.55) { c.save(); c.translate(0, 1.3); c.scale(f, f); ell(c, 0, 0.1, 1.5, 0.34, '#2a2230', 0); for (const x of [-0.5, 0.4]) shape(c, [[x - 0.3, 0.05], [x - 0.3, -0.75], [x + 0.14, -0.75], [x + 0.18, -0.32], [x + 0.6, -0.22], [x + 0.62, 0.05]], '#5a3524'); for (let i = 0; i < 4; i++) { const u = (t * 3 + i * 0.25) % 1; ell(c, -0.35 + (i % 2) * 0.9 + Math.sin(u * 7) * 0.18, -0.9 - u * 1.9, 0.3 * (1 - u), 0.3 * (1 - u), '#a7a2b8', 0); } const bl = Math.floor(t * 34) % 7 === 0; for (const x of [-0.42, 0.42]) { ell(c, x, -1.55, 0.3, bl ? 0.05 : 0.33, '#fff', 0.09); if (!bl) ell(c, x + Math.sin(t * 24) * 0.12, -1.5, 0.12, 0.14, INK, 0); } c.restore(); }
  } },
  { id: 'fart', name: 'Slow Puncture', secs: 3.4, need: { stat: 'died', n: 25, text: 'Get 25 discs knocked off' }, sounds: [[0.02, 'inflate'], [0.26, 'fart']], play(c, t, tok) {
    const at = u => [Math.sin(u * 11) * 1.9 * (1 - u * 0.4), -1.7 - Math.sin(u * 17 + 0.4) * 1.5 * (1 - u * 0.5) + u * u * 2.1];
    if (t < 0.24) { const u = t / 0.24, s = 1 + u * 0.75; tok(0, -u * 1.6 * u, { sx: s, sy: s * (1 + 0.05 * Math.sin(t * 120)), mood: 'scared' }); return; }
    const u = cl(t, 0.24, 0.78);
    if (u < 1) {
      for (let i = 1; i < 8; i++) { const v = u - i * 0.028; if (v <= 0) break; const [x, y] = at(v); ell(c, x, y, 0.55 - i * 0.05, 0.5 - i * 0.05, i % 2 ? '#a8d24a' : '#7fae34', 0.06); }
      const [x, y] = at(u), [a, b] = at(u + 0.02), s = 1.6 - u * 1.1; tok(x, y, { rot: Math.atan2(b - y, a - x) + 1.57, sx: s * 0.85, sy: s * 1.05, mood: 'scared' });
      if (u < 0.6) words(c, 0, 1.55, 'PFFFFFT', 1.3, '#d3f07a');
    } else { const f = cl(t, 0.78, 0.86), e = 1 - cl(t, 0.94, 1), [x, y] = at(1); tok(x, y + f * (1.4 - y), { rot: 0.1, sx: 1.15 * e, sy: 0.22 * e, mood: 'dead' }); }
  } },
  { id: 'ufo', name: 'Probed', secs: 3.8, need: { stat: 'win_blackhole', n: 1, text: 'Win at Black Hole' }, sounds: [[0.02, 'ufo'], [0.36, 'ufo'], [0.72, 'pop']], play(c, t, tok) {
    const come = ease(cl(t, 0, 0.18)), go = cl(t, 0.72, 0.84), lift = ease(cl(t, 0.26, 0.6)), x = (1 - come) * -5 + go * go * 7, y = -3.3 + Math.sin(t * 20) * 0.12 - go * 2;
    if (t > 0.2 && t < 0.62) shape(c, [[-0.6, -2.9], [0.6, -2.9], [1.7, 1.1], [-1.7, 1.1]], Math.floor(t * 40) % 2 ? '#fff6a0' : '#d6ff8a', 0);
    if (lift < 1) tok(Math.sin(t * 30) * 0.15 * (lift > 0 ? 1 : 0), -lift * 2.7, { rot: lift * 5, sx: 1 - lift * 0.55, sy: 1 - lift * 0.55, mood: 'scared' });
    if (go < 1) { c.save(); c.translate(x, y + (t > 0.62 && t < 0.72 ? Math.sin(t * 200) * 0.12 : 0)); ell(c, 0, -0.42, 0.85, 0.75, '#8fe8d8'); ell(c, 0, -0.5, 0.3, 0.36, '#5fbf4a', 0.07); ell(c, -0.1, -0.54, 0.07, 0.11, INK, 0); ell(c, 0.12, -0.54, 0.07, 0.11, INK, 0); ell(c, 0, 0.05, 1.8, 0.52, '#a4a9c0'); for (let i = -2; i <= 2; i++) ell(c, i * 0.62, 0.12, 0.13, 0.13, (i + Math.floor(t * 30)) % 2 ? '#ff4a6d' : '#ffc92e', 0.05); c.restore(); }
    if (t > 0.63 && t < 0.72) words(c, 0, -1.6, 'OOH!', 1.5);
    const p = cl(t, 0.72, 0.92), e = 1 - cl(t, 0.95, 1); if (p > 0) { c.save(); c.translate(Math.sin(p * 9) * 0.7, -3 + p * 4); c.rotate(Math.sin(p * 9) * 0.4); c.scale(e, e); shape(c, [[-0.8, -0.4], [0.8, -0.4], [0.72, 0.1], [0.24, 0.42], [-0.24, 0.42], [-0.72, 0.1]], '#fff'); for (const [a, b] of [[-0.4, -0.1], [0.1, 0.1], [0.42, -0.12]]) ell(c, a, b, 0.1, 0.1, '#ff4a6d', 0); c.restore(); }
  } },
  { id: 'kraken', name: 'Release the Kraken', secs: 4, need: { stat: 'wins', n: 10, text: 'Win 10 matches' }, sounds: [[0.05, 'wobble'], [0.2, 'splash'], [0.42, 'splat'], [0.66, 'splash']], play(c, t, tok) {
    const sea = ease(cl(t, 0, 0.12)) * (1 - cl(t, 0.93, 1)), up = ease(cl(t, 0.14, 0.34)), grab = ease(cl(t, 0.36, 0.48)), pull = ease(cl(t, 0.54, 0.7));
    water(c, sea, 1.1);
    const arm = (x0, bend, h, w) => { const pts = []; for (let i = 0; i <= 9; i++) { const u = i / 9; pts.push([x0 + Math.sin(u * 3 + t * 16 + x0) * 0.4 * u + bend * u * u, 1.3 - h * u + pull * 4.4]); } pts.forEach((p, i) => ell(c, p[0], p[1], w * (1 - i / 12) + 0.09, w * (1 - i / 12) + 0.09, INK, 0)); pts.forEach((p, i) => ell(c, p[0], p[1], w * (1 - i / 12), w * (1 - i / 12), '#8a3fb0', 0)); pts.forEach((p, i) => { if (i % 2) ell(c, p[0] - 0.1, p[1], 0.12, 0.12, '#f0a8e0', 0); }); };
    c.save(); c.beginPath(); c.rect(-4, -5, 8, 6.35); c.clip();
    if (up > 0) { arm(-1.7, 0.6 + grab * 0.8, 4 * up, 0.42); arm(1.7, -0.6 - grab * 0.9, 4.4 * up, 0.42); }
    tok(Math.sin(t * 50) * 0.1, -grab * 1.3 + pull * 4.6, { mood: grab > 0.9 ? 'scared' : t < 0.14 ? 'calm' : 'scared', rot: grab * Math.sin(t * 30) * 0.3 });
    if (grab > 0) { const y = -grab * 1.3 + pull * 4.6; for (const d of [-0.4, 0.35]) { path(c, [[-1.25, y + d + 0.25], [1.25 * (grab * 2 - 1), y + d]], 0.56, INK); path(c, [[-1.25, y + d + 0.25], [1.25 * (grab * 2 - 1), y + d]], 0.38, '#8a3fb0'); } }
    c.restore();
    splash(c, cl(t, 0.18, 0.32), 1); splash(c, cl(t, 0.62, 0.78), 0.9);
    for (let i = 0; i < 3; i++) { const u = cl(t, 0.76 + i * 0.05, 0.88 + i * 0.05); if (u > 0 && u < 1) ell(c, -0.4 + i * 0.4, 1 - u * 0.9, 0.16 + 0.12 * u, 0.16 + 0.12 * u, '#a9c4ff', 0.08); }
  } },
];

export const disguiseById = id => DISGUISES.find(d => d.id === id) ?? DISGUISES[0];
export const deathById = id => DEATHS.find(d => d.id === id) ?? DEATHS[0];
/** Dresses a pair of characters. fits: [{ wear, die }, { wear, die }] */
export const dress = (skins, fits) => skins.map((s, i) => ({ ...s, wear: disguiseById(fits[i]?.wear).id, die: deathById(fits[i]?.die).id }));
