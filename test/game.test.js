import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, gameById } from '../js/games/index.js';
import { makeShot, setup, polar, speedOf } from '../js/games/common.js';
import { ringValue } from '../js/games/crokinole.js';
import { thinkNow } from '../js/ai.js';
import { DISCS, BOARDS, pair, discById } from '../js/skins.js';
import { ROWS, VOICES, rows, voice } from '../js/lines.js';
import { DISGUISES, DEATHS, dress } from '../js/silly.js';
import { GOB } from '../js/gob.js';
import { pegsFor, LAYOUT_IDS } from '../js/games/layouts.js';

const crok = gameById('crokinole'), carr = gameById('carrooka'), pool = gameById('pool8'), ko = gameById('knockout'), curl = gameById('curl');
const disc = (id, x, y, o, k = 'd') => ({ id, x, y, r: 0.75, m: 1, o, k });
const at = (pos, to) => Math.atan2(to.y - pos.y, to.x - pos.x);
const shoot = (g, s, pos, to, p, extra) => { const sim = setup(g, s, makeShot(pos, at(pos, to), p, extra)).run(); return { sim, after: g.resolve(s, sim) }; };
const rng = seed => () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const O = { x: 0, y: 0 }, HOME = { x: 0, y: 12 };

test('the same shot always gives exactly the same result', () => {
  for (const g of GAMES) {
    const s = g.init({ length: g.length.def }, 0), shot = thinkNow(g, s, 'easy', rng(5));
    const a = JSON.stringify(g.resolve(s, setup(g, s, shot).run())), b = JSON.stringify(g.resolve(JSON.parse(JSON.stringify(s)), setup(g, s, shot).run()));
    assert.equal(a, b, g.id);
  }
});

test('physics file avoids maths that differs between browsers', async () => {
  const { readFile } = await import('node:fs/promises');
  const src = (await readFile(new URL('../js/physics.js', import.meta.url), 'utf8')).replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(src, /Math\.(sin|cos|tan|atan2?|pow|exp|log|hypot|random)/);
});

test('crokinole: a soft straight shot drops for 20, a hard one flies over', () => {
  const s = crok.init({ length: 2 }, 0);
  const soft = shoot(crok, s, HOME, O, 300).after;
  assert.deepEqual(soft.twenties, [1, 0]);
  assert.equal(soft.discs.length, 0);
  assert.equal(shoot(crok, s, HOME, O, 1000).after.twenties[0], 0);
});

test('crokinole: missing the 15 circle on an empty board removes the disc', () => {
  const { after } = shoot(crok, crok.init({ length: 2 }, 0), HOME, O, 60);
  assert.equal(after.discs.length, 0);
  assert.equal(after.note.kind, 'bad');
  assert.deepEqual(after.left, [7, 8]);
});

test('crokinole: you must hit an opposing disc, and your bumped discs come off with the miss', () => {
  const s = crok.init({ length: 2 }, 0);
  s.discs = [disc(50, 9, -3, 1), disc(51, 0, 6, 0)]; s.nextId = 60;
  const miss = shoot(crok, s, HOME, O, 260).after;
  assert.deepEqual(miss.discs.map(d => d.id), [50]);
  const hit = shoot(crok, s, polar(12, 47), s.discs[0], 600).after;
  assert.notEqual(hit.note?.kind, 'bad');
  assert.ok(hit.discs.some(d => d.id === 51));
});

test('crokinole: a 20 made on an invalid shot does not count', () => {
  const s = crok.init({ length: 2 }, 0);
  s.discs = [disc(50, 9, -3, 1)]; s.nextId = 60;
  assert.deepEqual(shoot(crok, s, HOME, O, 300).after.twenties, [0, 0]);
});

test('crokinole: touching a line takes the lower value', () => {
  assert.equal(ringValue({ x: 3.2, y: 0, r: 0.75 }), 15);
  assert.equal(ringValue({ x: 3.3, y: 0, r: 0.75 }), 10);
  assert.equal(ringValue({ x: 7.3, y: 0, r: 0.75 }), 5);
  assert.equal(ringValue({ x: 11.3, y: 0, r: 0.75 }), 0);
});

