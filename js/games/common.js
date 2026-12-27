import { Sim } from '../physics.js';

export const DISC_R = 0.75;
export const other = p => 1 - p;
export const clone = o => JSON.parse(JSON.stringify(o));
export const rad = d => d * Math.PI / 180;
export const polar = (r, deg) => ({ x: r * Math.cos(rad(deg)), y: r * Math.sin(rad(deg)) });

/** Player 0 sits at the bottom of the board (+y), player 1 at the top. */
export const seatDeg = p => (p === 0 ? 90 : -90);

/** Slider travel (0..1000) to launch speed. Gentle at the low end where touch shots live. */
export const speedOf = (p, max = 160) => {
  const q = p / 1000;
  return 10 + (max - 10) * (0.3 * q + 0.7 * q * q);
};

/** The slider position that gives a launch speed: speedOf backwards. */
export const powerFor = (v, max = 160) => Math.max(0, Math.min(1000, (Math.sqrt(0.09 + 2.8 * Math.max(0, v - 10) / (max - 10)) - 0.3) / 1.4 * 1000));

/** Positions and directions travel as integers so both phones start from identical numbers. */
export const Q = 10000;
export const makeShot = (pos, angle, power, extra = {}) => ({
  x: Math.round(pos.x * Q), y: Math.round(pos.y * Q),
  dx: Math.round(Math.cos(angle) * 1e6), dy: Math.round(Math.sin(angle) * 1e6),
  p: Math.max(0, Math.min(1000, Math.round(power))),
  s: 0, id: -1, ...extra,
});

/** Builds the simulation for a shot. `g.shooter` says which disc is being flicked. */
export function setup(g, state, shot, speed) {
  const w = g.world(state);
  const sh = g.shooter(state, shot);
  const discs = state.discs.filter(d => d.id !== sh.id);
  discs.push(sh);
  const sim = new Sim(discs, w);
  sim.launch(sh.id, shot.dx, shot.dy, speed ?? speedOf(shot.p, w.vmax), g.spin || g.bends?.(state) ? shot.s : 0);
  g.extras?.(sim, state);
  return sim;
}

/** Copies resting discs out of a finished sim into plain saved state. */
export const settle = sim => sim.live.map(({ id, x, y, r, m, o, k }) => ({ id, x, y, r, m, o, k }));

export function overlaps(discs, pos, r, skip) {
  return discs.some(d => d.id !== skip && (d.x - pos.x) ** 2 + (d.y - pos.y) ** 2 < (d.r + r) ** 2 - 1e-6);
}
