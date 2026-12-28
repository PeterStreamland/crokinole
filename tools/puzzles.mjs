// Finds puzzles for the tour. Lays discs out in the patterns asked for, tries thousands of shots at each one, and keeps
// the layout whose best shot is about as forgiving as it should be at that point.
//   node tools/puzzles.mjs <board> [seconds per puzzle] [which ones, like 3,7]
// It saves them straight into js/puzzles.js. The ones you didn't ask for, or that it couldn't do, stay as they were.
import { puzzle, discsOf } from '../js/games/puzzle.js';
import { makeShot, setup, polar, overlaps, DISC_R } from '../js/games/common.js';
import { ORDER, PLAN } from './plan.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const board = process.argv[2], secs = +(process.argv[3] ?? 8), only = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
let seed = 7 + ORDER.indexOf(board) * 1000;
const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), R = (a, b) => a + (b - a) * rnd(), sign = () => (rnd() < 0.5 ? -1 : 1);
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
const at = (r, deg) => { const p = polar(r, deg); return [p.x, p.y]; };

// How accurately a person flicks: degrees of aim, and power out of 1000.
const AIM = 0.85, POWER = 24;
const shotOf = c => makeShot(polar(12, 90 + c.a), (c.d) * Math.PI / 180, c.p);
const play = (s, c) => puzzle.resolve(s, setup(puzzle, s, shotOf(c)).run());
const won = s => s.phase === 'over' && s.winner === 0;
const canGo = (s, c) => puzzle.canPlace(s, polar(12, 90 + c.a));
const wobble = c => ({ a: c.a, d: c.d + gauss() * AIM, p: Math.max(20, Math.min(1000, c.p + gauss() * POWER)) });
const chance = (s, c, ok, n) => { let k = 0; for (let i = 0; i < n; i++) k += ok(play(s, wobble(c))); return k / n; };

