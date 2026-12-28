import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../js/puzzles.js';
import { WORLDS, PER, NEED, TWIST, goalText, newTale, okTale, solved, stars, puzzleOpen, bossOpen, worldOpen, nextPuzzle, tried, levelFor, tell, helped, NAG, PRESS } from '../js/story.js';
import { puzzle, boss } from '../js/games/puzzle.js';
import { TWISTS, GENT } from '../js/games/twists.js';
import { setup, makeShot, overlaps, polar, DISC_R } from '../js/games/common.js';
import { think } from '../js/ai.js';
import { BOARDS, DISCS } from '../js/skins.js';

const init = (id, level) => puzzle.init({ level, board: id });
const shoot = (s, [x, y, dx, dy, p]) => puzzle.resolve(s, setup(puzzle, s, { x, y, dx, dy, p, s: 0, id: -1 }).run());
const random = seed => () => ((seed = (seed * 48271) % 2147483647) / 2147483647);

test('there is a world for every board, and every world is fully written', () => {
  assert.deepEqual(WORLDS.map(w => w.id).sort(), BOARDS.map(b => b.id).sort());
  for (const [i, w] of WORLDS.entries()) {
    assert.ok(w.host === 'you' ? i === WORLDS.length - 1 : DISCS.some(d => d.id === w.host), w.id);
    for (const k of ['name', 'hello', 'boast', 'sorry', 'clue', 'item', 'items']) assert.ok(w[k], `${w.id} ${k}`);
    assert.equal(w.puzzles.length, PER); assert.equal(PUZZLES[w.id].length, PER);
    for (const [title, line] of w.puzzles) assert.ok(title.length < 34 && line.length < 170, title);
    for (const t of [TWIST[w.id] ?? []].flat()) assert.ok(TWISTS[t]);
  }
  const titles = WORLDS.flatMap(w => w.puzzles.map(p => p[0])); assert.equal(new Set(titles).size, titles.length);
});

for (const [id, list] of Object.entries(PUZZLES)) test(`${id}: every puzzle is legal, not already solved, and can be done`, () => {
  list.forEach((level, i) => {
    const s = init(id, level), pegs = puzzle.world(s).pegs, at = `${id} ${i + 1}`;
    s.discs.forEach((d, k) => {
      assert.ok(!overlaps(s.discs.slice(k + 1), d, d.r), `${at}: discs overlap`);
      assert.ok(pegs.every(p => Math.hypot(p.x - d.x, p.y - d.y) > p.r + d.r), `${at}: disc in a peg`);
      assert.ok(Math.hypot(d.x, d.y) + d.r < 12 && Math.hypot(d.x, d.y) > 1.5, `${at}: disc off the board`);
    });
    assert.ok(puzzle.canPlace(s, polar(12, 90)), `${at}: the starting spot is taken`);
    let now = s;
    for (const shot of level.s) { assert.equal(now.phase, 'aim', at); assert.ok(puzzle.canPlace(now, { x: shot[0] / 1e4, y: shot[1] / 1e4 }), at); now = shoot(now, shot); }
    assert.equal(now.winner, 0, `${at}: the stored answer doesn't work`);
    // Doing nothing much never counts as solving it.
    let feeble = s; while (feeble.phase === 'aim') feeble = shoot(feeble, [0, 120000, 0, -1e6, 40]);
    assert.equal(feeble.winner, 1, `${at}: solves itself`);
  });
});

test('puzzles say what they want, and the hard ones come later', () => {
  for (const w of WORLDS) for (const l of PUZZLES[w.id]) {
    const t = goalText(l, w.item, w.items); assert.ok(t.length < 150 && !/undefined/.test(t), t);
    assert.equal(l.d.some(d => d[2] === 2) || !!l.g.calm, /touch/.test(t), t);
  }
  const mean = l => l.reduce((n, x) => n + x.e, 0) / l.length;
  for (const w of WORLDS) if (!['arcade', 'gold'].includes(w.id)) assert.ok(mean(PUZZLES[w.id].slice(0, 3)) > mean(PUZZLES[w.id].slice(6)), w.id);
  assert.match(goalText({ g: { clear: 1, twenty: 1 }, d: [[0, 5, 1]] }, 'it'), /^Knock their disc off and get a disc in the hole, all in one shot\.$/);
});

test('puzzle rules: precious things, giving away a 20, and running out of shots', () => {
  const play = (level, ...a) => shoot(init('maple', level), a);
  const down = [0, 120000, 0, -1e6];
  assert.match(play({ d: [[0, 6, 2]], g: { twenty: 1 } }, ...down, 500).note.text, /touched/i);
  assert.equal(play({ d: [], g: { twenty: 1 } }, ...down, 290).winner, 0);
  assert.equal(play({ d: [], g: { twenty: 1 } }, ...down, 900).winner, 1);
  const two = play({ d: [], g: { twenty: 2 }, n: 2 }, ...down, 290); assert.equal(two.phase, 'aim'); assert.equal(shoot(two, [...down, 290]).winner, 0);
  assert.equal(play({ d: [], g: { twenty: 2 }, n: 2 }, ...down, 900).phase, 'aim');
  assert.equal(play({ d: [[5, 0, 0]], g: { calm: 1, stay: 15 } }, ...down, 230).winner, 0);
});

