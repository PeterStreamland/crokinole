// Deterministic disc physics. Units are inches and seconds.
//
// Online play re-runs every shot on both phones, so results have to match bit for bit.
// Only + - * / and Math.sqrt are used here: IEEE 754 pins those down exactly, while
// sin/cos/pow may differ between browser engines. Keep trig out of this file.

export const DT = 1 / 480;
const MAX_STEPS = 480 * 14;

/**
 * World: {
 *   friction,                 deceleration of a sliding disc
 *   bounce,                   disc-on-disc restitution
 *   pegs:  [{x,y,r,e,kick}],  fixed posts; kick > 0 makes a springy bumper
 *   holes: [{x,y,r,vc,sure}], vc = fastest speed that drops dead centre,
 *                             sure = fraction of r inside which any speed drops
 *   edge,                     discs whose centre passes this radius fall off (0 = none)
 *   rail, railE,              solid cushion at this radius (0 = none)
 *   pull, horizon             black hole: acceleration, and the radius where nothing can rest
 * }
 * Disc: { id, x, y, r, m, o (owner 0/1/-1), k (kind) }
 */
export class Sim {
  constructor(discs, world) {
    this.w = world;
    this.discs = discs.map(d => ({ ...d, vx: 0, vy: 0, spin: 0, kicks: 0, out: null }));
    this.live = this.discs.slice();
    this.steps = 0;
    this.done = false;
    this.events = [];       // drained by the renderer for sound and effects
    this.record = true;
    this.shooter = null;
    this.first = null;      // id of the first disc the shooter touched
    this.struck = new Set();
    this.pegHits = [];      // [pegIndex, discId] in order
    this.sunk = [];         // [discId, holeIndex] in order
    this.fell = [];
  }

  /** dx,dy need not be unit length. */
  launch(id, dx, dy, speed, spin = 0) {
    const d = this.discs.find(q => q.id === id);
    const l = Math.sqrt(dx * dx + dy * dy) || 1;
    d.vx = dx / l * speed;
    d.vy = dy / l * speed;
    d.spin = spin;
    this.shooter = d;
  }

  emit(type, v, x, y, extra) {
    if (this.record) this.events.push({ type, v, x, y, extra, t: this.steps * DT });
  }

  step() {
    if (this.done) return;
    const { live, w } = this;
    let moving = false;

    for (const d of live) {
      let v2 = d.vx * d.vx + d.vy * d.vy;
      if (w.pull) {
        const r = Math.sqrt(d.x * d.x + d.y * d.y);
        const inside = r < w.horizon;
        if (r > 1e-6 && (v2 > 0 || inside)) {
          const a = inside ? w.friction * 1.9 : w.pull * (w.horizon + 1.5) / (r + 1.5);
          d.vx -= d.x / r * a * DT;
          d.vy -= d.y / r * a * DT;
          v2 = d.vx * d.vx + d.vy * d.vy;
        }
      }
      if (v2 === 0) continue;
      let v = Math.sqrt(v2);
      if (d.spin) {
        const a = d.spin * w.curl * DT / v;
        const nx = d.vx - d.vy * a, ny = d.vy + d.vx * a;
        d.vx = nx; d.vy = ny;
      }
      const drop = w.friction * DT;
      if (v <= drop) { d.vx = 0; d.vy = 0; d.spin = 0; continue; }
      const k = (v - drop) / v;
      d.vx *= k; d.vy *= k;
      d.x += d.vx * DT; d.y += d.vy * DT;
      moving = true;
    }

    for (let i = 0; i < live.length; i++) {
      const a = live[i];
      const am = a.vx !== 0 || a.vy !== 0;
      for (let j = i + 1; j < live.length; j++) {
        const b = live[j];
        if (!am && b.vx === 0 && b.vy === 0) continue;
        this.collide(a, b);
      }
    }

    for (let i = live.length - 1; i >= 0; i--) {
      const d = live[i];
      if (d.vx === 0 && d.vy === 0 && !w.pull) continue;
      for (let p = 0; p < w.pegs.length; p++) this.hitPeg(d, w.pegs[p], p);
      const r2 = d.x * d.x + d.y * d.y;
      if (w.rail) {
        const lim = w.rail - d.r;
        if (r2 > lim * lim) this.hitRail(d, Math.sqrt(r2), lim);
      }
      if (this.drops(d)) { live.splice(i, 1); continue; }
      if (w.edge && r2 > w.edge * w.edge) {
        d.out = 'ditch';
        this.fell.push(d.id);
        this.emit('ditch', Math.sqrt(d.vx * d.vx + d.vy * d.vy), d.x, d.y, d);
        live.splice(i, 1);
      }
    }

    this.steps++;
    if ((!moving && !live.some(d => d.vx !== 0 || d.vy !== 0)) || this.steps > MAX_STEPS) {
      for (const d of live) { d.vx = 0; d.vy = 0; }
      this.done = true;
    }
  }

