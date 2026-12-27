import test from 'node:test';
import assert from 'node:assert/strict';
import { cards as g, CARDS, PERKS, CHEATS, STARTERS } from '../js/games/cards.js';
import { makeShot, setup, polar } from '../js/games/common.js';
import { thinkNow } from '../js/ai.js';
import { GOB } from '../js/gob.js';
import { DECK } from '../js/lines.js';
import { DISCS } from '../js/skins.js';
import { newRun, rival, matchOpts, okRun, winMatch, loseMatch, takePerk, choose, EVENTS, STAGES } from '../js/cup.js';

const ALL = CARDS.map(c => c.id), O = { x: 0, y: 0 }, HOME = { x: 0, y: 12 };
const rng = seed => () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const disc = (id, x, y, o) => ({ id, x, y, r: 0.75, m: 1, o, k: 'd' });
/** A match past its first card choice, with these things changed. */
const start = (more = {}, opts = {}) => ({ ...g.init({ length: 1, cards: ALL, seed: 77, ...opts }, 0), offer: [null, null], hands: [[], []], nextId: 100, ...more });
const shoot = (s, to = O, p = 300, pos = HOME, extra) => { const sim = setup(g, s, makeShot(pos, Math.atan2(to.y - pos.y, to.x - pos.x), p, extra)).run(); return { sim, s: g.resolve(s, sim) }; };
const use = (id, more = {}, at = {}, opts) => g.act(start({ hands: [[id], []], ...more }, opts), { act: 'play', i: 0, ...at });

test('every card can be played, does something, and leaves a game that still works', () => {
  for (const c of CARDS) for (const turn of [0, 1]) {
    const rnd = rng(c.id.length * 31 + turn), hands = [['peg'], ['peg']]; hands[turn] = [c.id, 'wind'];
    const s = start({ turn, hands, twenties: [1, 1], discs: [disc(1, 3, 3, 0), disc(2, -4, 5, 1), disc(3, 6, -2, 0), disc(4, -5, -5, 1)] });
    assert.equal(g.stop(s, c.id), null, c.id);
    const victim = s.discs.find(d => d.o !== turn), a = { act: 'play', i: 0, x: 1, y: 6.6, id: victim.id }, before = JSON.stringify(s);
    assert.ok(c.aim !== 'spot' || g.spotOk(s, a, c.id), c.id);
    const after = g.act(s, a);
    assert.equal(JSON.stringify(s), before, 'the old state is left alone');
    assert.deepEqual(after, g.act(JSON.parse(before), a), 'both phones agree');
    assert.ok(after.played && after.last.id === c.id && after.turn === turn);
    if (!c.type.match(/shot/)) assert.notDeepEqual({ ...after, hands: 0, played: 0, last: 0, note: 0, tally: 0 }, { ...s, hands: 0, played: 0, last: 0, note: 0, tally: 0 }, c.id);
    assert.ok(g.stop(after, 'wind'), 'one card a turn');
    if (c.shove) assert.deepEqual(g.shoving(s, a).run().live.length >= after.discs.length, true);
    const shot = thinkNow(g, after, 'easy', rnd), one = g.resolve(after, setup(g, after, shot).run()), two = g.resolve(JSON.parse(JSON.stringify(after)), setup(g, after, shot).run());
    assert.deepEqual(one, two); assert.equal(one.shot, null); assert.deepEqual(one.curse[turn], []);
    g.hud(one); g.effects(one);
    for (const d of one.discs) assert.ok(Object.values(d).every(v => typeof v === 'string' || Number.isFinite(v)));
    assert.ok(GOB.cards[c.id].every(l => l.length < 62), c.id); assert.ok(c.text.length < 90, `${c.id} is too wordy`);
  }
});

