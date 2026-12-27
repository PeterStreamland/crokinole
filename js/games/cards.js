// Dodgy Deck: crokinole with a hand of cards that bend the rules, and the perks and cheats used by the tournament.
//
// Everything a card changes lives in the match state, and every bit of luck comes from state.rng, so both phones
// always agree. Nothing here ever adds chance to where a disc goes: cards change the disc or the board, not the aim.
import { DISC_R, other, clone, polar, seatDeg, Q, settle, overlaps, powerFor, speedOf } from './common.js';
import { pegsFor } from './layouts.js';
import { RINGS, ringValue, len } from './crokinole.js';
import { Sim } from '../physics.js';

const foes = (s, me = s.turn) => s.discs.filter(d => d.o === other(me));
const own = (s, me = s.turn) => s.discs.filter(d => d.o === me);
const most = (s, list) => list.map(d => [value(s, d), d]).sort((a, b) => b[0] - a[0])[0]?.[1];
const noFoes = s => (foes(s).length ? null : 'They’ve got nothing on the board.');
const cup = (n, text) => ({ stat: 'cup_beat', n, text });

/**
 * type: shot (your disc, this go), sabotage (them), board (everybody), rules (the scoring).
 * play(s, me, at) changes the state. lasts: how many shots a board card stays for. aim: what has to be tapped first,
 * 'spot' or 'foe'. stop(s, me): why it can't be played right now. want(s, me): how keen the computer is, 0 to 1.
 */
