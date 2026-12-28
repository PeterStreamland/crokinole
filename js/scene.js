// The harbour behind every screen, and whoever is standing in it.
import { pixelate } from './pixel.js';
import { sprite, W, PAD } from './cast.js';
import { place } from './places.js';

const TAU = Math.PI * 2;
const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const FEET = 166;

/** Paints the harbour at w × h. f is the row people stand on. */
function harbour(w, h, f) {
  const sea = Math.max(24, f - 64), shore = f - 13, moonX = w * 0.6, moonY = Math.min(sea * 0.36, sea - 34);
  return pixelate(w, h, c => {
    const r = rng(77), band = (y0, y1, ...stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };
    const oval = (x, y, a, b, s) => { c.fillStyle = s; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
    const rect = (x, y, a, b, s) => { c.fillStyle = s; c.fillRect(x, y, a, b); };
    // Sky.
    rect(0, 0, w, sea + 1, band(0, sea, '#0b0a33', '#1a1c66', '#33398f', '#7a4f9c', '#d8788a'));
    for (let i = 0; i < w * sea / 330; i++) { const y = r() * sea * 0.72; rect(Math.floor(r() * w), Math.floor(y), 1, 1, r() < 0.25 ? '#ffffff' : '#a9b4ff'); }
    const halo = c.createRadialGradient(moonX, moonY, 12, moonX, moonY, 70); halo.addColorStop(0, 'rgba(255,240,190,.5)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
    rect(0, 0, w, sea, halo); oval(moonX, moonY, 17, 17, '#fff3c4'); oval(moonX + 4, moonY + 3, 12.5, 13, '#f6dd9c'); oval(moonX - 5, moonY - 5, 3.4, 3, '#ead091'); oval(moonX + 6, moonY + 4, 4.4, 3.6, '#e0c080'); oval(moonX - 2, moonY + 9, 2.4, 1.8, '#e0c080');
    // Long clouds, lit from the moon's side.
    for (let i = 0; i < Math.ceil(w / 60) + 1; i++) {
      const x = r() * w, y = sea * (0.3 + r() * 0.52), n = 4 + r() * 4;
      for (const [o, s] of [[-1.6, '#8f7bc4'], [0.6, '#4b3f8f']]) for (let j = 0; j < n; j++) oval(x + (j - n / 2) * 9, y + o + Math.sin(j * 2.1 + i) * 1.6, 10, 3.4, s);
    }
    // Headlands with a few lit windows.
    const hill = (x, a, b, s) => { c.fillStyle = s; c.beginPath(); c.moveTo(x - a, sea + 1); for (let i = 0; i <= 20; i++) { const t = i / 20; c.lineTo(x - a + t * a * 2, sea - Math.sin(t * Math.PI) ** 0.8 * b * (0.78 + 0.22 * Math.sin(t * 17 + x))); } c.lineTo(x + a, sea + 1); c.fill(); };
    hill(w * 0.93, 74, 30, '#4a3a86'); hill(w * 0.2, 96, 47, '#33296e'); hill(w * 0.06, 62, 27, '#1e1a50'); hill(w * 0.36, 44, 15, '#1e1a50');
    for (let i = 0; i < 9; i++) rect(Math.floor(w * 0.02 + r() * w * 0.36), Math.floor(sea - 2 - r() * 12), 1.6, 1.8, '#ffcf5a');
    // Water.
    rect(0, sea, w, h - sea, band(sea, f + 4, '#a8648f', '#4a4796', '#1f2a74', '#121444'));
    for (let i = 0; i < w * 0.9; i++) { const y = sea + r() ** 1.4 * (f - sea); rect(r() * w, y, 3 + r() * 9, 0.9, r() < 0.5 ? 'rgba(160,170,255,.35)' : 'rgba(10,8,50,.4)'); }
    for (let y = sea + 1; y < shore; y += 2) { const s = 5 + (y - sea) * 0.42; rect(moonX - s * (0.4 + r() * 0.6), y, s * (0.9 + r()), 1.1, y - sea < 12 ? '#fff0c0' : '#e8c79a'); }
    // A ship riding at anchor.
    const sx = w * 0.84, sy = sea + 9, dark = '#170f38';
    c.fillStyle = dark; c.beginPath(); c.moveTo(sx - 25, sy - 10); c.lineTo(sx - 18, sy - 7); c.lineTo(sx + 15, sy - 7); c.lineTo(sx + 17, sy - 14); c.lineTo(sx + 25, sy - 14); c.lineTo(sx + 20, sy + 2); c.lineTo(sx - 16, sy + 2); c.fill();
    c.strokeStyle = dark; c.lineWidth = 1.3; const seg = (...p) => { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); };
    seg(sx - 24, sy - 10, sx - 36, sy - 17); for (const [m, t] of [[-10, 46], [4, 52], [17, 38]]) { seg(sx + m, sy - 6, sx + m, sy - t); for (const q of [0.42, 0.7, 0.9]) seg(sx + m - 8 * (1.2 - q), sy - t * q, sx + m + 8 * (1.2 - q), sy - t * q); seg(sx + m, sy - t, sx + m - 13, sy - 8); }
    rect(sx + 18, sy - 11, 1.8, 1.8, '#ffcf5a'); rect(sx + 21.5, sy - 11, 1.8, 1.8, '#ffcf5a');
    // The pub.
    const px = Math.min(58, w * 0.24), top = f - 152;
    rect(0, top, px, 142, band(top, f, '#4a3560', '#6a4a62', '#43304f'));
    c.fillStyle = '#2a1c44'; for (let y = top + 9; y < f - 12; y += 9) c.fillRect(0, y, px, 0.8);
    for (const x of [px - 4, px * 0.12]) rect(x, top, 4, 142, '#2f1c30');
    c.fillStyle = '#33204a'; c.beginPath(); c.moveTo(0, top - 26); c.lineTo(px * 0.3, top - 28); c.lineTo(px + 9, top + 3); c.lineTo(0, top + 5); c.fill(); seg(px * 0.3, top - 27, px + 9, top + 3);
    rect(px * 0.28, top + 22, px * 0.46, 25, '#23142c'); rect(px * 0.28 + 1.6, top + 23.6, px * 0.46 - 3.2, 21.8, band(top + 22, top + 46, '#ffe28a', '#f0a03c')); rect(px * 0.51 - 0.8, top + 23, 1.6, 23, '#23142c'); rect(px * 0.28, top + 34, px * 0.46, 1.6, '#23142c');
    rect(px * 0.26, f - 76, px * 0.5, 66, '#23142c'); rect(px * 0.26 + 2, f - 74, px * 0.5 - 4, 64, '#5a3524'); rect(px * 0.26 + 4, f - 70, px * 0.5 - 8, 16, band(f - 70, f - 54, '#ffd873', '#d98a35'));
    // Its sign: a crokinole board, naturally.
    seg(px, top + 26, px + 23, top + 26); rect(px + 6, top + 27, 0.9, 5, dark); rect(px + 18, top + 27, 0.9, 5, dark);
    oval(px + 12.5, top + 42, 10.6, 10.6, '#2a1a22'); oval(px + 12.5, top + 42, 9, 9, '#d79a4c'); oval(px + 12.5, top + 42, 5.4, 5.4, '#9a6428'); oval(px + 12.5, top + 42, 4.4, 4.4, '#e0ab62'); oval(px + 12.5, top + 42, 1.6, 1.6, '#160d14');
    // Dock.
    rect(0, f - 13, w, h - f + 13, band(f - 13, Math.max(h, f + 60), '#a8693c', '#6d3f2c', '#38203a', '#170f30'));
    rect(0, f - 13, w, 1.4, '#e0a264');
    for (let i = 0, y = f - 8, g = 5; y < h; i++, g *= 1.16, y += g) { rect(0, y, w, 1.2, 'rgba(24,10,30,.75)'); rect(0, y + 1.2, w, 0.7, 'rgba(255,190,120,.16)'); for (let x = (i * 47) % 80 - 20; x < w; x += 62 + (i * 13) % 34) { rect(x, y - g, 1, g, 'rgba(24,10,30,.7)'); rect(x + 3, y - g * 0.5, 1, 1, '#2a1626'); rect(x - 4, y - g * 0.5, 1, 1, '#2a1626'); } }
    // Bollard, rope and lantern on the right.
    const bx = w - 15; rect(bx - 5, f - 34, 10, 28, band(f - 34, f, '#8a5634', '#3d2234')); oval(bx, f - 34, 6, 2.6, '#b87a4a'); for (const y of [f - 24, f - 21, f - 18]) oval(bx, y, 6.6, 1.7, '#d8c08a');
    const glow = c.createRadialGradient(bx, f - 42, 2, bx, f - 42, 34); glow.addColorStop(0, 'rgba(255,200,90,.6)'); glow.addColorStop(1, 'rgba(255,170,60,0)'); rect(bx - 34, f - 76, 68, 68, glow);
    rect(bx - 3.6, f - 47, 7.2, 11, '#2a1a22'); rect(bx - 2.3, f - 45.4, 4.6, 7.6, '#ffe28a'); rect(bx - 1.6, f - 50, 3.2, 3, '#2a1a22');
    const spill = c.createRadialGradient(px * 0.5, f - 4, 4, px * 0.5, f - 4, 62); spill.addColorStop(0, 'rgba(255,190,90,.42)'); spill.addColorStop(1, 'rgba(255,170,60,0)'); rect(0, f - 13, 120, 60, spill);
  }, { over: 2, levels: 11, dither: 0.95 });
}

export class Scene {
  constructor(cv) {
    this.cv = cv; this.c = cv.getContext('2d'); this.actors = []; this.key = '';
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setInterval(() => this.draw(), 110);
  }
  /**
   * floor: page y people stand on. px: page pixels per art pixel.
   * where: a story world to stand in, instead of the harbour.
   * actors: [{ id, look, x, feet?, flip, mood }] with x and feet in page pixels.
   */
  set({ floor, px, actors = [], where = null }) {
    const dpr = devicePixelRatio || 1, snap = Math.max(1, Math.round(px * dpr * 2) / 2) / dpr;
    this.px = snap;
    const w = Math.ceil(innerWidth / snap), h = Math.ceil(innerHeight / snap), f = Math.round(floor / snap), id = `${w}x${h}:${f}:${where ?? ''}`;
    if (id !== this.bgId) { this.bg = where ? place(where, w, h, f) : harbour(w, h, f); this.bgId = id; this.cv.width = w; this.cv.height = h; this.cv.style.width = `${w * snap}px`; this.cv.style.height = `${h * snap}px`; }
    this.where = where;
    this.actors = actors.map((a, i) => {
      const was = this.actors[i], same = was && was.id === a.id;
      return { ...a, talk: same ? was.talk : 0, act: same ? was.act : null, X: Math.round(a.x / snap - W / 2), Y: Math.round((a.feet ?? floor) / snap) - FEET };
    });
    this.key = ''; this.draw();
  }
  say(i, ms) { if (this.actors[i]) this.actors[i].talk = performance.now() + ms; }
  react(i, mood, ms) { if (this.actors[i]) this.actors[i].act = { mood, until: performance.now() + ms }; }

  draw() {
    if (!this.bg || document.hidden) return;
    const now = performance.now(), beat = this.calm ? 0 : Math.floor(now / 640), flap = Math.floor(now / 150);
    const frames = this.actors.map((a, i) => {
      if (a.look === 'shadow') return 'idle0';
      if (a.talk > now) return `talk${flap % 2}`;
      const mood = a.act && a.act.until > now ? a.act.mood : a.mood ?? 'idle';
      return mood + (mood === 'win' ? (this.calm ? 1 : Math.floor(now / 300) % 2) : (beat + i) % 2);
    });
    const wave = this.calm || this.where ? 0 : Math.floor(now / 440), key = `${frames}|${wave}`;
    if (key === this.key) return;
    this.key = key;
    const c = this.c;
    c.drawImage(this.bg, 0, 0);
    // Glints drifting on the water.
    if (!this.where) {
    const f = +this.bgId.split(':')[1], sea = Math.max(24, f - 64), r = rng(5);
    for (let i = 0; i < this.cv.width / 9; i++) { const x = r() * this.cv.width, y = sea + 3 + r() * 44; if ((i + wave) % 4 === 0) { c.fillStyle = i % 3 ? '#8f8ee0' : '#ffe9b8'; c.fillRect(Math.round(x + wave % 5), Math.round(y), 3 + i % 3, 1); } }
    }
    this.actors.forEach((a, i) => {
      c.fillStyle = 'rgba(14,6,30,.5)'; c.fillRect(a.X + 32, a.Y + FEET - 2, 58, 3); c.fillRect(a.X + 38, a.Y + FEET + 1, 46, 1);
      const hop = frames[i] === 'win1' && !this.calm ? 3 : 0;
      c.drawImage(sprite(a.id, frames[i], a.flip, a.look, a.wear, a.evil), a.X, a.Y - PAD - hop);
    });
  }
}

/** Head and shoulders, for the roster buttons. */
export function bust(cv, id) {
  const s = sprite(id), w = 66, h = 60, x = { ryan: 38, karl: 29, aaron: 29, maureen: 27, lauren: 31, chav: 30 }[id], y = { ryan: 3, karl: 9, aaron: 4, maureen: 16, lauren: 12, chav: 14 }[id];
  cv.width = w; cv.height = h; cv.getContext('2d').drawImage(s, -x, -y - PAD);
}

/** The logo, in chunky painted lettering on a curve. */
export function logo(cv) {
  const w = 200, h = 84;
  const art = pixelate(w, h, c => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const put = (word, size, y, bend, spread) => {
      c.font = `${size}px "Lilita One", sans-serif`;
      const ws = [...word].map(l => c.measureText(l).width + spread), all = ws.reduce((a, b) => a + b, 0);
      for (const pass of [0, 1, 2]) {
        let x = -all / 2;
        [...word].forEach((l, i) => {
          const m = x + ws[i] / 2, t = m / (all / 2); x += ws[i];
          c.save(); c.translate(w / 2 + m, y + t * t * bend); c.rotate(t * bend * 0.012); c.scale(1, 1.12 + 0.22 * t * t);
          if (pass === 0) { c.lineWidth = 9; c.strokeStyle = '#1a0b2c'; c.strokeText(l, 0, 0); c.strokeText(l, 0, 3); }
          if (pass === 1) { c.lineWidth = 4; c.strokeStyle = '#8a2a1e'; c.strokeText(l, 0, 1.6); }
          if (pass === 2) { const g = c.createLinearGradient(0, -size * 0.42, 0, size * 0.42); g.addColorStop(0, '#fff6b0'); g.addColorStop(0.45, '#ffc92e'); g.addColorStop(0.55, '#ff9a1f'); g.addColorStop(1, '#e2481e'); c.fillStyle = g; c.fillText(l, 0, 0); }
          c.restore();
        });
      }
    };
    put('CROKINOLE', 34, 26, 8, 0.4); put('CLUB', 26, 63, -3, 1.5);
  }, { levels: 10, dither: 0.8 });
  cv.width = w; cv.height = h; cv.getContext('2d').drawImage(art, 0, 0);
}
