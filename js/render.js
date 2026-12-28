// Canvas drawing for every board. Board space is in inches with y pointing down;
// `rot` turns the board under a fixed light, so discs keep their highlights when it spins.
import { RINGS } from './games/crokinole.js';
import { BOARD, COLOURS } from './games/carrooka.js';
import { edgeAt } from './games/knockout.js';
import { polar } from './games/common.js';
import { drawFace } from './skins.js';
import { pixelate } from './pixel.js';
import { BOX, deathById } from './silly.js';

const TAU = Math.PI * 2;
export const FACE = {
  red: ['#d8262f', '#7c0d13'], yellow: ['#ffd21f', '#9a7100'], green: ['#0f8f4d', '#04472a'], brown: ['#8a4f25', '#472409'],
  blue: ['#2a6fe0', '#0d3278'], pink: ['#ff86b6', '#a13a66'], black: ['#26262c', '#000000'], 8: ['#26262c', '#000000'],
};
const POOL = ['#f3b714', '#2160cf', '#d8262f', '#6b3fb5', '#f07a1a', '#0f8f4d', '#8c2331'];

const shooterOf = s => s.shooter;
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

function canvas(size) { const c = document.createElement('canvas'); c.width = c.height = Math.max(2, Math.ceil(size)); return c; }

function grain(c, R, colour, seed, n = 220) {
  const r = rng(seed);
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
  c.strokeStyle = colour;
  for (let i = 0; i < n; i++) {
    const y = (r() * 2 - 1) * R, a = r() * 0.5, f = 0.1 + r() * 0.15, p = r() * 9;
    c.globalAlpha = 0.04 + r() * 0.12; c.lineWidth = 0.03 + r() * 0.09;
    c.beginPath();
    for (let x = -R; x <= R; x += 0.8) c.lineTo(x, y + Math.sin(x * f + p) * a);
    c.stroke();
  }
  c.restore();
}
const circle = (c, r, x = 0, y = 0) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const radial = (c, r0, r1, a, b) => { const g = c.createRadialGradient(0, 0, r0, 0, 0, r1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };

/** The rotating layer: everything painted on the wood. */
function paintBoard(g, skin, size) {
  const cv = canvas(size), c = cv.getContext('2d'), V = g.viewR;
  c.translate(size / 2, size / 2); c.scale(size / 2 / V, size / 2 / V);

  c.fillStyle = radial(c, V * 0.9, V, skin.rim[0], skin.rim[1]); circle(c, V - 0.05); c.fill();
  grain(c, V - 0.05, '#000', 11, 120);
  for (let i = 0; i < 24; i++) {
    const p = polar(V - 0.45, i * 15 + 7.5);
    c.fillStyle = i % 6 === 0 ? '#ffd76a' : 'rgba(255,215,106,.45)'; circle(c, i % 6 === 0 ? 0.17 : 0.1, p.x, p.y); c.fill();
  }

  if (g.board === 'crokinole') {
    c.fillStyle = radial(c, 12.6, 13.6, '#000', skin.ditch); circle(c, 13.55); c.fill();
    c.fillStyle = radial(c, 1, 13, ...skin.wood); circle(c, RINGS.edge); c.fill();
    grain(c, RINGS.edge, skin.grain, 5);
    if (skin.paint && g.id !== 'curl') { c.save(); circle(c, RINGS.edge); c.clip(); skin.paint(c); c.restore(); }
    c.strokeStyle = skin.line;
    if (g.pull) {
      c.fillStyle = radial(c, 0.5, 7, 'rgba(40,10,90,.85)', 'rgba(40,10,90,0)'); circle(c, 7); c.fill();
    }
    if (g.id === 'curl') {
      for (const [r, f] of [[8, '#2a7fc4'], [5.4, '#f3f6f8'], [2.9, '#d43a3f'], [0.95, '#f3f6f8']]) { c.globalAlpha = 0.86; c.fillStyle = f; circle(c, r); c.fill(); }
      c.globalAlpha = 1; c.lineWidth = 0.06;
      c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.moveTo(0, -13); c.lineTo(0, 13); c.stroke();
    } else {
      c.lineWidth = 0.13; circle(c, RINGS.fifteen); c.stroke(); circle(c, RINGS.ten); c.stroke();
      c.lineWidth = 0.09;
      for (const a of [45, 135, 225, 315]) { const p = polar(RINGS.ten, a), q = polar(RINGS.line, a); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); }
      if (g.id !== 'knockout') {
        c.fillStyle = skin.line; c.globalAlpha = skin.paint ? 0.85 : 0.55; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (const a of [90, 270]) for (const [r, t] of [[10, '5'], [6, '10'], [2.7, '15']]) {
          c.save(); c.rotate((a - 90) * Math.PI / 180); c.translate(0, r); c.font = '1.05px "Lilita One", sans-serif'; c.fillText(t, 0, 0); c.restore();
        }
        c.globalAlpha = 1;
      }
    }
    c.lineWidth = 0.13; circle(c, RINGS.line); c.stroke();
  } else {
    c.fillStyle = radial(c, 1, BOARD.rail, ...skin.felt); circle(c, BOARD.rail); c.fill();
    const r = rng(3);
    c.fillStyle = '#000'; c.globalAlpha = 0.05;
    for (let i = 0; i < 1600; i++) { const p = polar(Math.sqrt(r()) * BOARD.rail, r() * 360); c.fillRect(p.x, p.y, 0.09, 0.09); }
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 0.08;
    circle(c, BOARD.breakR); c.stroke();
    for (const h of g.world().holes) {
      c.fillStyle = skin.rim[0]; circle(c, h.r + 0.24, h.x, h.y); c.fill();
      c.save(); c.translate(h.x, h.y); c.fillStyle = radial(c, 0, h.r, '#000', '#17110d'); circle(c, h.r); c.fill(); c.restore();
    }
    if (g.id === 'carrooka') COLOURS.forEach((k, i) => {
      const p = polar(BOARD.spotR, 60 * [1, 2, 3, 5, 0, 4][i]);
      c.strokeStyle = FACE[k][0]; c.lineWidth = 0.12; circle(c, 0.42, p.x, p.y); c.stroke();
    });
  }
  return cv;
}

