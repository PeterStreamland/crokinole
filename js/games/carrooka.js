// Carrooka: snooker and carrom on a round board that spins to give you your angle.
// "Spinning" is purely a change of view, so nothing here needs to know about it.
import { DISC_R, other, clone, polar, seatDeg, Q, settle, overlaps } from './common.js';

export const BOARD = { rail: 13.4, breakR: 10.6, spotR: 7.9, pocketR: 1.08, strikerR: 0.95 };
const STRIKER = 0;
export const COLOURS = ['yellow', 'green', 'brown', 'blue', 'pink', 'black'];
const WORTH = { red: 1, yellow: 2, green: 3, brown: 4, blue: 5, pink: 6, black: 7 };
const spotOf = k => polar(BOARD.spotR, 60 * [1, 2, 3, 5, 0, 4][COLOURS.indexOf(k)]);

const holes = Array.from({ length: 6 }, (_, i) => ({ ...polar(BOARD.rail - 0.95, 60 * i), r: BOARD.pocketR, vc: 80, sure: 0.62 }));

function triangle(rows) {
  const g = DISC_R * 2 + 0.03, h = g * Math.sqrt(3) / 2, out = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j <= i; j++)
    out.push({ x: (j - i / 2) * g, y: (i - (rows - 1) * 2 / 3) * h });
  return out;
}

const shared = {
  board: 'carrooka', viewR: 14.3, spins: true,
  world: () => ({
    friction: 22, bounce: 0.9, pegs: [], holes, edge: 0, rail: BOARD.rail, railE: 0.74,
    pull: 0, horizon: 0, curl: 0, vmax: 150,
  }),
  striker: s => s.discs.find(d => d.id === STRIKER),
  placement(s) {
    const st = this.striker(s);
    return st ? { type: 'fixed', id: STRIKER } : { type: 'arc', r: BOARD.breakR, center: seatDeg(s.turn), half: 24 };
  },
  shooter(s, shot) {
    const st = this.striker(s);
    return st ? { ...st } : { id: STRIKER, x: shot.x / Q, y: shot.y / Q, r: BOARD.strikerR, m: 1.7, o: -1, k: 'striker' };
  },
  canPlace: (s, pos) => !overlaps(s.discs, pos, BOARD.strikerR),

  /** A foul hands over the table with one spare shot, as in the maker's rules: no penalty points. */
  handOver(s, foul) {
    if (foul) { s.turn = other(s.turn); s.shots = 2; } else if (s.shots > 1) s.shots = 1;
    else { s.turn = other(s.turn); s.shots = 1; }
  },
  pass(state) {
    const s = clone(state);
    s.note = { text: 'Out of time, extra shot to opponent', kind: 'bad', by: s.turn };
    this.handOver(s, true);
    if ('colour' in s) s.colour = false;
    return s;
  },
  nextRound: s => s,

  /** Ghost-disc pots for every legal target into every pocket, plus some plain hits. */
  ideas(s) {
    const st = this.striker(s);
    const from = st ? [st] : [-20, -8, 0, 8, 20].map(a => polar(BOARD.breakR, seatDeg(s.turn) + a)).filter(q => this.canPlace(s, q));
    const targets = s.discs.filter(d => d.id !== STRIKER && this.legal(s, d));
    const out = [];
    for (const pos of from) for (const t of targets) {
      for (const h of holes) {
        const hx = h.x - t.x, hy = h.y - t.y, hl = Math.hypot(hx, hy);
        const R = t.r + BOARD.strikerR;
        const at = { x: t.x - hx / hl * R, y: t.y - hy / hl * R };
        const ax = at.x - pos.x, ay = at.y - pos.y, al = Math.hypot(ax, ay) || 1;
        const cut = (ax * hx + ay * hy) / (al * hl);
        if (cut < 0.2) continue;
        const p = 260 + 14 * (al + hl) + 160 * (1 - cut);
        for (const q of [p, p * 1.3]) out.push({ pos, at, p: Math.min(950, q), s: 0, likely: cut * 2 - hl / 12 });
      }
      for (const p of [330, 600]) out.push({ pos, at: t, p, s: 0, likely: 0 });
    }
    // Snookered: look for a way in off the rail.
    for (const pos of from) for (let a = 0; a < 360; a += 7.5) out.push({ pos, at: { x: pos.x + polar(1, a).x, y: pos.y + polar(1, a).y }, p: 620, s: 0, likely: -1 });
    return out.sort((a, b) => b.likely - a.likely);
  },
};

