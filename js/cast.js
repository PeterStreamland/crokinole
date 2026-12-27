// Full-body character sprites. Each is drawn in a 120 × 172 space with feet on y = 166, facing right.
import { pixelate } from './pixel.js';
import { disguiseById, villain } from './silly.js';

export const W = 120, H = 172;
export const PAD = 28;   // spare rows above the figure, for hats
const TAU = Math.PI * 2, INK = '#1a0f26';

// Drawing kit -------------------------------------------------------------
const SKINS = new Set(['#d9b48a', '#eab08a', '#f0c39e', '#efbd9c', '#e8b08c', '#f2a254']);
const shadeOf = (hex, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');

/** Smooth closed or open curve through points. */
function curve(c, p, closed = true) {
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
  }
  if (closed) c.closePath();
}
/** A solid shape lit from the upper left with an ink line round it. */
function blob(c, pts, col, { line = 1.3, soft = true, lit = 0.24, dark = -0.42 } = {}) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (soft) curve(c, pts); else { c.beginPath(); pts.forEach(p => c.lineTo(p[0], p[1])); c.closePath(); }
  const g = c.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.95, y0 + (y1 - y0) * 0.55);
  if (SKINS.has(col)) { dark = -0.2; lit = 0.2; }
  g.addColorStop(0, shadeOf(col, lit)); g.addColorStop(0.42, col); g.addColorStop(1, shadeOf(col, dark));
  c.fillStyle = g; c.fill();
  if (line) { c.lineWidth = line; c.lineJoin = 'round'; c.strokeStyle = shadeOf(col, -0.78); c.stroke(); }
}
const oval = (x, y, rx, ry, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]);
/** An arm or leg through its joints. */
function limb(c, pts, w, col) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const go = (lw, s, dx = 0, dy = 0) => { c.lineWidth = lw; c.strokeStyle = s; c.beginPath(); pts.forEach(p => c.lineTo(p[0] + dx, p[1] + dy)); c.stroke(); };
  go(w + 2.4, shadeOf(col, -0.78)); go(w, shadeOf(col, -0.3)); go(w * 0.66, col, -w * 0.15, -w * 0.08); go(w * 0.22, shadeOf(col, 0.28), -w * 0.27, -w * 0.12);
}
const line = (c, pts, w, col, closed) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = col; curve(c, pts, !!closed); c.stroke(); };
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const box = (c, x, y, w, h, col, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); blob(c, [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], col, { soft: false }); c.restore(); };
function hand(c, x, y, skin, r = 4.2) { blob(c, oval(x, y, r, r * 0.95, 7), skin); line(c, [[x + r * 0.2, y - r * 0.2], [x + r * 0.8, y + r * 0.1]], 0.7, shadeOf(skin, -0.6)); }
function shoe(c, x, y, col, w = 17) { blob(c, [[x - 5, y - 8], [x + 3, y - 8], [x + w * 0.55, y - 4], [x + w * 0.68, y], [x - 6, y], [x - 7, y - 4]], col); line(c, [[x - 6, y - 0.6], [x + w * 0.64, y - 0.6]], 1.6, shadeOf(col, -0.6)); }
/** Eye with lids. open 0..1, look is a pupil offset. */
function eye(c, x, y, rx, ry, { lx = 1, ly = 0, skin, lid = 0, low = 0, pupil = 1.7 }) {
  c.save(); curve(c, oval(x, y, rx, ry, 8)); c.fillStyle = '#fbf7e8'; c.fill(); c.clip();
  dot(c, x + lx, y + ly, pupil, INK);
  c.fillStyle = skin; if (lid) c.fillRect(x - rx - 1, y - ry - 1, rx * 2 + 2, ry * 2 * lid + 1); if (low) c.fillRect(x - rx - 1, y + ry - ry * 2 * low, rx * 2 + 2, ry * 2);
  c.restore(); c.lineWidth = 0.9; c.strokeStyle = shadeOf(skin, -0.7); curve(c, oval(x, y, rx, ry, 8)); c.stroke();
  if (lid) line(c, [[x - rx, y - ry + ry * 2 * lid], [x + rx, y - ry + ry * 2 * lid]], 1, shadeOf(skin, -0.75));
}
/** Mouths: talking flaps it open. */
function mouth(c, x, y, w, open, { tilt = 0, teeth = '#f6efd4', gap = false } = {}) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  if (open) {
    curve(c, [[-w, -1], [0, -2], [w, -1.5], [w * 0.6, 4], [0, 5.4], [-w * 0.6, 4]]); c.fillStyle = '#3a0d1c'; c.fill(); c.save(); c.clip();
    c.fillStyle = teeth; if (gap) c.fillRect(-w * 0.35, -3, 3, 4.6); else c.fillRect(-w, -3, w * 2, 3); dot(c, 0, 6, 3.2, '#c2475a'); c.restore();
    c.lineWidth = 0.9; c.strokeStyle = INK; curve(c, [[-w, -1], [0, -2], [w, -1.5], [w * 0.6, 4], [0, 5.4], [-w * 0.6, 4]]); c.stroke();
  } else line(c, [[-w, 0.6], [0, 1.4], [w, -0.6]], 1.3, INK);
  c.restore();
}

