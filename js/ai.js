// Computer player: tries many shots in the real physics, keeps the most promising,
// then checks how forgiving each one is before committing with a human-sized error.
import { makeShot, setup } from './games/common.js';

export const LEVELS = {
  easy: { name: 'Easy', tries: 70, keep: 3, repeat: 1, aim: 3.2, power: 85 },
  medium: { name: 'Medium', tries: 220, keep: 5, repeat: 3, aim: 1.5, power: 42 },
  hard: { name: 'Hard', tries: 520, keep: 9, repeat: 6, aim: 0.75, power: 24 },
};

const gauss = rnd => Math.sqrt(-2 * Math.log(1 - rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());

const toShot = (i, dA = 0, dP = 0) =>
  makeShot(i.pos, Math.atan2(i.at.y - i.pos.y, i.at.x - i.pos.x) + dA * Math.PI / 180, i.p + dP, { s: i.s ?? 0, id: i.id ?? -1 });

/** Generator so the page can spread the thinking across frames. Returns a shot. */
export function* think(g, state, levelId, rnd = Math.random) {
  const L = { ...LEVELS[levelId] }, off = g.daze?.(state) ?? 1;
  L.aim *= off; L.power *= off;
  const me = state.turn;
  const score = shot => g.value(g.resolve(state, setup(g, state, shot).run()), me);

  let ideas = g.ideas(state);
  if (ideas.length > L.tries) {
    // Sorted lists keep their best half; the rest is sampled so variety survives.
    const head = 'likely' in ideas[0] ? ideas.splice(0, L.tries >> 1) : [];
    for (let i = ideas.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ideas[i], ideas[j]] = [ideas[j], ideas[i]]; }
    ideas = head.concat(ideas.slice(0, L.tries - head.length));
  }
  const ranked = [];
  for (const i of ideas) { ranked.push({ i, v: score(toShot(i)) }); yield; }
  ranked.sort((a, b) => b.v - a.v);

  let best = ranked[0], bestV = -Infinity;
  for (const c of ranked.slice(0, L.keep)) {
    let sum = c.v;
    for (let k = 0; k < L.repeat; k++) { sum += score(toShot(c.i, gauss(rnd) * L.aim, gauss(rnd) * L.power)); yield; }
    if (sum > bestV) { bestV = sum; best = c; }
  }
  return toShot(best.i, gauss(rnd) * L.aim, gauss(rnd) * L.power);
}

export function thinkNow(g, state, level, rnd) {
  const it = think(g, state, level, rnd);
  for (;;) { const r = it.next(); if (r.done) return r.value; }
}