const FOUL = { striker: 'Striker potted', none: 'Hit nothing', wrong: 'Wrong disc first', pot: 'Potted the wrong disc' };

export const carrooka = {
  ...shared,
  id: 'carrooka', name: 'Carrooka', tint: '#35b36b',
  tagline: 'Snooker meets carrom. Pot a red, then a colour, and spin the board for your angle.',
  length: { label: 'Reds', def: 6, choices: [{ v: 3, t: '3' }, { v: 6, t: '6' }, { v: 10, t: '10' }, { v: 15, t: '15' }] },
  help: [
    'Flick the striker to pot discs into the six pockets. After the break you always shoot from where the striker stopped.',
    'Pot a red (1 point), then a colour (yellow 2, green 3, brown 4, blue 5, pink 6, black 7). Keep alternating until you miss.',
    'Colours return to their spots while reds remain. After the last red, clear the colours in order from yellow to black.',
    'Potting the striker, hitting nothing, or hitting or potting the wrong disc is a foul. Your opponent gets an extra shot.',
    'Drag the wooden rim to spin the board. Highest score when the black goes down wins.',
  ],

  init(opts, first) {
    const rows = { 3: 2, 6: 3, 10: 4, 15: 5 }[opts.length] ?? 3;
    let id = 1;
    const discs = triangle(rows).map(p => ({ id: id++, ...p, r: DISC_R, m: 1, o: -1, k: 'red' }));
    for (const k of COLOURS) discs.push({ id: id++, ...spotOf(k), r: DISC_R, m: 1, o: -1, k });
    return { mode: 'carrooka', opts, first, turn: first, round: 1, phase: 'aim', discs, score: [0, 0], run: 0, colour: false, shots: 1, winner: null, note: null, history: [] };
  },

  reds: s => s.discs.filter(d => d.k === 'red').length,
  lowest: s => COLOURS.find(k => s.discs.some(d => d.k === k)),
  /** What must be hit first: 'red', 'colour' (any), or a specific colour in the clearance. */
  target(s) { return s.colour ? 'colour' : this.reds(s) ? 'red' : this.lowest(s); },
  legal(s, d) {
    const t = this.target(s);
    return t === 'colour' ? d.k !== 'red' : d.k === t;
  },

  respot(s, k, id) {
    const c = spotOf(k);
    // Own spot first, then step along the line through the centre until there is room.
    for (let i = 0; i < 60; i++) {
      const f = 1 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.04;
      const pos = { x: c.x * f, y: c.y * f };
      if (f > 1.45 || overlaps(s.discs, pos, DISC_R)) continue;
      s.discs.push({ id, ...pos, r: DISC_R, m: 1, o: -1, k });
      return;
    }
    s.discs.push({ id, x: c.x, y: c.y, r: DISC_R, m: 1, o: -1, k });
  },

  resolve(state, sim) {
    const s = clone(state);
    const me = s.turn;
    const kind = id => sim.discs.find(d => d.id === id).k;
    const first = sim.first === null ? null : kind(sim.first);
    const potted = sim.sunk.map(([id]) => ({ id, k: kind(id) }));
    const balls = potted.filter(b => b.k !== 'striker');
    const want = this.target(state);
    const onColour = want === 'colour';
    const allowed = onColour ? first : want;

    let foul = null;
    if (potted.some(b => b.k === 'striker')) foul = FOUL.striker;
    else if (first === null) foul = FOUL.none;
    else if (onColour ? first === 'red' : first !== want) foul = FOUL.wrong;
    else if (balls.some(b => b.k !== allowed)) foul = FOUL.pot;

    s.discs = settle(sim);
    const redsLeft = this.reds(s);
    const clearing = !onColour && want !== 'red';
    let won = 0;
    for (const b of balls) {
      if (!foul) won += WORTH[b.k];
      if (b.k !== 'red' && (foul || !clearing)) this.respot(s, b.k, b.id);
    }
    s.note = null;
    if (foul) {
      s.note = { text: `${foul}, extra shot to opponent`, kind: 'bad', by: me };
      s.run = 0; s.colour = false;
      this.handOver(s, true);
    } else if (won) {
      s.score[me] += won; s.run += won;
      s.colour = want === 'red';
      s.note = { text: s.run > won ? `+${won}  Break ${s.run}` : `+${won}`, kind: 'great', by: me };
    } else {
      s.run = 0; s.colour = false;
      this.handOver(s, false);
    }

    const cols = COLOURS.filter(k => s.discs.some(d => d.k === k));
    if (!cols.length) {
      if (s.score[0] === s.score[1]) {
        this.respot(s, 'black', 90);
        s.turn = other(me); s.shots = 1; s.run = 0; s.colour = false;
        s.note = { text: 'All square! Next black wins', kind: 'info', by: me };
      } else this.finish(s);
    } else {
      const left = redsLeft * 8 + (s.colour ? 7 : 0) + cols.reduce((n, k) => n + WORTH[k], 0);
      if (Math.abs(s.score[0] - s.score[1]) > left) this.finish(s);
    }
    return s;
  },

  finish(s) {
    s.phase = 'over';
    s.winner = s.score[0] > s.score[1] ? 0 : 1;
    s.history.push({ pts: s.score.slice(), award: [0, 0], winner: s.winner });
  },

  hud(s) {
    const t = this.target(s);
    return {
      big: s.score, left: null, tags: [0, 1].map(p => (s.turn === p && s.run ? `Break ${s.run}` : '')),
      center: { on: t }, under: s.shots > 1 ? 'Extra shot' : t === 'colour' ? 'Any colour' : `On ${t}`,
    };
  },

  value(s, p) {
    let v = s.score[p] - s.score[1 - p];
    v += s.turn === p ? 3 + (s.shots - 1) * 2 : -(3 + (s.shots - 1) * 3);
    if (s.phase === 'over') v += s.winner === p ? 60 : -60;
    return v;
  },
};

