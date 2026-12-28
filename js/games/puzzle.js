// One puzzle from the tour. It looks like any other game to the match screen, but you're the only one who shoots.
import { crokinole, ringValue, len, RINGS } from './crokinole.js';
import { clone, settle, overlaps, polar, seatDeg, DISC_R } from './common.js';
import { twisted, TWISTS } from './twists.js';

/**
 * A level: { t: twist, r: round (moves the disco pegs), n: shots allowed, d: discs, g: goal, s: a solution, as shots }
 * d: [[x, y, who]] where who is 0 for yours, 1 for theirs and 2 for the precious thing nobody may touch.
 * g: { clear: all of theirs off, twenty: how many of yours in the hole, stay: your last disc still on, worth at least this,
 *      laps: times it has to go round the middle first, peg: your last disc touches a peg, calm: touch nothing at all }
 */
const PRECIOUS = 'gem';
export const discsOf = (level, board) => level.d.map(([x, y, who], i) => ({ id: i + 1, x, y, r: who === 1 && level.t === 'gents' ? 1 : DISC_R, m: who === 1 && level.t === 'gents' ? 2.1 : 1, o: who === 2 ? -1 : who, k: who === 2 ? `${PRECIOUS}-${board}` : 'd' }));

/** What went wrong, or null if it's still possible. Then whether it's finished. */
function judge(s, sim) {
  const { goal } = s.opts, hit = d => sim.struck.has(d.id);
  if (sim.discs.some(d => d.o < 0 && hit(d))) return ['touched'];
  if (goal.calm && sim.struck.size) return ['bumped'];
  if (sim.sunk.some(([id]) => sim.discs.find(d => d.id === id).o === 1)) return ['gift'];
  const last = sim.shooter, on = s.discs.find(d => d.id === last.id);
  const lacks = goal.clear && s.discs.some(d => d.o === 1) ? 'left' : goal.twenty > s.twenties[0] ? 'dry' : goal.stay && !(on && ringValue(on) >= goal.stay) ? (on ? 'wide' : 'gone') : goal.peg && !sim.pegHits.some(([, id]) => id === last.id) ? 'direct' : goal.laps && Math.abs(sim.quarters ?? 0) < goal.laps * 4 ? 'laps' : null;
  return lacks ? [s.left[0] ? null : lacks] : ['', true];
}
export const WHY = {
  bumped: 'You bumped something', gift: 'That was one of THEIRS down the hole', left: 'They’re still sat there', dry: 'Nothing in the hole',
  laps: 'It didn’t go round enough times',
  wide: 'It didn’t stop close enough', gone: 'Yours fell off as well', direct: 'It has to touch a peg',
};

const twist = twisted(crokinole);
export const puzzle = {
  ...crokinole, ...twist, id: 'puzzle', name: 'Puzzle', free: true, tokens: null, puzzle: true,
  init({ level, board, precious = 'the wrong thing', title = '' }) {
    return {
      mode: 'puzzle', opts: { board, twist: level.t ?? null, goal: level.g, precious, title, length: 1 }, first: 0, turn: 0, round: level.r ?? 1, phase: 'aim', nextId: 50,
      discs: discsOf(level, board), left: [level.n ?? 1, 0], twenties: [0, 0], match: [0, 0], bump: null, winner: null, note: null, history: [],
    };
  },
  canPlace: (s, pos) => !overlaps(s.discs, pos, DISC_R),
  resolve(state, sim) {
    const s = clone(state);
    s.gained = [0, 0]; s.note = null;
    for (const [id] of sim.sunk) { const o = sim.discs.find(d => d.id === id).o; if (o >= 0) { s.twenties[o]++; s.gained[o]++; } }
    s.discs = settle(sim).filter(d => len(d) + d.r < RINGS.line);
    s.nextId++; s.left[0]--;
    const [why, done] = judge(s, sim);
    if (done) { s.phase = 'over'; s.winner = 0; s.note = { text: 'Sorted!', kind: 'great', by: 0 }; }
    else if (why) { s.phase = 'over'; s.winner = 1; s.note = { text: why === 'touched' ? `You touched ${s.opts.precious}!` : WHY[why], kind: 'bad', by: 0 }; }
    else if (s.gained[0]) s.note = { text: '20! Keep going', kind: 'great', by: 0 };
    return s;
  },
  hud: s => ({ big: ['', ''], left: [s.left[0], 0], tags: ['', ''], center: `${s.left[0]} shot${s.left[0] === 1 ? '' : 's'}`, under: s.opts.title }),
};

/** The match at the end of each world: ordinary Crokinole, played under that world's house rules. */
const ready = s => {
  delete s.laps; delete s.pops;
  if (twist.twist(s) === 'funnel') s.laps = [0, 0];
  if (Array.isArray(s.opts.twist)) s.pops = [[`${TWISTS[twist.twist(s)].name}!`, '#7ff0ea']];
  return s;
};
export const boss = {
  ...crokinole, ...twist,
  init: (opts, first) => ready(crokinole.init(opts, first)),
  nextRound: s => ready(crokinole.nextRound(s)),
  resolve(s, sim) { const n = crokinole.resolve(s, sim); delete n.pops; return n; },
  hud(s) { const h = crokinole.hud(s); return Array.isArray(s.opts.twist) ? { ...h, under: TWISTS[twist.twist(s)].name } : h; },
  /** In the funnel the computer needs to know about going the long way round. */
  ideas(s) {
    const list = crokinole.ideas(s);
    if (!s.laps) return list;
    const mid = seatDeg(s.turn), out = [];
    for (const a of [-20, 0, 20]) for (const k of [-84, -78, -70, -60, -45, 45, 60, 70, 78, 84]) for (const p of [120, 200, 280, 350, 420]) {
      const pos = polar(RINGS.line, mid + a), to = polar(6, mid + a + 180 + k);
      if (boss.canPlace(s, pos)) out.push({ pos, at: { x: pos.x + to.x, y: pos.y + to.y }, p, s: 0 });
    }
    return s.discs.some(d => d.o !== s.turn) ? list.concat(out) : out;
  },
};