test('carrooka: red then colour, colours respot, fouls give an extra shot', () => {
  let s = carr.init({ length: 6 }, 0);
  const black = s.discs.find(d => d.k === 'black');
  s.discs = [disc(1, 11.2, 0, -1, 'red'), disc(2, -5, 4, -1, 'red'), black, { id: 0, x: 6, y: 0, r: 0.95, m: 1.7, o: -1, k: 'striker' }];
  let r = shoot(carr, s, { x: 6, y: 0 }, { x: 11, y: 0 }, 250, { id: 0 }).after;
  assert.equal(r.score[0], 1); assert.equal(r.turn, 0); assert.equal(carr.target(r), 'colour');
  // Hitting a red when on a colour is a foul.
  r = shoot(carr, r, carr.striker(r), r.discs.find(d => d.k === 'red'), 400, { id: 0 }).after;
  assert.equal(r.turn, 1); assert.equal(r.shots, 2); assert.equal(r.score[0], 1);
  assert.ok(r.discs.some(d => d.k === 'black'));
});

test('carrooka 8: potting the black early loses the rack', () => {
  const s = pool.init({ length: 1 }, 0);
  s.broke = true; s.sets = ['a', 'b'];
  s.discs = [disc(8, 11.2, 0, -1, '8'), disc(1, -5, 4, -1, 'a'), disc(9, -5, -4, -1, 'b'), { id: 0, x: 6, y: 0, r: 0.95, m: 1.7, o: -1, k: 'striker' }];
  const { after } = shoot(pool, s, { x: 6, y: 0 }, { x: 11, y: 0 }, 250, { id: 0 });
  assert.equal(after.phase, 'over'); assert.equal(after.winner, 1);
});

test('knockout: the board shrinks and the last colour standing wins', () => {
  const s = ko.init({ length: 1 }, 0);
  s.discs = [disc(1, 0, 8, 0), disc(7, 0, 11.5, 1)];
  const { after } = shoot(ko, s, s.discs[0], s.discs[1], 700, { id: 1 });
  assert.equal(after.winner, 0);
  const late = ko.init({ length: 1 }, 0); late.turns = 13;
  late.discs = [disc(1, 0, 2, 0), disc(2, 11, 0, 0), disc(7, 0, -3, 1)];
  assert.deepEqual(ko.pass(late).discs.map(d => d.id), [1, 7]);
});

test('curl: only stones closer than the opponent’s best score', () => {
  const s = curl.init({ length: 2 }, 0);
  s.discs = [disc(1, 1, 0, 0), disc(2, 0, 3, 0), disc(3, 5, 0, 1), disc(4, 0, 7, 0)];
  assert.deepEqual(curl.points(s), [2, 0]);
});

for (const g of GAMES) for (const c of [g.length.choices[0], g.length.choices.at(-1)]) {
  test(`${g.name} (${c.t}) always reaches a result`, () => {
    const rnd = rng(g.id.length * 97 + c.v);
    let s = g.init({ length: c.v }, 1), n = 0;
    while (s.phase !== 'over' && n++ < 900) {
      if (s.phase === 'roundEnd') { s = g.nextRound(s); continue; }
      const sim = setup(g, s, thinkNow(g, s, 'easy', rnd)).run();
      assert.ok(sim.steps < 480 * 14, 'shot settled');
      for (const d of sim.live) assert.ok(Number.isFinite(d.x + d.y));
      s = g.resolve(s, sim); g.hud(s);
    }
    assert.equal(s.phase, 'over');
    assert.ok([-1, 0, 1].includes(s.winner));
  });
}

