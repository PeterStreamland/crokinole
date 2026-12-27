// Knockout: every disc starts on the board, last colour standing wins.
import { DISC_R, other, clone, polar, seatDeg, settle } from './common.js';
import { pegsFor } from './layouts.js';

const len = d => Math.sqrt(d.x * d.x + d.y * d.y);
/** The safe area shrinks as the turns tick by, so nobody can sit back forever. */
const STAGES = [[0, 13], [14, 10.5], [22, 8], [30, 5.5]];
const LIMIT = 40;
const START = {
  3: [[9.6, 0], [10.2, -24], [10.2, 24]],
  6: [[7.2, -18], [7.2, 18], [10.2, -45], [10.2, -15], [10.2, 15], [10.2, 45]],
  9: [[8.4, -52], [8.4, -28], [8.4, 28], [8.4, 52], [10.8, -40], [10.8, -14], [10.8, 14], [10.8, 40], [9.6, 0]],
};
const count = s => (START[s.opts?.count] ? s.opts.count : 6);
/** More discs take longer to clear, so the clock stretches or shrinks with them. */
const turn = (s, n) => Math.round(n * (count(s) + 2) / 8);
export const edgeAt = (s, t = s.turns) => STAGES.reduce((e, [n, r]) => (t >= turn(s, n) ? r : e), 13);
const nextStage = s => STAGES.map(([n]) => turn(s, n)).find(n => n > s.turns);

function deal(s) {
  s.discs = []; s.nextId = 1; s.turns = 0; s.pick = [null, null];
  for (const o of [0, 1]) for (const [r, a] of START[count(s)])
    s.discs.push({ id: s.nextId++, ...polar(r, seatDeg(o) + a), r: DISC_R, m: 1, o, k: 'd' });
}

export const knockout = {
  id: 'knockout', name: 'Knockout', board: 'crokinole', viewR: 14.3, tint: '#ff7a3c',
  tagline: 'Every disc starts in play. Blast theirs into the ditch before they get yours.',
  length: { label: 'First to', def: 1, choices: [{ v: 1, t: '1 win' }, { v: 2, t: '2 wins' }, { v: 3, t: '3 wins' }] },
  tokens: { label: 'Discs each', def: 6, choices: [3, 6, 9].map(n => ({ v: n, t: String(n) })) },
  help: [
    'All the discs start on the board. On your turn, tap any of your discs and flick it from where it lies.',
    'Knock opposing discs into the ditch or the centre hole. The same fate awaits yours if you overshoot.',
    'The board shrinks three times (after 14, 22 and 30 turns with six discs each), and anything left outside the new edge is out.',
    'Last colour standing wins. If the final discs go down together, whoever flicked loses.',
  ],

  init(opts, first) {
    const s = { mode: 'knockout', opts, first, turn: first, round: 1, phase: 'aim', match: [0, 0], winner: null, note: null, history: [] };
    deal(s);
    return s;
  },

  world: s => ({
    friction: 44, bounce: 0.8, pegs: pegsFor(s), holes: [{ x: 0, y: 0, r: 0.83, vc: 17, sure: 0 }],
    edge: edgeAt(s), rail: 0, railE: 0, pull: 0, horizon: 0, curl: 0, vmax: 92,
  }),

  placement: s => ({ type: 'pick', ids: s.discs.filter(d => d.o === s.turn).map(d => d.id) }),
  shooter: (s, shot) => ({ ...(s.discs.find(d => d.id === shot.id && d.o === s.turn) ?? s.discs.find(d => d.o === s.turn)) }),
  canPlace: () => true,

  alive: s => [0, 1].map(o => s.discs.filter(d => d.o === o).length),

  resolve(state, sim) {
    const s = clone(state);
    const me = s.turn;
    const before = this.alive(s);
    s.discs = settle(sim);
    s.pick[me] = sim.shooter.id;
    const now = this.alive(s);
    const got = before[1 - me] - now[1 - me], lost = before[me] - now[me];
    s.note = got > 1 ? { text: `${got} out!`, kind: 'great', by: me }
      : got ? { text: lost ? 'One for one' : 'Knocked out!', kind: lost ? 'info' : 'great', by: me }
      : lost ? { text: 'Own goal!', kind: 'bad', by: me } : null;
    return this.advance(s, me);
  },

  pass(state) {
    const s = clone(state);
    s.note = { text: 'Out of time, turn lost', kind: 'bad', by: s.turn };
    return this.advance(s, s.turn);
  },

  advance(s, me) {
    const bothGone = this.alive(s).every(n => n === 0);
    s.turns++;
    const edge = edgeAt(s);
    if (edge !== edgeAt(s, s.turns - 1)) {
      s.discs = s.discs.filter(d => len(d) <= edge);
      s.note = { text: 'The board shrinks!', kind: 'info', by: me };
    }
    s.turn = other(me);
    const [a, b] = this.alive(s);
    if (a && b && s.turns < turn(s, LIMIT)) return s;
    const w = bothGone ? other(me) : a === b ? -1 : a > b ? 0 : 1;
    if (w >= 0) s.match[w]++;
    s.history.push({ pts: [a, b], award: [+(w === 0), +(w === 1)], winner: w });
    if (w >= 0 && s.match[w] >= s.opts.length) { s.phase = 'over'; s.winner = w; } else s.phase = 'roundEnd';
    return s;
  },

  nextRound(state) {
    const s = clone(state);
    s.first = other(s.first);
    Object.assign(s, { turn: s.first, round: s.round + 1, phase: 'aim', note: null });
    deal(s);
    return s;
  },

  hud(s) {
    const n = nextStage(s);
    return {
      big: this.alive(s), left: null, tags: ['', ''],
      center: s.opts.length > 1 ? `${s.match[0]} – ${s.match[1]}` : 'Discs left',
      under: n ? `Shrinks in ${n - s.turns}` : `${turn(s, LIMIT) - s.turns} turns left`,
    };
  },

  value(s, p) {
    const n = this.alive(s);
    const edge = edgeAt(s, s.turns + 1);
    let v = (n[p] - n[1 - p]) * 10;
    for (const d of s.discs) v += (d.o === p ? 1 : -1) * Math.min(3, edge - len(d)) * 0.5;
    if (s.phase !== 'aim') v += this.lastWinner(s) === p ? 60 : -60;
    return v;
  },
  lastWinner: s => s.history[s.history.length - 1]?.winner,

  ideas(s) {
    const out = [];
    const foes = s.discs.filter(d => d.o !== s.turn);
    for (const m of s.discs.filter(d => d.o === s.turn)) for (const f of foes) {
      const dx = f.x - m.x, dy = f.y - m.y, l = Math.hypot(dx, dy);
      for (const off of [-0.9, -0.5, -0.2, 0, 0.2, 0.5, 0.9]) for (const p of [420, 600, 800])
        out.push({ pos: m, id: m.id, at: { x: f.x - dy / l * off, y: f.y + dx / l * off }, p, s: 0 });
    }
    return out;
  },
};
