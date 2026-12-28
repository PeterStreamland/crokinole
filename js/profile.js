// Player profile, stats and unlocks. Stored on this phone only.
import { DISCS, BOARDS } from './skins.js';
import { DISGUISES, DEATHS } from './silly.js';
import { CARDS } from './games/cards.js';

const KEY = 'crokinole-club';
const NAMES = ['Ace', 'Flick', 'Maple', 'Biscuit', 'Hopper', 'Peg', 'Dash', 'Moose'];

const fresh = () => ({
  name: NAMES[Math.floor(Math.random() * NAMES.length)], disc: 'ryan', board: 'maple', counts: {}, wear: 'none', die: 'keel', wear2: 'none', die2: 'drama',
  sound: true, buzz: true, faces: true, gob: true, guide: 'normal', game: 'crokinole', level: 'medium', stats: {}, seen: [], run: null, build: [], seats: 'side', tale: null,
});

export const profile = (() => {
  try {
    const p = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    if (!['normal', 'long', 'off'].includes(p.guide)) p.guide = 'normal';   // saved by an older version
    return p;
  } catch { return fresh(); }
})();

export function save() { try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* private mode */ } }

export const statValue = k => {
  if (k === 'modes') return Object.keys(profile.stats).filter(s => s.startsWith('play_')).length;
  return profile.stats[k] ?? 0;
};
export const unlocked = item => !item.need || statValue(item.need.stat) >= item.need.n || statValue(`boss_${item.id}`) > 0;   // beating a world gets you its board

export function bump(k, n = 1) { profile.stats[k] = (profile.stats[k] ?? 0) + n; }

/** Items earned since the last call, so the result screen can show them once. */
export function newUnlocks() {
  const kinds = [['character', DISCS], ['board', BOARDS], ['disguise', DISGUISES], ['death', DEATHS], ['card', CARDS]];
  const got = kinds.flatMap(([kind, all]) => all.filter(i => i.need && unlocked(i) && !profile.seen.includes(i.id)).map(i => ({ kind, id: i.id, name: i.name })));
  profile.seen.push(...got.map(i => i.id));
  save();
  return got;
}