export const pool8 = {
  ...shared,
  id: 'pool8', name: 'Carrooka 8', tint: '#2f7fe0',
  tagline: '8-ball on the spinning board. Clear your set, then drop the black.',
  length: { label: 'First to', def: 1, choices: [{ v: 1, t: '1 rack' }, { v: 2, t: '2 racks' }, { v: 3, t: '3 racks' }] },
  tokens: { label: 'Discs each', def: 7, choices: [3, 4, 7].map(n => ({ v: n, t: String(n) })) },
  help: [
    'Solids, stripes and the black, seven of each unless you change it. The first disc you pot decides your set.',
    'Hit one of your own discs first. Pot one and you shoot again from where the striker stopped.',
    'Potting the striker, hitting nothing or hitting the wrong disc first is a foul. Your opponent gets an extra shot.',
    'Clear your set, then pot the black to win the rack. Pot it early, or on a foul, and you lose the rack.',
    'Drag the wooden rim to spin the board and line up your angle.',
  ],

  rack(s) {
    // Smaller sets are a four-row rack with corners missing. The black is always in the middle.
    const kinds = { 3: [0, 'a', 'b', 'b', '8', 'a', 0, 'a', 'b', 0], 4: [0, 'a', 'b', 'b', '8', 'a', 'a', 'b', 'a', 'b'] }[s.opts.count] ?? ['a', 'b', 'a', 'a', '8', 'b', 'b', 'a', 'b', 'a', 'a', 'b', 'b', 'a', 'b'];
    let a = 1, b = 9;
    const spots = triangle(kinds.length > 10 ? 5 : 4).filter((_, i) => kinds[i]), mix = kinds.filter(Boolean);
    s.discs = spots.map((p, i) => {
      const k = mix[i];
      return { id: k === 'a' ? a++ : k === 'b' ? b++ : 8, ...p, r: DISC_R, m: 1, o: -1, k };
    });
    s.sets = [null, null]; s.shots = 1; s.broke = false;
  },
  init(opts, first) {
    const s = { mode: 'pool8', opts, first, turn: first, round: 1, phase: 'aim', match: [0, 0], winner: null, note: null, history: [] };
    this.rack(s);
    return s;
  },
  leftOf: (s, k) => s.discs.filter(d => d.k === k).length,
  target(s) {
    const k = s.sets[s.turn];
    return k === null ? 'open' : this.leftOf(s, k) ? k : '8';
  },
  legal(s, d) {
    const t = this.target(s);
    return t === 'open' ? d.k !== '8' : d.k === t;
  },

  resolve(state, sim) {
    const s = clone(state);
    const me = s.turn;
    const kind = id => sim.discs.find(d => d.id === id).k;
    const first = sim.first === null ? null : kind(sim.first);
    const potted = sim.sunk.map(([id]) => kind(id));
    const want = this.target(state);

    let foul = null;
    if (potted.includes('striker')) foul = FOUL.striker;
    else if (first === null) foul = FOUL.none;
    // The black sits inside the pack, so the opening break can't be faulted for what it meets.
    else if (state.broke && (want === 'open' ? first === '8' : first !== want)) foul = FOUL.wrong;

    s.discs = settle(sim);
    s.broke = true;
    s.note = null;
    if (potted.includes('8')) {
      if (!state.broke) {
        // Black off the break is bad luck, not a loss: it goes back in the middle.
        let y = 0;
        while (overlaps(s.discs, { x: 0, y }, DISC_R)) y += 0.2;
        s.discs.push({ id: 8, x: 0, y, r: DISC_R, m: 1, o: -1, k: '8' });
      } else {
        const won = want === '8' && !foul;
        const w = won ? me : other(me);
        s.match[w]++;
        s.history.push({ pts: s.match.slice(), award: [+(w === 0), +(w === 1)], winner: w });
        s.note = { text: won ? 'Black down!' : 'Black potted early', kind: won ? 'great' : 'bad', by: me };
        s.phase = s.match[w] >= s.opts.length ? 'over' : 'roundEnd';
        if (s.phase === 'over') s.winner = w;
        return s;
      }
    }
    const balls = potted.filter(k => k === 'a' || k === 'b');
    if (!foul && want === 'open' && balls.length) {
      s.sets[me] = balls[0]; s.sets[1 - me] = balls[0] === 'a' ? 'b' : 'a';
      s.note = { text: `You’re on ${balls[0] === 'a' ? 'solids' : 'stripes'}`, kind: 'info', by: me };
    }
    if (foul) {
      s.note = { text: `${foul}, extra shot to opponent`, kind: 'bad', by: me };
      this.handOver(s, true);
    } else if (!balls.includes(s.sets[me])) this.handOver(s, false);
    else s.note ??= { text: 'Potted!', kind: 'great', by: me };
    return s;
  },

  nextRound(state) {
    const s = clone(state);
    s.first = other(s.first);
    Object.assign(s, { turn: s.first, round: s.round + 1, phase: 'aim', note: null });
    this.rack(s);
    return s;
  },

  hud(s) {
    const t = this.target(s);
    const left = s.sets.map(k => (k ? this.leftOf(s, k) : s.opts.count ?? 7));
    return {
      big: left, left: null, tags: s.sets.map(k => (k === 'a' ? 'Solids' : k === 'b' ? 'Stripes' : 'Open')),
      center: { on: t }, under: s.shots > 1 ? 'Extra shot' : s.opts.length > 1 ? `Racks ${s.match[0]} – ${s.match[1]}` : { open: 'Open table', a: 'On solids', b: 'On stripes', 8: 'On the black' }[t],
    };
  },

  value(s, p) {
    const k = s.sets[p];
    let v = k ? (this.leftOf(s, k === 'a' ? 'b' : 'a') - this.leftOf(s, k)) * 2 : 0;
    v += s.turn === p ? 3 + (s.shots - 1) * 2 : -(3 + (s.shots - 1) * 3);
    if (s.phase !== 'aim') v += s.history[s.history.length - 1].winner === p ? 60 : -60;
    return v;
  },
};