export const CARDS = [
  // Your disc, this shot.
  { id: 'unit', type: 'shot', name: 'Absolute Unit', text: 'A massive, heavy disc. Flattens everything. Too fat for the hole.', want: s => (foes(s).length ? 0.7 : 0.1) },
  { id: 'greased', type: 'shot', name: 'Greased Up', text: 'Karl’s buttered it. Slides more than twice as far, so go easy.', want: () => 0.3 },
  { id: 'sticky', type: 'shot', name: 'Sticky One', text: 'Ryan’s been holding it. Stops dead on the first thing it touches.', want: s => (foes(s).length ? 0.55 : 0.1) },
  { id: 'triplets', type: 'shot', name: 'Three’s a Crowd', text: 'Fires three small discs in a fan. All three are yours to keep.', want: () => 0.8 },
  { id: 'bomb', type: 'shot', name: 'Shaken-Up Lager', text: 'Explodes on the first thing it hits. Everybody nearby gets wet.', want: s => (foes(s).length > 1 ? 0.9 : 0.2) },
  { id: 'dead', type: 'shot', name: 'Dead and Loving It', text: 'Your disc is a ghost. It floats straight through the pegs.', want: () => 0.4 },
  { id: 'bender', type: 'shot', name: 'On a Bender', text: 'Can’t walk in a straight line. Bends left or right, you choose.', want: () => 0.25 },
  { id: 'vindaloo', type: 'shot', name: 'Vindaloo Rocket', text: 'Goes off like the morning after. Way more power, and heavier.', want: s => (foes(s).length ? 0.5 : 0) },
  { id: 'clingy', type: 'shot', name: 'Clingy Ex', text: 'Drifts towards their nearest disc. It just wants to TALK.', want: s => (foes(s).length ? 0.7 : 0) },
  { id: 'chilly', type: 'shot', name: 'Chilly Willy', text: 'It’s cold out and there’s been shrinkage. Tiny disc, fits through any gap.', want: () => 0.4 },
  { id: 'duff', type: 'shot', name: 'Up the Duff', text: 'Goes into labour on impact. Two baby discs pop out.', want: s => (foes(s).length ? 0.75 : 0) },
  { id: 'again', type: 'shot', name: 'Didn’t Count', text: 'If you foul this shot, it never happened. Take it again.', want: () => 0.6 },
  { id: 'double', type: 'shot', name: 'Double or Bugger All', text: 'Whatever this disc lands on is paid twice. Foul and you lose 20.', want: s => (foes(s).length ? 0.1 : 0.5) },
  { id: 'greedy', type: 'shot', name: 'Greedy Bastard', text: 'This shot’s free, then you go again.', want: () => 0.9 },
  { id: 'scrap', type: 'shot', name: 'Scrap Value', text: '10 points for each of their discs you knock off this shot.', want: s => (foes(s).length ? 0.65 : 0) },
  { id: 'fetish', type: 'shot', name: 'Peg Fetish', text: '5 points for every different peg you hit this shot. No judgement.', need: cup(2, 'Win 2 tournament matches'), want: () => 0.3 },
  { id: 'exempt', type: 'shot', name: 'No Comment', text: 'You don’t have to hit anything this shot. Your solicitor’s sorted it.', want: s => (foes(s).length ? 0.5 : 0) },

  // Them.
  { id: 'glasses', type: 'sabotage', name: 'Wrong Glasses', text: 'Their next shot is blurry and they get no aiming line.', curse: true, want: () => 0.6 },
  { id: 'pints', type: 'sabotage', name: 'Nine Pints Deep', text: 'The board sways about while they line up their next shot.', curse: true, want: () => 0.6 },
  { id: 'cuffs', type: 'sabotage', name: 'You’re Nicked', text: 'Handcuffed. Their next shot has to come from the middle of the line.', curse: true, want: () => 0.55 },
  { id: 'noodle', type: 'sabotage', name: 'Noodle Arm', text: 'Their next shot has less than half the power.', curse: true, want: () => 0.5 },
  { id: 'yoink', type: 'sabotage', rare: true, name: 'Yoink', text: 'Pick one of their discs. It’s yours now. Finders keepers.', aim: 'foe', stop: noFoes, want: s => (foes(s).length ? 0.95 : 0), play(s, me, at) { const d = s.discs.find(q => q.id === at.id); if (d) d.o = me; } },
  { id: 'taxi', type: 'sabotage', name: 'Taxi for One', text: 'Pick one of their discs. It’s going home. It’s had enough.', aim: 'foe', stop: noFoes, want: s => (foes(s).length ? 0.9 : 0), play(s, me, at) { s.discs = s.discs.filter(q => q.id !== at.id); } },
  { id: 'hungry', type: 'sabotage', rare: true, name: 'Karl’s Peckish', text: 'Karl eats one of the discs they haven’t played yet.', stop: (s, me) => (s.left[other(me)] > 0 ? null : 'They’ve no discs left to eat.'), want: (s, me) => (s.left[other(me)] > 0 ? 0.9 : 0), play(s, me) { s.left[other(me)]--; s.pops.push(['CRUNCH!', '#ffb267']); } },
  { id: 'fivefinger', type: 'sabotage', name: 'Five-Finger Discount', text: 'Nick a random card out of their hand.', stop: (s, me) => (s.hands[other(me)].length ? null : 'They’ve no cards to nick.'), want: (s, me) => (s.hands[other(me)].length ? 0.75 : 0), play(s, me) { nick(s, me); } },
  { id: 'shart', type: 'sabotage', name: 'Never Trust a Fart', text: 'They have a little accident. Every disc of theirs shuffles away from the hole.', need: cup(4, 'Win 4 tournament matches'), stop: noFoes, shove: (d, me) => (d.o === me ? null : [d.x, d.y, 15]), want: s => (foes(s).some(d => len(d) < 4) ? 0.9 : 0.2) },

  // The board.
  { id: 'peg', type: 'board', name: 'Bonus Peg', text: 'Stick an extra peg anywhere you like. It stays all round.', aim: 'spot', want: () => 0.45, play(s, me, at) { s.posts.push({ x: at.x, y: at.y }); } },
  { id: 'pint', type: 'board', name: 'Pint Spilt', text: 'Spill a sticky puddle. Discs crawl through it. It stays all round.', aim: 'spot', want: () => 0.45, play(s, me, at) { s.puddles.push({ x: at.x, y: at.y }); } },
  { id: 'strike', type: 'board', lasts: 4, name: 'Pegs on Strike', text: 'Lauren’s unionised the pegs. They’ve all walked out for 4 shots.', want: () => 0.4 },
  { id: 'bluepill', type: 'board', lasts: 4, name: 'Little Blue Pegs', text: 'The pegs have taken something. Rock hard and very springy for 4 shots.', want: () => 0.4 },
  { id: 'gape', type: 'board', lasts: 4, name: 'Gaping Hole', text: 'Twice as wide for 4 shots. You could lose a shoe in it.', want: s => (foes(s).length ? 0.3 : 0.75) },
  { id: 'plughole', type: 'board', lasts: 4, name: 'Pulled the Plug', text: 'The hole sucks everything in for 4 shots. Shots bend towards it.', need: cup(1, 'Win a tournament match'), want: () => 0.5 },
  { id: 'wind', type: 'board', lasts: 4, name: 'Karl’s Had Beans', text: 'A strong and personal breeze blows across the board for 4 shots.', want: () => 0.35, play(s) { s.fx.at(-1).v = roll(s, 2) ? 1 : -1; } },
  { id: 'kick', type: 'board', name: 'Kick the Table', text: 'Oops. Every disc gets booted away from the middle.', stop: s => (s.discs.length ? null : 'There’s nothing on the board to boot.'), shove: d => [d.x, d.y, 34 + d.id % 3 * 9], want: (s, me) => (boardLead(s, me) < -9 ? 0.95 : 0) },
  { id: 'flush', type: 'board', rare: true, name: 'The Big Flush', text: 'Every disc gets sucked towards the hole. Whatever drops in scores 20.', need: cup(3, 'Win 3 tournament matches'), stop: s => (s.discs.length ? null : 'There’s nothing on the board to flush.'), shove: d => [-d.x, -d.y, flushSpeed(d)], want: (s, me) => (own(s, me).length > foes(s, me).length ? 0.9 : 0) },

  // The rules.
  { id: 'opposite', type: 'rules', name: 'Opposite Day', text: '5s are worth 15 and 15s are worth 5 until the round ends.', want: (s, me) => { const f = { ...s, flip: !s.flip }; return boardLead(f, me) > boardLead(s, me) + 4 ? 0.95 : 0; }, play(s) { s.flip = !s.flip; } },
  { id: 'swingers', type: 'rules', rare: true, name: 'Swingers’ Night', text: 'Keys in the bowl. Every disc on the board changes sides.', need: cup(5, 'Win 5 tournament matches'), stop: s => (s.discs.length ? null : 'Nobody’s turned up yet.'), want: (s, me) => (boardLead(s, me) < -9 ? 1 : 0), play(s) { for (const d of s.discs) d.o = other(d.o); } },
  { id: 'jumble', type: 'rules', name: 'Jumble Sale', text: 'Bin your whole hand and draw three new cards.', want: (s, me) => (s.hands[me].length > 1 ? 0.4 : 0.8), play(s, me) { s.hands[me] = []; for (let i = 0; i < 3; i++) draw(s, me); } },
  { id: 'whip', type: 'rules', name: 'Whip-Round', text: 'They chip in 10 points for your leaving do. You’re not leaving.', want: () => 0.7, play(s, me) { s.bonus[me] += 10; s.bonus[other(me)] -= 10; s.pops.push(['CHEERS EVERYONE!', '#ffd60a']); } },
  { id: 'var', type: 'rules', rare: true, name: 'Aaron’s Had a Look', text: 'He’s checked the footage. One 20 of theirs is ruled out.', need: cup(7, 'Win 7 tournament matches'), stop: (s, me) => (s.twenties[other(me)] ? null : 'They haven’t got a 20 to rule out.'), want: (s, me) => (s.twenties[other(me)] ? 1 : 0), play(s, me) { s.twenties[other(me)]--; s.pops.push(['NO 20! *PHEEP*', '#ffdf1f']); } },
];
export const cardById = id => CARDS.find(c => c.id === id) ?? CARDS[0];
/** Everything that doesn't need unlocking. */
export const STARTERS = CARDS.filter(c => !c.need).map(c => c.id);

