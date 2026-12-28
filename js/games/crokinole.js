// Classic crokinole plus the three variations that share its shoot-from-the-line format.
import { DISC_R, other, clone, polar, seatDeg, Q, settle, overlaps } from './common.js';
import { pegsFor } from './layouts.js';

export const RINGS = { hole: 0.83, fifteen: 4, ten: 8, line: 12, edge: 13 };

export const len = d => Math.sqrt(d.x * d.x + d.y * d.y);

/** A disc touching a line takes the lower value; touching the outer line is out. */
export function ringValue(d) {
  const far = len(d) + d.r;
  return far < RINGS.fifteen ? 15 : far < RINGS.ten ? 10 : far < RINGS.line ? 5 : 0;
}

function make(cfg) {
  const pegs = s => (cfg.pegs === 'none' ? [] : pegsFor(s, cfg.pegs)), size = s => s.opts.count ?? cfg.count;
  const unlit = s => (cfg.pegs === 'bumper' ? Array(pegs(s).length).fill(-1) : null);
  const hole = { x: 0, y: 0, r: cfg.holeR ?? RINGS.hole, vc: cfg.vc ?? 17, sure: 0 };

  const g = {
    ...cfg,
    board: 'crokinole',
    viewR: 14.3,
    curved: !!(cfg.pull || cfg.spin),
    ringValue,

    init(opts, first) {
      const n = size({ opts });
      return {
        mode: cfg.id, opts, first, turn: first, round: 1, phase: 'aim', nextId: 1,
        discs: [], left: [n, n], twenties: [0, 0], match: [0, 0],
        bump: unlit({ opts, round: 1 }),
        winner: null, note: null, history: [],
      };
    },

    world: s => ({
      friction: cfg.friction ?? 30, bounce: 0.86, pegs: pegs(s), holes: cfg.noHole ? [] : [hole],
      edge: RINGS.edge, rail: 0, railE: 0, pull: cfg.pull ?? 0, horizon: 1.25, curl: 6.5, vmax: 140,
    }),

    placement: s => ({ type: 'arc', r: RINGS.line, center: seatDeg(s.turn), half: 43 }),
    shooter: (s, shot) => ({ id: s.nextId, x: shot.x / Q, y: shot.y / Q, r: DISC_R, m: 1, o: s.turn, k: 'd' }),
    canPlace: (s, pos) => !overlaps(s.discs, pos, DISC_R),

    /** With opposing discs on the board you must hit one; otherwise reach the 15 circle. */
    isValid(s, sim) {
      if (cfg.free) return true;
      const me = s.turn;
      if (s.discs.some(d => d.o !== me)) return sim.discs.some(d => d.o !== me && sim.struck.has(d.id));
      return sim.discs.some(d => (d.id === sim.shooter.id || sim.struck.has(d.id)) &&
        (d.out === 'hole' || (!d.out && len(d) - d.r <= RINGS.fifteen)));
    },

    resolve(state, sim) {
      const s = clone(state);
      const me = s.turn;
      const valid = g.isValid(state, sim);
      let discs = settle(sim);
      s.note = null;
      s.gained = [0, 0];

      if (valid) {
        for (const [id] of sim.sunk) {
          const o = sim.discs.find(d => d.id === id).o;
          s.twenties[o]++; s.gained[o]++;
        }
        if (s.bump) for (const [p, id] of sim.pegHits) s.bump[p] = sim.discs.find(d => d.id === id).o;
        if (s.gained[me]) s.note = { text: s.gained[me] > 1 ? 'Double 20!' : '20!', kind: 'great', by: me };
        else if (s.gained[other(me)]) s.note = { text: 'Gave away a 20', kind: 'bad', by: me };
      } else {
        const missed = state.discs.some(d => d.o !== me);
        discs = discs.filter(d => d.id !== sim.shooter.id && !sim.struck.has(d.id));
        s.note = { text: missed ? 'No contact, disc removed' : 'Missed the 15 circle, disc removed', kind: 'bad', by: me };
      }
      if (s.laps) {   // Coin Funnel: it's how many times you go round that counts, not going in
        const n = valid && sim.shooter.out === 'hole' ? Math.floor(Math.abs(sim.quarters ?? 0) / 4) : 0;
        s.laps[me] += n; s.gained = [0, 0];
        if (valid) s.note = sim.shooter.out === 'ditch' ? { text: 'Straight off the side', kind: 'bad', by: me } : { text: n ? `${n} lap${n > 1 ? 's' : ''}, ${n * 5} points` : 'Didn’t go round once', kind: n > 2 ? 'great' : n ? 'info' : 'bad', by: me };
      }
      s.discs = discs.filter(d => len(d) + d.r < RINGS.line);
      s.nextId++;
      s.left[me]--;
      s.turn = other(me);
      if (s.left[0] + s.left[1] === 0) g.endRound(s);
      return s;
    },

    pass(state) {
      const s = clone(state);
      s.left[s.turn]--;
      s.note = { text: 'Out of time, disc lost', kind: 'bad', by: s.turn };
      s.turn = other(s.turn);
      if (s.left[0] + s.left[1] === 0) g.endRound(s);
      return s;
    },

    /** Points showing on the board right now. */
    points(s) {
      if (cfg.score === 'curl') {
        const near = s.discs.map(d => [len(d), d.o]).sort((a, b) => a[0] - b[0]);
        const out = [0, 0];
        if (near.length) {
          const o = near[0][1];
          for (const [, q] of near) { if (q !== o) break; out[o]++; }
        }
        return out;
      }
      const out = s.laps ? s.laps.map(n => n * 5) : [s.twenties[0] * 20, s.twenties[1] * 20];
      for (const d of s.discs) out[d.o] += ringValue(d);
      if (s.bump) for (const o of s.bump) if (o >= 0) out[o] += 5;
      return out;
    },

    endRound(s) {
      const pts = g.points(s);
      const lead = pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1;
      const award = cfg.score === 'curl' ? pts : lead < 0 ? [1, 1] : lead === 0 ? [2, 0] : [0, 2];
      s.match[0] += award[0]; s.match[1] += award[1];
      s.history.push({ pts, award, winner: lead });
      // One extra round breaks a tie; after that total points decide, and a dead heat is a draw (-1).
      const level = s.match[0] === s.match[1];
      if (s.round < s.opts.length || (level && s.round === s.opts.length)) { s.phase = 'roundEnd'; return; }
      const total = p => s.history.reduce((n, h) => n + h.pts[p], 0);
      const by = level ? total(0) - total(1) : s.match[0] - s.match[1];
      s.phase = 'over';
      s.winner = by === 0 ? -1 : by > 0 ? 0 : 1;
    },

    nextRound(state) {
      const s = clone(state);
      const last = s.history[s.history.length - 1];
      // In Curl the side that scored gives up the last stone; otherwise the start alternates.
      s.first = cfg.score === 'curl' && last.winner >= 0 ? last.winner : other(s.first);
      Object.assign(s, {
        turn: s.first, round: s.round + 1, phase: 'aim', discs: [], note: null,
        left: [size(s), size(s)], twenties: [0, 0],
      });
      s.bump = unlit(s);
      return s;
    },

    hud(s) {
      return {
        big: g.points(s),
        left: s.left,
        tags: cfg.score === 'curl' ? ['', ''] : s.laps ? s.laps.map(n => (n ? `${n} lap${n > 1 ? 's' : ''}` : '')) : s.twenties.map(n => (n ? `20 × ${n}` : '')),
        center: `${s.match[0]} – ${s.match[1]}`,
        under: s.round > s.opts.length ? 'Extra round' : `${cfg.roundName ?? 'Round'} ${s.round} of ${s.opts.length}`,
      };
    },

    /** How good a position looks for player p. Used by the computer player. */
    value(s, p) {
      const pts = g.points(s);
      let v = (pts[p] - pts[other(p)]) * (cfg.score === 'curl' ? 12 : 1);
      for (const d of s.discs) v += (d.o === p ? 1 : -1) * (12 - len(d)) * (cfg.score === 'curl' ? 0.5 : 0.18);
      if (s.phase === 'over') v += s.winner < 0 ? 0 : s.winner === p ? 30 : -30;
      return v;
    },

    /** Shots worth trying: aim points paired with start positions and powers. */
    ideas(s) {
      const me = s.turn;
      const spots = [-40, -28, -16, -6, 0, 6, 16, 28, 40].map(a => polar(RINGS.line, seatDeg(me) + a)).filter(q => g.canPlace(s, q));
      const out = [];
      const foes = s.discs.filter(d => d.o !== me);
      const spins = cfg.spin ? [-1, 0, 1] : [0];
      if (!foes.length || cfg.free) {
        for (const pos of spots) for (const sp of spins) for (const off of [-1.4, 0, 1.4]) for (const p of [250, 285, 320, 355, 390])
          out.push({ pos, at: { x: off * (pos.y / 12), y: -off * (pos.x / 12) }, p, s: sp });
      }
      for (const f of foes) for (const pos of spots) {
        const dx = f.x - pos.x, dy = f.y - pos.y, l = Math.hypot(dx, dy);
        for (const off of [-1.05, -0.65, -0.3, 0, 0.3, 0.65, 1.05]) for (const p of [330, 480, 680])
          out.push({ pos, at: { x: f.x - dy / l * off, y: f.y + dx / l * off }, p, s: 0 });
      }
      return out;
    },
  };
  return g;
}