/** The fixed layer: light falling across the table, which must not turn with it. */
function paintLight(g, size) {
  const cv = canvas(size), c = cv.getContext('2d'), V = g.viewR;
  c.translate(size / 2, size / 2); c.scale(size / 2 / V, size / 2 / V);
  const inner = g.board === 'crokinole' ? 13.55 : BOARD.rail;
  let l = c.createLinearGradient(-V * 0.7, -V * 0.7, V * 0.7, V * 0.7);
  l.addColorStop(0, 'rgba(255,255,255,.4)'); l.addColorStop(0.45, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(0,0,0,.45)');
  c.fillStyle = l; c.beginPath(); c.arc(0, 0, V - 0.05, 0, TAU); c.arc(0, 0, inner, 0, TAU, true); c.fill();
  c.save(); circle(c, inner); c.clip();
  c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = size * 0.022; c.shadowOffsetX = size * 0.006; c.shadowOffsetY = size * 0.01;
  c.strokeStyle = '#000'; c.lineWidth = 0.5; circle(c, inner + 0.25); c.stroke();
  c.restore();
  l = c.createRadialGradient(-V * 0.35, -V * 0.45, 0, -V * 0.35, -V * 0.45, V * 1.15);
  l.addColorStop(0, 'rgba(255,255,255,.2)'); l.addColorStop(0.5, 'rgba(255,255,255,.03)'); l.addColorStop(1, 'rgba(0,0,0,.18)');
  c.fillStyle = l; circle(c, g.board === 'crokinole' ? RINGS.edge : inner); c.fill();
  return cv;
}

export function drawDisc(c, r, base, edge, paint) {
  c.fillStyle = edge; circle(c, r); c.fill();
  c.fillStyle = base; circle(c, r * 0.9, 0, -r * 0.05); c.fill();
  c.save(); c.translate(0, -r * 0.05); paint?.(c, r * 0.9); c.restore();
  const l = c.createLinearGradient(-r * 0.6, -r, r * 0.5, r);
  l.addColorStop(0, 'rgba(255,255,255,.55)'); l.addColorStop(0.4, 'rgba(255,255,255,.06)'); l.addColorStop(1, 'rgba(0,0,0,.28)');
  c.fillStyle = l; circle(c, r * 0.9, 0, -r * 0.05); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(0.5, r * 0.06);
  c.beginPath(); c.arc(0, -r * 0.05, r * 0.86, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
}
const poolPaint = (id, k) => (c, r) => {
  const col = POOL[(id - 1) % 8 % 7];
  if (k === 'b') { c.save(); circle(c, r); c.clip(); c.fillStyle = col; c.fillRect(-r, -r * 0.42, r * 2, r * 0.84); c.restore(); }
  c.fillStyle = '#fff'; circle(c, r * 0.42); c.fill();
  c.fillStyle = '#16161c'; c.font = `${r * 0.86}px "Jersey 10", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(id, 0, r * 0.05);
};
/** Colours and pattern for any disc in any game. */
/** The precious things in each world's puzzles: colour, edge and what's painted on them. */
const bit = (c, r, x, y, a, b, s, t = 0) => { c.fillStyle = s; c.beginPath(); c.ellipse(x * r, y * r, a * r, b * r, t, 0, TAU); c.fill(); };
const bar = (c, r, x, y, a, b, s) => { c.fillStyle = s; c.fillRect(x * r, y * r, a * r, b * r); };
const GEMS = {
  maple: ['#f4f8ff', '#8aa0c8', (c, r) => { bar(c, r, -0.45, -0.6, 0.9, 1.2, '#2f6fd0'); bar(c, r, -0.3, -0.38, 0.6, 0.12, '#fff'); bar(c, r, -0.3, -0.08, 0.6, 0.12, '#fff'); bar(c, r, -0.3, 0.22, 0.4, 0.12, '#fff'); }],
  pub: ['#f4f0e2', '#a8a08c', (c, r) => { bar(c, r, -0.56, -0.18, 1.12, 0.36, '#c98a1a'); bar(c, r, -0.52, -0.16, 1.04, 0.24, '#ffd24a'); }],
  custard: ['#d29a4c', '#7a4a1a', (c, r) => { for (const [x, y] of [[-0.4, -0.3], [0.3, -0.45], [0.45, 0.2], [-0.1, 0.05], [-0.45, 0.4], [0.1, 0.55]]) bit(c, r, x, y, 0.13, 0.1, '#7a4a1a'); }],
  golf: ['#ffffff', '#9aa0ac', (c, r) => { for (const [x, y] of [[-0.4, -0.3], [0, -0.45], [0.4, -0.3], [-0.2, 0], [0.22, 0], [-0.42, 0.3], [0, 0.42], [0.42, 0.3]]) bit(c, r, x, y, 0.1, 0.1, '#c0c6d2'); }],
  arctic: ['#cfeaf6', '#6a9ac0', (c, r) => { bar(c, r, -0.6, -0.24, 1.2, 0.48, '#c06a14'); bar(c, r, -0.55, -0.22, 1.1, 0.34, '#ffa53c'); }],
  midnight: ['#23252e', '#08080c', (c, r) => { bit(c, r, 0, 0, 0.6, 0.6, '#5a6078'); bit(c, r, 0, 0, 0.46, 0.46, '#3fa0e0'); bit(c, r, -0.15, -0.18, 0.14, 0.11, '#fff'); }],
  pizza: ['#6f9a2a', '#38520c', (c, r) => { bit(c, r, 0, 0, 0.36, 0.36, '#d8301c'); bit(c, r, -0.45, -0.45, 0.16, 0.1, '#c4e07a', -0.7); }],
  arcade: ['#d8814a', '#7a3a14', (c, r) => { c.strokeStyle = '#ffc08a'; c.lineWidth = r * 0.1; circle(c, r * 0.72); c.stroke(); c.fillStyle = '#5a2408'; c.font = `${r * 0.95}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('2p', 0, r * 0.05); }],
  rosewood: ['#e0b040', '#7a5408', (c, r) => { bit(c, r, 0, 0, 0.7, 0.7, '#cfeaf6'); bit(c, r, -0.22, -0.22, 0.26, 0.14, '#fff', -0.7); }],
  lava: ['#f6d9a0', '#a87430', (c, r) => { for (const [x, y, a] of [[-0.35, -0.2, 0.2], [0.3, -0.35, 0.16], [0.25, 0.3, 0.22], [-0.25, 0.42, 0.15]]) bit(c, r, x, y, a, a * 0.8, '#b8702a'); }],
  lavvy: ['#2f7fe0', '#0f3a80', (c, r) => { bit(c, r, 0, 0, 0.6, 0.6, '#58b0ff'); for (const [x, y] of [[-0.25, -0.2], [0.2, -0.28], [0.05, 0.2]]) bit(c, r, x, y, 0.13, 0.13, '#cfeaff'); }],
  darts: ['#c8ccd8', '#5a6070', (c, r) => { bit(c, r, 0.1, 0.1, 0.42, 0.42, '#26262c'); bar(c, r, -0.62, -0.32, 0.8, 0.3, '#26262c'); bit(c, r, 0.12, 0.1, 0.16, 0.16, '#ffc92e'); }],
  disco: ['#8a5a34', '#4a2a14', (c, r) => { bar(c, r, -0.46, -0.52, 0.92, 1.1, '#fff'); bar(c, r, -0.18, -0.66, 0.36, 0.22, '#aab0bd'); bar(c, r, -0.32, -0.26, 0.64, 0.09, '#d8402f'); bar(c, r, -0.32, 0, 0.4, 0.09, '#8f9ad0'); }],
  gold: ['#ffd21f', '#9a6a00', (c, r) => { bit(c, r, 0, 0.05, 0.42, 0.55, '#ffe98a'); bit(c, r, -0.14, -0.2, 0.1, 0.16, '#fff'); }],
};
export function faceOf(d, skins, striker) {
  if (d.k.startsWith('gem-')) return [...GEMS[d.k.slice(4)], d.k];
  if (d.k === 'striker') { const s = striker ?? skins[0]; return [s.base, '#ffffff', s.paint, `st-${s.id}`]; }
  if (d.k === 'd') { const s = skins[d.o]; return [s.base, s.edge, s.paint, s.id]; }
  if (d.k === 'a') return [POOL[(d.id - 1) % 7], '#2a2a33', poolPaint(d.id, 'a'), `p${d.id}`];
  if (d.k === 'b') return ['#f7f3ea', '#8f887a', poolPaint(d.id, 'b'), `p${d.id}`];
  if (d.k === '8') return [...FACE[8], poolPaint(8, 'a'), 'p8'];
  return [...FACE[d.k], null, d.k];
}

