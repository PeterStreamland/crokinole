// House rules for the puzzle worlds: small changes to the physics, shared by a world's puzzles and its boss.
import { pegsFor } from './layouts.js';

const bothEnds = list => list.flatMap(p => [p, { ...p, x: -p.x, y: -p.y }]);
const CUSTARD = bothEnds([{ x: 4.6, y: 4.4, r: 2.3, k: 2.8 }, { x: -5.6, y: 6.2, r: 1.7, k: 2.8 }]);

const GREASE = bothEnds([{ x: 0.8, y: 8, r: 2, k: 0.12 }, { x: -6.6, y: 1.6, r: 2.2, k: 0.12 }]);

export const TWISTS = {
  ice: { name: 'Black Ice', text: 'It’s frozen solid. Everything slides for bloody miles, so go gently.', world: w => ({ ...w, friction: 15, vmax: 105 }) },
  wind: { name: 'Stiff Breeze', text: 'The wind blows everything sideways. Aim into it and swear.', world: w => ({ ...w, wind: { x: 7, y: 0 } }) },
  custard: { name: 'Custard Spill', text: 'The puddles are custard. Discs go in fast and come out thinking about their lives.', world: w => ({ ...w, patches: CUSTARD }) },
  grease: { name: 'Grease Slicks', text: 'The shiny bits are pure grease. Discs hit them and sod off into the distance.', world: w => ({ ...w, patches: GREASE }) },
  // One of those charity coin funnels: no pegs, hardly any friction, and everything circles the drain.
  funnel: { name: 'The Coin Funnel', text: 'It’s one of those charity coin spinners. Nothing goes straight, nothing stops, and everything ends up down the hole.', world: w => ({ ...w, pegs: [], friction: 7, pull: 230, horizon: 0.9, laps: true, vmax: 110, holes: [{ ...w.holes[0], r: 0.95, sure: 0.98 }] }) },
  bumpers: { name: 'Bouncy Pegs', text: 'The pegs fire discs away. Hard. Use them, or cry about them.', world: (w, s) => ({ ...w, pegs: pegsFor(s, 'bumper') }) },
  gents: { name: 'Fat Gents', text: 'Their discs are old, rich and extremely heavy. They don’t like being moved.' },
  bombs: { name: 'Exploding Discs', text: 'Touch any disc and it goes off, taking the neighbours with it.', world: w => ({ ...w, blast: { reach: 4.2, kick: 58 } }) },
  flush: { name: 'It’s Flushing', text: 'Everything gets sucked towards the hole. Moving discs bend, and near misses go down.', world: w => ({ ...w, pull: 14, horizon: 1.25, holes: [{ ...w.holes[0], r: 0.95, vc: 21 }] }) },
};
export const GENT = { r: 1, m: 2.1 };

/** Wraps a Crokinole-like game so that it obeys state.opts.twist. */
export function twisted(g) {
  const on = s => (Array.isArray(s.opts.twist) ? s.opts.twist[(s.round - 1) % s.opts.twist.length] : s.opts.twist);
  return {
    twist: on,
    world(s) { const w = g.world(s), t = TWISTS[on(s)]; return t?.world ? t.world(w, s) : w; },
    shooter(s, shot) { const d = g.shooter(s, shot); return on(s) === 'gents' && d.o === 1 ? { ...d, ...GENT } : d; },
    extras(sim, s) { if (on(s) === 'bombs') for (const d of sim.discs) if (d !== sim.shooter && d.o >= 0) d.bomb = 2; },
    curvedIn: s => ['wind', 'custard', 'grease', 'flush', 'funnel'].includes(on(s)),
  };
}