/** Perks last for a whole tournament run. icon: which card's picture to borrow, if it hasn't got its own. */
export const PERKS = [
  { id: 'bigbone', name: 'Big-Boned', text: 'Your first disc every round is an Absolute Unit.', icon: 'unit' },
  { id: 'pockets', name: 'Deep Pockets', text: 'Start each round with an extra card, and hold up to 4.' },
  { id: 'jammy', name: 'Jammy Bastard', text: 'A 20 earns you two cards instead of one.' },
  { id: 'beef', name: 'Nine Pies a Day', text: 'All your discs are 40% heavier. So are you.' },
  { id: 'slack', name: 'Slack Hole', text: 'The hole’s a bit wider whenever you’re shooting.', icon: 'gape' },
  { id: 'dealer', name: 'Scrap Dealer', text: '3 points for every disc of theirs you knock off.', icon: 'scrap' },
  { id: 'insured', name: 'Dodgy Insurance', text: 'Your first foul each round didn’t happen. Take it again.', icon: 'again' },
  { id: 'spare', name: 'Extra Biscuit', text: 'One more disc than you should have, every round. Don’t tell Aaron.' },
  { id: 'pest', name: 'Peg Pest', text: '2 points for every different peg you hit.', icon: 'fetish' },
  { id: 'envelope', name: 'Brown Envelope', text: 'Start every round 10 points up. Nobody saw anything.' },
  { id: 'bogof', name: 'Buy One Get One', text: 'Every third card you play goes straight back in your hand.' },
  { id: 'fingers', name: 'Light Fingers', text: 'Nick one of their cards at the start of every round.', icon: 'fivefinger' },
  { id: 'inflation', name: 'Inflation', text: 'Your 5s are worth 8. Everything’s gone up.' },
  { id: 'sue', name: 'No Win No Fee', text: 'Get 5 points every time they foul.' },
  { id: 'rhino', name: 'Hide Like a Rhino', text: 'Blurry, swaying, cuffed or floppy: curses don’t work on you.' },
  { id: 'kidney', name: 'Spare Kidney', text: 'One extra life, right now. Don’t ask whose.', once: true },
];
export const perkById = id => PERKS.find(p => p.id === id) ?? PERKS[0];

/** How each tournament opponent cheats. They always sit in seat 1. */
export const CHEATS = {
  ryan: { id: 'nick', name: 'Sticky Fingers', text: 'Ryan nicks one of your cards at the start of the round. It comes back damp, if at all.' },
  karl: { id: 'eat', name: 'Eats the Equipment', text: 'Karl eats one of your discs before you start. You play with one fewer.' },
  aaron: { id: 'ref', name: 'He’s Also the Referee', text: 'Aaron rules out the first card you play each round. Waste a rubbish one on him.' },
  maureen: { id: 'id', name: 'Got Any ID?', text: 'Maureen refuses your first 20 each round. She doesn’t believe you’re a 20.' },
  lauren: { id: 'union', name: 'One Rule for Her', text: 'The pegs swell up when it’s your go and walk out when it’s hers. She calls it equality.' },
  chav: { id: 'claim', name: 'Compensation Claim', text: 'Every time you hit one of her discs she gets 3 points for the whiplash.' },
  evil: { id: 'evil', name: 'Knows All Your Moves', text: 'It’s you, but evil. They’ve got every perk you’ve got, and a better moustache.' },
};
const CHEAT_IDS = Object.values(CHEATS).map(c => c.id);