const reels = new Map();
/** One frame of a death sequence as pixel art. r is the disc radius in page pixels, t runs 0 to 1.
 *  room: how far left, right and up can be seen, in disc radii, so that words stay readable. */
export function deathFrame(who, kind, r, t, room = [-BOX.x, BOX.w - BOX.x, -BOX.y]) {
  const D = deathById(kind), n = Math.round(D.secs * 12), f = Math.min(n - 1, Math.floor(t * n)), R = Math.round(r * 2) / 2, see = [Math.ceil(room[0] * 4) / 4, Math.floor(room[1] * 4) / 4, Math.ceil(room[2] * 4) / 4], id = `${see}:${D.id}:${who.evil}:${who.id}:${who.wear}:${R}:${f}`;
  if (!reels.has(id)) {
    if (reels.size > 700) reels.clear();
    const tok = (c, x, y, { rot = 0, sx = 1, sy = sx, mood = 'calm', bald = false } = {}) => {
      if (Math.abs(sx) < 0.04 || Math.abs(sy) < 0.04) return;
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy);
      drawDisc(c, 1, who.base, who.edge, who.paint); drawFace(c, 0.92, who, { mood, bald, ly: 0.5 });
      c.restore();
    };
    reels.set(id, pixelate(Math.ceil(BOX.w * R), Math.ceil(BOX.h * R), c => { c.room = see; c.scale(R, R); c.translate(BOX.x, BOX.y); D.play(c, (f + 0.5) / n, (x, y, o) => tok(c, x, y, o)); }, { over: 3, levels: 12, dither: 0.3 }));
  }
  return reels.get(id);
}