test('shot cards do what they say', () => {
  const foe = [disc(1, 0, 6, 1)];
  assert.ok(shoot(use('unit')).s.discs.every(d => d.r > 1), 'too fat for the hole'); assert.deepEqual(shoot(use('unit')).s.twenties, [0, 0]);
  assert.equal(shoot(use('triplets', { discs: foe }), foe[0], 330).sim.discs.length, 4);
  assert.equal(shoot(use('duff', { discs: foe }), foe[0], 400).sim.discs.length, 4);
  const pair = [disc(1, 0, 6, 1), disc(2, 2.5, 5, 1), disc(3, -2.5, 5, 1)], bang = shoot(use('bomb', { discs: pair }), pair[0], 300).sim;
  assert.ok(bang.struck.has(2) && bang.struck.has(3));
  const stuck = shoot(use('sticky', { discs: foe }), foe[0], 700).sim.shooter; assert.ok(Math.abs(stuck.y - 7.5) < 0.1);
  const peg = polar(12, 90 - 22.5), wall = shoot(start(), O, 330, peg).sim, ghost = shoot(use('dead'), O, 330, peg).sim;
  assert.ok(wall.pegHits.length && !ghost.pegHits.length);
  assert.ok(shoot(use('bender'), O, 300, HOME, { s: 1 }).sim.shooter.x * shoot(use('bender'), O, 300, HOME, { s: -1 }).sim.shooter.x < 0, 'bends both ways');
  const side = [disc(1, 5, 0, 1)], dull = shoot(start({ discs: side }), { x: 2.5, y: 0 }, 330).sim, keen = shoot(use('clingy', { discs: side }), { x: 2.5, y: 0 }, 330).sim;
  assert.ok(keen.shooter.x > dull.shooter.x + 0.3 || keen.struck.has(1));
  const again = shoot(use('again', { discs: foe }), { x: 12, y: 0 }, 100).s; assert.equal(again.turn, 0); assert.deepEqual(again.left, [6, 6]); assert.equal(again.discs.length, 1);
  const greedy = shoot(use('greedy')).s; assert.equal(greedy.turn, 0); assert.deepEqual(greedy.left, [6, 6]); assert.equal(shoot(greedy).s.turn, 1);
  assert.equal(g.points(shoot(use('double')).s)[0], 40); assert.equal(g.points(shoot(use('double'), O, 30).s)[0], -20);
  const off = [disc(1, 0, 11, 1)]; assert.equal(shoot(use('scrap', { discs: off }), { x: 0, y: 0 }, 900, polar(12, 60)).s.phase, 'aim');
  assert.notEqual(shoot(use('exempt', { discs: [disc(1, 9, -3, 1)] })).s.note?.kind, 'bad');
});

test('sabotage, board and rules cards do what they say', () => {
  const s = use('noodle'); s.turn = 1; assert.ok(g.world(s).vmax < 70); assert.equal(g.world(shoot({ ...s }, O, 300, { x: 0, y: -12 }).s).vmax, 140, 'one shot only');
  const c = use('cuffs'); c.turn = 1; assert.equal(g.placement(c).half, 4);
  const b = use('glasses'); assert.ok(!g.blind(b)); b.turn = 1; assert.ok(g.blind(b));
  assert.equal(use('yoink', { discs: [disc(1, 3, 3, 1)] }, { id: 1 }).discs[0].o, 0);
  assert.equal(use('taxi', { discs: [disc(1, 3, 3, 1)] }, { id: 1 }).discs.length, 0);
  assert.deepEqual(use('hungry').left, [6, 5]);
  assert.equal(g.world(use('strike')).pegs.length, 0); assert.equal(g.world(use('peg', {}, { x: 1, y: 6 })).pegs.length, 9);
  let w = use('strike'); for (let i = 0; i < 4; i++) { w = shoot(w, O, 300, w.turn ? { x: 0, y: -12 } : HOME).s; } assert.equal(g.world(w).pegs.length, 8, 'the pegs come back');
  const flip = use('opposite', { discs: [disc(1, 1, 1, 0), disc(2, 9, 0, 1)] }); assert.deepEqual(g.points(flip), [5, 15]);
  assert.deepEqual(use('swingers', { discs: [disc(1, 1, 1, 0), disc(2, 9, 0, 1)] }).discs.map(d => d.o), [1, 0]);
  const flush = use('flush', { discs: [disc(1, 8, 0, 0), disc(2, 0, -9, 1)] }); assert.deepEqual(flush.twenties, [1, 1]); assert.equal(flush.discs.length, 0);
  const kick = use('kick', { discs: [disc(1, 2, 0, 0)] }); assert.ok(!kick.discs[0] || Math.hypot(kick.discs[0].x, kick.discs[0].y) > 8);
  assert.deepEqual(g.points(use('whip')), [10, -10]); assert.deepEqual(use('var', { twenties: [0, 2] }).twenties, [0, 1]); assert.equal(use('jumble').hands[0].length, 3);
  assert.ok(g.stop(start(), 'yoink') && g.stop(start(), 'var') && g.stop(start(), 'kick'));
});