const each = (list, def, what = 'Discs each') => ({ label: what, def, choices: list.map(n => ({ v: n, t: String(n) })) });
const rounds = (list, def, unit = 'round') => ({
  label: unit === 'end' ? 'Ends' : 'Rounds', def, choices: list.map(n => ({ v: n, t: String(n) })),
});

export const crokinole = make({
  id: 'crokinole', name: 'Crokinole', count: 8, tint: '#e9b872',
  tagline: 'The Canadian classic. Sink the 20, hide behind the pegs, clear them out.',
  length: rounds([1, 2, 4], 2), tokens: each([4, 6, 8, 12], 8),
  help: [
    'Take turns flicking your discs, 8 each unless you change it, from your quarter of the outer line.',
    'If your opponent has a disc on the board, you must hit one. Miss and your disc comes off, along with any of your own that you bumped.',
    'If they have none, your disc (or one it hits) must finish touching or inside the 15 circle.',
    'Drop a disc in the centre hole for 20. Otherwise rings score 15, 10 and 5. A disc on a line takes the lower score, and one touching the outer line is out.',
    'Win a round for 2 points, 1 each for a tie. Most points takes the match. A tie goes to one extra round, then total points.',
  ],
});

export const blackhole = make({
  id: 'blackhole', name: 'Black Hole', count: 8, tint: '#8f6bff', pull: 17, vc: 21, holeR: 0.95,
  tagline: 'The centre pulls. Bend shots around the pegs and don’t feed it their discs.',
  length: rounds([1, 2, 4], 2), tokens: each([4, 6, 8, 12], 8),
  help: [
    'Crokinole scoring and hitting rules, but the centre has gravity.',
    'Every moving disc curves towards the middle, and slow discs bend the most. The guide line shows the curve for your current power.',
    'Anything that stops inside the glowing circle is swallowed for 20 points to its owner, so nudging an opponent’s disc inwards is a gift.',
  ],
});