test('house rules do what they say', () => {
  const run = (t, d, p, x = 0) => { const s = puzzle.init({ level: { t, d, g: { clear: 1 } }, board: 'maple' }); return setup(puzzle, s, makeShot({ x: 0, y: 12 }, Math.atan2(-12, x), p)).run(); };
  const plain = run(null, [], 260), far = sim => 12 - sim.shooter.y;
  assert.ok(far(run('ice', [], 260)) > far(plain));
  assert.ok(run('wind', [], 200).shooter.x > 0.5);
  const bang = run('bombs', [[0, 5, 1], [2.4, 5, 1]], 500); assert.equal(bang.discs[0].out, 'bang'); assert.ok(bang.discs[1].out || Math.hypot(bang.discs[1].x - 2.4, bang.discs[1].y - 5) > 1);
  const old = puzzle.init({ level: { t: 'gents', d: [[0, 5, 1]], g: { clear: 1 } }, board: 'maple' }).discs[0]; assert.deepEqual([old.r, old.m], [GENT.r, GENT.m]);
  const orbit = run('funnel', [], 300, 60); assert.ok(Math.abs(orbit.quarters) >= 12 && orbit.shooter.out === 'hole');
});

test('the funnel match pays by the lap, and the last match changes its rules every round', () => {
  const s = boss.init({ length: 2, count: 4, board: 'arcade', twist: 'funnel' }, 0), go = (x, p) => boss.resolve(s, setup(boss, s, makeShot({ x: 0, y: 12 }, Math.atan2(-12, x), p)).run());
  const round = go(60, 300); assert.ok(round.laps[0] >= 3); assert.equal(boss.points(round)[0], round.laps[0] * 5);
  assert.deepEqual(boss.points(go(0, 300)), [0, 0]); assert.deepEqual(boss.points(go(60, 900)), [0, 0]);
  let g = boss.init({ length: 4, count: 4, board: 'gold', twist: TWIST.gold }, 0); const seen = [];
  for (let r = 0; r < 4; r++) { seen.push(boss.twist(g)); assert.ok(g.pops.length); while (g.phase === 'aim') g = boss.pass(g); if (g.phase === 'roundEnd') g = boss.nextRound(g); }
  assert.deepEqual(seen, TWIST.gold.slice(0, 4));
});

test('every world’s match can be finished, by the same computer player you’ll meet', () => {
  for (const w of WORLDS) {
    const rnd = random(11); let s = boss.init({ length: 2, count: 4, board: w.id, twist: TWIST[w.id] ?? null }, 0), n = 0;
    while (s.phase !== 'over') {
      if (s.phase === 'roundEnd') { s = boss.nextRound(s); continue; }
      const it = think(boss, s, 'easy', rnd); let r; do r = it.next(); while (!r.done);
      s = boss.resolve(s, setup(boss, s, r.value).run());
      for (const d of s.discs) assert.ok(Number.isFinite(d.x + d.y));
      assert.ok(++n < 60, `${w.id} never ends`);
    }
  }
});

test('progress: puzzles open a few at a time, seven opens the match, and beating it opens the next world', () => {
  const t = newTale(); assert.ok(okTale(t)); assert.ok(okTale(JSON.parse(JSON.stringify(t)))); assert.ok(!okTale(null) && !okTale({ at: 99, done: {}, tries: {}, beat: {}, met: {} }));
  assert.ok(puzzleOpen(t, 'maple', 1) && !puzzleOpen(t, 'maple', 2) && !bossOpen(t, 'maple') && !worldOpen(t, 1));
  tried(t, 'maple', 0, true); tried(t, 'maple', 1, false); tried(t, 'maple', 1, true);
  assert.deepEqual([solved(t, 'maple'), stars(t, 'maple'), nextPuzzle(t, 'maple')], [2, 1, 2]);
  tried(t, 'maple', 0, false); assert.equal(stars(t, 'maple'), 1);
  for (let i = 2; i < NEED; i++) tried(t, 'maple', i, true);
  const c = newTale(); tell(c, 'maple', 0); assert.equal(tried(c, 'maple', 0, true), 1); assert.ok(helped(c, 'maple', 0) && solved(c, 'maple') === 1 && stars(c, 'maple') === 0);   // no gold for copying
  tried(c, 'maple', 1, true); tell(c, 'maple', 1); assert.ok(!helped(c, 'maple', 1) && stars(c, 'maple') === 1);
  for (const d of DISCS) { assert.equal(NAG[d.id]?.length, 5, d.id); for (const l of NAG[d.id]) assert.ok(l.length < 75, l); } assert.equal(PRESS.length, 6);
  const pub = { id: 'x', level: 'medium' }; assert.equal(levelFor(t, pub), 'medium'); assert.equal(levelFor({ lost: { x: 3 } }, pub), 'easy');
  assert.ok(bossOpen(t, 'maple')); t.beat.maple = true; assert.ok(worldOpen(t, 1) && !worldOpen(t, 2));
});