// The six -----------------------------------------------------------------
// p: { b: breathing offset, talk: mouth open, act: 0..1 gesture, mood }
const BODIES = {
  ryan(c, { b, talk, act, mood }) {
    const skin = '#d9b48a', coat = '#8f8a35', sad = mood === 'sad';
    limb(c, [[50, 116], [47, 138], [46, 158]], 8, '#4b4257'); limb(c, [[64, 140], [67, 150], [68, 160]], 5.5, skin); limb(c, [[64, 116], [67, 134], [67.5, 144]], 8, '#4b4257');
    shoe(c, 45, 166, '#5a3a26'); shoe(c, 68, 166, '#5a3a26');
    // The ankle tag. He says it's a fitness tracker.
    box(c, 68, 153, 11, 5, '#2a2734'); box(c, 73, 153, 6, 8, '#55506a'); dot(c, 73.4, 152, 1.7, b ? '#ff3b30' : '#6d1a18');
    // Far arm steadies the lens.
    limb(c, [[70, 68 + b], [82, 84 + b], [88, sad ? 98 + b : 80 + b - act * 6]], 8, shadeOf(coat, -0.25));
    blob(c, [[44, 58 + b], [60, 53 + b], [74, 60 + b], [77, 84 + b], [82, 122], [86, 140], [66, 136], [58, 142], [48, 137], [32, 141], [38, 116], [40, 84 + b]], coat);
    line(c, [[60, 62 + b], [59, 90 + b], [58, 138]], 1.2, '#38340f'); dot(c, 63, 96 + b, 1.3, '#e8d68a'); dot(c, 63, 108 + b, 1.3, '#e8d68a');
    blob(c, [[66, 104 + b], [77, 103 + b], [78, 113 + b], [67, 114 + b]], shadeOf(coat, -0.12), { soft: false });
    // Shirt undone much further than anybody asked for.
    blob(c, [[57, 57 + b], [72, 59 + b], [66, 84 + b]], skin, { line: 0.9 });
    for (const [x, y] of [[62, 63], [66, 66], [64, 70], [67, 73], [65, 77], [69, 63], [66, 61]]) line(c, [[x - 1, y + b], [x + 1, y + 1.6 + b]], 0.8, '#3d2a22');
    line(c, [[58, 59 + b], [64, 69 + b], [71, 60 + b]], 1.5, '#ffc92e'); dot(c, 64, 70.5 + b, 1.8, '#ffc92e');
    // Bits of bush.
    for (const [x, y, a] of [[45, 72, 0.5], [71, 118, -0.6], [42, 120, 1], [50, 58, 0]]) { c.save(); c.translate(x, y + b); c.rotate(a); blob(c, [[-4, 0], [0, -2.4], [5, 0], [0, 2.4]], '#4fa03c', { line: 0.8 }); c.restore(); }
    dot(c, 50, 100 + b, 3, '#7a2338'); dot(c, 53, 103 + b, 1.7, '#7a2338');
    // Neck, long and forward.
    limb(c, [[60, 58 + b], [68, 46 + b]], 8, skin);
    // Head.
    const hx = 72, hy = 32 + b + (sad ? 5 : 0);
    blob(c, [[hx - 13, hy - 12], [hx, hy - 17], [hx + 12, hy - 12], [hx + 13, hy], [hx + 15, hy + 9], [hx + 9, hy + 17], [hx - 2, hy + 14], [hx - 11, hy + 5]], skin);
    for (const [x, y] of [[-2, 11], [2, 13], [6, 15], [0, 8], [10, 13], [5, 11], [-5, 8]]) dot(c, hx + x, hy + y, 0.7, '#6e5238');
    blob(c, [[hx - 15, hy + 3], [hx - 17, hy - 9], [hx - 9, hy - 20], [hx + 5, hy - 21], [hx + 15, hy - 14], [hx + 6, hy - 13], [hx + 9, hy - 8], [hx - 1, hy - 12], [hx - 5, hy - 5], [hx - 9, hy - 9], [hx - 10, hy + 4]], '#2c1d18');
    blob(c, [[hx - 12, hy], [hx - 17, hy + 3], [hx - 22, hy + 13], [hx - 20, hy + 23], [hx - 16, hy + 14], [hx - 11, hy + 6]], '#2c1d18');   // rat's tail
    line(c, [[hx - 13, hy - 9], [hx - 6, hy - 17], [hx + 6, hy - 18]], 1.5, '#a08a78'); line(c, [[hx - 10, hy - 6], [hx - 4, hy - 13]], 1.1, '#6d584a');   // that shine is not product
    dot(c, hx + 13, hy - 9, 1.6, '#bfe6ff'); dot(c, hx + 14.5, hy + 11, 1.4, '#bfe6ff'); dot(c, hx - 7, hy + 10, 1.3, '#bfe6ff');
    line(c, [[hx - 3, hy + 2.6], [hx + 1, hy + 3.6], [hx + 5, hy + 2.6]], 1, '#9a6f5a');
    eye(c, hx + 1, hy - 3, 4.6, 4.8, { skin, lx: 1.6, ly: sad ? 1.5 : 0.3, lid: sad ? 0.45 : 0.12 });
    line(c, [[hx + 9, hy - 5], [hx + 14, hy - 2.5], [hx + 9, hy - 1]], 1.4, INK);   // the viewfinder eye
    line(c, [[hx - 4, hy - 10 + (sad ? 1 : 0)], [hx + 5, hy - 9]], 1.8, '#3d2a22');
    blob(c, [[hx + 7, hy - 3], [hx + 16, hy + 3], [hx + 14, hy + 7], [hx + 7, hy + 5]], shadeOf(skin, -0.06));
    mouth(c, hx + 6, hy + 11, 6.2, talk, { tilt: -0.3, teeth: '#d9c65e' });
    line(c, [[hx - 1, hy + 8], [hx + 6, hy + 6.4], [hx + 13, hy + 6.8]], 1.5, '#2c1d18');
    // Camera with a ridiculous lens.
    line(c, [[50, 60 + b], [58, 78 + b], [66, 84 + b]], 1.8, '#211a2c'); line(c, [[72, 58 + b], [76, 72 + b], [76, 80 + b]], 1.8, '#211a2c');
    c.save(); c.translate(72, (sad ? 96 : 84) + b - act * 6); c.rotate(sad ? 0.7 : -0.12 - act * 0.2);
    box(c, 2, 0, 18, 13, '#3a3548'); box(c, 0, -8, 7, 4, '#3a3548'); dot(c, -4, -3, 1.4, '#ff5040');
    box(c, 17, 1, 13, 10, '#565068'); box(c, 29, 1, 13, 13, '#3a3548'); box(c, 36.5, 1, 4, 15, '#8d88a3'); c.restore();
    // Near arm.
    limb(c, [[46, 66 + b], [40, 86 + b], [62, sad ? 104 + b : 92 + b - act * 6]], 9, coat); hand(c, 65, (sad ? 103 : 91) + b - act * 6, skin);
    line(c, [[66, 95 + b], [66, 99 + b]], 1.8, '#a3223f'); dot(c, 66, 101 + b, 1.5, '#a3223f');
  },

  karl(c, { b, talk, act, mood }) {
    const skin = '#eab08a', top = '#c9703a', sad = mood === 'sad';
    limb(c, [[48, 126], [46, 142], [45, 158]], 14, '#4d5a83'); limb(c, [[72, 126], [74, 142], [75, 158]], 14, '#4d5a83');
    shoe(c, 43, 166, '#e6dcc4', 19); shoe(c, 74, 166, '#e6dcc4', 19);
    // Biscuit tin guarded by the far arm.
    limb(c, [[84, 74 + b], [100, 90 + b], [92, 104 + b]], 11, shadeOf(top, -0.2));
    // Body: mostly belly.
    blob(c, [[42, 62 + b], [60, 56 + b], [80, 62 + b], [92, 82 + b], [96, 108 + b], [86, 130], [60, 136], [36, 130], [25, 108 + b], [30, 80 + b]], top);
    blob(c, [[31, 121 + b], [60, 126 + b], [91, 120 + b], [84, 132], [60, 137], [38, 132]], skin, { line: 0.9 });
    dot(c, 63, 131, 1.3, shadeOf(skin, -0.55));
    for (let i = 0; i < 3; i++) line(c, [[27 + i, 88 + i * 11 + b], [60, 93 + i * 11 + b], [93 + (i ? 1 : 0), 87 + i * 11 + b]], 2.4, '#efd9a2');
    for (const [x, y] of [[52, 80], [60, 86], [68, 78], [56, 97], [74, 92], [47, 92], [64, 104], [80, 100], [58, 73]]) dot(c, x, y + b, 1.2, '#f2c26a');
    c.save(); c.translate(88, 106 + b); c.rotate(0.12); box(c, 0, 0, 24, 20, '#b8324a'); box(c, 0, -10, 26, 5, '#d9b04a'); blob(c, oval(0, 2, 7, 6), '#f5e2b0', { line: 0.8 }); dot(c, 0, 2, 3.6, '#c98838'); c.restore();
    hand(c, 82, 114 + b, skin, 5);
    // Head: jowly.
    const hx = 62, hy = 38 + b + (sad ? 3 : 0);
    blob(c, [[hx - 15, hy - 12], [hx, hy - 19], [hx + 14, hy - 12], [hx + 17, hy + 2], [hx + 20, hy + 13], [hx + 11, hy + 21], [hx - 6, hy + 21], [hx - 18, hy + 13], [hx - 17, hy]], skin);
    line(c, [[hx - 10, hy + 20], [hx, hy + 24], [hx + 11, hy + 20]], 1.1, shadeOf(skin, -0.5));
    blob(c, oval(hx - 16, hy + 1, 3.4, 4.8, 7), skin);
    blob(c, [[hx - 17, hy - 5], [hx - 14, hy - 18], [hx, hy - 24], [hx + 14, hy - 17], [hx + 16, hy - 8], [hx + 8, hy - 13], [hx - 4, hy - 12], [hx - 12, hy - 10]], '#7a4524');
    eye(c, hx - 1, hy - 3, 4.4, 4, { skin, lx: sad ? 0 : 2.2, ly: sad ? 1.4 : 0, lid: 0.28 }); eye(c, hx + 10, hy - 3, 3.8, 3.8, { skin, lx: sad ? 0 : 2, ly: sad ? 1.4 : 0, lid: 0.28 });
    line(c, [[hx - 6, hy - 9 - (sad ? 0 : 0)], [hx + 3, hy - (sad ? 10 : 7.5)]], 2.1, '#5e3014'); line(c, [[hx + 7, hy - (sad ? 10 : 7.5)], [hx + 15, hy - 9.5]], 2.1, '#5e3014');
    blob(c, oval(hx + 6, hy + 4, 5, 4.2, 8), '#e59a7e');
    mouth(c, hx + 5, hy + 12, 6, talk, {});
    for (const [x, y] of [[-3, 11], [0, 16], [12, 13], [15, 10], [8, 18], [-6, 14], [4, 19]]) dot(c, hx + x, hy + y, 1, '#a35f1e');
    // The biscuit never strays far from the mouth.
    const mx = talk || act > 0.5 ? 86 : 78, my = (talk || act > 0.5 ? 66 : 56) + b + (sad ? 22 : 0);
    limb(c, [[36, 72 + b], [28, 94 + b], [54, 88 + b], [mx - 8, my + 6]], 11, top); hand(c, mx - 5, my + 3, skin, 5);
    blob(c, oval(mx + 3, my - 3, 8, 8, 12), '#d8933c'); for (const [x, y] of [[0, -6], [5, -1], [1, 1], [7, -6]]) dot(c, mx + x, my + y, 1.3, '#5a2f0c'); dot(c, mx - 3, my - 9, 3, skin);
  },

  aaron(c, { b, talk, act, mood }) {
    const skin = '#f0c39e', sad = mood === 'sad';
    limb(c, [[52, 112], [51, 134], [50, 158]], 7.5, skin); limb(c, [[66, 112], [68, 134], [69, 158]], 7.5, skin);
    limb(c, [[50.6, 139], [50, 158]], 8, '#26222f'); limb(c, [[68.4, 139], [69, 158]], 8, '#26222f');
    line(c, [[46.5, 140], [55, 140]], 2, '#f0ece0'); line(c, [[64.5, 140], [73, 140]], 2, '#f0ece0');
    shoe(c, 49, 166, '#26222f'); shoe(c, 69, 166, '#26222f');
    blob(c, [[43, 100], [75, 100], [78, 126], [62, 126], [59, 116], [56, 126], [40, 126]], '#2c2838', { soft: false });
    // Far arm: rulebook clamped to the ribs.
    limb(c, [[74, 66 + b], [84, 82 + b], [78, 95 + b]], 7.5, '#d8d4cc');
    blob(c, [[44, 58 + b], [59, 54 + b], [75, 58 + b], [78, 80 + b], [76, 104], [43, 104], [41, 80 + b]], '#f3efe6');
    c.save(); curve(c, [[44, 58 + b], [59, 54 + b], [75, 58 + b], [78, 80 + b], [76, 104], [43, 104], [41, 80 + b]]); c.clip(); c.fillStyle = '#26222f'; for (const x of [44, 53, 62, 71]) c.fillRect(x, 50, 4.6, 60); c.restore();
    blob(c, [[53, 56 + b], [59, 64 + b], [66, 56 + b], [59, 53 + b]], '#26222f', { soft: false });
    c.save(); c.translate(82, 90 + b); c.rotate(-0.16); box(c, 0, 0, 17, 23, '#9a2436'); box(c, 0, -5, 9, 3, '#f0dca0'); c.fillStyle = '#f3ead0'; c.fillRect(-8, 9.4, 16, 2.2); c.restore(); hand(c, 79, 98 + b, skin);
    limb(c, [[60, 58 + b], [61, 47 + b]], 7, skin);
    // Head: long, chin up, looking down his nose.
    const hx = 62, hy = 28 + b + (sad ? 4 : 0);
    blob(c, [[hx - 10, hy - 12], [hx + 1, hy - 17], [hx + 11, hy - 12], [hx + 12, hy + 2], [hx + 13, hy + 13], [hx + 6, hy + 20], [hx - 4, hy + 16], [hx - 10, hy + 5]], skin);
    blob(c, oval(hx - 10, hy + 1, 3, 4.4, 7), skin);
    blob(c, [[hx - 12, hy - 2], [hx - 13, hy - 13], [hx - 5, hy - 20], [hx + 7, hy - 20], [hx + 13, hy - 12], [hx + 4, hy - 14], [hx - 5, hy - 13], [hx - 9, hy - 5]], '#4a2f22');
    line(c, [[hx - 5, hy - 19], [hx - 4, hy - 13]], 1, '#8a5a3c');
    eye(c, hx + 1, hy - 3, 3.6, 3.5, { skin, lx: 1.2, ly: 1, lid: 0.34 }); eye(c, hx + 9, hy - 3, 3, 3.4, { skin, lx: 1.1, ly: 1, lid: 0.34 });
    line(c, [[hx - 3, hy - 9 - (sad ? -1 : 1)], [hx + 4, hy - 8]], 1.8, '#3a2218'); line(c, [[hx + 7, hy - 8], [hx + 12, hy - 9 - (sad ? -1 : 1)]], 1.8, '#3a2218');
    blob(c, [[hx + 5, hy - 2], [hx + 14, hy + 5], [hx + 10, hy + 8], [hx + 5, hy + 6]], shadeOf(skin, -0.05));
    mouth(c, hx + 6, hy + 12, 4.4, talk, {});
    line(c, [[52, 58 + b], [58, 72 + b], [64, 77 + b]], 1.5, '#e0304a'); line(c, [[68, 58 + b], [66, 72 + b], [65, 77 + b]], 1.5, '#e0304a');
    box(c, 67, 79 + b, 8, 4, '#f2b92a'); dot(c, 64, 80.5 + b, 3.2, '#8a5a00'); dot(c, 64, 80.5 + b, 2.3, '#f2b92a');
    // Near arm brandishes a card.
    const ax = sad ? 40 : 32 + act * 2, ay = sad ? 106 : 26 - act * 5;
    limb(c, sad ? [[45, 64 + b], [38, 84 + b], [ax, ay]] : [[45, 64 + b], [27, 58 + b], [ax, ay + 10 + b]], 7.5, '#f3efe6');
    hand(c, ax, ay + (sad ? 0 : 7) + b, skin); box(c, ax + 1, ay - (sad ? -9 : 5) + b, 11, 15, '#ffd91f', -0.12);
  },

  maureen(c, { b, talk, act, mood }) {
    const skin = '#efbd9c', tab = '#169a94', sad = mood === 'sad';
    limb(c, [[50, 128], [49, 156]], 9, '#c79a80'); limb(c, [[70, 128], [71, 156]], 9, '#c79a80');
    blob(c, [[40, 158], [54, 156], [64, 161], [64, 166], [39, 166]], '#e87aa8'); blob(c, [[63, 158], [76, 156], [86, 161], [86, 166], [62, 166]], '#e87aa8'); dot(c, 57, 158, 3, '#fbe3ee'); dot(c, 79, 158, 3, '#fbe3ee');
    blob(c, [[37, 112], [83, 112], [88, 140], [60, 144], [33, 140]], '#6a4b8f');
    limb(c, [[80, 82 + b], [92, 96 + b], [84, 108 + b]], 10, '#e0a8c4');
    blob(c, [[42, 74 + b], [60, 69 + b], [79, 74 + b], [88, 94 + b], [87, 118], [60, 122], [34, 118], [33, 94 + b]], '#f0b6d0');
    blob(c, [[46, 72 + b], [52, 80 + b], [67, 80 + b], [75, 72 + b], [82, 94 + b], [84, 124], [60, 128], [37, 124], [39, 94 + b]], tab);
    line(c, [[41, 108 + b], [60, 111 + b], [83, 108 + b]], 1.2, '#0a4d4a'); line(c, [[60, 111 + b], [60, 124]], 1.2, '#0a4d4a');
    box(c, 72, 91 + b, 11, 6, '#f8f4e6'); line(c, [[69, 91 + b], [75, 91 + b]], 1.1, '#b01f4c');
    // Fist planted on the far hip.
    hand(c, 85, 109 + b, skin, 4.6);
    const hx = 60, hy = 50 + b + (sad ? 3 : 0);
    // Perm.
    for (const [x, y, r] of [[-15, 6, 7], [-18, -4, 8], [-13, -14, 9], [-2, -20, 9.5], [10, -17, 9], [17, -8, 8], [17, 3, 6]]) blob(c, oval(hx + x, hy + y, r, r, 9), '#a694d6', { line: 1 });
    blob(c, [[hx - 13, hy - 9], [hx + 1, hy - 14], [hx + 14, hy - 8], [hx + 16, hy + 4], [hx + 13, hy + 15], [hx + 3, hy + 21], [hx - 9, hy + 16], [hx - 14, hy + 4]], skin);
    for (const [x, y, r] of [[-9, -12, 6], [2, -14, 6.4], [11, -11, 5.4]]) blob(c, oval(hx + x, hy + y, r, r * 0.9, 9), '#bdaee6', { line: 1 });
    eye(c, hx - 1, hy, 4.6, 4.2, { skin, lx: 1.6, ly: 0.2, lid: sad ? 0.2 : 0.42, low: sad ? 0 : 0.18 }); eye(c, hx + 11, hy, 4, 4.2, { skin, lx: 1.5, ly: 0.2, lid: sad ? 0.2 : 0.42, low: sad ? 0 : 0.18 });
    c.lineWidth = 1.7; c.strokeStyle = '#c4214f'; curve(c, oval(hx - 1, hy, 6.6, 5.6)); c.stroke(); curve(c, oval(hx + 11.4, hy, 5.8, 5.6)); c.stroke(); line(c, [[hx - 7, hy - 3], [hx - 13, hy - 6]], 1.7, '#c4214f');
    line(c, [[hx - 12, hy - 2], [hx - 17, hy + 14], [hx - 11, hy + 24]], 1, '#f2c94a');
    line(c, [[hx - 6, hy - 8], [hx + 2, hy - 7]], 1.4, '#6d5a9a'); line(c, [[hx + 8, hy - 7], [hx + 15, hy - 9]], 1.4, '#6d5a9a');
    blob(c, [[hx + 5, hy + 1], [hx + 11, hy + 6], [hx + 6, hy + 8], [hx + 3, hy + 6]], '#e5a287');
    if (talk) mouth(c, hx + 5, hy + 13, 5, 1, {}); else { blob(c, [[hx + 1, hy + 12], [hx + 5, hy + 10.6], [hx + 9.5, hy + 12], [hx + 5, hy + 14.6]], '#c4214f', { line: 0.8 }); }
    dot(c, hx - 5, hy + 12, 1.1, '#7a4a3a');
    // Near arm: hand out for some identification.
    const px = sad ? 46 : 98 + act * 4, py = sad ? 112 : 88 - act * 3;
    limb(c, sad ? [[40, 84 + b], [31, 100 + b], [px, py]] : [[40, 84 + b], [44, 104 + b], [66, 100 + b]], 10, '#f0b6d0');
    if (!sad) { limb(c, [[66, 100 + b], [px - 6, py + 4 + b]], 7, skin); blob(c, [[px - 9, py + 1 + b], [px + 8, py - 1 + b], [px + 9, py + 2 + b], [px - 2, py + 8 + b], [px - 9, py + 7 + b]], skin); line(c, [[px - 6, py + b], [px - 4, py - 5 + b]], 3, skin); } else hand(c, px, py, skin);
  },

  lauren(c, { b, talk, act, mood, flip }) {
    const skin = '#e8b08c', den = '#6b4fc0', sad = mood === 'sad';
    // Placard, held high.
    const lift = sad ? 34 : -act * 6;
    limb(c, [[45, 72 + b], [28, 74 + b + lift * 0.4], [25, 58 + b + lift]], 7.5, '#d6354f');
    limb(c, [[25, 30 + lift + b], [25, 96 + lift + b]], 3, '#a87440');
    c.save(); c.translate(23, 19 + lift + b); c.rotate(-0.05 + act * 0.05); box(c, 0, 0, 41, 29, '#f7f1dc'); if (flip) c.scale(-1, 1);   // keep the words readable
    c.fillStyle = '#c4213f'; c.font = '17px "Jersey 10", Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DOWN', 0, -6); c.fillText('PEGS', 0, 7); c.restore();
    hand(c, 25, 57 + lift + b, skin);
    limb(c, [[53, 114], [50, 136], [49, 156]], 10.5, den); limb(c, [[68, 114], [73, 136], [74, 156]], 10.5, den);
    blob(c, [[41, 150], [55, 149], [58, 157], [66, 161], [66, 166], [41, 166]], '#9a2436'); blob(c, [[66, 150], [80, 149], [83, 157], [91, 161], [91, 166], [66, 166]], '#9a2436');
    line(c, [[50, 153], [57, 156]], 1.1, '#f2c94a'); line(c, [[75, 153], [82, 156]], 1.1, '#f2c94a');
    blob(c, [[46, 68 + b], [60, 64 + b], [74, 68 + b], [76, 88 + b], [74, 106], [47, 106], [44, 88 + b]], '#d6354f');
    for (let i = 0; i < 3; i++) line(c, [[45, 74 + i * 9 + b], [60, 76 + i * 9 + b], [75, 74 + i * 9 + b]], 2, '#f7e6dc');
    blob(c, [[49, 82 + b], [71, 82 + b], [75, 100], [77, 122], [61, 120], [44, 122], [46, 100]], den);
    line(c, [[50, 83 + b], [48, 69 + b]], 3, den); line(c, [[70, 83 + b], [72, 69 + b]], 3, den); dot(c, 50, 84 + b, 1.6, '#f2c94a'); dot(c, 70, 84 + b, 1.6, '#f2c94a');
    dot(c, 57, 91 + b, 3.2, '#f2c94a'); dot(c, 57, 91 + b, 1.8, '#d6354f'); dot(c, 66, 92 + b, 2.6, '#35c990');
    limb(c, [[61, 66 + b], [62, 56 + b]], 7, skin);
    const hx = 64, hy = 40 + b + (sad ? 4 : 0), hair = '#1fbf86';
    blob(c, [[hx - 15, hy + 14], [hx - 18, hy - 2], [hx - 12, hy - 18], [hx + 3, hy - 22], [hx + 14, hy - 14], [hx + 10, hy + 2], [hx - 6, hy + 16]], hair);
    blob(c, [[hx - 10, hy - 10], [hx + 1, hy - 14], [hx + 11, hy - 10], [hx + 14, hy + 2], [hx + 11, hy + 14], [hx + 4, hy + 18], [hx - 6, hy + 13], [hx - 10, hy + 3]], skin);
    blob(c, [[hx - 14, hy + 6], [hx - 14, hy - 10], [hx - 4, hy - 20], [hx + 9, hy - 19], [hx + 15, hy - 9], [hx + 8, hy - 11], [hx + 2, hy - 8], [hx - 5, hy - 10], [hx - 9, hy - 1]], hair);
    eye(c, hx + 1, hy - 1, 4, 4.2, { skin, lx: 1.4, lid: sad ? 0.2 : 0.16 }); eye(c, hx + 10, hy - 1, 3.4, 4, { skin, lx: 1.2, lid: sad ? 0.2 : 0.16 });
    line(c, [[hx - 4, hy - (sad ? 5 : 8)], [hx + 4, hy - (sad ? 7.5 : 4.5)]], 2, '#0d5a3e'); line(c, [[hx + 7, hy - (sad ? 7.5 : 4.5)], [hx + 14, hy - (sad ? 5 : 8.5)]], 2, '#0d5a3e');
    blob(c, [[hx + 6, hy], [hx + 12, hy + 5], [hx + 6, hy + 7]], shadeOf(skin, -0.08), { line: 0.9 }); dot(c, hx + 8, hy + 7, 0.9, '#f2c94a');
    mouth(c, hx + 6, hy + 11, 5, talk || (!sad && act > 0.5), {});
    // Megaphone.
    const mx = sad ? 84 : 86, my = (sad ? 104 : 58 - act * 3) + b;
    limb(c, [[74, 73 + b], [82, 88 + b], [mx + 2, my + 7]], 7.5, '#d6354f');
    c.save(); c.translate(mx, my); c.rotate(sad ? 0.9 : -0.15); blob(c, [[-6, -3.5], [16, -11], [16, 11], [-6, 3.5]], '#f2f0ea', { soft: false }); blob(c, oval(17, 0, 3.6, 12, 10), '#e8452f'); blob(c, [[-9, -4], [-5, -4], [-5, 4], [-9, 4]], '#e8452f', { soft: false }); c.restore(); hand(c, mx + 2, my + 7, skin);
  },

  chav(c, { b, talk, act, mood, hat }) {
    const skin = '#f2a254', pink = '#f0559c', sad = mood === 'sad';
    limb(c, [[48, 122], [43, 140], [44, 157]], 15, '#7b7f92'); limb(c, [[74, 122], [80, 140], [80, 157]], 15, '#7b7f92');
    line(c, [[37, 126], [34, 142], [36, 156]], 1.8, '#f6f2ea');
    blob(c, [[34, 154], [50, 153], [56, 158], [65, 161], [65, 166], [33, 166]], '#f4f1ea'); blob(c, [[70, 154], [87, 153], [93, 158], [102, 161], [102, 166], [69, 166]], '#f4f1ea');
    line(c, [[42, 158], [54, 160]], 1.8, pink); line(c, [[79, 158], [91, 160]], 1.8, pink);
    // Belly, proudly out.
    blob(c, [[34, 100 + b], [62, 96 + b], [90, 100 + b], [97, 114 + b], [88, 127], [62, 132], [36, 127], [26, 114 + b]], skin);
    dot(c, 68, 117 + b, 1.9, shadeOf(skin, -0.6)); dot(c, 68, 120.5 + b, 1.4, '#7fe0ff');
    line(c, [[32, 124], [60, 130], [91, 124]], 2.6, '#5a5e72');
    blob(c, [[40, 70 + b], [62, 65 + b], [83, 70 + b], [93, 88 + b], [94, 107 + b], [66, 111 + b], [62, 104 + b], [57, 111 + b], [30, 107 + b], [31, 88 + b]], pink);
    line(c, [[62, 68 + b], [62, 106 + b]], 1.8, '#ffe1ef'); blob(c, [[50, 67 + b], [62, 76 + b], [74, 67 + b], [68, 62 + b], [56, 62 + b]], shadeOf(pink, -0.2));
    const hx = 62, hy = 44 + b + (sad ? 3 : 0), blond = '#f2d25c';
    if (!hat) {   // the bun gets squashed under anything with a lid
      blob(c, oval(hx - 4, hy - 29, 8.5, 8, 9), blond); line(c, [[hx - 11, hy - 32], [hx - 16, hy - 38]], 1.6, blond); line(c, [[hx - 2, hy - 37], [hx + 1, hy - 43]], 1.6, blond); line(c, [[hx + 4, hy - 32], [hx + 10, hy - 37]], 1.6, blond);
      line(c, [[hx - 10, hy - 21], [hx + 3, hy - 21]], 3.4, '#ff8ec4');
    }
    blob(c, [[hx - 15, hy - 10], [hx, hy - 17], [hx + 14, hy - 10], [hx + 17, hy + 3], [hx + 20, hy + 13], [hx + 9, hy + 23], [hx - 6, hy + 22], [hx - 17, hy + 13], [hx - 17, hy]], skin);
    blob(c, [[hx - 17, hy], [hx - 15, hy - 13], [hx - 1, hy - 21], [hx + 13, hy - 14], [hx + 15, hy - 7], [hx, hy - 14], [hx - 12, hy - 8]], blond);
    line(c, [[hx - 9, hy - 14], [hx - 3, hy - 18]], 1, '#7a5520'); line(c, [[hx + 1, hy - 16], [hx + 2, hy - 19]], 1, '#7a5520');
    eye(c, hx, hy - 1, 4.8, 4.6, { skin: '#7fb8e8', lx: 1.8, lid: 0.3 }); eye(c, hx + 11, hy - 1, 4, 4.4, { skin: '#7fb8e8', lx: 1.6, lid: 0.3 });
    line(c, [[hx - 7, hy - 6], [hx - 1, hy - 12 + (sad ? 2 : 0)], [hx + 5, hy - 8]], 2.6, '#40200e'); line(c, [[hx + 7, hy - 8], [hx + 12, hy - 12 + (sad ? 2 : 0)], [hx + 17, hy - 7]], 2.6, '#40200e');
    blob(c, oval(hx + 7, hy + 6, 4.6, 3.8, 8), shadeOf(skin, -0.1)); dot(c, hx - 8, hy + 7, 1.3, '#b8402a'); dot(c, hx + 15, hy + 9, 1.1, '#b8402a'); dot(c, hx - 5, hy + 11, 1, '#b8402a');
    mouth(c, hx + 5, hy + 14, 6.6, 1, { gap: true, teeth: '#dcc060' });
    line(c, [[hx + 10, hy + 15], [hx + 19, hy + (talk ? 19 : 16)]], 2.2, '#faf6ea'); dot(c, hx + 19.6, hy + (talk ? 19.4 : 16.4), 1.5, '#ff5a26');
    c.lineWidth = 1.8; c.strokeStyle = '#f7c53a'; for (const [x, y] of [[-17, 11], [20, 10]]) { c.beginPath(); c.arc(hx + x, hy + y, 5, 0, TAU); c.stroke(); }
    line(c, [[53, 70 + b], [62, 82 + b], [72, 70 + b]], 1.7, '#f7c53a');
    // Cider in the near hand, accusation in the other.
    const far = sad ? [[88, 80 + b], [98, 98 + b], [92, 114 + b]] : [[86, 78 + b], [96, 88 + b], [104, 70 + b - act * 6]];
    limb(c, far, 11, pink); const f = far[2]; hand(c, f[0], f[1] - 5, skin, 4.6); if (!sad) limb(c, [[f[0] + 2, f[1] - 7], [f[0] + 11, f[1] - 9]], 3, skin);
    limb(c, [[37, 80 + b], [23, 96 + b], [34, 108 + b]], 11, pink); box(c, 35, 103 + b, 9, 17, '#3fae5a', 0.08); line(c, [[32, 102 + b], [39, 103 + b]], 2.2, '#f6e27a'); hand(c, 34, 108 + b, skin, 4.8);
  },
};

