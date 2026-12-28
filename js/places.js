// Painted backdrops for the story worlds, in the same style as the harbour. Everybody stands on row f, near the middle.
import { pixelate } from './pixel.js';

const TAU = Math.PI * 2, INK = '#170f38';
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** Handy brushes. */
function kit(c, w, h, f) {
  const r = rng(91), wall = f - 13;
  const band = (y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((x, i) => g.addColorStop(s.length > 1 ? i / (s.length - 1) : 0, x)); return g; };
  const rect = (x, y, a, b, s) => { c.fillStyle = s; c.fillRect(x, y, a, b); };
  const oval = (x, y, a, b, s, t = 0) => { c.fillStyle = s; c.beginPath(); c.ellipse(x, y, a, b, t, 0, TAU); c.fill(); };
  const ring = (x, y, a, b, s, l = 1.4) => { c.strokeStyle = s; c.lineWidth = l; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.stroke(); };
  const poly = (s, ...p) => { c.fillStyle = s; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
  const line = (s, l, ...p) => { c.strokeStyle = s; c.lineWidth = l; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  const glow = (x, y, R, s) => { const g = c.createRadialGradient(x, y, 1, x, y, R); g.addColorStop(0, s); g.addColorStop(1, 'rgba(0,0,0,0)'); rect(x - R, y - R, R * 2, R * 2, g); };
  const text = (t, x, y, size, s, turn = 0) => { c.save(); c.translate(x, y); c.rotate(turn); c.font = `${size}px "Jersey 10", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = s; c.fillText(t, 0, 0); c.restore(); };
  /** A room: back wall, skirting, floor. */
  const room = (walls, floors, skirt) => { rect(0, 0, w, wall, band(0, wall, ...walls)); rect(0, wall, w, h - wall, band(wall, Math.max(h, f + 60), ...floors)); if (skirt) rect(0, wall - 5, w, 5, skirt); rect(0, wall, w, 1.3, 'rgba(255,255,255,.22)'); };
  const boards = s => { for (let y = f - 7, g = 5; y < h; g *= 1.18, y += g) rect(0, y, w, 1.1, s); };
  /** Floor tiles running away from you. */
  const tiles = (a, b) => { for (let j = 0, y = wall + 1.3, g = 5; y < h; j++, y += g, g *= 1.25) for (let i = -9; i < 9; i++) { const k = (y - wall) / 90 + 0.32, k2 = (y + g - wall) / 90 + 0.32, z = w / 7; poly((i + j) % 2 ? a : b, w / 2 + i * z * k * 2, y, w / 2 + (i + 1) * z * k * 2, y, w / 2 + (i + 1) * z * k2 * 2, y + g + 0.4, w / 2 + i * z * k2 * 2, y + g + 0.4); } };
  const frame = (x, y, a, b, rim, fill) => { rect(x - 2, y - 2, a + 4, b + 4, INK); rect(x - 1, y - 1, a + 2, b + 2, rim); rect(x + 1.5, y + 1.5, a - 3, b - 3, fill); };
  return { c, w, h, f, r, wall, band, rect, oval, ring, poly, line, glow, text, room, boards, tiles, frame };
}

const PAINT = {
  maple({ w, f, wall, room, boards, rect, line, text, frame, band, poly, oval }) {   // village hall
    room(['#d9c79a', '#c9b283', '#a98f62'], ['#b8743c', '#7a4526', '#3b2030'], '#5a3a2a'); boards('rgba(50,20,20,.5)');
    rect(0, wall - 42, w, 37, band(wall - 42, wall - 5, '#7fa08a', '#5c7d6c')); rect(0, wall - 43, w, 1.6, '#4a3426'); for (let x = 8; x < w; x += 13) rect(x, wall - 41, 0.9, 36, 'rgba(20,40,30,.35)');
    for (const x of [w * 0.2, w * 0.8]) { frame(x - 20, wall - 118, 40, 58, '#f1e8d2', band(wall - 118, wall - 60, '#9fd0ee', '#dff0f4')); rect(x - 1, wall - 118, 2, 58, '#f1e8d2'); rect(x - 20, wall - 92, 40, 2, '#f1e8d2'); }
    for (let x = 6, i = 0; x < w; x += 15, i++) { line('#5a3a2a', 0.8, x, wall - 146 + Math.sin(x / w * 9) * 5, x + 15, wall - 146 + Math.sin((x + 15) / w * 9) * 5); poly(['#d8402f', '#ffc92e', '#2f6fd0', '#3fa05a'][i % 4], x + 1, wall - 145 + Math.sin(x / w * 9) * 5, x + 12, wall - 145 + Math.sin(x / w * 9) * 5, x + 6.5, wall - 133 + Math.sin(x / w * 9) * 5); }
    frame(w / 2 - 25, wall - 105, 50, 32, '#8a5a34', '#c99a62'); rect(w / 2 - 21, wall - 101, 18, 24, '#fff'); text('NO', w / 2 - 12, wall - 94, 11, '#c02020'); text('FUN', w / 2 - 12, wall - 84, 11, '#c02020'); rect(w / 2 + 1, wall - 100, 14, 10, '#ffe27a'); rect(w / 2 + 4, wall - 87, 17, 10, '#bfe0ff');
    for (const [y, s] of [[wall - 27, 1], [wall - 15, -1]]) { line(INK, 7, 0, y + s * 4, w, y - s * 4); line('#ffd21f', 5, 0, y + s * 4, w, y - s * 4); for (let x = 6; x < w; x += 42) text('AARON WAS HERE', x + 18, y + s * 4 - s * 8 * ((x + 18) / w), 5.5, INK); }
    for (let i = 0; i < 4; i++) { rect(3 + i * 1.5, f - 30 - i * 5, 22, 3, '#c0392b'); line('#7a8290', 1.2, 5 + i * 1.5, f - 28 - i * 5, 5, f - 4); line('#7a8290', 1.2, 23 + i * 1.5, f - 28 - i * 5, 24, f - 4); }
    oval(w - 16, f - 32, 11, 9, '#cfd4dc'); rect(w - 27, f - 32, 22, 22, '#aab0bd'); rect(w - 20, f - 18, 3, 5, INK); rect(w - 34, f - 10, 34, 3, '#5a3a2a');
  },
  pub({ c, w, h, f, wall, room, rect, oval, text, frame, band, glow, r, ring, line }) {
    room(['#4a1a22', '#6d2830', '#54202c'], ['#7a2432', '#4a1622', '#220a18'], '#2b130f');
    for (let x = 0; x < w; x += 9) rect(x, 0, 4, wall - 48, 'rgba(255,190,120,.07)'); for (let y = wall + 4, k = 5; y < h; y += k, k *= 1.2) for (let x = (y * 7) % 17; x < w; x += 17) oval(x, y, 3.2, 1.5, 'rgba(255,190,70,.28)');
    rect(0, wall - 50, w, 45, band(wall - 50, wall - 5, '#5a3018', '#371a0e')); rect(0, wall - 53, w, 4, '#8a5028'); for (let x = 4; x < w; x += 30) { rect(x, wall - 45, 24, 34, 'rgba(0,0,0,.25)'); rect(x + 1.5, wall - 43, 21, 31, 'rgba(255,190,120,.08)'); }
    frame(w / 2 - 44, wall - 128, 88, 60, '#8a5028', band(wall - 128, wall - 68, '#1c1430', '#3a2348')); for (const y of [wall - 102, wall - 74]) { rect(w / 2 - 42, y, 84, 2.4, '#c98a4a'); for (let x = w / 2 - 38; x < w / 2 + 38; x += 8) { const k = 9 + r() * 8; rect(x, y - k, 4.6, k, ['#3f8f4a', '#c98a2e', '#8a2f3a', '#cfd8e8'][Math.floor(r() * 4)]); rect(x + 1.5, y - k - 4, 1.7, 4, '#efe6d0'); rect(x + 0.7, y - k * 0.6, 3.2, 3, '#fff3d0'); } }
    for (const x of [w * 0.14, w * 0.86]) { glow(x, wall - 112, 44, 'rgba(255,190,80,.55)'); rect(x - 1, wall - 122, 2, 8, '#c98a2e'); oval(x, wall - 111, 8, 5, '#ffe2a0'); }
    frame(w * 0.86 - 17, wall - 92, 34, 28, '#c98a2e', '#241a38'); text('FREE BEER', w * 0.86, wall - 84, 8, '#ffe27a'); text('TOMORROW', w * 0.86, wall - 75, 7, '#fff');
    ring(w * 0.13, wall - 74, 14, 14, INK, 3); oval(w * 0.13, wall - 74, 13, 13, '#26242c'); ring(w * 0.13, wall - 74, 8, 8, '#1f8a4a', 2); oval(w * 0.13, wall - 74, 2.4, 2.4, '#c9282a'); line('#ffe27a', 1.4, w * 0.13 + 20, wall - 92, w * 0.13 + 26, wall - 95);
    for (const x of [16, w - 18]) { rect(x - 15, f - 30, 30, 3.4, '#8a5028'); rect(x - 2, f - 27, 4, 24, '#4a2611'); rect(x - 10, f - 4, 20, 2.6, '#4a2611'); rect(x - 7, f - 43, 9, 13, '#f0a51e'); rect(x - 8, f - 46, 11, 4, '#fff6dc'); }
  },
  custard({ w, h, f, wall, rect, oval, band, r, text, poly, ring }) {   // on top of a giant biscuit
    rect(0, 0, w, wall, band(0, wall, '#ffd9a0', '#ffc4a0', '#ff9f9a')); oval(w * 0.76, 46, 20, 20, '#fff2c0'); oval(w * 0.76, 46, 16, 16, '#ffe27a');
    for (let i = 0; i < 5; i++) { const x = w * (0.02 + i * 0.25), k = 20 + r() * 34; rect(x - 15, wall - k - 26, 30, k + 30, band(wall - k - 26, wall, '#e8b05a', '#b4752e')); rect(x - 17, wall - k - 16, 34, 4, '#fff0b8'); for (let y = wall - k - 8; y < wall; y += 9) rect(x - 13, y, 26, 2, 'rgba(120,64,20,.35)'); }
    for (let i = 0; i < 9; i++) oval(r() * w, 14 + r() * 50, 16 + r() * 12, 4, 'rgba(255,255,255,.6)');
    rect(0, wall, w, h, band(wall, f + 60, '#efc070', '#c98a3c', '#8a5522')); for (let y = f - 4, k = 6; y < h; y += k, k *= 1.3) for (let x = (y * 3) % 23; x < w; x += 23) { oval(x, y, 4.4, 1.6, 'rgba(120,64,20,.5)'); }
    for (const [x, a] of [[w * 0.12, 30], [w * 0.9, 24]]) { oval(x, f + 5, a, 6, '#ffd84a'); oval(x - 4, f + 3.6, a * 0.6, 2.4, '#fff0a0'); }
    poly('#ffd84a', 0, 0, w, 0, w, 12, ...Array.from({ length: 22 }, (_, i) => { const x = w - (i + 0.5) * w / 22; return [x, 13 + 11 * Math.abs(Math.sin(i * 1.9))]; }).flat(), 0, 12); 
    oval(w - 24, f - 6, 14, 5, '#8a5522'); ring(w - 24, f - 7, 13, 4.4, '#efc070', 2); rect(4, f - 30, 24, 28, '#d8402f'); rect(4, f - 30, 24, 4, '#8a1f16'); text('NOT', 16, f - 21, 9, '#fff'); text('YOURS', 16, f - 12, 9, '#fff');
  },
  golf({ c, w, h, f, wall, rect, oval, band, poly, line, r, text }) {
    rect(0, 0, w, wall, band(0, wall, '#4fa8e8', '#a8dcf4', '#e8f6ea')); for (let i = 0; i < 6; i++) { const x = r() * w, y = 14 + r() * 50; for (let j = 0; j < 4; j++) oval(x + j * 9, y + (j % 2) * 3, 10, 6, '#fff'); }
    for (let i = 0; i < 9; i++) oval(i * w / 8, wall - 6, w / 11, 20 + (i * 7) % 16, i % 2 ? '#3a9a4a' : '#2f8040');
    const x = w / 2, y = wall - 78; poly(INK, x - 22, wall + 1, x - 14, y - 8, x + 14, y - 8, x + 22, wall + 1); poly('#f4ecd8', x - 20, wall, x - 12.5, y - 7, x + 12.5, y - 7, x + 20, wall); poly('#d8402f', x - 18, y - 6, x, y - 28, x + 18, y - 6); rect(x - 7, wall - 22, 14, 22, '#5a2a1a'); rect(x - 5, y + 14, 10, 11, '#6fb0d8');
    c.save(); c.translate(x, y - 4); c.rotate(0.35); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); rect(-1, 0, 2.2, 46, '#5a2a1a'); rect(1, 9, 11, 36, 'rgba(255,255,255,.92)'); for (let k = 14; k < 44; k += 7) rect(1, k, 11, 1, '#b59a80'); } c.restore(); oval(x, y - 4, 3.4, 3.4, INK);
    rect(0, wall, w, h, band(wall, f + 60, '#58b84a', '#2f8a3a', '#1a5a30')); for (let i = 0; i < 8; i++) rect(i * w / 8, wall, w / 16, h, 'rgba(255,255,255,.09)');
    for (const [a, n] of [[w * 0.1, 9], [w * 0.9, 8]]) { line('#f4f0e2', 1.8, a, f - 4, a, f - 66); poly('#d8402f', a + 1, f - 66, a + 21, f - 59, a + 1, f - 52); text(n, a + 7, f - 59, 9, '#fff'); oval(a, f - 3, 6, 2, '#0f3a1c'); }
    for (const [a, b] of [[w * 0.2, 0], [w * 0.76, 3]]) { oval(a, f + 5 + b, 3, 2.7, '#fff'); oval(a + 1, f + 6 + b, 1.6, 1.3, '#c8ccd4'); }
  },
  arctic({ w, h, f, wall, rect, oval, band, poly, r, text, frame, line }) {   // inside a chest freezer
    rect(0, 0, w, wall, band(0, wall, '#5a86b8', '#9cc8e6', '#cfeaf6')); rect(0, 0, w, 14, band(0, 14, '#e8edf2', '#aab6c4')); rect(0, 14, w, 2, '#5a6a80'); for (let x = 12; x < w; x += 26) rect(x, 16, 1.4, wall, 'rgba(40,80,130,.2)');
    for (let x = 0; x < w; x += 7) { const k = 7 + r() * 20; poly('#f4fbff', x, 16, x + 8, 16, x + 4, 16 + k); }
    const PACK = [['PEAS', '#3a9a4a'], ['PIES', '#c98a2e'], ['MYSTERY', '#8a3f9a'], ['FISH?', '#2f7fd0'], ['NO', '#d8402f'], ['SPROUTS', '#5a8a2a']]; for (let j = 0; j < 3; j++) for (let i = 0; i < w / 34 + 1; i++) { const [t, s] = PACK[(i * 5 + j * 2) % 6], y = wall - 21 - j * 22, x = i * 35 - (j % 2) * 14; frame(x, y, 31, 20, '#fff', s); text(t, x + 15.5, y + 10, t.length > 5 ? 8 : 11, '#fff'); rect(x, y - 2, 31, 3.4, '#fff'); }
    rect(0, wall, w, h, band(wall, f + 60, '#eefaff', '#a8d4ec', '#5a90c0')); for (let i = 0; i < 16; i++) line('rgba(255,255,255,.8)', 1, r() * w, wall + 3 + r() * (h - wall), r() * w * 0.2 + r() * w * 0.8, wall + 3 + r() * (h - wall) * 0.3);
    for (const [x, k] of [[8, 20], [w - 10, 24]]) { oval(x, f, k, 9, '#fff'); oval(x + 5, f - 6, k * 0.6, 8, '#f0f9ff'); } rect(w - 33, f - 32, 11, 4, '#e8a03c'); 
    for (let i = 0; i < 60; i++) rect(r() * w, r() * wall, 1.2, 1.2, '#fff');
  },
  midnight({ w, h, f, wall, rect, oval, band, r, glow, line, poly }) {
    rect(0, 0, w, wall, band(0, wall, '#060716', '#0f1638', '#20285a')); for (let i = 0; i < w / 3; i++) rect(r() * w, r() * wall * 0.6, 1, 1, r() < 0.3 ? '#fff' : '#8f9ae0'); oval(w * 0.24, 34, 13, 13, '#f4efd0'); oval(w * 0.24 + 6, 31, 12, 12, '#0b1030');
    for (let i = 0; i < 6; i++) { const x = i * w / 5 + (i % 2) * 9; line('#0a0c20', 5, x, wall, x + 3, wall - 96); for (let j = 0; j < 8; j++) line('#0a0c20', 1.6, x + 2, wall - 36 - j * 9, x + (j % 2 ? 24 : -21), wall - 58 - j * 9); }
    rect(0, wall, w, h, band(wall, f + 60, '#1f3a34', '#122620', '#070f14')); glow(w * 0.9, wall - 84, 62, 'rgba(255,214,110,.75)'); line('#2a2f48', 3, w * 0.9, f - 2, w * 0.9, wall - 84); poly('#2a2f48', w * 0.9 - 8, wall - 82, w * 0.9 + 8, wall - 82, w * 0.9 + 4, wall - 93, w * 0.9 - 4, wall - 93); rect(w * 0.9 - 5, wall - 83, 10, 5, '#fff0b0');
    for (let k = 0; k < 3; k++) for (let i = 0; i < w / 11 + 2; i++) { const x = i * 12 - 6 + k * 4, y = wall + 2 - k * 13 + 13 * 1.2; oval(x, y - r() * 9 - 6, 12, 13, ['#1c3f34', '#16342e', '#102823'][k]); }
    for (let i = 0; i < 60; i++) oval(r() * w, wall - 32 + r() * 34, 2.2, 1.3, '#2f6048', r() * 3);
    for (const [x, y] of [[w * 0.5, wall - 26], [w * 0.13, wall - 14], [w * 0.7, wall - 9]]) for (const k of [-4, 4]) { oval(x + k, y, 3.2, 3.2, '#fff'); oval(x + k + 0.8, y, 1.4, 1.7, INK); }
    oval(w * 0.32, wall - 16, 5, 5, '#3a4058'); oval(w * 0.32, wall - 16, 3.6, 3.6, '#7fd0ff'); oval(w * 0.32 - 1, wall - 17, 1.2, 1.2, '#fff');
  },
  pizza({ w, h, f, wall, room, tiles, rect, oval, text, frame, band, glow, r, poly, line }) {
    room(['#f4e6c8', '#ecd2a0', '#d8a870'], ['#d8402f', '#8a1f16'], '#8a1f16'); tiles('#e8dcc4', '#c2402e'); for (let y = wall - 60; y < wall - 6; y += 9) for (let x = (y % 2) * 9; x < w; x += 18) rect(x, y, 17, 8, 'rgba(255,255,255,.5)');
    const x = w / 2; oval(x, wall - 40, 46, 46, '#8a4a30'); rect(x - 46, wall - 40, 92, 40, '#8a4a30'); for (let i = 0; i < 11; i++) { const a = Math.PI + i * Math.PI / 10; line('#c98060', 5, x + Math.cos(a) * 34, wall - 38 + Math.sin(a) * 34, x + Math.cos(a) * 43, wall - 38 + Math.sin(a) * 43); } oval(x, wall - 32, 29, 24, '#1a0a0c'); rect(x - 29, wall - 32, 58, 22, '#1a0a0c'); glow(x, wall - 18, 40, 'rgba(255,140,40,.9)'); for (let i = 0; i < 7; i++) poly(i % 2 ? '#ffc92e' : '#ff7a2c', x - 22 + i * 7, wall - 10, x - 17 + i * 6, wall - 24 - r() * 12, x - 13 + i * 6, wall - 10);
    frame(w * 0.03, wall - 122, 58, 50, '#3a2a20', '#1f3a2c'); text('TODAY', w * 0.03 + 29, wall - 113, 11, '#fff'); text('PIE', w * 0.03 + 29, wall - 101, 10, '#ffe27a'); text('BIG PIE', w * 0.03 + 29, wall - 91, 10, '#ffe27a'); text('HERS', w * 0.03 + 29, wall - 81, 10, '#ff9c8a');
    text('KARL’S', x, wall - 124, 26, '#7a170c'); text('KARL’S', x, wall - 126, 26, '#d8402f'); text('PIZZA. FOR KARL.', x, wall - 108, 12, '#7a170c');
    for (let i = 0; i < 9; i++) { rect(w - 40, f - 9 - i * 6, 36, 5.4, i % 2 ? '#e8c088' : '#d8a868'); rect(w - 40, f - 4 - i * 6, 36, 0.9, '#8a5a34'); } for (const [a, b] of [[w * 0.2, 13], [w * 0.64, 20], [w * 0.4, 30]]) oval(a, f + b, 20, 3.6, 'rgba(255,214,90,.75)');
  },
  arcade({ w, h, f, wall, room, tiles, rect, oval, ring, text, frame, band, glow, r, poly }) {
    room(['#150a38', '#2a1260', '#4a1a7a'], ['#3a1470', '#170838'], '#ff4fa8'); tiles('#3b1a80', '#241058'); for (let x = 5, i = 0; x < w; x += 11, i++) oval(x, 9 + (i % 2) * 5, 3, 3, ['#ff4fa8', '#ffe23f', '#4fe0ff'][i % 3]);
    const x = w / 2, y = wall - 82; for (let i = 0; i < 9; i++) oval(x, y + i * 7.4, 62 - i * 6.6 - Math.max(0, 4 - i) * -1.6, 17 - i * 1.6, i % 2 ? '#ffd84a' : '#f0a020'); oval(x, y, 56, 13.5, '#7a4a10'); for (let i = 0; i < 4; i++) ring(x, y + 1 + i * 1.6, 47 - i * 12, 11 - i * 2.8, '#ffe8a0', 1.6); oval(x, y + 7, 5, 1.7, INK); oval(x + 32, y + 5, 4.4, 4.4, '#e8924a'); oval(x + 32, y + 5, 2.8, 2.8, '#ffc08a'); rect(x - 8, wall - 18, 16, 18, '#c98a10'); text('GIVE US YOUR MONEY', x, wall - 116, 13, '#ff8fd0'); text('FOR CHARITY, PROBABLY', x, wall - 104, 8, '#8ff0ff');
    for (const [a, s, t] of [[3, '#d8402f', 'PIE MAN'], [38, '#1f8fd0', 'BUMS'], [w - 34, '#2fa050', 'STREET NAN']]) { rect(a - 1, wall - 72, 32, 82, INK); rect(a, wall - 71, 30, 80, s); rect(a + 2, wall - 69, 26, 9, '#ffe23f'); text(t, a + 15, wall - 64.5, t.length > 7 ? 6.4 : 8, INK); rect(a + 3, wall - 57, 24, 21, INK); glow(a + 15, wall - 46, 14, 'rgba(120,240,255,.85)'); rect(a + 1, wall - 33, 28, 6, '#1a1030'); oval(a + 9, wall - 34, 2, 2, '#ff4f4f'); oval(a + 21, wall - 32, 1.4, 1.4, '#ffe23f'); }
  },
  rosewood({ w, h, f, wall, room, rect, oval, text, frame, band, glow, r, poly, ring, line }) {
    room(['#3a1418', '#5a2420', '#3f1a1c'], ['#8a1f2a', '#54101c', '#240814'], '#1c0a0c'); rect(0, wall - 46, w, 41, band(wall - 46, wall - 5, '#7a3a22', '#3f1a10')); rect(0, wall - 49, w, 3.4, '#c98a4a'); for (let x = 5; x < w; x += 27) { rect(x, wall - 41, 21, 31, 'rgba(0,0,0,.28)'); rect(x + 1.5, wall - 39.5, 18, 28, 'rgba(255,190,120,.1)'); }
    for (const [x, m] of [[w * 0.15, 0], [w * 0.85, 1]]) { frame(x - 18, wall - 122, 36, 48, '#e0aa3c', '#2a3a34'); oval(x, wall - 80, 14, 10, '#1c1a28'); oval(x, wall - 98, 8, 10, '#e8b090'); rect(x - 8, wall - 109, 16, 4, m ? '#c8c8d0' : '#e8b090'); for (const k of [-1, 1]) { oval(x + k * 5, wall - 92, 5.4, 2.6, '#f0f0f4', k * 0.35); rect(x + k * 3.4 - 0.8, wall - 100, 1.7, 1.8, INK); } if (m) ring(x + 3.4, wall - 99, 3, 3, '#ffd84a', 1); }
    const x = w / 2; rect(x - 34, wall - 58, 68, 58, '#5a4a48'); rect(x - 39, wall - 62, 78, 6, '#8a7470'); rect(x - 23, wall - 44, 46, 44, '#140808'); glow(x, wall - 10, 40, 'rgba(255,140,40,.9)'); for (let i = 0; i < 6; i++) poly(i % 2 ? '#ffd84a' : '#ff7a2c', x - 17 + i * 6, wall, x - 13 + i * 5.4, wall - 14 - r() * 14, x - 8 + i * 5.4, wall);
    oval(x, wall - 96, 11, 13, '#8a5a34'); oval(x, wall - 89, 7, 8, '#b98a5a'); for (const k of [-1, 1]) { line('#e8d8b0', 2.2, x + k * 6, wall - 106, x + k * 18, wall - 116, x + k * 21, wall - 126); line('#e8d8b0', 2, x + k * 15, wall - 114, x + k * 24, wall - 115); oval(x + k * 4, wall - 98, 1.7, 1.7, INK); } text('GEOFFREY', x, wall - 70, 8, '#ffd84a');
    for (const [a, s] of [[-4, 1], [w + 4, -1]]) { oval(a + s * 12, f - 34, 20, 25, '#6d2a1a'); oval(a + s * 12, f - 34, 16, 21, '#94402a'); rect(a + s * 12 - 21, f - 24, 42, 19, '#7a3020'); for (const k of [-5, 5]) for (const y of [-42, -32]) oval(a + s * 12 + k, f + y, 1.2, 1.2, '#4a180e'); }
  },
  lava({ w, h, f, wall, room, rect, oval, text, frame, band, glow, r, poly, line }) {
    room(['#5a0f14', '#9a2418', '#c8442a'], ['#7a1a14', '#36080c'], '#ffc92e'); for (let y = 20; y < wall - 50; y += 15) for (let x = (y % 2) * 9; x < w; x += 18) { oval(x, y, 3, 4.6, 'rgba(255,200,60,.22)'); oval(x, y, 1.2, 2, 'rgba(255,220,120,.35)'); }
    rect(0, wall - 44, w, 2.6, '#ffc92e'); const x = w / 2; text('THE VINDALOO HOUSE', x + 1, wall - 119, 17, INK); text('THE VINDALOO HOUSE', x, wall - 121, 17, '#ffe23f'); text('“You’ll Remember Us Tomorrow”', x, wall - 107, 9, '#fff3d0');
    frame(x - 28, wall - 98, 56, 46, '#ffc92e', band(wall - 98, wall - 52, '#2a0a12', '#7a1a14')); poly('#4a4a54', x - 25, wall - 54, x - 4, wall - 85, x + 3, wall - 85, x + 25, wall - 54); poly('#ff8a2c', x - 4, wall - 85, x + 3, wall - 85, x + 8, wall - 70, x + 2, wall - 74, x - 3, wall - 64, x - 7, wall - 72); for (let i = 0; i < 9; i++) oval(x - 14 + r() * 28, wall - 95 + r() * 10, 3, 2.2, i % 2 ? '#ffc92e' : '#8a8a94');
    for (const [a, n] of [[w * 0.12, 'MILD'], [w * 0.88, 'WILD']]) { frame(a - 15, wall - 92, 30, 36, '#c98a2e', '#fff3d0'); text(n, a, wall - 85, 10, '#a5281a'); for (let i = 0; i < (n === 'MILD' ? 1 : 5); i++) { oval(a - 8 + (i % 3) * 8, wall - 74 + Math.floor(i / 3) * 11, 2, 4.4, '#d8261c', 0.5); rect(a - 9 + (i % 3) * 8 + 2, wall - 80 + Math.floor(i / 3) * 11, 2, 2.4, '#3a9a4a'); } }
    for (const a of [18, w - 20]) { rect(a - 24, f - 32, 48, 34, '#fff'); poly('#ffe2c0', a - 24, f - 32, a + 24, f - 32, a + 20, f - 26, a + 10, f - 30, a, f - 25, a - 10, f - 30, a - 20, f - 26); oval(a, f - 35, 12, 4.6, '#c0c4d0'); oval(a, f - 37, 10, 3, '#ff6a1c'); for (let i = 0; i < 3; i++) line('rgba(255,255,255,.5)', 1.4, a - 6 + i * 6, f - 42, a - 4 + i * 6, f - 49, a - 7 + i * 6, f - 56); }
  },
  lavvy({ c, w, h, f, wall, room, tiles, rect, oval, text, frame, band, poly, line, r }) {
    room(['#cfe0dc', '#b8d0cc', '#8fb0b0'], ['#5a7a80', '#2a4048'], '#3f5a60'); tiles('#7a9a9c', '#e4ecec'); for (let y = 0; y < wall - 5; y += 11) rect(0, y, w, 0.9, 'rgba(60,100,105,.35)'); for (let x = 5; x < w; x += 11) rect(x, 0, 0.9, wall - 5, 'rgba(60,100,105,.35)');
    const n = 3, k = Math.min(58, w / 3.4); for (let i = 0; i < n; i++) { const x = w / 2 + (i - 1) * (k + 4) - k / 2; rect(x - 3, wall - 104, k + 6, 100, '#3f6a6a'); rect(x, wall - 98, k, 84, i === 1 ? '#2f8080' : '#4aa0a0'); rect(x + k - 9, wall - 60, 5, 5, i === 1 ? '#ff5a4a' : '#58e070'); text(i + 1, x + k / 2, wall - 86, 16, '#eafafa'); if (i === 1) { rect(x + 9, wall - 15, 11, 9, '#2a1a30'); rect(x + k - 20, wall - 15, 11, 9, '#2a1a30'); rect(x + 5, wall - 18, k - 10, 4, '#e8d0c0'); text('GO AWAY', x + k / 2, wall - 70, 11, '#fff'); } }
    text('KARL WOZ ERE', w * 0.14, wall - 116, 11, '#3a50a0', -0.08); text('4 A GOOD TIME CALL MAUREEN', w * 0.6, wall - 124, 10, '#a03a50', 0.04); text('BUMS', w * 0.9, wall - 112, 12, INK, 0.1);
    for (const [x, m] of [[11, 1], [w - 11, -1]]) { rect(x - 9, f - 60, 18, 30, '#fff'); oval(x, f - 32, 10, 9, '#f4fafa'); oval(x, f - 35, 7, 5, '#a8c4c8'); oval(x + m, f - 33, 2.4, 1.6, '#e8d040'); rect(x - 1.4, f - 68, 2.8, 9, '#c0ccd0'); }
    oval(w * 0.26, f + 9, 26, 4.4, 'rgba(150,220,255,.75)'); poly('#ffd21f', w * 0.72, f + 8, w * 0.72 + 7, f - 18, w * 0.72 + 14, f + 8); text('!', w * 0.72 + 7, f + 0.5, 11, INK);
  },
  darts({ c, w, h, f, wall, room, rect, oval, ring, text, frame, band, glow, r, poly }) {
    room(['#070914', '#141a34', '#20284a'], ['#b8202a', '#5a0f18', '#1c0810'], '#e0a21a'); for (const x of [w * 0.15, w * 0.5, w * 0.85]) { c.globalAlpha = 0.18; poly('#fff6c0', x - 4, 0, x + 4, 0, w / 2 + (x - w / 2) * 0.4 + 40, wall, w / 2 + (x - w / 2) * 0.4 - 40, wall); c.globalAlpha = 1; }
    const x = w / 2, y = wall - 74; oval(x, y, 41, 41, INK); for (let i = 0; i < 20; i++) { const a = (i - 0.5) * TAU / 20, b = a + TAU / 20; for (const [k, s] of [[35, i % 2 ? '#26242c' : '#efe2bd'], [34.9, i % 2 ? '#1f8a4a' : '#c9282a'], [31.6, i % 2 ? '#26242c' : '#efe2bd'], [21, i % 2 ? '#1f8a4a' : '#c9282a'], [18, i % 2 ? '#26242c' : '#efe2bd']]) { c.fillStyle = s; c.beginPath(); c.moveTo(x, y); c.arc(x, y, k, a, b); c.fill(); } } oval(x, y, 4, 4, '#1f8a4a'); oval(x, y, 2, 2, '#c9282a');
    text('THE WORLD FINAL', x, wall - 126, 15, '#ffd84a'); for (const a of [w * 0.12, w * 0.88]) { frame(a - 20, wall - 108, 40, 24, '#e0a21a', '#0a0a14'); text(a < x ? '180' : 'FOUL', a, wall - 95, 17, a < x ? '#58e070' : '#ff4f4f'); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < w / 15 + 1; i++) { const a = i * 15 + k * 7, b = wall - 6 + k * 7 - r() * 3; if (Math.abs(a - x) < 44 && !k) continue; oval(a, b, 7.4, 9, INK); oval(a, b + 1, 4.4, 5, '#e8b090'); rect(a - 5, b - 6, 10, 2.6, '#fff'); rect(a - 2.4, b, 1.3, 1.4, INK); rect(a + 1.2, b, 1.3, 1.4, INK); if ((i + k) % 3 === 0) { rect(a + 5, b - 13, 5, 7, '#f0a51e'); rect(a + 4.6, b - 14.6, 6, 2, '#fff'); } }
    rect(0, wall + 6, w, 4, '#e0a21a');
  },
  disco({ c, w, h, f, wall, rect, oval, text, band, glow, r, poly, line, frame }) {
    rect(0, 0, w, wall, band(0, wall, '#12052e', '#34106a', '#7a1a8a')); const x = w / 2; [['#ff4fd0', -0.9], ['#4fe0ff', -0.45], ['#ffe23f', 0.1], ['#58ff8a', 0.5], ['#ff6a3c', 0.95]].forEach(([s, k]) => { c.globalAlpha = 0.24; poly(s, x, 34, x + k * w * 0.75 - 24, wall, x + k * w * 0.75 + 24, wall); c.globalAlpha = 1; });
    line('#c0c4d8', 1, x, 0, x, 18); oval(x, 36, 19, 19, INK); oval(x, 36, 18, 18, '#aab4d8'); for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) if (i * i + j * j < 19) rect(x + i * 3.9 - 1.6, 36 + j * 3.9 - 1.6, 3.2, 3.2, ['#fff', '#8f9ad0', '#ff9fe0', '#9ff0ff', '#6a70a8'][Math.abs(i * 7 + j * 3) % 5]);
    for (let i = 0; i < 40; i++) rect(r() * w, r() * wall, 2, 2, ['#fff', '#ffe23f', '#ff9fe0'][i % 3]); rect(x - 36, wall - 34, 72, 34, INK); rect(x - 34, wall - 32, 68, 32, '#2a1050'); text('DJ BRIAN', x, wall - 16, 15, '#4fe0ff'); for (const k of [-19, 19]) { oval(x + k, wall - 36, 13, 4, '#0c0a18'); oval(x + k, wall - 36.5, 4, 1.3, '#ff4fd0'); }
    frame(w * 0.04, wall - 118, 48, 26, '#ff4fd0', '#1c0838'); text('NO TOM JONES', w * 0.04 + 24, wall - 110, 8, '#ffe23f'); text('AFTER 9PM', w * 0.04 + 24, wall - 101, 8, '#fff');
    for (const a of [1, w - 27]) { rect(a, f - 74, 26, 68, INK); rect(a + 1.5, f - 72.5, 23, 65, '#241a38'); oval(a + 13, f - 24, 9.4, 9.4, '#0c0a18'); oval(a + 13, f - 24, 4, 4, '#6a5a90'); oval(a + 13, f - 53, 6.4, 6.4, '#0c0a18'); oval(a + 13, f - 53, 2.6, 2.6, '#6a5a90'); }
    for (let j = 0, y = wall, g = 6; y < h; j++, y += g, g *= 1.25) for (let i = -8; i < 8; i++) { const k = 0.5 + (y - wall) / 70, k2 = 0.5 + (y + g - wall) / 70, z = w / 8; poly(['#ff4fd0', '#4fe0ff', '#ffe23f', '#7a3fff', '#58ff8a'][Math.abs(i * 3 + j * 2) % 5], x + i * z * k, y, x + (i + 1) * z * k - 1, y, x + (i + 1) * z * k2 - 1, y + g - 1, x + i * z * k2, y + g - 1); } rect(0, wall, w, h, 'rgba(20,4,50,.35)');
  },
  gold({ w, h, f, wall, room, tiles, rect, oval, ring, text, frame, band, glow, r, poly, line }) {
    room(['#7a5408', '#d8a21c', '#ffd84a', '#c98a10'], ['#fff0a0', '#b87a10'], '#fff6c0'); tiles('#fff3c0', '#d8a01c'); for (let y = 10; y < wall - 20; y += 20) for (let x = (y / 20 % 2) * 11; x < w; x += 22) { poly('rgba(255,250,200,.35)', x, y - 6, x + 5, y, x, y + 6, x - 5, y); }
    const x = w / 2; rect(x - 28, wall - 112, 56, 112, INK); rect(x - 26, wall - 110, 52, 110, '#b0202c'); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) oval(x - 18 + i * 12, wall - 100 + j * 13, 1.8, 1.8, '#ffd84a'); for (const k of [-1, 1]) { rect(x + k * 30 - 4, wall - 116, 8, 116, '#ffe98a'); oval(x + k * 30, wall - 119, 7, 7, '#ffe98a'); } poly('#ffe98a', x - 16, wall - 112, x - 20, wall - 130, x - 8, wall - 121, x, wall - 134, x + 8, wall - 121, x + 20, wall - 130, x + 16, wall - 112); oval(x, wall - 120, 3, 3, '#ff4fa8');
    for (const [a, t] of [[w * 0.13, 'ME'], [w * 0.87, 'ALSO ME']]) { frame(a - 19, wall - 108, 38, 50, '#fff6c0', '#3a2050'); oval(a, wall - 66, 14, 9, '#1c1a28'); oval(a, wall - 86, 9.4, 11, '#eab08a'); for (const k of [-1, 1]) { rect(a + k * 3.6 - 1, wall - 89, 2, 2, INK); line(INK, 2, a, wall - 80, a + k * 7, wall - 78, a + k * 10, wall - 83); } text(t, a, wall - 52, 9, '#5a3408'); }
    oval(18, f - 10, 13, 10, '#ffe27a'); rect(7, f - 40, 22, 23, '#ffd23f'); rect(7, f - 40, 22, 4, '#fff6c0'); oval(18, f - 18, 14, 5, '#fff0a0'); oval(18, f - 18, 9, 3, '#8a5a10');
    oval(w - 23, f - 14, 14, 8, '#f0b82a'); oval(w - 35, f - 24, 7, 6.6, '#ffd84a'); rect(w - 33, f - 13, 4, 12, '#f0b82a'); rect(w - 15, f - 13, 4, 12, '#f0b82a'); line('#f0b82a', 3, w - 10, f - 18, w - 4, f - 26); oval(w - 40, f - 24, 2, 1.6, INK); oval(w - 36, f - 26, 1.2, 1.2, INK); oval(w - 31, f - 27, 2.6, 5, '#c98a10');
    for (let i = 0; i < 26; i++) { const a = r() * w, b = r() * wall; line('#fff', 0.9, a - 2, b, a + 2, b); line('#fff', 0.9, a, b - 2, a, b + 2); }
  },
};

/** Paints a world's backdrop at w × h, with people standing on row f. */
export const place = (id, w, h, f) => pixelate(w, h, c => PAINT[id](kit(c, w, h, f)), { over: 2, levels: 11, dither: 0.95 });
export const PLACES = Object.keys(PAINT);