export const pinball = make({
  id: 'pinball', name: 'Pinball', count: 8, tint: '#ff4f8b', pegs: 'bumper',
  tagline: 'Springy bumpers. Light them in your colour for bonus points.',
  length: rounds([1, 2, 4], 2), tokens: each([4, 6, 8, 12], 8),
  help: [
    'Crokinole scoring and hitting rules, but the pegs are springy bumpers that fire discs away.',
    'A bumper lights up in the colour of the last disc to touch it on a valid shot.',
    'Every bumper in your colour at the end of the round is worth 5 points, so they are always worth stealing back.',
  ],
});

export const curl = make({
  id: 'curl', name: 'Curl', count: 6, tint: '#58c4f0', pegs: 'none', noHole: true, free: true, spin: true,
  friction: 27, score: 'curl', roundName: 'End',
  tagline: 'Curling on a crokinole board. Set guards, bend round them, own the button.',
  length: rounds([2, 4, 6], 2, 'end'), tokens: each([4, 6, 8], 6, 'Stones each'),
  help: [
    'No pegs and no hole, just your stones and a button in the middle.',
    'You never have to hit anything, so you can place guards. Set the spin to bend a stone left or right.',
    'When they’re all thrown, only the side with the closest stone scores: 1 point for each stone nearer than the opponent’s best.',
    'Whoever scores goes first in the next end, which hands the other side the last stone. Ties go to an extra end.',
  ],
});