/** What colour each one talks in. */
export const SPEECH = { ryan: '#d3de4e', karl: '#ffb267', aaron: '#ffffff', maureen: '#7ff0ea', lauren: '#cfa6ff', chav: '#ff9ccf' };

// The second player's outfit when both pick the same character: swap the clothes' colours, keep the skin.
const recolour = (d, k) => {
  const [r, g, b] = [d[k], d[k + 1], d[k + 2]];
  if (r > g && g > b && g / r > 0.6 && r - b < 150) return;
  d[k] = b; d[k + 1] = r; d[k + 2] = g;
};
const shadow = (d, k) => { d[k] = 16; d[k + 1] = 12; d[k + 2] = 44; };

// Where everybody's face is, for disguises, in pixels from the hx,hy each head is drawn around.
// hat: middle, height of the brim and half its width. crown: top of the hair. The rest is explained in js/silly.js.
const HEADS = {
  ryan: { at: [72, 32], drop: 5, hat: [-1, -10, 17], crown: -20, eyes: [[1, -3, 6], [11.5, -3, 4.4]], nose: [13, 4, 5.4], lip: [7.5, 9, 8.5], edge: [13, -6], box: [-19, -23, 19, 19] },
  karl: { at: [62, 38], drop: 3, hat: [0, -11, 17.5], crown: -23, eyes: [[-1, -3, 6], [10.4, -3, 5.4]], nose: [6, 4, 5.6], lip: [5.5, 10, 9.5], edge: [16, -6], box: [-21, -26, 22, 24] },
  aaron: { at: [62, 28], drop: 4, hat: [0, -12, 13.5], crown: -19, eyes: [[1, -3, 5], [9.6, -3, 4.2]], nose: [11, 5, 5], lip: [6.5, 10.3, 6.5], edge: [12, -6], box: [-15, -22, 17, 21] },
  maureen: { at: [60, 50], drop: 3, hat: [0, -13, 21], crown: -28, eyes: [[-1, 0, 6.6], [11.4, 0, 5.8]], nose: [6.6, 5, 4.8], lip: [5.5, 10, 8], edge: [15, -4], box: [-26, -30, 25, 23] },
  lauren: { at: [64, 40], drop: 4, hat: [-1.5, -11, 17], crown: -21, eyes: [[1, -1, 5.4], [10.4, -1, 4.8]], nose: [9, 4, 4.7], lip: [6, 9.3, 7], edge: [13, -5], box: [-19, -24, 17, 20] },
  chav: { at: [62, 44], drop: 3, hat: [-1, -12, 17], crown: -20, eyes: [[0, -1, 6.2], [11.4, -1, 5.4]], nose: [7, 6, 5.2], lip: [5.5, 11, 9], edge: [16, -4], box: [-20, -24, 22, 25] },
};
function dressUp(c, id, wear, p, evil) {
  const D = disguiseById(wear), H = HEADS[id], [hx, hy] = H.at, [x, brim, half] = H.hat, top = D.sits === 'top';
  // Sizes the head circle so the brim of a hat, half way up it, matches this head.
  const r = half / 0.92 * (top ? 0.9 : 1), y = top ? H.crown + r * 0.9 : brim + r * 0.5, fit = ([a, b, s]) => [(a - x) / r, (b - y) / r, s / r];
  const [x0, y0, x1, y1] = H.box, a = fit([x0, y0, 0]), b = fit([x1, y1, 0]);
  c.save(); c.translate(hx + x, hy + y + p.b + (p.mood === 'sad' ? H.drop : 0)); c.scale(r, r);
  const at = { eyes: H.eyes.map(fit), nose: fit(H.nose), lip: fit(H.lip), edge: fit([...H.edge, 0]), box: [a[0], a[1], b[0], b[1]] };
  if (evil && wear !== 'bag') villain(c, at);
  D.wear(c, at);
  if (evil && wear === 'bag') villain(c, at);
  c.restore();
}