test('perks and cheats do what they say', () => {
  const perk = (id, more = {}) => start({}, { perks: [[id], []], ...more }), open = (perks, cheat, boon) => g.init({ length: 1, cards: ALL, seed: 5, perks, cheat, boon }, 0);
  assert.ok(g.shooter(perk('bigbone'), O).r > 1); assert.equal(g.shooter({ ...perk('bigbone'), shots: [1, 0] }, O).r, 0.75);
  assert.equal(open([['pockets'], []]).hands[0].length, 2); assert.equal(shoot(perk('jammy')).s.hands[0].length, 2); assert.equal(shoot(start()).s.hands[0].length, 1);
  assert.deepEqual(open([['spare'], []]).left, [7, 6]); assert.deepEqual(g.points(open([['envelope'], []])), [10, 0]);
  const ins = perk('insured'), miss = shoot(ins, O, 30).s; assert.equal(miss.turn, 0); assert.equal(shoot(miss, O, 30).s.turn, 1);
  assert.equal(g.points({ ...perk('inflation'), discs: [disc(1, 9, 0, 0), disc(2, -9, 0, 1)] })[0], 8);
  const s = start({ turn: 0 }, { perks: [[], ['sue']] }); assert.equal(g.points(shoot(s, O, 30).s)[1], 5);
  assert.deepEqual(use('glasses', {}, {}, { perks: [[], ['rhino']] }).curse, [[], []]);
  assert.equal(open([[], []], 'nick').hands[1].length, 2); assert.deepEqual(open([[], []], 'eat').left, [5, 6]);
  const ban = use('greedy', {}, {}, { cheat: 'ref' }); assert.ok(ban.last.banned && !ban.shot && !ban.played && !ban.hands[0].length);
  const id = shoot(start({}, { cheat: 'id' })).s; assert.deepEqual(id.twenties, [0, 0]); id.turn = 0; id.discs = []; assert.deepEqual(shoot(id).s.twenties, [1, 0]);
  const u = start({}, { cheat: 'union' }); assert.ok(g.world(u).pegs[0].r > 0.3); assert.equal(g.world({ ...u, turn: 1 }).pegs.length, 0);
  assert.equal(shoot(start({ discs: [disc(1, 0, 6, 1)] }, { cheat: 'claim' }), { x: 0, y: 6 }, 400).s.bonus[1], 3);
  assert.deepEqual(open([[], []], null, { cards: 2, points: -5, disc: 1 }).left, [7, 6]);
  assert.ok(open([['nonsense', 'beef'], 'x'], 'nope').opts.perks[0].join() === 'beef', 'rubbish from the other phone is ignored');
});

for (let k = 0; k < 6; k++) test(`mad matches always finish (${k + 1})`, () => {
  const rnd = rng(900 + k * 77), cheat = Object.values(CHEATS)[k].id, some = () => PERKS.filter(p => !p.once && rnd() < 0.4).map(p => p.id);
  for (const board of [STAGES[k].board, 'maple']) {
    let s = g.init({ length: 1, count: 6, cards: ALL, board, cheat, perks: [some(), some()], seed: Math.floor(rnd() * 1e9) }, k % 2), n = 0, played = 0;
    while (s.phase !== 'over' && n++ < 400) {
      if (s.phase === 'roundEnd') { s = g.nextRound(s); continue; }
      const a = g.scheme(s, rnd);
      if (a) { played += a.act === 'play'; s = g.act(s, a); continue; }
      assert.ok(!g.choosing(s)); assert.ok(s.hands.every(h => h.length <= 5));
      const sim = setup(g, s, thinkNow(g, s, 'easy', rnd)).run();
      assert.ok(sim.steps < 480 * 14, 'shot settled');
      s = g.resolve(s, sim); g.hud(s); g.effects(s);
    }
    assert.equal(s.phase, 'over'); assert.ok(played > 4, `only ${played} cards`);
  }
});

test('the tournament: every ending, event and perk holds together', () => {
  for (const [i, who] of DISCS.map(d => d.id).entries()) for (let k = 0; k < 40; k++) {
    const rnd = rng(1 + i * 50 + k), r = newRun(who, k % 5, rnd); let n = 0;
    assert.equal(rival(r, 5).evil, true); assert.equal(new Set(r.order).size, 6);
    while (!['champion', 'out'].includes(r.step) && n++ < 60) {
      if (r.step === 'map') { const s = g.init(matchOpts(r, STARTERS), 0); assert.ok(s.left.every(x => x > 1)); if (rnd() < 0.75) winMatch(r, rnd); else loseMatch(r); }
      else if (r.step === 'perk') { assert.equal(new Set(r.offer).size, 3); takePerk(r, r.offer[k % 3], rnd); }
      else { const t = choose(r, k % 2, rnd); assert.ok(t.text && t.gains.length); r.step = 'map'; }
      assert.ok(okRun(JSON.parse(JSON.stringify(r)))); assert.ok(r.lives <= 5 && new Set(r.perks).size === r.perks.length);
    }
    assert.ok(r.step === 'champion' ? r.stage === 6 : r.lives === 0);
  }
  for (const e of EVENTS) { assert.equal(e.choices.length, 2); for (const c of e.choices) for (const o of c.out) if (o.fx.perk && o.fx.perk !== 'any') assert.ok(PERKS.some(p => p.id === o.fx.perk)); }
  for (const d of DISCS) for (const k of ['play', 'hit', 'boast', 'cheat']) assert.ok(DECK[d.id][k].length > 2);
  assert.ok(!okRun(null) && !okRun({ who: 'ryan' }));
});