const roll = (s, n) => { s.rng = (s.rng * 48271) % 2147483647; return s.rng % n; };
const has = (s, p, id) => s.opts.perks[p].includes(id);
const hold = (s, p) => (has(s, p, 'pockets') ? 4 : 3);
const cursed = (s, id, p = s.turn) => s.curse[p].includes(id);
/** True if this kind of shot is being played now. */
const now = (s, id) => s.shot === id || (id === 'unit' && has(s, s.turn, 'bigbone') && s.shots[s.turn] === 0 && !s.shot);
const lasting = (s, id) => s.fx.find(f => f.id === id);
const flushSpeed = d => Math.sqrt(2 * 30 * Math.max(0.5, len(d))) + 5;

/** Picks a card at random. Rare ones turn up a third as often. */
function deal(s, not = []) {
  const pool = s.opts.cards.map(cardById).filter(c => !not.includes(c.id)), all = pool.reduce((n, c) => n + (c.rare ? 1 : 3), 0);
  let k = roll(s, all);
  for (const c of pool) { k -= c.rare ? 1 : 3; if (k < 0) return c.id; }
  return pool[0].id;
}
function draw(s, p) {
  if (s.hands[p].length >= hold(s, p)) return false;
  s.hands[p].push(deal(s, s.hands[p]));
  return true;
}
function nick(s, me) {
  const from = s.hands[other(me)];
  if (!from.length) return;
  const [id] = from.splice(roll(s, from.length), 1);
  if (s.hands[me].length < hold(s, me) + 1) s.hands[me].push(id);
}

const value = (s, d) => { const v = ringValue(d), f = s.flip ? { 15: 5, 5: 15 }[v] ?? v : v; return f === 5 && has(s, d.o, 'inflation') ? 8 : f; };
const boardLead = (s, me) => s.discs.reduce((n, d) => n + (d.o === me ? 1 : -1) * value(s, d), 0);

/** Everything that happens before the first shot of a round. */
function openRound(s) {
  const n = s.opts.count, cheat = s.opts.cheat;
  Object.assign(s, {
    turn: s.first, phase: 'aim', discs: [], note: null, left: [n, n], twenties: [0, 0], bonus: [0, 0], shots: [0, 0],
    shot: null, played: false, fx: [], curse: [[], []], posts: [], puddles: [], flip: false, used: {}, pops: [],
  });
  const boon = s.opts.boon ?? {};
  for (const p of [0, 1]) {
    if (has(s, p, 'spare')) s.left[p]++;
    if (has(s, p, 'envelope')) s.bonus[p] += 10;
    draw(s, p);
    if (has(s, p, 'pockets')) draw(s, p);
  }
  if (s.round === 1) {
    for (let i = 0; i < (boon.cards ?? 0); i++) draw(s, 0);
    s.bonus[0] += boon.points ?? 0;
    s.left[0] = Math.max(3, s.left[0] + (boon.disc ?? 0));
  }
  for (const p of [0, 1]) if (has(s, p, 'fingers')) nick(s, p);
  if (cheat === 'nick' && s.hands[0].length) { nick(s, 1); s.pops.push(['RYAN NICKED A CARD!', '#d3de4e', 'cheat']); }
  if (cheat === 'eat') { s.left[0] = Math.max(2, s.left[0] - 1); s.pops.push(['KARL ATE ONE!', '#ffb267', 'cheat']); }
  // Whoever is losing gets a bigger choice.
  s.offer = [0, 1].map(p => { const out = []; for (let i = 0; i < (s.match[p] < s.match[other(p)] ? 4 : 3); i++) out.push(deal(s, [...s.hands[p], ...out])); return out; });
  return s;
}

const MATES = [[0.9743701, 0.2249511], [0.9743701, -0.2249511]];   // cos and sin of 13 degrees each way