const sprites = new Map();
/** One frame. pose: idle0, idle1, talk0, talk1, win0, win1, sad0, sad1. look: '', 'alt' or 'shadow'. */
export function sprite(id, pose = 'idle0', flip = false, look = '', wear = 'none', evil = false) {
  const key = `${id}:${pose}:${flip}:${look}:${wear}:${evil}`;
  if (!sprites.has(key)) {
    const p = { b: /1$/.test(pose) ? 1 : 0, talk: pose === 'talk1' || pose === 'win1' ? 1 : 0, act: { win0: 0.4, win1: 1, talk1: 0.5 }[pose] ?? 0, mood: /^sad/.test(pose) ? 'sad' : 'calm', flip, hat: !['none', 'tache', 'crown'].includes(disguiseById(wear).id) };
    sprites.set(key, pixelate(W, H + PAD, c => {
      c.translate(0, PAD);
      if (flip) { c.translate(W, 0); c.scale(-1, 1); }
      BODIES[id](c, p);
      dressUp(c, id, wear, p, evil);
      // One light from the upper left ties the figure together.
      c.globalCompositeOperation = 'source-atop';
      const g = c.createLinearGradient(20, 10, 105, 160);
      g.addColorStop(0, 'rgba(255,226,160,.14)'); g.addColorStop(0.45, 'rgba(60,20,90,0)'); g.addColorStop(1, 'rgba(30,8,80,.36)');
      c.fillStyle = g; c.fillRect(0, -PAD, W, H + PAD);
      c.globalCompositeOperation = 'source-over';
    }, { outline: '#140a20', tweak: { alt: recolour, shadow }[look] }));
  }
  return sprites.get(key);
}