/** Every sensible shot, roughly. */
function* tries(s, dense) {
  const pts = [[0, 0], ...s.discs.flatMap(d => { const l = Math.hypot(d.x, d.y) || 1, u = [d.x / l * 1.5, d.y / l * 1.5]; return [[d.x, d.y], [d.x + u[0], d.y + u[1]], [d.x + u[1] * 0.5, d.y - u[0] * 0.5], [d.x - u[1] * 0.5, d.y + u[0] * 0.5], [d.x + u[1] * 0.85, d.y - u[0] * 0.85], [d.x - u[1] * 0.85, d.y + u[0] * 0.85]]; })];
  const pw = [170, 230, 290, 350, 430, 540, 700, 900];
  for (let a = -40; a <= 40; a += 8) {
    const c = { a }; if (!canGo(s, c)) continue;
    const q = polar(12, 90 + a), dirs = pts.map(p => Math.atan2(p[1] - q.y, p[0] - q.x) * 180 / Math.PI);
    if (dense) for (let k = -dense; k <= dense; k += 3) dirs.push(-90 + a + k);
    for (const d of dirs) for (const p of pw) yield { a, d, p };
  }
}
/** The most forgiving shot that satisfies ok, and how often a person would make it. */
function best(s, ok, { dense = 0, until = Infinity, keep = 14 } = {}) {
  const hits = [];
  for (const c of tries(s, dense)) { if (ok(play(s, c))) hits.push(c); if (Date.now() > until) break; }
  if (!hits.length) return null;
  let top = shuffle(hits).slice(0, 60).map(c => ({ c, e: chance(s, c, ok, 8) })).sort((x, y) => y.e - x.e).slice(0, keep);
  // Then feel around each of the good ones for something better.
  for (const t of top) for (let k = 0; k < 5; k++) { const c = { a: Math.max(-42, Math.min(42, t.c.a + gauss() * 1.5)), d: t.c.d + gauss() * 1.2, p: Math.max(40, Math.min(980, t.c.p + gauss() * 40)) }; if (!canGo(s, c) || !ok(play(s, c))) continue; const e = chance(s, c, ok, 12); if (e > t.e) Object.assign(t, { c, e }); }
  top = top.sort((x, y) => y.e - x.e).slice(0, 3).map(t => ({ c: t.c, e: chance(s, t.c, ok, 60) })).sort((x, y) => y.e - x.e);
  const w = top.find(t => ok(play(s, t.c)));
  return w ? { ...w, hits } : null;
}
const shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// Patterns. Each returns [[x, y, who]...] ------------------------------------
const M = (list, who = 1) => list.map(([x, y]) => [x, y, who]);
const row = (n, r, deg, gap, tilt = 0) => { const [cx, cy] = at(r, deg), t = (deg + 90 + tilt) * Math.PI / 180; return Array.from({ length: n }, (_, i) => [cx + Math.cos(t) * gap * (i - (n - 1) / 2), cy + Math.sin(t) * gap * (i - (n - 1) / 2)]); };
const tri = (r, deg, g = 1.62) => { const [x, y] = at(r, deg), k = R(0, 360); return [0, 120, 240].map(b => { const [u, v] = at(g / Math.sqrt(3), b + k); return [x + u, y + v]; }); };
const fan = (n, r, from, to) => Array.from({ length: n }, (_, i) => at(r, from + (to - from) * i / (n - 1)));
const wide = () => (rnd() < 0.5 ? R(20, 160) : R(-160, -20));
const SHAPES = {
  open: () => [], one: () => M([at(R(4, 9.5), wide())]), edge: () => M([at(R(8, 10.4), wide())]), mid: () => M([at(R(2.4, 6.5), R(-150, -30))]),
  two: () => M(row(2, R(4, 9), wide(), R(1.55, 2.6), R(-60, 60))), three: () => M(rnd() < 0.5 ? tri(R(5, 9), wide()) : row(3, R(5, 9), wide(), R(1.6, 2.3), R(-50, 50))),
  four: () => M(rnd() < 0.5 ? row(4, R(5, 8), wide(), R(1.6, 2), R(-25, 25)) : [...row(2, 7, -90, 2), ...row(2, 5.2, -90, 2)]), five: () => M(fan(5, R(5.5, 8.5), -90 - R(35, 65), -90 + R(35, 65))),
  spread3: () => { const k = R(0, 120); return M([0, 120, 240].map(b => at(R(5, 9.5), b + k))); }, spread4: () => { const k = R(20, 70); return M([k, 180 - k, 180 + k, 360 - k].map(b => at(R(5.5, 9.5), b))); },
  pairs: () => { const k = R(20, 80); return [...M(row(2, R(6, 9), k, 1.7, R(-40, 40))), ...M(row(R(0, 1) < 0.5 ? 1 : 2, R(6, 9), 180 + R(20, 160), 1.7, R(-40, 40)))]; },
  mine: () => M([at(R(2.2, 6.5), wide())], 0), mines: () => M([at(R(2, 4.5), wide()), at(R(2, 5), wide())], 0),
  mineFoe: () => [...M([at(R(2, 5), wide())], 0), ...M([at(R(5, 9.5), wide())])], front: () => M([at(R(1.9, 4.5), wide())]),
  gate: () => { const g = R(1.15, 1.7), y = R(3, 8); return M([[-g, y], [g, y]], 2); }, wall: () => M(row(3, R(4, 7), 90 + R(-12, 12), 1.62), 2),
  guard: () => M([at(R(3, 8), 90 + R(-25, 25))], 2), guards: () => M([at(R(5, 9), R(55, 75)), at(R(4, 7), 90), at(R(5, 9), R(105, 125))], 2),
  onePrecious: () => { const d = wide(), r = R(5.5, 9.5); return [...M([at(r, d)]), ...M([at(r - R(1.7, 2.4), d + R(-14, 14))], 2)]; },
  twoPrecious: () => { const d = wide(), r = R(5.5, 9), [a, b, c] = row(3, r, d, R(1.7, 2.3), R(-20, 20)); return [...M([a, c]), ...M([b], 2)]; },
  rim: () => M([at(R(6.5, 10.8), wide()), at(R(6.5, 10.8), wide())], 2),
  clutter: () => M(fan(4, R(5.2, 7.5), 40 + R(0, 15), 140 - R(0, 15)), 2),
};
const okLayout = (list, state) => {
  const discs = state.discs, pegs = puzzle.world(state).pegs;
  return discs.every((d, i) => { const l = Math.hypot(d.x, d.y); return l > 1.75 && l + d.r < 11.9 && !(d.y > 0 && l + d.r > 11.1 && Math.abs(d.x) < 8.4) && !overlaps(discs.slice(i + 1), d, d.r) && pegs.every(p => Math.hypot(p.x - d.x, p.y - d.y) > p.r + d.r + 0.04); });
};
/** For puzzles with something precious: it has to actually be in the way. */
function inTheWay(level, s) {
  const free = { ...level, d: level.d.filter(d => d[2] !== 2) }, f = puzzle.init({ level: free, board });
  const b = best(f, won, { keep: 6, dense: level.g.laps ? 78 : 0 }); if (!b) return false;
  return b.hits.filter(c => !canGo(s, c) || !won(play(s, c))).length > b.hits.length * 0.45 && !won(play(s, b.c));
}

