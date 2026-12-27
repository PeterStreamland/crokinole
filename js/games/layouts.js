// Where the pegs stand on each board. Coordinates are rounded so every phone gets identical numbers, and every
// layout looks the same from both ends so neither player has the better side.
import { polar } from './common.js';

const at = (r, deg, size = 0.2, e = 0.62) => ({ r: size, e, x: Math.round(polar(r, deg).x * 1e4) / 1e4, y: Math.round(polar(r, deg).y * 1e4) / 1e4 });
const ring = (n, r, from, size, e) => Array.from({ length: n }, (_, i) => at(r, from + 360 / n * i, size, e));
/** Adds the same peg at the opposite end of the board. */
const twins = list => list.flatMap(([r, deg, size, e]) => [at(r, deg, size, e), at(r, deg + 180, size, e)]);

const LAYOUTS = {
  classic: () => ring(8, 4, 22.5),
  // The dancers change places between rounds, when the board is empty.
  disco: round => [...ring(4, 3.2, 45 + 30 * (round - 1), 0.24, 0.9), ...ring(8, 6.2, 22.5 - 15 * (round - 1), 0.24, 0.9)],
  // Four solid walls with open fairways between them.
  golf: () => [3.2, 4.5, 5.8, 7.1].flatMap(r => ring(4, r, 45)),
  // Six pint glasses.
  pub: () => ring(6, 4.4, 0, 0.5, 0.5),
  // Pepperoni, thrown on by somebody who doesn't care.
  pizza: () => twins([[2.7, 168, 0.42], [3.6, 58, 0.42], [5.2, 128, 0.42], [6.4, 20, 0.42], [8.8, 0, 0.42]]),
  darts: () => [...ring(8, 4, 22.5), ...ring(8, 8, 0)],
  // A seat down each side, and something floating in the way.
  lavvy: () => twins([[4, -45], [4, -22.5], [4, 0], [4, 22.5], [4, 45], [6.5, 90, 0.34]]),
};
export const LAYOUT_IDS = Object.keys(LAYOUTS);

const made = new Map();
/** Pegs for a game in progress. style: 'bumper' makes them springy. */
export function pegsFor(state, style) {
  const board = LAYOUTS[state?.opts?.board] ? state.opts.board : 'classic', round = board === 'disco' ? ((state.round ?? 1) - 1) % 12 + 1 : 1, key = `${board}:${round}:${style}`;
  if (!made.has(key)) made.set(key, LAYOUTS[board](round).map(p => (style === 'bumper' ? { ...p, r: Math.max(0.36, p.r), e: 1.1, kick: 46 } : { ...p, kick: 0 })));
  return made.get(key);
}