const BUMPY = LAYOUT_IDS.filter(b => b !== 'classic');
for (const board of BUMPY) test(`${board} board: fair, clear of the starting discs, and every game finishes on it`, () => {
  assert.ok(BOARDS.some(b => b.id === board && b.about), 'needs a matching board');
  assert.ok(GOB.place[board].length > 1);
  const rnd = rng(board.length * 131 + 7);
  for (let round = 1; round <= 12; round++) {
    const pegs = pegsFor({ round, opts: { board } });
    for (const p of pegs) {
      assert.ok(pegs.some(q => Math.hypot(p.x + q.x, p.y + q.y) < 0.001 && p.r === q.r), 'same from both ends');
      assert.ok(Math.hypot(p.x, p.y) + p.r < 12 - 0.75 - 1, 'clear of the shooting line');
      assert.ok(Math.hypot(p.x, p.y) - Math.max(p.r, 0.36) > 0.95 + 0.2, 'clear of the hole');
    }
    // The hole must be reachable in a straight line from somewhere on the shooting line.
    const clear = Array.from({ length: 85 }, (_, i) => polar(12, 48 + i)).filter(s => pegs.every(p => { const t = Math.max(0, Math.min(1, 1 - (p.x * s.x + p.y * s.y) / 144)), x = s.x * (1 - t), y = s.y * (1 - t); return Math.hypot(p.x - x, p.y - y) > p.r + 0.75; }));
    assert.ok(clear.length >= 6, `round ${round}: only ${clear.length} ways in`);
  }
  for (const n of ko.tokens.choices) for (const d of ko.init({ length: 1, count: n.v, board }, 0).discs) for (const p of pegsFor({ opts: { board } })) assert.ok(Math.hypot(p.x - d.x, p.y - d.y) > p.r + d.r, `knockout ${n.v}: disc on a peg`);
  for (const g of GAMES.filter(q => q.board === 'crokinole')) {
    let s = g.init({ length: 1, count: g.tokens.choices[0].v, board }, 0), n = 0;
    while (s.phase !== 'over' && n++ < 200) { if (s.phase === 'roundEnd') { s = g.nextRound(s); continue; } s = g.resolve(s, setup(g, s, thinkNow(g, s, 'easy', rnd)).run()); g.hud(s); }
    assert.equal(s.phase, 'over', g.id);
  }
});

test('the number of discs can be changed, and games still start and finish properly', () => {
  for (const g of GAMES.filter(q => q.tokens)) for (const { v } of g.tokens.choices) {
    const s = g.init({ length: g.length.choices[0].v, count: v }, 0);
    if (g.id === 'knockout') { assert.deepEqual(ko.alive(s), [v, v]); }
    else if (g.id === 'pool8') { assert.equal(s.discs.length, v * 2 + 1); assert.deepEqual(['a', 'b'].map(k => s.discs.filter(d => d.k === k).length), [v, v]); assert.equal(new Set(s.discs.map(d => d.id)).size, v * 2 + 1); const b = s.discs.find(d => d.k === '8'); assert.ok(Math.hypot(b.x, b.y) < 1, 'the black is in the middle'); }
    else assert.deepEqual(s.left, [v, v]);
    for (const [i, a] of s.discs.entries()) for (const b of s.discs.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r, `${g.id} ${v}: discs overlap`);
    const next = g.nextRound({ ...s, history: [{ winner: 0 }] });
    if (s.left) assert.deepEqual(next.left, [v, v]); else assert.equal(next.discs.length, s.discs.length);
    if (g.id === 'knockout' || g.id === 'pool8') { const rnd = rng(v * 77); let q = s, n = 0; while (q.phase === 'aim' && n++ < 400) q = g.resolve(q, setup(g, q, thinkNow(g, q, 'easy', rnd)).run()); assert.notEqual(q.phase, 'aim', `${g.id} ${v}`); }
  }
  assert.equal(carr.init({ length: 10 }, 0).discs.filter(d => d.k === 'red').length, 10);
});

test('running out of time never breaks a game', () => {
  for (const g of GAMES) {
    let s = g.init({ length: g.length.choices[0].v }, 0);
    for (let i = 0; i < 60 && s.phase !== 'over'; i++) s = s.phase === 'roundEnd' ? g.nextRound(s) : g.pass(s);
    g.hud(s);
  }
});

test('gentle slider positions stay gentle', () => { assert.ok(speedOf(300, 140) < 35 && speedOf(1000, 140) === 140); });