function find(slot, i, w) {
  const target = Math.max(0.2, 0.82 - 0.058 * i - 0.014 * w), stop = Date.now() + secs * 1000;
  let win = null, seen = 0;
  while (Date.now() < stop || (!win && Date.now() < stop + secs * 2000)) {
    const [shape, g, n = 1] = slot, t = slot[3] ?? PLAN[board].twist, made = shape.split('+').flatMap(k => SHAPES[k]()).map(([x, y, o]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100, o]);
    const level = { ...(t && { t }), ...(board === 'disco' && { r: i + 1 }), ...(n > 1 && { n }), d: made, g }, s = puzzle.init({ level, board });
    if (!okLayout(made, s)) continue;
    seen++;
    let sol, e;
    if (n === 1) { const b = best(s, won, { dense: g.laps ? 78 : g.peg || g.calm || t ? 30 : 0 }); if (!b) continue; sol = [b.c]; e = b.e; }
    else {
      const total = s.discs.filter(d => d.o === 1).length, half = Math.ceil(total / 2);
      const one = best(s, q => q.phase === 'aim' && q.discs.filter(d => d.o === 1).length <= total - half && (!g.twenty || q.twenties[0] >= 1 || total > half), { keep: 8 }); if (!one) continue;
      const mid = play(s, one.c), two = best(mid, won); if (!two) continue;
      sol = [one.c, two.c]; e = Math.sqrt(one.e * two.e);
    }
    if (e < 0.1) continue;
    const off = Math.abs(e - target) * (e < target ? 1.5 : 1);
    if (win && off >= win.off) continue;
    if (made.some(d => d[2] === 2) && !inTheWay(level, s)) continue;
    win = { level: { ...level, s: sol.map(c => { const q = shotOf(c); return [q.x, q.y, q.dx, q.dy, q.p]; }) }, off, e };
    if (off < 0.03) break;
  }
  process.stderr.write(`${board} ${i + 1} ${slot[0]} ${JSON.stringify(slot[1])} want ${target.toFixed(2)} got ${win ? win.e.toFixed(2) : 'NOTHING'} from ${seen}\n`);
  return win && { ...win.level, e: Math.round(win.e * 100) / 100 };
}
const out = PLAN[board].slots.map((slot, i) => (only && !only.includes(i + 1) ? null : find(slot, i, ORDER.indexOf(board))));
const file = new URL('../js/puzzles.js', import.meta.url), lines = readFileSync(file, 'utf8').split('\n'), from = lines.indexOf(`  ${board}: [`) + 1;
if (!from) throw new Error(`No ${board} in js/puzzles.js`);
out.forEach((l, i) => { if (l) lines[from + i] = `    ${JSON.stringify(l).replace(/"([a-z]+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\S)/g, ', ')},`; });
writeFileSync(file, lines.join('\n'));
