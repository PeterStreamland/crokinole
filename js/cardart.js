// Little pictures for the cards and perks. Each one is drawn in a box that runs from -20 to 20 both ways.
import { pixelate } from './pixel.js';
import { cardById, perkById, CARDS } from './games/cards.js';

const TAU = Math.PI * 2, INK = '#1a0b2c', SKIN = '#f0b08a', WOOD = '#c98a4e';
const line = (c, w) => { if (!w) return; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); };
const ell = (c, x, y, a, b, fill, w = 1.6, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); c.fillStyle = fill; c.fill(); line(c, w); };
const poly = (c, pts, fill, w = 1.6) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = fill; c.fill(); line(c, w); };
const box = (c, x, y, w, h, fill, l = 1.6) => poly(c, [x, y, x + w, y, x + w, y + h, x, y + h], fill, l);
const run = (c, pts, w, col) => { c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
const rope = (c, pts, w, col) => { run(c, pts, w + 2.6, INK); run(c, pts, w, col); };
const arc = (c, x, y, r, a, b, w, col) => { c.beginPath(); c.arc(x, y, r, a, b); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
const says = (c, t, x, y, size, col = '#fff') => { c.font = `${size}px "Jersey 10", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
/** A disc with a face. mood: calm, glad, sad, shock, dead, love, pissed */
function tok(c, x, y, r, col = '#4fb3ff', mood = 'calm') {
  ell(c, x, y + r * 0.1, r, r, '#24305e', 1.8); ell(c, x, y - r * 0.04, r * 0.92, r * 0.92, col, 0);
  arc(c, x, y - r * 0.04, r * 0.76, 3.5, 4.6, r * 0.09, 'rgba(255,255,255,.7)');
  const e = r * 0.34, ey = y - r * 0.18;
  for (const s of [-1, 1]) {
    const ex = x + s * e;
    if (mood === 'dead') { run(c, [ex - 2, ey - 2, ex + 2, ey + 2], 1.3, INK); run(c, [ex + 2, ey - 2, ex - 2, ey + 2], 1.3, INK); continue; }
    if (mood === 'love') { ell(c, ex - r * 0.1, ey, r * 0.15, r * 0.15, '#ff2b5a', 0); ell(c, ex + r * 0.1, ey, r * 0.15, r * 0.15, '#ff2b5a', 0); poly(c, [ex - r * 0.24, ey + r * 0.05, ex + r * 0.24, ey + r * 0.05, ex, ey + r * 0.3], '#ff2b5a', 0); continue; }
    ell(c, ex, ey, r * 0.25, r * (mood === 'shock' ? 0.33 : 0.27), '#fff', 0.8); ell(c, ex + (mood === 'pissed' ? s * r * 0.1 : r * 0.05), ey + r * 0.04, r * 0.11, r * 0.13, INK, 0);
  }
  if (mood === 'glad') { c.beginPath(); c.arc(x, y + r * 0.2, r * 0.42, 0, Math.PI); c.fillStyle = INK; c.fill(); } else if (mood === 'shock') ell(c, x, y + r * 0.45, r * 0.17, r * 0.24, INK, 0);
  else arc(c, x, y + (mood === 'sad' || mood === 'dead' ? r * 0.72 : r * 0.22), r * 0.32, ...(mood === 'sad' || mood === 'dead' ? [3.6, 5.8] : [0.4, 2.7]), 1.3, INK);
}
const star = (c, x, y, a, b, n, fill, w) => { const p = []; for (let i = 0; i < n * 2; i++) { const q = i * Math.PI / n - 1.57, r = i % 2 ? b : a; p.push(x + Math.cos(q) * r, y + Math.sin(q) * r); } poly(c, p, fill, w); };
const hole = (c, y, r) => { ell(c, 0, y, r + 2.5, (r + 2.5) * 0.5, '#8a5a2e'); ell(c, 0, y, r, r * 0.46, '#05030a', 1); };
const peg = (c, x, y, s = 1, col = '#e9e4da') => { box(c, x - 3 * s, y - 9 * s, 6 * s, 14 * s, col); ell(c, x, y - 9 * s, 4.4 * s, 2.6 * s, '#fff'); };
const pint = (c, x, y, s = 1) => { poly(c, [x - 6 * s, y - 9 * s, x + 6 * s, y - 9 * s, x + 4.6 * s, y + 9 * s, x - 4.6 * s, y + 9 * s], '#f0a52a'); ell(c, x, y - 9 * s, 6.6 * s, 3.2 * s, '#fff8e0'); box(c, x - 3.6 * s, y - 4 * s, 1.8 * s, 9 * s, '#ffd98a', 0); };
const biscuit = (c, x, y, r) => { ell(c, x, y, r, r, '#d79a4c'); ell(c, x, y, r * 0.74, r * 0.74, '#e8b468', 0); for (const [a, b] of [[-0.4, -0.3], [0.35, -0.35], [0, 0.1], [-0.35, 0.45], [0.42, 0.4]]) ell(c, x + a * r, y + b * r, r * 0.12, r * 0.12, '#6b3a16', 0); };

const card = (c, x, y, rot, fill) => { c.save(); c.translate(x, y); c.rotate(rot); box(c, -6, -9, 12, 18, fill); box(c, -4, -7, 8, 14, 'rgba(255,255,255,.35)', 0); c.restore(); };
const hand = (c, x, y, s = 1) => { rope(c, [x, y + 12 * s, x, y + 4 * s], 9 * s, '#6b7a3a'); ell(c, x, y, 6.5 * s, 6 * s, SKIN); for (let i = 0; i < 4; i++) rope(c, [x - 5 * s + i * 3.3 * s, y - 3 * s, x - 6 * s + i * 3.9 * s, y - 9 * s], 2 * s, SKIN); };

export const ART = {
  unit(c) { box(c, -19, 13, 38, 5, WOOD); tok(c, 0, 0, 15, '#ff8a5a', 'glad'); for (const x of [-17, 17]) { run(c, [x, 6, x, 11], 1.4, '#fff'); } },
  greased(c) { tok(c, 6, 0, 10, '#ffd76a', 'glad'); for (const [y, w] of [[-7, 12], [0, 15], [7, 11]]) run(c, [-6 - w * 0.2, y, -6 - w, y], 2, '#fff3b0'); poly(c, [-2, 13, 14, 11, 18, 16, -4, 17], '#ffe27a'); ell(c, 2, -13, 2, 3, '#ffe27a', 1.2); ell(c, 14, -10, 1.6, 2.6, '#ffe27a', 1.2); },
  sticky(c) { for (const [x, h] of [[-9, 12], [-3, 16], [4, 10], [10, 14]]) rope(c, [x, 0, x, h], 3, '#c8d957'); tok(c, 0, -3, 12, '#c8d957', 'shock'); ell(c, -3, 16, 3, 2, '#c8d957', 1); },
  triplets(c) { tok(c, -10, 5, 8, '#ff8fb8', 'glad'); tok(c, 10, 5, 8, '#8fd0ff', 'pissed'); tok(c, 0, -7, 8, '#b8f08a', 'shock'); },
  bomb(c) { star(c, 0, 0, 20, 11, 9, '#ffb52e'); c.save(); c.rotate(-0.2); box(c, -7, -10, 14, 22, '#d8402f'); box(c, -7, -3, 14, 7, '#fff', 0); says(c, 'LAGR', 0, 1, 7, '#ffd60a'); ell(c, 0, -10, 7, 2.4, '#c3ccd8'); c.restore(); for (const [x, y] of [[-5, -16], [2, -18], [8, -14]]) ell(c, x, y, 2.4, 2.4, '#fff', 1); },
  dead(c) { c.globalAlpha = 0.9; poly(c, [-11, 14, -12, -4, -8, -13, 0, -16, 8, -13, 12, -4, 11, 14, 6, 9, 0, 15, -6, 9], '#eaf2ff'); c.globalAlpha = 1; ell(c, -4, -5, 2.4, 3.4, INK, 0); ell(c, 4, -5, 2.4, 3.4, INK, 0); ell(c, 0, 3, 3, 2, INK, 0); peg(c, 16, 9, 0.7); },
  bender(c) { run(c, [-15, 16, -14, 6, -4, 4, -2, -4, 6, -6], 2.4, '#fff'); tok(c, 8, -7, 9.5, '#ff9ccb', 'pissed'); pint(c, -11, -8, 0.8); },
  vindaloo(c) { poly(c, [-19, 14, -10, 1, -13, 10, -4, 6, -8, 16], '#ff6a1c'); poly(c, [-15, 12, -9, 5, -7, 10], '#ffe27a', 0); tok(c, 4, -3, 11, '#e2481e', 'shock'); star(c, 14, -15, 4, 1.8, 5, '#ffd60a', 1); },
  clingy(c) { tok(c, -6, 3, 9.5, '#ff6f9c', 'love'); tok(c, 12, 3, 7, '#9ab0c8', 'shock'); rope(c, [-1, 8, 7, 10, 14, 9], 2, '#ff6f9c'); for (const [x, y, r] of [[-2, -13, 3.4], [7, -10, 2.4]]) { ell(c, x - r * 0.5, y, r * 0.62, r * 0.62, '#ff2b5a', 0); ell(c, x + r * 0.5, y, r * 0.62, r * 0.62, '#ff2b5a', 0); poly(c, [x - r, y + r * 0.2, x + r, y + r * 0.2, x, y + r * 1.4], '#ff2b5a', 0); } },
  chilly(c) { poly(c, [-20, 16, -10, 9, 2, 14, 12, 8, 20, 13, 20, 20, -20, 20], '#cfeaff'); tok(c, 0, 3, 5, '#8fd0ff', 'sad'); for (const [x, y] of [[-12, -10], [10, -13], [14, -1], [-14, 2], [0, -14]]) for (let i = 0; i < 3; i++) { const a = i * 1.047; run(c, [x - Math.cos(a) * 3.4, y - Math.sin(a) * 3.4, x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4], 1.2, '#fff'); } },
  duff(c) { tok(c, 0, -4, 12, '#ffb8d0', 'shock'); tok(c, -12, 12, 5.4, '#ffd8e6', 'sad'); tok(c, 12, 12, 5.4, '#ffd8e6', 'sad'); says(c, 'WAAH', 0, 14, 8); },
  again(c) { arc(c, 0, 0, 13, -0.6, 4.4, 7, INK); arc(c, 0, 0, 13, -0.6, 4.4, 4, '#7ff0ea'); poly(c, [3, -19, 15, -11, 4, -4], '#7ff0ea'); tok(c, 0, 1, 7, '#fff', 'glad'); },
  double(c) { ell(c, -7, -4, 10, 10, '#ffd21f'); says(c, 'X2', -7, -4, 13); ell(c, 9, 7, 9, 9, '#6a6478'); says(c, '−20', 9, 7, 10, '#ff8a7a'); },
  greedy(c) { tok(c, 0, -1, 12, '#8fe07a', 'glad'); for (const x of [-14, 14]) { tok(c, x, 11, 5.5, '#ffd21f', 'shock'); } says(c, 'MINE', 0, 15, 9, '#ffd60a'); },
  scrap(c) { poly(c, [-13, -4, 13, -4, 10, 17, -10, 17], '#8a95a8'); for (const x of [-6, 0, 6]) run(c, [x, 0, x * 0.85, 13], 1.4, '#5a6478'); ell(c, 0, -4, 14, 4, '#2a2438'); tok(c, -4, -9, 6, '#ff8a5a', 'dead'); ell(c, 8, -11, 4.6, 4.6, '#ffd21f'); says(c, '£', 8, -11, 9); },
  fetish(c) { peg(c, -9, 4, 1.4, '#ff9ccb'); peg(c, 10, 6, 1.1); run(c, [-12, -1, -6, -1], 3, INK); for (const x of [-11, -7]) ell(c, x, -1, 0.8, 0.8, '#ffd60a', 0); star(c, 2, -12, 5, 2, 4, '#fff', 1); says(c, '♥', 11, -11, 13, '#ff2b5a'); },
  exempt(c) { box(c, -13, -13, 24, 28, '#fffaf0'); for (const [y, w] of [[-8, 18], [-3, 14], [2, 17]]) box(c, -10, y, w, 2.6, INK, 0); ell(c, 9, 10, 7, 7, '#d8402f'); says(c, 'OK', 9, 10, 9); },
  glasses(c) { ell(c, -9, 0, 8.6, 8.6, '#bfe6ff', 3); ell(c, 9, 0, 8.6, 8.6, '#bfe6ff', 3); run(c, [-1, -1, 1, -1], 3, INK); for (const x of [-9, 9]) { ell(c, x, 1, 5.4, 6.4, '#fff', 1); ell(c, x + 1.5, 3, 2.6, 3, INK, 0); } run(c, [-13, -5, -9, -7], 1.4, '#fff'); },
  pints(c) { pint(c, -11, 5, 0.8); pint(c, 11, 5, 0.8); pint(c, 0, -2, 1.1); for (const [x, y] of [[-7, -15], [8, -14]]) star(c, x, y, 3.4, 1.4, 5, '#ffd60a', 1); },
  cuffs(c) { for (const x of [-10, 10]) { arc(c, x, 3, 8, 0, TAU, 5.6, INK); arc(c, x, 3, 8, 0, TAU, 3, '#c3ccd8'); } rope(c, [-3, -6, 0, -10, 3, -6], 2.2, '#c3ccd8'); ell(c, 0, -14, 3.4, 3.4, '#ffd21f'); },
  noodle(c) { rope(c, [-18, -8, -8, -11, -2, -2, 6, 6, 12, 4, 15, 12], 5, SKIN); rope(c, [-19, -8, -14, -9.6], 8, '#4fb3ff'); for (const [x, y] of [[17, 17], [13, 18], [19, 14]]) rope(c, [15, 13, x, y], 1.6, SKIN); },
  yoink(c) { hand(c, 0, -5, 1.2); tok(c, 0, -13, 6, '#ff8a5a', 'shock'); run(c, [-14, 4, -18, 10], 1.6, '#fff'); run(c, [14, 4, 18, 10], 1.6, '#fff'); },
  taxi(c) { poly(c, [-18, 3, -10, 2, -6, -6, 8, -6, 12, 2, 18, 4, 18, 12, -18, 12], '#26262c'); poly(c, [-8, 2, -5, -4, 1, -4, 1, 2], '#bfe6ff', 1); poly(c, [3, 2, 3, -4, 7, -4, 10, 2], '#bfe6ff', 1); box(c, -5, -13, 13, 6, '#ffd21f'); says(c, 'TAXI', 1.5, -10, 7, '#fff'); for (const x of [-10, 10]) { ell(c, x, 12, 4.4, 4.4, '#5a5468'); ell(c, x, 12, 1.6, 1.6, '#c3ccd8', 0); } },
  hungry(c) { ell(c, 0, 4, 15, 13, SKIN); ell(c, 0, 6, 9, 8, '#5a1020'); box(c, -6, -1, 5, 3.4, '#fff', 0.8); box(c, 1, -1, 5, 3.4, '#fff', 0.8); tok(c, 0, 7, 5.4, '#4fb3ff', 'shock'); ell(c, -5, -14, 3, 3.4, '#fff', 1); ell(c, 5, -14, 3, 3.4, '#fff', 1); ell(c, -4, -13, 1.2, 1.4, INK, 0); ell(c, 6, -13, 1.2, 1.4, INK, 0); },
  fivefinger(c) { card(c, -6, -6, -0.3, '#ff5f8f'); card(c, 5, -7, 0.2, '#5fbf4a'); hand(c, 2, 6, 1); },
  shart(c) { poly(c, [-15, -12, 15, -12, 13, 2, 5, 4, 0, -1, -5, 4, -13, 2], '#f6f2e8'); run(c, [-14, -9, 14, -9], 1.6, '#4fb3ff'); ell(c, 0, -4, 4, 2.4, '#9a6a2a', 0); for (const [x, y, r] of [[-8, 11, 4.6], [0, 13, 5.6], [9, 11, 4.4]]) ell(c, x, y, r, r * 0.8, '#b8cf5a', 1.4); },
  peg(c) { peg(c, 0, 3, 1.7); says(c, '+1', 13, -12, 13, '#8fe07a'); },
  pint(c) { ell(c, 3, 12, 16, 6, '#f0a52a'); c.save(); c.translate(-3, -1); c.rotate(-1.15); pint(c, 0, 0, 1); c.restore(); ell(c, 10, 11, 3, 1.6, '#fff8e0', 0); ell(c, 0, 14, 2, 1, '#fff8e0', 0); },
  strike(c) { rope(c, [0, 16, 0, 0], 2, WOOD); box(c, -15, -16, 30, 17, '#fff'); says(c, 'NOPE', 0, -7.5, 14, '#ff5f8f'); peg(c, -12, 13, 0.7); peg(c, 12, 13, 0.7); },
  bluepill(c) { peg(c, 9, 4, 1.5, '#4f8fff'); c.save(); c.translate(-8, 6); c.rotate(-0.5); ell(c, 0, 0, 8, 5, '#4f8fff'); run(c, [0, -4, 0, 4], 1.2, '#dbe8ff'); c.restore(); for (const y of [-14, -8, -2]) { run(c, [17, y, 20, y - 2], 1.4, '#fff'); run(c, [1, y, -2, y - 2], 1.4, '#fff'); } },
  gape(c) { hole(c, 3, 15); tok(c, 7, 0, 4.4, '#ff8a5a', 'shock'); says(c, 'OOH', -4, -13, 12); },
  plughole(c) { ell(c, 0, 4, 18, 11, '#bfe6ff'); for (const [r, a] of [[15, 0], [11, 1.4], [7, 2.8]]) { c.save(); c.scale(1, 0.6); arc(c, 0, 7, r, a, a + 4, 2, '#3f8fd0'); c.restore(); } ell(c, 0, 4, 4, 2.4, INK, 0); rope(c, [6, -6, 12, -12, 16, -9], 1.4, '#c3ccd8'); ell(c, 5, -5, 4, 3, '#3a3448'); },
  wind(c) { ell(c, -11, 6, 8, 7, SKIN); run(c, [-11, 0, -11, 12], 1.6, INK); for (const [y, w] of [[-8, 16], [0, 21], [8, 17]]) run(c, [-2, y, -2 + w * 0.6, y - 3, -2 + w, y + 1], 3, '#b8cf5a'); box(c, 3, 14, 10, 4, '#e2481e'); says(c, 'PARP', 2, -15, 10); },
  kick(c) { box(c, -18, -12, 32, 5, WOOD); box(c, -14, -7, 4, 20, WOOD); tok(c, 6, -18, 4.4, '#4fb3ff', 'shock'); rope(c, [20, 14, 9, 8, 2, 11], 5, '#3a4a8a'); poly(c, [4, 5, -6, 7, -7, 13, 4, 14], '#2a2438'); star(c, -8, 4, 6, 2.6, 6, '#ffd60a', 1.2); },
  flush(c) { box(c, -8, -19, 16, 12, '#fff'); run(c, [5, -15, 9, -15], 2.4, '#c3ccd8'); poly(c, [-13, 0, 13, 0, 8, 12, 6, 18, -6, 18, -8, 12], '#fff'); ell(c, 0, 0, 14, 6, '#eaf2f6'); ell(c, 0, 0.6, 10, 3.8, '#4fb3ff', 1); tok(c, 0, -2, 4.6, '#ff8a5a', 'shock'); },
  opposite(c) { says(c, '5', -10, -7, 20, '#8fe07a'); says(c, '15', 9, 9, 18, '#ff8a7a'); rope(c, [2, -12, 12, -10, 13, -4], 1.8, '#fff'); poly(c, [8, -5, 18, -5, 13, 1], '#fff', 1.2); rope(c, [-2, 14, -12, 12, -13, 7], 1.8, '#fff'); poly(c, [-18, 7, -8, 7, -13, 1], '#fff', 1.2); },
  swingers(c) { ell(c, 0, 9, 16, 8, '#8f4fd0'); ell(c, 0, 5, 16, 5, '#4a1c86'); for (const [x, r] of [[-7, -0.5], [1, 0.2], [8, 0.7]]) { c.save(); c.translate(x, 0); c.rotate(r); arc(c, 0, -8, 3.6, 0, TAU, 4, INK); arc(c, 0, -8, 3.6, 0, TAU, 1.8, '#ffd21f'); rope(c, [0, -4, 0, 4], 1.6, '#ffd21f'); c.restore(); } says(c, '♥', 14, -13, 12, '#ff5f8f'); },
  jumble(c) { card(c, -9, -5, -0.6, '#ff5f8f'); card(c, 0, -8, 0.05, '#ffd21f'); card(c, 9, -5, 0.6, '#5fbf4a'); poly(c, [-14, 5, 14, 5, 11, 18, -11, 18], WOOD); says(c, '10p', 0, 12, 10); },
  whip(c) { poly(c, [-15, -2, 15, -2, 10, 13, -10, 13], '#3a3448'); ell(c, 0, -2, 18, 4.6, '#26202f'); for (const [x, y] of [[-6, -9], [3, -13], [9, -8]]) { ell(c, x, y, 4.4, 4.4, '#ffd21f'); run(c, [x - 1, y + 2, x - 1, y - 2, x + 1.4, y - 2], 1.1, '#8a5a00'); } },
  var(c) { box(c, -17, -13, 34, 22, '#26262c'); box(c, -14, -10, 28, 16, '#3f8f5a', 0); says(c, 'NO!', 0, -2, 14, '#ffdf1f'); box(c, -7, 11, 14, 4, '#5a5468'); },
  // Perks with their own picture.
  pockets(c) { poly(c, [-16, -14, 16, -14, 14, 10, 0, 17, -14, 10], '#3a5aa8'); run(c, [-13, -9, 13, -9], 1.4, '#ffd98a'); card(c, -5, -12, -0.2, '#ffd21f'); card(c, 6, -13, 0.2, '#ff5f8f'); poly(c, [-15, -6, 15, -6, 13, 9, 0, 15, -13, 9], '#3a5aa8', 0); },
  jammy(c) { box(c, -10, -8, 20, 24, '#c8203f'); box(c, -11, -14, 22, 6, '#f6f2e8'); box(c, -7, -1, 14, 9, '#fffaf0', 1); says(c, 'JAM', 0, 3.6, 8, '#ff8a7a'); ell(c, 13, 14, 4, 3, '#c8203f'); },
  beef(c) { poly(c, [-17, 0, 17, 0, 12, 14, -12, 14], '#c98a4e'); for (let i = -14; i < 15; i += 7) ell(c, i, 0, 4.4, 3.6, '#e8b468'); ell(c, 0, -5, 12, 6, '#e8b468'); for (const x of [-5, 1, 7]) run(c, [x, -12, x + 2, -15, x, -19], 1.6, '#fff'); says(c, '×9', 12, 14, 10); },
  spare(c) { biscuit(c, -3, 2, 14); says(c, '+1', 13, -12, 13, '#8fe07a'); },
  envelope(c) { box(c, -17, -9, 34, 22, '#c98a4e'); poly(c, [-17, -9, 17, -9, 0, 6], '#dba463'); for (const x of [-6, 2]) box(c, x - 4, -17, 10, 10, '#8fe07a', 1.2); poly(c, [-17, -9, 17, -9, 0, 6], '#dba463'); },
  bogof(c) { star(c, 0, 0, 19, 14, 12, '#ffd21f'); says(c, 'BUY 1', 0, -5, 11, '#ff5f4a'); says(c, 'GET 1', 0, 6, 11); },
  inflation(c) { ell(c, 0, -5, 12, 13, '#ff5f8f'); poly(c, [-2, 8, 2, 8, 0, 12], '#ff5f8f', 1); run(c, [0, 12, -2, 16, 1, 19], 1.4, '#fff'); says(c, '£8', 0, -5, 15); },
  sue(c) { c.save(); c.rotate(-0.6); box(c, -10, -12, 18, 9, WOOD); box(c, -3, -3, 4, 20, '#8a5630'); c.restore(); box(c, -2, 13, 20, 5, '#8a5630'); star(c, 12, 4, 6, 2.6, 6, '#ffd60a', 1.2); },
  rhino(c) { poly(c, [-17, 8, -14, -6, -4, -12, 8, -9, 12, -2, 18, -13, 18, 4, 12, 10, -8, 13], '#9aa3b5'); poly(c, [-12, -8, -11, -16, -5, -11], '#9aa3b5'); ell(c, 3, -2, 2, 2.4, '#fff', 1); ell(c, 3.6, -1.6, 0.9, 1.1, INK, 0); run(c, [4, 6, 11, 5], 1.4, INK); poly(c, [9, -4, 11, -12, 13, -3], '#f6f2e8', 1.2); },
  kidney(c) { c.beginPath(); c.moveTo(-6, -14); c.bezierCurveTo(14, -20, 20, 8, 4, 15); c.bezierCurveTo(-6, 19, -13, 10, -5, 4); c.bezierCurveTo(0, 0, -2, -3, -6, -4); c.bezierCurveTo(-13, -6, -13, -12, -6, -14); c.fillStyle = '#c8405a'; c.fill(); line(c, 1.8); arc(c, 5, -4, 7, 4.6, 6, 2, '#ff9aa8'); says(c, '+1', -12, 12, 12, '#8fe07a'); },
};

const made = new Map();
/** Paints a card's or perk's picture into a canvas. size is in art pixels. */
export function paintIcon(cv, id, size = 44) {
  const key = `${id}:${size}`;
  if (!made.has(key)) {
    const art = ART[id] ?? ART[perkById(id).icon] ?? ART.unit;
    made.set(key, pixelate(size, size, c => { c.translate(size / 2, size / 2); c.scale(size / 42, size / 42); art(c); }, { levels: 12, dither: 0.3 }));
  }
  cv.width = cv.height = size; cv.getContext('2d').drawImage(made.get(key), 0, 0);
}
export const TYPES = { shot: 'Your shot', sabotage: 'Sabotage', board: 'The board', rules: 'The rules' };
export const isCard = id => CARDS.some(c => c.id === id);
/** One card as a page element. size: 'mini' for the hand, 'full' for choosing and reading. */
export function cardEl(tag, id, size) {
  const c = isCard(id) ? cardById(id) : perkById(id), n = document.createElement(tag), cv = document.createElement('canvas'), name = document.createElement('b');
  n.className = `card ${c.type ?? 'perk'} ${size}${c.rare ? ' rare' : ''}`;
  name.textContent = c.name; n.append(cv, name);
  if (size === 'full') { const p = document.createElement('p'), t = document.createElement('small'); p.textContent = c.text; t.textContent = c.type ? TYPES[c.type] + (c.rare ? ', rare' : '') : 'Perk'; n.append(p, t); } else n.setAttribute('aria-label', `${c.name}. ${c.text}`);
  paintIcon(cv, id, size === 'full' ? 44 : 32);
  return n;
}