test('every character has a full script and nobody clashes', () => {
  assert.deepEqual(DISCS.map(d => d.id).sort(), Object.keys(VOICES).sort());
  for (const d of DISCS) {
    const v = voice(d);
    for (const k of ['intro', 'great', 'bad', 'hurt', 'taunt']) assert.ok(v[k].length >= 2, `${d.id} ${k}`);
    for (const k of ['chosen', 'dither', 'miss20', 'peg', 'own', 'carnage', 'behind', 'ahead', 'last', 'choke', 'streak', 'welly', 'dying']) assert.ok(v[k].length >= 2, `${d.id} ${k}`);
    for (const o of DISCS) assert.ok(v.vs[o.id], `${d.id} has nothing to say to ${o.id}`);
    assert.ok(v.win && v.lose);
    for (const o of DISCS) assert.ok(ROWS[`${d.id}>${o.id}`]?.every(r => r.length === 2), `${d.id} never starts on ${o.id}`);
    if (d.ref) assert.ok(v.fouls.length);
    if (d.doubts) for (const k of [20, 15, 10, 5, 'other']) assert.ok(v.doubt[k].length);
    if (d.accuses) assert.ok(v.accuse.length);
  }
  for (const d of DISCS) assert.ok(GOB.digs[d.id]?.length > 1, `discs have nothing rude to say about ${d.id}`);
  for (const d of DISGUISES.slice(1)) assert.ok(GOB.wear[d.id]?.length, d.id);
  for (const [k, v] of Object.entries(GOB)) if (Array.isArray(v)) { assert.equal(new Set(v.map(String)).size, v.length, k); for (const l of v.flat()) assert.ok(l.length < 62, `too long for a bubble: ${l}`); }
  for (const a of DISCS) for (const b of DISCS) { const [x, y] = pair(a.id, b.id); assert.notEqual(x.base, y.base); assert.notEqual(x.group, y.group); assert.ok(voice(y)); assert.equal(!!y.evil, a.id === b.id, 'only a double is evil'); assert.ok(!x.evil); assert.ok(rows([x, y]).some(r => r[0] === 0)); }
  assert.equal(discById('nobody').id, DISCS[0].id);
  const ids = [...DISCS, ...BOARDS, ...DISGUISES, ...DEATHS].map(b => b.id);
  assert.equal(new Set(ids).size, ids.length, 'unlocks are tracked by id, so ids must be unique');
  const known = /^(wins|losses|twenties|played|modes|winHard|winOnline|ditched|died|cup_won|cup_beat|boss_gold|win_(\w+))$/;
  for (const i of [...BOARDS, ...DISGUISES, ...DEATHS]) if (i.need) { const m = known.exec(i.need.stat); assert.ok(m, i.need.stat); if (m[2]) assert.ok(GAMES.some(g => g.id === m[2]), i.need.stat); }
  assert.ok(!DISGUISES[0].need && !DEATHS[0].need);
  const [p, r] = dress(pair('ryan', 'ryan'), [{ wear: 'cone', die: 'nonsense' }]);
  assert.deepEqual([p.wear, p.die, r.wear, r.die], ['cone', DEATHS[0].id, 'none', DEATHS[0].id]);
  for (const d of DEATHS) assert.ok(d.sounds.every(([t], i, a) => t < 1 && (!i || t >= a[i - 1][0])), d.id);
});

test('pulling back: gentle at first, full at the end, with a swing you can learn', async () => {
  const { pullPower, pullLength, sway, roomFor, HANDS, BEAT, DEAD, REACH } = await import('../js/aim.js');
  assert.equal(roomFor(500, 640, 0, 1, 1280, 720, 10), 70);
  for (const [x, y, dx, dy] of [[900, 640, 0.3, 1], [900, 640, -1, 0.2], [20, 300, -1, -1], [900, 100, 0, -1]]) {
    const r = roomFor(x, y, dx, dy, 1280, 720, 10), l = Math.hypot(dx, dy), ex = x + dx / l * r, ey = y + dy / l * r;
    assert.ok(r === 48 || (ex >= 9.9 && ey >= 9.9 && ex <= 1270.1 && ey <= 710.1), 'full power is reached inside the window'); assert.equal(pullPower(r, r), 1);
  }
  assert.equal(pullPower(DEAD), 0); assert.equal(pullPower(REACH), 1); assert.equal(pullPower(REACH * 3), 1);
  for (const p of [0.1, 0.4, 0.9]) assert.ok(Math.abs(pullPower(pullLength(p)) - p) < 1e-9);
  const worst = (p, from, to) => { let m = 0; for (let t = from; t < to; t += 0.01) m = Math.max(m, Math.abs(sway(p, t).a)); return m * 180 / Math.PI; };
  assert.ok(worst(0.6, 0, 3) < 1, 'an ordinary shot barely moves');
  assert.ok(worst(1, 0, 3) > worst(0.6, 0, 3) && worst(0.3, 5, 8) > worst(0.3, 0, 3), 'straining and stalling widen it');
  assert.deepEqual(sway(0.4, 1), sway(0.4, 1), 'same pull, same swing');
  for (const n of [0.5, 1, 1.5]) assert.ok(Math.abs(sway(0.5, n * BEAT).a) < 1e-9, 'passes the middle on the beat');
  assert.equal(sway(0.5, 2).p, 0, 'power stays where it is pulled');
  assert.ok(Math.abs(sway(0.5, 0.4, HANDS.mouse.wobble).a) < Math.abs(sway(0.5, 0.4).a), 'a mouse is steadier than a finger');
});