export const cards = {
  id: 'cards', name: 'Dodgy Deck', board: 'crokinole', viewR: 14.3, tint: '#ff5f8f', count: 6, deck: true,
  tagline: 'Crokinole with a hand of terrible cards. Cheating, but laminated.',
  length: { label: 'Rounds', def: 2, choices: [1, 2, 4].map(v => ({ v, t: String(v) })) },
  tokens: { label: 'Discs each', def: 6, choices: [4, 6, 8, 12].map(v => ({ v, t: String(v) })) },
  extra: { label: 'Dodgy perks', def: 'none', choices: [{ v: 'none', t: 'None' }, { v: 'two', t: '2 random' }, { v: 'five', t: '5, sod it' }, { v: 'cup', t: 'Tournament', online: true }] },
  help: [
    'Normal crokinole, scoring and all: hit one of their discs if there is one, or reach the 15 circle if there isn’t. 20 for the hole.',
    'Every round starts with a choice of cards. Pick one to keep. If you’re losing the match you get more to choose from.',
    'You get another card after every second shot, and one for each 20 you sink. You can hold 3.',
    'Play one card per turn, before you shoot. Tap a card to read it, then play it. You never have to.',
    'Gold cards change your disc for one shot. Red ones ruin the other player’s day. Green ones mess with the board for everybody. Purple ones mess with the rules.',
    'Cards change the disc and the board, never your aim. If you miss, that’s still on you.',
  ],
  ringValue,

  init(opts, first) {
    const known = (list, all) => (Array.isArray(list) ? list.filter(id => all.some(x => x.id === id)) : []);
    const pool = known(opts.cards, CARDS);
    const s = {
      mode: 'cards', first, turn: first, round: 1, phase: 'aim', nextId: 1, match: [0, 0], winner: null, history: [], hands: [[], []], tally: [0, 0],
      rng: 1 + Math.floor(Math.abs(opts.seed ?? Math.random() * 2147483000)) % 2147483000,
      opts: { ...opts, count: opts.count ?? 6, cards: pool.length > 9 ? pool : STARTERS, perks: [0, 1].map(p => known(opts.perks?.[p], PERKS)), cheat: CHEAT_IDS.includes(opts.cheat) ? opts.cheat : null },
    };
    const n = { two: 2, five: 5 }[opts.extra] ?? 0;
    if (!opts.dealt) for (const p of [0, 1]) for (let i = 0; i < n; i++) { const left = PERKS.filter(q => !q.once && !s.opts.perks[p].includes(q.id)); s.opts.perks[p].push(left[roll(s, left.length)].id); }
    s.opts.dealt = true;
    return openRound(s);
  },

  world(s) {
    const { cheat } = s.opts, me = s.turn, blue = lasting(s, 'bluepill'), fat = cheat === 'union' && me === 0 ? 1.8 : 1, gust = lasting(s, 'wind');
    const out = lasting(s, 'strike') || (cheat === 'union' && me === 1);
    const all = out ? [] : [...pegsFor(s), ...s.posts.map(p => ({ ...p, r: 0.3, e: 0.7, kick: 0, extra: true }))];
    return {
      friction: 30, bounce: 0.86, edge: RINGS.edge, rail: 0, railE: 0, curl: 6.5,
      pegs: blue || fat > 1 ? all.map(p => ({ ...p, r: Math.max(p.r * fat, blue ? 0.36 : 0), ...(blue && { e: 1.1, kick: 46 }) })) : all,
      holes: [{ x: 0, y: 0, r: lasting(s, 'gape') ? 1.66 : has(s, me, 'slack') ? 1.05 : RINGS.hole, vc: lasting(s, 'gape') ? 27 : has(s, me, 'slack') ? 20 : 17, sure: 0 }],
      pull: lasting(s, 'plughole') ? 17 : 0, horizon: 1.25,
      wind: gust ? { x: 9 * gust.v, y: 0 } : null,
      patches: s.puddles.map(p => ({ ...p, r: PUDDLE, k: 3.2 })),
      vmax: (now(s, 'vindaloo') ? 235 : 140) * (cursed(s, 'noodle') ? 0.42 : 1),
    };
  },

  placement: s => ({ type: 'arc', r: RINGS.line, center: seatDeg(s.turn), half: cursed(s, 'cuffs') ? 4 : 43 }),
  shooter(s, shot) {
    const d = { id: s.nextId, x: shot.x / Q, y: shot.y / Q, r: DISC_R, m: has(s, s.turn, 'beef') ? 1.4 : 1, o: s.turn, k: 'd' };
    if (now(s, 'unit')) { d.r = 1.25; d.m *= 3.6; }
    if (now(s, 'triplets')) { d.r = 0.55; d.m *= 0.6; }
    if (now(s, 'chilly')) { d.r = 0.42; d.m *= 0.7; }
    if (now(s, 'vindaloo')) d.m *= 1.5;
    if (now(s, 'greased')) d.f = 0.42;
    if (now(s, 'clingy')) d.seek = 0.8;
    if (now(s, 'duff')) d.eggs = [s.nextId + 1, s.nextId + 2];
    for (const [card, flag] of [['sticky', 'sticky'], ['bomb', 'bomb'], ['dead', 'ghost']]) if (now(s, card)) d[flag] = true;
    return d;
  },
  /** The other two of Three's a Crowd. */
  extras(sim, s) {
    if (!now(s, 'triplets')) return;
    const a = sim.shooter;
    MATES.forEach(([c, n], i) => {
      const v = { vx: a.vx * c - a.vy * n, vy: a.vx * n + a.vy * c }, l = Math.sqrt(a.vx * a.vx + a.vy * a.vy) || 1, side = (n > 0 ? 1 : -1) * (a.r * 2 + 0.04);
      const d = { ...a, ...v, id: a.id + 1 + i, x: a.x - a.vy / l * side, y: a.y + a.vx / l * side };
      sim.discs.push(d); sim.live.push(d);
    });
  },
  canPlace: (s, pos) => !overlaps(s.discs, pos, cards.shooter(s, { x: 0, y: 0 }).r),

  // What the match screen needs to know ----------------------------------
  cards: cardById,
  curvedIn: s => !!(lasting(s, 'plughole') || lasting(s, 'wind') || now(s, 'clingy') || now(s, 'bender') || s.puddles.length || now(s, 'greased')),
  bends: s => now(s, 'bender'),
  blind: s => cursed(s, 'glasses'),
  woozy: s => cursed(s, 'pints'),
  /** How much worse the computer's aim gets. */
  daze: s => (cursed(s, 'glasses') || cursed(s, 'pints') ? 2.6 : 1),
  choosing: s => s.phase === 'aim' && !!s.offer[s.turn],
  /** Why a card can't be played, or null if it can. */
  stop(s, id) {
    if (s.played) return 'One card a turn, greedy.';
    return cardById(id).stop?.(s, s.turn) ?? null;
  },
  /** Where a peg or a puddle may go. */
  spotOk(s, { x, y }, id) {
    const l = Math.hypot(x, y), r = id === 'peg' ? 0.3 : 0;
    return id === 'pint' ? l < 10 : l > 2.2 && l < 9.8 && !s.discs.some(d => Math.hypot(d.x - x, d.y - y) < d.r + r + 0.05) && ![...pegsFor(s), ...s.posts].some(p => Math.hypot(p.x - x, p.y - y) < 1);
  },
  /** Chips for the corner of the board: [{ id, left, cheat }] */
  effects(s) {
    const out = s.fx.map(f => ({ id: f.id, left: f.left }));
    if (s.flip) out.push({ id: 'opposite' });
    if (s.shot) out.push({ id: s.shot });
    for (const id of s.curse[s.turn]) out.push({ id });
    if (s.opts.cheat) out.unshift({ cheat: Object.values(CHEATS).find(c => c.id === s.opts.cheat) });
    return out;
  },

  // Cards -----------------------------------------------------------------
  /** The shove some cards give the board, as a simulation ready to run. Null for the rest. */
  shoving(state, a) {
    const c = a.act === 'play' && cardById(state.hands[state.turn][a.i]);
    if (!c?.shove || banned(state) || cards.stop(state, c.id)) return null;
    const w = cards.world(state);
    if (c.id === 'flush') w.holes = w.holes.map(h => ({ ...h, r: h.r * 1.7, vc: h.vc * 1.6 }));   // otherwise they all jam in the doorway
    const sim = new Sim(state.discs, { ...w, pegs: [] });
    for (const d of sim.discs) { const v = c.shove(d, state.turn); if (!v) continue; const l = Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; d.vx = v[0] / l * v[2]; d.vy = v[1] / l * v[2]; }
    sim.shooter = { id: -99, x: 99, y: 0, o: -1, out: null };
    return sim;
  },
  /** a: { act: 'pick', i } or { act: 'play', i, x, y, id } */
  act(state, a) {
    const s = clone(state), me = s.turn;
    s.note = null; s.pops = []; s.gained = [0, 0]; s.redo = false; s.last = null;
    if (a.act === 'pick') {
      const list = s.offer[me];
      if (list) s.hands[me].push(list[a.i] ?? list[0]);
      s.offer[me] = null;
      return s;
    }
    const id = s.hands[me][a.i], c = id && cardById(id);
    if (!c || cards.stop(state, id)) return s;
    s.hands[me].splice(a.i, 1);
    s.last = { id, by: me };
    if (banned(state)) { s.used.ban = true; s.last.banned = true; s.pops.push(['*PHEEEEP!*', '#ffdf1f', 'cheat']); return s; }
    const sim = cards.shoving(state, a)?.run();
    s.played = true; s.tally[me]++;
    if (c.type === 'shot') s.shot = id;
    if (c.lasts) { s.fx = s.fx.filter(f => f.id !== id); s.fx.push({ id, left: c.lasts }); }
    if (c.curse) { if (has(s, other(me), 'rhino')) s.pops.push(['BOUNCED OFF!', '#c3ccd8']); else s.curse[other(me)] = [...new Set([...s.curse[other(me)], id])]; }
    c.play?.(s, me, { x: Math.round((a.x ?? 0) * Q) / Q, y: Math.round((a.y ?? 0) * Q) / Q, id: a.id });
    if (sim) {
      for (const [d] of sim.sunk) { const o = sim.discs.find(q => q.id === d).o; s.twenties[o]++; s.gained[o]++; }
      s.discs = settle(sim).filter(d => len(d) + d.r < RINGS.line);
    }
    if (has(s, me, 'bogof') && s.tally[me] % 3 === 0 && s.hands[me].length < hold(s, me)) { s.hands[me].push(id); s.pops.push(['BUY ONE GET ONE!', '#7ff0ea']); }
    return s;
  },

  // Shots -----------------------------------------------------------------
  isValid(s, sim) {
    if (now(s, 'exempt')) return true;
    if (foes(s).length) return sim.discs.some(d => d.o === other(s.turn) && sim.struck.has(d.id));
    return sim.discs.some(d => (d.id >= s.nextId || sim.struck.has(d.id)) && (d.out === 'hole' || (!d.out && len(d) - d.r <= RINGS.fifteen)));
  },

  resolve(state, sim) {
    let s = clone(state);
    const me = s.turn, foe = other(me), valid = cards.isValid(state, sim), fresh = d => d.id >= state.nextId, find = id => sim.discs.find(d => d.id === id);
    s.note = null; s.gained = [0, 0]; s.pops = []; s.last = null;
    s.nextId += 8;
    const saved = !valid && (s.shot === 'again' ? 'card' : has(s, me, 'insured') && !s.used[`ins${me}`] ? 'perk' : null);
    if (saved) {
      if (saved === 'card') s.shot = null; else s.used[`ins${me}`] = true;
      s.redo = true;
      s.pops.push(['DIDN’T COUNT!', '#7ff0ea']);
      s.note = { text: saved === 'card' ? 'That never happened. Go again' : 'You’re insured. Go again', kind: 'info', by: me };
      return s;
    }
    let discs = settle(sim);
    if (valid) {
      for (const [id] of sim.sunk) {
        const o = find(id).o;
        if (s.opts.cheat === 'id' && o === 0 && !s.used.id) { s.used.id = true; s.pops.push(['GOT ANY ID?', '#7ff0ea', 'cheat']); s.note = { text: 'Maureen refused your 20', kind: 'bad', by: me }; continue; }
        s.twenties[o]++; s.gained[o]++;
      }
      const pay = (p, n, why, col, tag) => { if (n) { s.bonus[p] += n; s.pops.push([`+${n} ${why}`, col, tag]); } };
      const fallen = sim.discs.filter(d => d.o === foe && d.out === 'ditch').length, pegs = new Set(sim.pegHits.filter(([, id]) => id >= state.nextId).map(([p]) => p)).size;
      if (now(state, 'scrap')) pay(me, fallen * 10, 'SCRAP!', '#ffd60a');
      if (has(s, me, 'dealer')) pay(me, fallen * 3, 'SCRAP!', '#ffd60a');
      if (now(state, 'fetish')) pay(me, pegs * 5, 'PEG!', '#ff9ccb');
      if (has(s, me, 'pest')) pay(me, pegs * 2, 'PEGS!', '#ff9ccb');
      if (now(state, 'double')) pay(me, sim.shooter.out === 'hole' ? (s.gained[me] ? 20 : 0) : sim.shooter.out ? 0 : value(s, sim.shooter), 'DOUBLED!', '#ffd60a');
      if (s.opts.cheat === 'claim' && me === 0) pay(1, sim.discs.filter(d => d.o === 1 && sim.struck.has(d.id)).length * 3, 'WHIPLASH!', '#ff9ccb', 'cheat');
      if (s.gained[me]) s.note = { text: s.gained[me] > 2 ? 'BLOODY LOADS OF 20s!' : s.gained[me] > 1 ? 'Double 20!' : '20!', kind: 'great', by: me };
      else if (s.gained[foe]) s.note = { text: 'Gave away a 20', kind: 'bad', by: me };
    } else {
      discs = discs.filter(d => !fresh(d) && !sim.struck.has(d.id));
      if (now(state, 'double')) { s.bonus[me] -= 20; s.pops.push(['−20 BUGGER ALL!', '#ff8a7a']); }
      if (has(s, foe, 'sue')) { s.bonus[foe] += 5; s.pops.push(['+5 NO WIN NO FEE!', '#ffd60a']); }
      s.note = { text: foes(state).length ? 'No contact, disc removed' : 'Missed the 15 circle, disc removed', kind: 'bad', by: me };
    }
    s.discs = discs.filter(d => len(d) + d.r < RINGS.line);
    const free = now(state, 'greedy');
    s.shots[me]++;
    if (s.shots[me] % 2 === 0) draw(s, me);
    for (const p of [0, 1]) for (let i = 0; i < s.gained[p] * (has(s, p, 'jammy') ? 2 : 1); i++) draw(s, p);
    return finishTurn(s, free);
  },

  pass(state) {
    if (cards.choosing(state)) return cards.act(state, { act: 'pick', i: 0 });
    const s = clone(state);
    s.pops = []; s.gained = [0, 0]; s.last = null;
    s.note = { text: 'Out of time, disc lost', kind: 'bad', by: s.turn };
    return finishTurn(s);
  },

  points(s) {
    const out = [0, 1].map(p => s.twenties[p] * 20 + s.bonus[p]);
    for (const d of s.discs) out[d.o] += value(s, d);
    return out;
  },

  endRound(s) {
    const pts = cards.points(s), up = pts[0] === pts[1] ? -1 : pts[0] > pts[1] ? 0 : 1, award = up < 0 ? [1, 1] : up === 0 ? [2, 0] : [0, 2];
    s.match[0] += award[0]; s.match[1] += award[1];
    s.history.push({ pts, award, winner: up });
    const level = s.match[0] === s.match[1];
    if (s.round < s.opts.length || (level && s.round === s.opts.length)) { s.phase = 'roundEnd'; return; }
    const total = p => s.history.reduce((n, h) => n + h.pts[p], 0), by = level ? total(0) - total(1) : s.match[0] - s.match[1];
    s.phase = 'over'; s.winner = by === 0 ? -1 : by > 0 ? 0 : 1;
  },
  nextRound(state) {
    const s = clone(state);
    s.first = other(s.first); s.round++; s.gained = [0, 0]; s.last = null;
    return openRound(s);
  },

  hud(s) {
    return {
      big: cards.points(s), left: s.left, center: `${s.match[0]} – ${s.match[1]}`,
      tags: [0, 1].map(p => [s.twenties[p] && `20 × ${s.twenties[p]}`, `${s.hands[p].length} card${s.hands[p].length === 1 ? '' : 's'}`].filter(Boolean).join(', ')),
      under: s.round > s.opts.length ? 'Extra round' : `Round ${s.round} of ${s.opts.length}`,
    };
  },

  // The computer ----------------------------------------------------------
  value(s, p) {
    const pts = cards.points(s);
    let v = pts[p] - pts[other(p)];
    for (const d of s.discs) v += (d.o === p ? 1 : -1) * (12 - len(d)) * (s.flip ? -0.1 : 0.18);
    if (s.phase === 'over') v += s.winner < 0 ? 0 : s.winner === p ? 30 : -30;
    return v;
  },
  ideas(s) {
    const me = s.turn, { half } = cards.placement(s), w = cards.world(s), slip = Math.sqrt(cards.shooter(s, { x: 0, y: 0 }).f ?? 1);
    const spots = [-40, -28, -16, -6, 0, 6, 16, 28, 40].filter(a => Math.abs(a) <= half).map(a => polar(RINGS.line, seatDeg(me) + a)).filter(q => cards.canPlace(s, q));
    const force = p => powerFor(speedOf(p, 140) * slip, w.vmax), spins = now(s, 'bender') ? [-1, 0, 1] : [0], out = [], targets = foes(s);
    if (!targets.length || now(s, 'exempt')) for (const pos of spots) for (const sp of spins) for (const off of [-1.4, 0, 1.4]) for (const p of [250, 285, 320, 355, 390])
      out.push({ pos, at: { x: off * (pos.y / 12), y: -off * (pos.x / 12) }, p: force(p), s: sp });
    for (const f of targets) for (const pos of spots) {
      const dx = f.x - pos.x, dy = f.y - pos.y, l = Math.hypot(dx, dy);
      for (const off of [-1.05, -0.65, -0.3, 0, 0.3, 0.65, 1.05]) for (const p of [330, 480, 680]) out.push({ pos, at: { x: f.x - dy / l * off, y: f.y + dx / l * off }, p: force(p), s: 0 });
    }
    // Buried behind its own discs with nowhere to stand: have a go from the middle anyway.
    return out.length ? out : [{ pos: polar(RINGS.line, seatDeg(me)), at: { x: 0, y: 0 }, p: force(400), s: 0 }];
  },
  /** What the computer does with its cards this turn, or null to get on with it. */
  scheme(s, rnd = Math.random) {
    const me = s.turn;
    if (cards.choosing(s)) return { act: 'pick', i: s.offer[me].map((id, i) => [0.4 + cardById(id).want(s, me) + (cardById(id).rare ? 0.4 : 0) + rnd() * 0.5, i]).sort((a, b) => b[0] - a[0])[0][1] };
    if (s.played) return null;
    const best = s.hands[me].map((id, i) => ({ c: cardById(id), i })).filter(({ c }) => !cards.stop(s, c.id)).map(o => ({ ...o, w: o.c.want(s, me) })).filter(o => rnd() < o.w).sort((a, b) => b.w - a.w)[0];
    if (!best) return null;
    const a = { act: 'play', i: best.i };
    if (best.c.aim === 'foe') a.id = most(s, foes(s)).id;
    if (best.c.aim === 'spot') {
      for (let k = 0; k < 40; k++) { const q = polar(best.c.id === 'peg' ? 2.6 + rnd() * 3 : 5 + rnd() * 4, seatDeg(other(me)) + (rnd() - 0.5) * 60); if (cards.spotOk(s, q, best.c.id)) return { ...a, ...q }; }
      return null;
    }
    return a;
  },
};
export const PUDDLE = 2;
const banned = s => s.opts.cheat === 'ref' && s.turn === 0 && !s.used.ban;

function finishTurn(s, free = false) {
  const me = s.turn, foe = other(me);
  s.shot = null; s.curse[me] = []; s.redo = false;
  s.fx = s.fx.map(f => ({ ...f, left: f.left - 1 })).filter(f => f.left > 0);
  if (free) { s.pops.push(['AND AGAIN!', '#ffd60a']); return s; }
  s.left[me]--; s.played = false;
  if (s.left[0] + s.left[1] <= 0) cards.endRound(s);
  else s.turn = s.left[foe] > 0 ? foe : me;
  return s;
}