  /** Rewinds to the exact moment of contact so fast shots still come off at the right angle. */
  collide(a, b) {
    let px = b.x - a.x, py = b.y - a.y;
    const R = a.r + b.r;
    const c = px * px + py * py - R * R;
    if (c >= 0) return;
    const vx = b.vx - a.vx, vy = b.vy - a.vy;
    const pv = px * vx + py * vy;
    if (pv >= 0) {
      // Already separating, or resting in contact: ease apart any leftover overlap.
      const l = Math.sqrt(px * px + py * py) || 1;
      const push = (R - l) / 2;
      if (push > 0.002) {
        a.x -= px / l * push; a.y -= py / l * push;
        b.x += px / l * push; b.y += py / l * push;
      }
      return;
    }
    const vv = vx * vx + vy * vy;
    let t = (pv + Math.sqrt(pv * pv - vv * c)) / vv;
    if (t > DT) t = DT;
    a.x -= a.vx * t; a.y -= a.vy * t;
    b.x -= b.vx * t; b.y -= b.vy * t;
    px = b.x - a.x; py = b.y - a.y;
    const l = Math.sqrt(px * px + py * py) || 1;
    const nx = px / l, ny = py / l;
    const vn = vx * nx + vy * ny;
    if (vn < 0) {
      const j = -(1 + this.w.bounce) * vn / (1 / a.m + 1 / b.m);
      a.vx -= j / a.m * nx; a.vy -= j / a.m * ny;
      b.vx += j / b.m * nx; b.vy += j / b.m * ny;
      if (this.shooter === a && this.first === null) this.first = b.id;
      if (this.shooter === b && this.first === null) this.first = a.id;
      this.struck.add(a.id); this.struck.add(b.id);
      this.emit('hit', -vn, a.x + nx * a.r, a.y + ny * a.r, [a, b]);
    }
    a.x += a.vx * t; a.y += a.vy * t;
    b.x += b.vx * t; b.y += b.vy * t;
  }

  hitPeg(d, p, index) {
    let nx = d.x - p.x, ny = d.y - p.y;
    const R = d.r + p.r;
    const c = nx * nx + ny * ny - R * R;
    if (c >= 0) return;
    const nv = nx * d.vx + ny * d.vy;
    let t = 0;
    if (nv < 0) {
      const vv = d.vx * d.vx + d.vy * d.vy;
      t = (nv + Math.sqrt(nv * nv - vv * c)) / vv;
      if (t > DT) t = DT;
      d.x -= d.vx * t; d.y -= d.vy * t;
      nx = d.x - p.x; ny = d.y - p.y;
    }
    const l = Math.sqrt(nx * nx + ny * ny) || 1;
    nx /= l; ny /= l;
    const vn = d.vx * nx + d.vy * ny;
    if (vn < 0) {
      let out = -vn * p.e;
      if (p.kick && -vn > 5) {
        // Each successive bounce springs less, so a disc can never ping-pong forever.
        let k = p.kick;
        for (let i = 0; i < d.kicks; i++) k *= 0.72;
        d.kicks++;
        out = Math.max(out, k);
      }
      d.vx += (out - vn) * nx; d.vy += (out - vn) * ny;
      if (this.pegHits.length < 400) this.pegHits.push([index, d.id]);
      this.emit(p.kick ? 'bumper' : 'peg', -vn, p.x, p.y, index);
      d.x += d.vx * t; d.y += d.vy * t;
    } else {
      d.x = p.x + nx * R; d.y = p.y + ny * R;
    }
  }

  hitRail(d, r, lim) {
    const nx = d.x / r, ny = d.y / r;
    d.x = nx * lim; d.y = ny * lim;
    const vn = d.vx * nx + d.vy * ny;
    if (vn > 0) {
      d.vx -= (1 + this.w.railE) * vn * nx;
      d.vy -= (1 + this.w.railE) * vn * ny;
      this.emit('rail', vn, nx * this.w.rail, ny * this.w.rail);
    }
  }

  drops(d) {
    const { holes, friction } = this.w;
    for (let h = 0; h < holes.length; h++) {
      const o = holes[h];
      const dx = d.x - o.x, dy = d.y - o.y;
      const q = (dx * dx + dy * dy) / (o.r * o.r);
      if (q >= 1) continue;
      const v = Math.sqrt(d.vx * d.vx + d.vy * d.vy);
      if (q < o.sure * o.sure || v < o.vc * Math.sqrt(1 - q)) {
        d.out = 'hole'; d.hole = h;
        this.sunk.push([d.id, h]);
        this.emit('sink', v, o.x, o.y, d);
        return true;
      }
      // Skimming across the opening costs a little speed.
      const k = Math.max(0, 1 - 1.5 * friction * DT / v);
      d.vx *= k; d.vy *= k;
    }
    return false;
  }

  run() {
    this.record = false;
    while (!this.done) this.step();
    return this;
  }
}

export const dist = (a, b = { x: 0, y: 0 }) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