export class Renderer {
  constructor(cv) {
    this.cv = cv; this.c = cv.getContext('2d');
    this.rot = 0; this.sprites = new Map(); this.fx = []; this.falls = []; this.pops = []; this.deaths = []; this.chats = []; this.shake = 0; this.now = 0;
    this.zoom = 1; this.panX = this.panY = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  setGame(g, skin) { this.g = g; this.skin = skin; this.fx = []; this.falls = []; this.pops = []; this.deaths = []; this.chats = []; this.zoom = 1; this.fit(); }

  fit() {
    const box = { width: this.cv.clientWidth, height: this.cv.clientHeight };   // not the bounding box, which is wrong when the page is on its side
    if (!box.width || !this.g) return;
    this.dpr = Math.min(3, devicePixelRatio || 1);
    this.w = box.width; this.h = box.height;
    this.cv.width = Math.round(box.width * this.dpr); this.cv.height = Math.round(box.height * this.dpr);
    this.base = Math.min(box.width, box.height) / 2 / this.g.viewR;
    this.look(this.zoom, this.panX, this.panY);
    const size = this.base * this.g.viewR * 2 * this.dpr;
    const n = Math.max(40, Math.round(size / this.dpr / 1.5)), big = paintBoard(this.g, this.skin, n * 3);
    this.board = pixelate(n, n, c => c.drawImage(big, 0, 0, n, n), { over: 3, levels: 12, dither: 0.7, outline: '#140a20' });
    this.light = paintLight(this.g, size);
    this.sprites.clear();
  }

  /** Zoom (1 to 2.6) and how far the middle of the board sits from the middle of the canvas. */
  look(zoom, panX, panY) {
    this.zoom = Math.max(1, Math.min(2.6, zoom)); this.scale = this.base * this.zoom;
    const S = this.g.viewR * this.scale, hold = (v, half) => { const m = Math.max(0, S - half); return Math.max(-m, Math.min(m, v)); };
    this.panX = hold(panX, this.w / 2); this.panY = hold(panY, this.h / 2);
    this.cx = this.w / 2 + this.panX; this.cy = this.h / 2 + this.panY;
  }
  /** Zooms by k, keeping whatever is under the canvas point x,y where it is. */
  zoomAt(k, x, y) {
    const z = Math.max(1, Math.min(2.6, this.zoom * k)), q = z / this.zoom;
    this.look(z, x + (this.cx - x) * q - this.w / 2, y + (this.cy - y) * q - this.h / 2);
  }

  toScreen(x, y) {
    const a = Math.cos(this.rot), b = Math.sin(this.rot);
    return [this.cx + (x * a - y * b) * this.scale, this.cy + (x * b + y * a) * this.scale];
  }
  toBoard(px, py) {
    const a = Math.cos(this.rot), b = Math.sin(this.rot), x = (px - this.cx) / this.scale, y = (py - this.cy) / this.scale;
    return { x: x * a + y * b, y: -x * b + y * a };
  }

  sprite(d, skins, striker) {
    const [base, edge, paint, key] = faceOf(d, skins, striker);
    const id = `${key}:${d.r}`;
    if (!this.sprites.has(id)) {
      const r = d.r * this.base, n = Math.ceil(r * 2) + 2;
      this.sprites.set(id, pixelate(n, n, c => { c.translate(n / 2, n / 2); drawDisc(c, r, base, edge, paint); }, { levels: 14, dither: 0.4 }));
    }
    return this.sprites.get(id);
  }

  // Effects -------------------------------------------------------------
  spark(x, y, colour, n, power) {
    if (this.calm) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = power * (0.3 + Math.random());
      this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.25 + Math.random() * 0.35, colour, r: 0.08 + Math.random() * 0.12 });
    }
  }
  pop(x, y, text, colour) { this.pops.push({ x, y, text, colour, t: 0 }); }
  /** Puts words in a disc's mouth. Two bubbles at most; a new one from the same disc replaces the old. */
  chat(id, text) {
    this.chats = this.chats.filter(q => q.id !== id).slice(-1);
    this.chats.push({ id, text, t: 0, life: 1.5 + text.length * 0.045 });
  }
  /** Bubbles follow their disc, die with it, and vanish while somebody is pulling back. */
  drawChats(all, scene, dt) {
    const c = this.c, taken = [];
    if (scene.pull) this.chats = [];
    this.chats = this.chats.filter(q => (q.t += dt) < q.life && all.some(d => d.id === q.id));
    c.save(); c.font = '20px "Jersey 10", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const q of this.chats) {
      if (!q.rows) {
        q.rows = ['']; const max = Math.min(168, this.w * 0.46);
        for (const word of q.text.split(' ')) { const n = q.rows.length - 1, more = q.rows[n] ? `${q.rows[n]} ${word}` : word; if (c.measureText(more).width > max && q.rows[n]) q.rows.push(word); else q.rows[n] = more; }
        q.w = Math.ceil(Math.max(...q.rows.map(r => c.measureText(r).width))) + 16; q.h = q.rows.length * 18 + 10;
      }
      const d = all.find(o => o.id === q.id), [x, y] = this.toScreen(d.x, d.y), r = d.r * this.scale + 9, mine = scene.ghost?.id === q.id || scene.selected === q.id;
      if (x < 0 || y < 0 || x > this.w || y > this.h) continue;
      const g = !mine && scene.focus && !this.simming(scene) ? this.toScreen(scene.focus.x, scene.focus.y) : null;
      const inX = v => Math.max(3, Math.min(this.w - q.w - 3, v)), inY = v => Math.max(3, Math.min(this.h - q.h - 3, v));
      const spots = [[inX(x - q.w / 2), y - r - q.h], [inX(x - q.w / 2), y + r], [x + r, inY(y - q.h / 2)], [x - r - q.w, inY(y - q.h / 2)]];
      const fits = ([a, b]) => a >= 2 && b >= 2 && a + q.w <= this.w - 2 && b + q.h <= this.h - 2 && !(g && g[0] > a - 22 && g[0] < a + q.w + 22 && g[1] > b - 22 && g[1] < b + q.h + 22) && !taken.some(([m, n, w, h]) => a < m + w && m < a + q.w && b < n + h && n < b + q.h);
      if (q.at === undefined || !fits(spots[q.at])) q.at = (mine ? [2, 3, 1, 0] : [0, 1, 2, 3]).find(i => fits(spots[i]));
      if (q.at === undefined) continue;   // no room: better to miss a joke than cover the shot
      const [a, b] = spots[q.at].map(Math.round), tail = [[x, b + q.h, 0, 1], [x, b, 0, -1], [a, y, -1, 0], [a + q.w, y, 1, 0]][q.at];
      taken.push([a, b, q.w, q.h]);
      c.fillStyle = '#1a0b2c'; c.fillRect(a - 3, b, q.w + 6, q.h); c.fillRect(a, b - 3, q.w, q.h + 6);
      c.fillStyle = '#fff6dc'; c.fillRect(a, b, q.w, q.h);
      const tx = Math.round(tail[2] ? tail[0] : Math.max(a + 8, Math.min(a + q.w - 8, tail[0]))), ty = Math.round(tail[3] ? tail[1] : Math.max(b + 8, Math.min(b + q.h - 8, tail[1])));
      for (const [i, col] of [[8, '#1a0b2c'], [5, '#fff6dc']]) { c.fillStyle = col; c.beginPath(); c.moveTo(tx - i * tail[3] - tail[2] * 1, ty - i * tail[2] - tail[3] * 1); c.lineTo(tx + tail[2] * (i + 1), ty + tail[3] * (i + 1)); c.lineTo(tx + i * tail[3] - tail[2] * 1, ty + i * tail[2] - tail[3] * 1); c.fill(); }
      c.fillStyle = '#1a0b2c'; q.rows.forEach((row, i) => c.fillText(row, a + q.w / 2, b + 14 + i * 18));
    }
    c.restore();
  }
  simming(scene) { return scene.shooter !== undefined; }

  /** who: whose disc it was, if it should go out in style once it has landed. */
  fall(d, x, y, kind, who) { this.falls.push({ d: { ...d }, x0: d.x, y0: d.y, x, y, kind, who, t: 0 }); }

  /** Takes a disc off the board from where it sits: in style if it can, otherwise it just fades. */
  remove(d, who) { if (!who || !this.die(who, d.x, d.y, d.r)) this.falls.push({ d: { ...d }, x0: d.x, y0: d.y, x: d.x, y: d.y, kind: 'gone', t: 0 }); }

  /** Starts a death scene, unless there is already a crowd or one is playing on that spot. Says whether it did. */
  die(who, x, y, r) {
    if (this.calm || !who.die || this.deaths.length > 2 || this.deaths.some(d => Math.hypot(d.x - x, d.y - y) < 4)) return false;
    return !!this.deaths.push({ who, x, y, r, t: 0, cue: 0 });
  }
  /** Drawn underneath the discs in play, so the next shot can be lined up while this goes on. */
  drawDeath(d, dt) {
    const D = deathById(d.who.die), r = Math.max(13, d.r * this.base * 1.35), z = this.zoom;
    d.t += dt / D.secs;
    while (D.sounds[d.cue]?.[0] <= d.t) this.sfx?.(D.sounds[d.cue++][1]);
    if (d.t >= 1) return;
    let [x, y] = this.toScreen(d.x, d.y); const R = r * z, q = v => Math.round(v * this.dpr) / this.dpr;
    if (x < -40 || y < -40 || x > this.w + 40 || y > this.h + 40) return;   // zoomed in somewhere else
    // It happens where the disc went. Near the edge of the screen it may budge by one disc's radius at most, and the scenery gets cropped.
    const budge = (v, lo, hi) => v + Math.max(-R, Math.min(R, Math.max(lo, Math.min(hi, v)) - v));
    x = budge(x, BOX.x * R, this.w - (BOX.w - BOX.x) * R); y = budge(y, BOX.y * R, this.h - (BOX.h - BOX.y) * R);
    const s = deathFrame(d.who, D.id, r, d.t, [Math.max(-BOX.x, -x / R), Math.min(BOX.w - BOX.x, (this.w - x) / R), Math.max(-BOX.y, -y / R)]);
    this.c.drawImage(s, q(x - BOX.x * R), q(y - BOX.y * R), s.width * z, s.height * z);
  }

  draw(scene, dt) {
    const { c, dpr, scale } = this, { state, discs, skins, striker } = scene;
    if (!this.board) return;
    this.now += dt;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, this.w, this.h);
    this.shake *= Math.pow(0.001, dt);
    if (this.shake > 0.05 && !this.calm) c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    const S = this.g.viewR * scale;
    c.save(); c.translate(this.cx, this.cy);
    c.imageSmoothingEnabled = false;
    c.save(); c.rotate(this.rot); c.drawImage(this.board, -S, -S, S * 2, S * 2);
    c.scale(scale, scale); this.under(c, scene);
    c.restore();
    c.drawImage(this.light, -S, -S, S * 2, S * 2);
    c.restore();

    for (const f of this.falls) this.drawFall(f, skins, striker, dt);
    for (const f of this.falls) if (f.t >= 1 && f.who) this.die(f.who, f.x, f.y, f.d.r);
    this.falls = this.falls.filter(f => f.t < 1);
    for (const d of this.deaths) this.drawDeath(d, dt);
    this.deaths = this.deaths.filter(d => d.t < 1);

    // Board-space overlays that sit below the discs.
    c.save(); c.translate(this.cx, this.cy); c.rotate(this.rot); c.scale(scale, scale);
    if (scene.guide) this.drawGuide(c, scene.guide);
    c.restore();

    const all = scene.ghost ? [...discs, scene.ghost] : discs;
    c.fillStyle = 'rgba(0,0,0,.34)';
    for (const d of all) { const [x, y] = this.toScreen(d.x, d.y); circle(c, d.r * scale, x + scale * 0.13, y + scale * 0.24); c.fill(); }
    if (scene.pull) this.drawPull(c, scene.pull);
    for (const d of all) {
      const aura = d.o >= 0 && (d.bomb ? '#ffb52e' : d.sticky ? '#c8d957' : d.seek ? '#ff6f9c' : d.eggs ? '#ffb8d0' : d.f ? '#ffe27a' : d.ghost ? '#eaf2ff' : null);
      if (aura) { const [x, y] = this.toScreen(d.x, d.y); c.globalAlpha = 0.45 + 0.3 * Math.sin(this.now * 9); c.fillStyle = aura; circle(c, d.r * scale * (1.35 + 0.12 * Math.sin(this.now * 9)), x, y); c.fill(); }
      c.globalAlpha = d.ghost ? 0.5 : 1; this.drawAt(d, skins, striker); c.globalAlpha = 1;
    }
    if (this.g.twist?.(state) === 'bombs') for (const d of all) if (d.o >= 0 && d !== scene.ghost && d.id !== shooterOf(scene)) this.fuse(d);
    if (scene.faces) this.drawFaces(all, scene);

    if (scene.glow) {
      const pulse = 0.5 + 0.5 * Math.sin(this.now * 5);
      for (const id of scene.glow) {
        const d = all.find(q => q.id === id); if (!d) continue;
        const [x, y] = this.toScreen(d.x, d.y);
        const on = id === scene.selected;
        c.strokeStyle = on ? '#fff' : `rgba(255,226,122,${0.35 + 0.5 * pulse})`; c.lineWidth = on ? 3 : 2;
        circle(c, d.r * scale + 2.5 + (on ? 1.5 * pulse : 0), x, y); c.stroke();
      }
    }

    if (scene.tip) this.drawTip(c, scene.tip, scene.pull);
    this.over(c, scene);
    for (const p of this.fx) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94;
      const [x, y] = this.toScreen(p.x, p.y);
      c.globalAlpha = Math.max(0, 1 - p.t / p.life); c.fillStyle = p.colour; circle(c, p.r * scale, x, y); c.fill();
    }
    c.globalAlpha = 1;
    this.fx = this.fx.filter(p => p.t < p.life);
    this.drawChats(all, scene, dt);
    for (const p of this.pops) {
      p.t += dt;
      const [x, y] = this.toScreen(p.x, p.y), s = Math.min(1, p.t * 7) * (1 + 0.25 * Math.max(0, 1 - p.t * 5));
      c.save();
      c.font = '50px "Jersey 10", sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round';
      const full = c.measureText(p.text).width + 20, fit = Math.min(1, this.w / full), half = full * fit / 2;
      c.translate(Math.max(half, Math.min(this.w - half, x)), Math.max(30, y - 16 - p.t * 26)); c.scale(s * fit, s * fit);
      c.globalAlpha = Math.min(1, (1.3 - p.t) * 3);
      c.lineWidth = 9; c.strokeStyle = '#140a20'; c.strokeText(p.text, 0, 0); c.fillStyle = p.colour; c.fillText(p.text, 0, 0);
      c.restore();
    }
    this.pops = this.pops.filter(p => p.t < 1.3);
  }

  /** A lit fuse, for discs that go bang. */
  fuse(d) {
    const c = this.c, [x, y] = this.toScreen(d.x, d.y), R = d.r * this.scale, ex = x + R * 1.05, ey = y - R * 1.25;
    c.strokeStyle = '#2a1a22'; c.lineWidth = R * 0.24; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + R * 0.55, y - R * 0.6); c.quadraticCurveTo(x + R * 0.7, y - R * 1.2, ex, ey); c.stroke();
    c.strokeStyle = '#e8d8b0'; c.lineWidth = R * 0.12; c.stroke();
    const k = this.calm ? 1 : 0.8 + 0.35 * Math.sin(this.now * 21 + d.id * 2);
    c.fillStyle = '#ff7a2c'; circle(c, R * 0.3 * k, ex, ey); c.fill(); c.fillStyle = '#fff3c9'; circle(c, R * 0.15 * k, ex, ey); c.fill();
  }
  /** A shot that works: which way to go, and a mark on the power dial to pull back to. */
  drawTip(c, { x, y, a, p }, pull, r = 0.75) {
    const [px, py] = this.toScreen(x, y), s = this.scale, R = (r + 0.42) * s;
    c.save(); c.translate(px, py); c.lineCap = 'round';
    for (const [w, col] of [[7, '#1a0b2c'], [3.5, '#7ff0ea']]) {
      c.strokeStyle = col; c.lineWidth = w;
      c.save(); c.rotate(a + this.rot); c.beginPath(); c.moveTo(R * 1.35, 0); c.lineTo(5 * s, 0); c.lineTo(4.3 * s, -0.6 * s); c.moveTo(5 * s, 0); c.lineTo(4.3 * s, 0.6 * s); c.stroke(); c.restore();
    }
    if (pull) c.translate(...this.toScreen(pull.x, pull.y).map((v, i) => v - [px, py][i]));
    c.rotate((pull?.a ?? a) + this.rot + Math.PI);   // the dial starts from wherever you're pulling
    if (!pull) { c.lineCap = 'butt'; c.strokeStyle = 'rgba(8,12,50,.75)'; c.lineWidth = Math.max(5, s * 0.42); circle(c, R); c.stroke(); c.strokeStyle = 'rgba(127,240,234,.55)'; c.beginPath(); c.arc(0, 0, R, 0, TAU * p); c.stroke(); }
    c.rotate(TAU * p); for (const [w, col] of [[9, '#1a0b2c'], [5, '#7ff0ea']]) { c.lineCap = 'butt'; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(R - s * 0.45, 0); c.lineTo(R + s * 0.62, 0); c.stroke(); }
    c.restore();
  }

  drawAt(d, skins, striker, k = 1) {
    const [x, y] = this.toScreen(d.x, d.y), sp = this.sprite(d, skins, striker), w = sp.width * k * this.zoom, q = v => Math.round(v * this.dpr) / this.dpr;
    this.stamp(sp, x, y, q(x - w / 2), q(y - w / 2), w, this.lean(d));
  }

  /** Head to head, discs lie the way their owner put them down. Otherwise they always stand up straight. */
  lean(d) { return this.flat && d.k === 'd' ? this.rot + d.o * Math.PI : 0; }
  stamp(s, x, y, a, b, w, turn) {
    if (!turn) return this.c.drawImage(s, a, b, w, w);
    this.c.save(); this.c.translate(x, y); this.c.rotate(turn); this.c.drawImage(s, a - x, b - y, w, w); this.c.restore();
  }

  /** Everyone watches whatever is moving, and anyone about to be hit looks alarmed. */
  drawFaces(all, { skins, striker, shooter, focus }) {
    const c = this.c, movers = all.filter(d => d.vx || d.vy);
    for (const d of all) {
      if (d.k === '8' || d.k === 'a' || d.k === 'b' || d.k.startsWith('gem')) continue;
      const who = d.k === 'striker' ? striker : d.k === 'd' ? skins[d.o] : undefined;
      let look = focus, near = Infinity, mood = 'calm';
      for (const m of movers) {
        if (m === d) continue;
        const q = (m.x - d.x) ** 2 + (m.y - d.y) ** 2;
        if (q < near) { near = q; look = m; }
        const closing = m.vx * (d.x - m.x) + m.vy * (d.y - m.y);
        if (q < 36 && closing > 25 * Math.sqrt(q)) mood = 'scared';
      }
      const v = Math.hypot(d.vx || 0, d.vy || 0);
      if (v > 12) { look = { x: d.x + d.vx, y: d.y + d.vy }; mood = d.id === shooter ? 'happy' : 'scared'; }
      if (!look || look === d || (look.x === d.x && look.y === d.y)) look = { x: 0, y: 0 };
      const [x, y] = this.toScreen(d.x, d.y), [tx, ty] = this.toScreen(look.x, look.y);
      const l = Math.hypot(tx - x, ty - y) || 1;
      const turn = Math.round((Math.atan2(ty - y, tx - x) - this.lean(d)) / TAU * 8) & 7, blink = !this.calm && (this.now * 0.31 + d.id * 0.37) % 1 < 0.035;
      this.face(d, who, turn, mood, blink, x, y);
    }
  }

  /** Faces are drawn once per expression and direction, then stamped. */
  face(d, who, turn, mood, blink, x, y) {
    const id = `face:${who?.evil}:${who?.id}:${who?.wear}:${d.r}:${turn}:${mood}:${blink}`, r = d.r * this.base;
    if (!this.sprites.has(id)) {
      const n = Math.ceil(r * (who?.wear && who.wear !== 'none' ? 4.2 : 2.3)) + 2, a = turn * TAU / 8;
      this.sprites.set(id, pixelate(n, n, c => { c.translate(n / 2, n / 2); drawFace(c, r * 0.92, who, { lx: Math.cos(a), ly: Math.sin(a), mood, blink }); }, { levels: 14, dither: 0.3 }));
    }
    const s = this.sprites.get(id), q = v => Math.round(v * this.dpr) / this.dpr;
    const w = s.width * this.zoom;
    this.stamp(s, x, y, q(x - w / 2), q(y - r * 0.03 * this.zoom - w / 2), w, this.lean(d));
  }

  drawFall(f, skins, striker, dt) {
    f.t += dt / (f.kind === 'hole' ? 0.28 : 0.5);
    const t = Math.min(1, f.t), e = 1 - (1 - t) * (1 - t), c = this.c, less = { hole: 0.4, ditch: 0.15, gone: 0.6 }[f.kind];
    c.globalAlpha = f.kind === 'hole' ? 1 - t * 0.85 : 1 - t * t;
    this.drawAt({ ...f.d, x: f.x0 + (f.x - f.x0) * e, y: f.y0 + (f.y - f.y0) * e }, skins, striker, 1 - less * t);
    c.globalAlpha = 1;
  }

  /** Centre hole, pegs and mode-specific surface marks. Runs in board space. */
  under(c, { state, skins }) {
    const g = this.g;
    this.skin.glow?.(c, this.calm ? 2 : this.now, g.board === 'crokinole' ? (g.id === 'curl' ? 0 : RINGS.edge) : BOARD.breakR);
    if (g.board !== 'crokinole') return;
    const w = g.world(state);
    if (g.id === 'knockout') {
      const e = edgeAt(state);
      if (e < 13) {
        c.fillStyle = 'rgba(10,6,4,.78)'; c.beginPath(); c.arc(0, 0, 13.02, 0, TAU); c.arc(0, 0, e, 0, TAU, true); c.fill();
        c.strokeStyle = '#ff7a3c'; c.lineWidth = 0.18; circle(c, e); c.stroke();
      }
    }
    if (g.deck || g.twist) this.mess(c, state, w);
    if (w.laps) this.funnel(c);
    if (state.opts.goal?.stay === 15) { c.fillStyle = `rgba(120,255,140,${this.calm ? 0.2 : 0.14 + 0.09 * Math.sin(this.now * 3)})`; c.beginPath(); c.arc(0, 0, RINGS.fifteen, 0, TAU); c.arc(0, 0, 0.9, 0, TAU, true); c.fill(); }
    if (w.pull && !w.laps) {
      for (let i = 0; i < 3; i++) {
        c.save(); c.rotate((this.calm ? 0 : this.now * 0.9) + i * TAU / 3);
        c.strokeStyle = 'rgba(190,150,255,.5)'; c.lineWidth = 0.16; c.lineCap = 'round'; c.beginPath();
        for (let a = 0; a < 4.2; a += 0.2) c.lineTo(Math.cos(a) * (0.9 + a * 1.1), Math.sin(a) * (0.9 + a * 1.1));
        c.stroke(); c.restore();
      }
      c.strokeStyle = '#d3b4ff'; c.lineWidth = 0.13; circle(c, w.horizon + 0.75); c.stroke();
    }
    for (const h of w.holes) {
      c.fillStyle = radial(c, 0, h.r, '#000', '#1d120a'); circle(c, h.r); c.fill();
      c.strokeStyle = 'rgba(255,240,210,.5)'; c.lineWidth = 0.09; circle(c, h.r + 0.04); c.stroke();
    }
    w.pegs.forEach((p, i) => {
      if (p.kick) {
        const o = state.bump?.[i] ?? -1;
        c.fillStyle = 'rgba(0,0,0,.35)'; circle(c, p.r + 0.3, p.x, p.y); c.fill();
        c.fillStyle = o < 0 ? '#d5d9e4' : skins[o].base; circle(c, p.r + 0.18, p.x, p.y); c.fill();
        c.fillStyle = '#fff'; circle(c, p.r * 0.5, p.x, p.y); c.fill();
        if (o >= 0) { c.strokeStyle = '#fff'; c.lineWidth = 0.1; circle(c, p.r + 0.18, p.x, p.y); c.stroke(); }
      } else {
        c.fillStyle = 'rgba(0,0,0,.4)'; circle(c, p.r + 0.12, p.x, p.y); c.fill();
        const [rim, mid] = p.extra ? ['#8fe07a', '#2f7a2a'] : this.skin.peg ?? ['#e9e4da', '#8d8778'];
        c.fillStyle = rim; circle(c, p.r + 0.02, p.x, p.y); c.fill();
        c.fillStyle = mid; circle(c, p.r * (this.skin.pegFill ?? 0.5), p.x, p.y); c.fill();
      }
    });
  }

  /** What Dodgy Deck cards have done to the board. */
  funnel(c) {
    for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(16,4,40,${0.05 + i * 0.012})`; circle(c, 12 - i * 0.92); c.fill(); }
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      c.save(); c.rotate((this.calm ? 0 : -this.now * 0.6) + k * TAU / 3); c.strokeStyle = 'rgba(255,226,120,.42)'; c.lineWidth = 0.14; c.beginPath();
      for (let a = 0; a < 9; a += 0.15) c.lineTo(Math.cos(a) * 11.4 * Math.exp(-a * 0.26), Math.sin(a) * 11.4 * Math.exp(-a * 0.26));
      c.stroke(); c.restore();
    }
  }
  mess(c, state, w) {
    if (state.flip) {
      c.fillStyle = 'rgba(255,92,74,.22)'; circle(c, RINGS.fifteen); c.fill();
      c.fillStyle = 'rgba(120,240,120,.2)'; c.beginPath(); c.arc(0, 0, RINGS.line, 0, TAU); c.arc(0, 0, RINGS.ten, 0, TAU, true); c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '1.05px "Lilita One", sans-serif';
      for (const a of [0, Math.PI]) for (const [r, t, s] of [[10, '15', '#2f8f3a'], [2.7, '5', '#c8302a']]) { c.save(); c.rotate(a); c.translate(0, r); c.fillStyle = s; circle(c, 0.95); c.fill(); c.fillStyle = '#fff'; c.fillText(t, 0, 0.05); c.restore(); }
    }
    for (const p of w.patches ?? []) {
      if (p.k < 1 && !this.g.deck) { for (const [r, s] of [[p.r, 'rgba(120,64,10,.45)'], [p.r - 0.14, 'rgba(255,226,120,.6)'], [p.r * 0.6, 'rgba(255,250,214,.5)']]) { c.fillStyle = s; c.beginPath(); c.ellipse(p.x, p.y, r, r * 0.94, 0.4, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.16; c.beginPath(); c.arc(p.x, p.y, p.r * 0.78, 3.5, 4.6); c.stroke(); continue; }
      for (const [r, s] of [[p.r, 'rgba(120,66,10,.75)'], [p.r - 0.14, 'rgba(240,165,42,.8)'], [p.r * 0.62, 'rgba(255,200,90,.45)']]) { c.fillStyle = s; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, k = r * (1 + 0.05 * Math.sin(a * 5 + p.x)); c.lineTo(p.x + Math.cos(a) * k, p.y + Math.sin(a) * k); } c.fill(); }
      c.fillStyle = '#fff8e0'; for (const [a, d, r] of [[0.6, 1.5, 0.2], [1.1, 1.65, 0.13], [3.4, 1.4, 0.24], [3.9, 1.6, 0.14], [5, 0.7, 0.12]]) { circle(c, r, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d); c.fill(); }
    }
    if (w.wind) {
      const way = Math.sign(w.wind.x), t = this.calm ? 0.3 : this.now * 0.35;
      c.save(); circle(c, RINGS.edge); c.clip(); c.lineCap = 'round'; c.lineWidth = 0.3;
      for (let i = 0; i < 9; i++) {
        const u = (t + i * 0.37) % 1, x = way * (u * 32 - 16), y = -10 + i * 2.5;
        c.globalAlpha = 0.55 * Math.sin(u * Math.PI); c.strokeStyle = this.g.deck ? '#b8cf5a' : '#dfe8ff'; c.beginPath();
        for (let k = 0; k <= 8; k++) c.lineTo(x + way * k * 0.45, y + Math.sin(k * 0.9 + i + t * 6) * 0.35);
        c.stroke();
      }
      c.restore(); c.globalAlpha = 1;
    }
  }

  /** The band stretched behind the disc, and a ring that fills with power. */
  drawPull(c, { x, y, r, a, p }) {
    const [px, py] = this.toScreen(x, y), s = this.scale, d = a + this.rot + Math.PI, R = r * s, l = R + (0.5 + p * 4.2) * s;
    const col = `hsl(${130 - 130 * Math.min(1, p * 1.15)} 90% 52%)`;
    c.save(); c.translate(px, py); c.rotate(d);
    c.fillStyle = col; c.globalAlpha = 0.85;
    c.beginPath(); c.moveTo(0, -R * 0.95); c.lineTo(l, -R * 0.16); c.lineTo(l, R * 0.16); c.lineTo(0, R * 0.95); c.fill();
    c.globalAlpha = 1; circle(c, R * 0.42, l, 0); c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    c.lineCap = 'butt'; c.lineWidth = Math.max(5, s * 0.42); c.strokeStyle = 'rgba(8,12,50,.75)'; circle(c, R + s * 0.42); c.stroke();
    c.strokeStyle = col; c.beginPath(); c.arc(0, 0, R + s * 0.42, 0, TAU * p); c.stroke();
    c.restore();
  }

  over(c, { arc, target }) {
    if (target) {
      const [x, y] = this.toScreen(target.x, target.y), s = this.scale, r = (target.r ?? (target.id === 'pint' ? 2 : 0.5)) * s, on = target.ok ? '#8fe07a' : '#ff5a4f', far = r + s * (1.1 + 0.25 * Math.sin(this.now * 7));
      c.lineWidth = 3; c.strokeStyle = on; c.fillStyle = target.kind === 'foe' ? 'rgba(216,64,47,.3)' : target.id === 'pint' ? 'rgba(240,165,42,.5)' : 'rgba(143,224,122,.6)';
      circle(c, r, x, y); c.fill(); c.stroke();
      c.beginPath(); for (const a of [0, 1, 2, 3]) { const p = Math.cos(a * TAU / 4), q = Math.sin(a * TAU / 4); c.moveTo(x + p * (r + 5), y + q * (r + 5)); c.lineTo(x + p * far, y + q * far); } c.stroke();
    }
    if (!arc) return;
    // Where the shooting disc may be placed.
    c.save(); c.translate(this.cx, this.cy); c.rotate(this.rot); c.scale(this.scale, this.scale);
    const a = arc.center * Math.PI / 180, h = arc.half * Math.PI / 180;
    c.strokeStyle = 'rgba(255,232,140,.75)'; c.lineWidth = 0.16; c.setLineDash([0.5, 0.4]);
    c.beginPath(); c.arc(0, 0, arc.r, a - h, a + h); c.stroke();
    c.restore();
  }

  drawGuide(c, gd) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    const line = (pts, style, w) => { c.strokeStyle = style; c.lineWidth = w; c.beginPath(); pts.forEach(p => c.lineTo(p.x, p.y)); c.stroke(); };
    if (gd.path.length > 1) { line(gd.path, 'rgba(0,0,0,.35)', 0.3); line(gd.path, '#fff', 0.14); }
    if (gd.ghost) { c.strokeStyle = gd.ok === false ? '#ff5a4f' : '#fff'; c.lineWidth = 0.13; circle(c, gd.ghost.r, gd.ghost.x, gd.ghost.y); c.stroke(); }
    if (gd.ok === false) { const r = gd.ghost.r * 0.5; line([{ x: gd.ghost.x - r, y: gd.ghost.y - r }, { x: gd.ghost.x + r, y: gd.ghost.y + r }], '#ff5a4f', 0.16); }
    if (gd.push) line(gd.push, '#ffe27a', 0.16);
  }
}
