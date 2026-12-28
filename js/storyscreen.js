// The story mode screen. js/story.js has the rules and the words; this shows them and starts the puzzles.
import { WORLDS, PER, NEED, INTRO, TWIST, HOUSE, SCORING, NAG, PRESS, goalText, newTale, okTale, solved, stars, puzzleOpen, bossOpen, worldOpen, nextPuzzle, tried, helped, tell, levelOf, levelFor } from './story.js';
import { TWISTS } from './games/twists.js';
import { puzzle, boss } from './games/puzzle.js';
import { boardById, discById, pair } from './skins.js';
import { DISGUISES, dress } from './silly.js';
import { bust } from './scene.js';
import { voice } from './lines.js';

const HATS = DISGUISES.filter(d => !['trophy', 'sleuth'].includes(d.id));   // those have to be earned

export function makeTale(ui) {
  const { $, el, click, button, openSheet, closeSheet, pick, actor, profile, save, bump, play } = ui;
  let at = null, step = 'puzzle', sorry = '';   // which puzzle is picked (PER is the match), and what the page is showing
  const tale = () => (okTale(profile.tale) ? profile.tale : null);
  const world = () => WORLDS[tale().at];
  const hostId = w => (w.host === 'you' ? profile.disc : w.host);
  const nameOf = w => (hostId(w) === profile.disc ? `Evil ${discById(profile.disc).name.replace(/^The /, '')}` : discById(w.host).name);
  const skins = w => dress(pair(profile.disc, hostId(w)), [ui.myFit(), { wear: hostId(w) === profile.disc ? 'none' : HATS[(WORLDS.indexOf(w) * 4 + 3) % HATS.length].id, die: 'keel' }]);
  const h = (t, cls = '') => el('h3', { textContent: t, className: cls }), p = (t, cls = '') => el('p', { textContent: t, className: cls });
  const said = (w, t) => el('p', { className: 'said' }, el('b', { textContent: `${nameOf(w)}: ` }), t);
  const twist = w => { const t = TWIST[w.id]; return Array.isArray(t) || !t ? null : TWISTS[t]; };
  const house = w => { const t = twist(w), text = HOUSE[w.id] ?? t?.text; return text ? [el('div', { className: 'cheat' }, el('b', { textContent: t?.name ?? 'House rule' }), p(text))] : []; };
  const goal = (w, i) => goalText(levelOf(WORLDS.indexOf(w), i), w.item, w.items);
  /** A puzzle in the last world can bring its own rule. */
  const ownRule = (w, i) => { const t = levelOf(WORLDS.indexOf(w), i).t; return t && !twist(w) ? [el('div', { className: 'cheat' }, el('b', { textContent: TWISTS[t].name }), p(TWISTS[t].text))] : []; };

  function path(t, w) {
    const box = $('tale-path');
    box.replaceChildren(...Array.from({ length: PER + 1 }, (_, i) => {
      const last = i === PER, open = last ? bossOpen(t, w.id) : puzzleOpen(t, w.id, i), done = last ? (t.beat[w.id] ? 1 : 0) : t.done[w.id][i];
      const b = el('button', { className: [last && 'boss', done && 'done', done === 2 && 'star', !open && 'shut', i === at && step === 'puzzle' && 'on'].filter(Boolean).join(' '), disabled: !open }, ...(last ? [el('canvas')] : [String(i + 1)]));
      b.setAttribute('aria-label', `${last ? `Match against ${nameOf(w)}` : `Puzzle ${i + 1}, ${w.puzzles[i][0]}`}${done === 2 ? ', solved first go' : done ? ', done' : open ? '' : ', locked'}`);
      if (last) bust(b.firstChild, hostId(w));
      click(b, () => { at = i; step = 'puzzle'; sorry = ''; draw(); });
      return b;
    }));
  }
  const body = (...kids) => { $('tale-body').replaceChildren(...kids); $('tale-body').scrollTop = 0; };
  const foot = (...kids) => $('tale-foot').replaceChildren(...kids);
  const maps = () => button('Map', '', mapSheet);

  function draw() {
    const t = tale(), w = world(), i = t.at;
    if (at === null) at = nextPuzzle(t, w.id);
    if (at === PER && !bossOpen(t, w.id)) at = nextPuzzle(t, w.id);
    $('tale-title').textContent = w.name;
    $('tale-stars').textContent = `${solved(t, w.id)}/${PER}`;
    $('tale-stars').setAttribute('aria-label', `${solved(t, w.id)} of ${PER} puzzles solved`);
    path(t, w);
    if (step === 'hello') {
      body(h(`${i + 1}. ${w.name}`), p(w.hello), ...house(w));
      foot(button('Get on with it', 'yellow big', () => { step = 'puzzle'; t.met[w.id] = true; save(); draw(); }), maps());
    } else if (step === 'clue') {
      const next = WORLDS[i + 1];
      body(h(next ? `You beat ${nameOf(w)}!` : 'Case closed!'), ...w.clue.split('\n\n').map(x => p(x)), ...(next ? [p(`Next: ${next.name}`, 'good')] : [p('New disguise: The Great Detective', 'good')]));
      foot(button(next ? 'Follow the clue' : 'Go home', 'yellow big', () => (next ? visit(i + 1) : ui.goHome())), maps());
    } else if (at === PER) {
      const n = t.beat[w.id];
      body(h(`You vs ${nameOf(w)}`), said(w, sorry || w.boast), ...house(w), ...(SCORING[w.id] ? [p(SCORING[w.id], 'extra')] : []), p(n ? 'You’ve already beaten them, but they’d love another go.' : 'Win this one and they’ll tell you what they know.', 'soft'));
      foot(button(n ? 'Play again' : 'Play', 'yellow big', fight), maps());
    } else {
      const [title, line] = w.puzzles[at], n = t.done[w.id][at], left = NEED - solved(t, w.id);
      body(h(`${at + 1}. ${title}`), said(w, line), p(goal(w, at), 'goal'), ...ownRule(w, at),
        p(n === 2 ? 'Solved first go. Show-off.' : n ? (helped(t, w.id, at) ? 'Solved, with the answers in front of you.' : 'Solved.') : bossOpen(t, w.id) ? `You can skip this and go and play ${nameOf(w)} if you like.` : `Solve ${left} more to get a match with ${nameOf(w)}.`, 'soft'));
      foot(button(n ? 'Play it again' : 'Play', 'yellow big', () => go(at)), maps());
    }
    ui.restage(world().id);
  }
  function visit(i) {
    const t = tale(); t.at = i; at = null; sorry = ''; step = t.met[WORLDS[i].id] ? 'puzzle' : 'hello';
    save(); closeSheet(); ui.show('tale'); draw();
  }
  function mapSheet() {
    const t = tale(), shots = [];
    openSheet(el('h2', { textContent: 'Where to?' }), el('div', { className: 'worlds' }, ...WORLDS.map((w, i) => {
      const open = worldOpen(t, i), cv = el('canvas'), n = solved(t, w.id), s = stars(t, w.id), b = el('button', { className: [open ? '' : 'shut', i === t.at ? 'on' : ''].join(' ').trim(), disabled: !open }, cv,
        el('span', {}, el('b', { textContent: open ? `${i + 1}. ${w.name}` : `${i + 1}. ???` }), el('small', { textContent: !open ? `Beat ${nameOf(WORLDS[i - 1])} first` : `${n} of ${PER} solved${s ? `, ${s} first go` : ''}${t.beat[w.id] ? `. ${nameOf(w)} beaten` : ''}` })));
      click(b, () => visit(i));
      shots.push(() => ui.paintBoard(cv, w.id));
      return b;
    })), button('Close', '', closeSheet));
    shots.forEach(f => f());
  }

  // Playing ----------------------------------------------------------------
  const shut = () => { ui.onClose(null); closeSheet(); };
  const start = i => { const t = tale(), w = world(); return puzzle.init({ level: levelOf(t.at, i), board: w.id, precious: levelOf(t.at, i).d.filter(d => d[2] === 2).length > 1 ? w.items : w.item, title: !twist(w) && levelOf(t.at, i).t ? TWISTS[levelOf(t.at, i).t].name : `Puzzle ${i + 1}` }); };
  function go(i) {
    const w = world();
    at = i;
    ui.launch({ g: puzzle, state: start(i), level: 'easy', skins: skins(w), tale: { w: w.id, i, goal: goal(w, i) } }, false);
  }
  function fight() {
    const w = world(), last = w.id === 'gold';
    ui.launch({ g: boss, state: boss.init({ length: last ? 4 : 2, count: 6, board: w.id, twist: TWIST[w.id] ?? null }, Math.random() < 0.5 ? 0 : 1), level: levelFor(tale(), w), skins: skins(w), tale: { w: w.id, boast: w.boast } }, true);
  }
  const it = {
    enter() {
      if (tale()) { step = tale().met[world().id] ? 'puzzle' : 'hello'; at = null; sorry = ''; ui.show('tale'); return draw(); }
      openSheet(el('h2', { textContent: 'The Case of the Golden Disc' }), ...INTRO.map(t => p(t)), el('ul', {}, ...[`${WORLDS.length} worlds, one for each board, and most of them mess with the physics.`, `Each has ${PER} puzzles that get harder. Solve ${NEED} and you can play whoever’s in charge.`, 'Miss a puzzle as many times as you like. Solve it first go and you get a gold number.', 'Beat a world and you get to keep its board.'].map(t => el('li', { textContent: t }))),
        button('Put the hat on', 'yellow big', () => { profile.tale = newTale(); visit(0); }));
    },
    place: () => world().id,
    open() { ui.show('tale'); draw(); },
    /** A puzzle has just ended, one way or the other. */
    puzzled(m, won) {
      const t = tale(), { w: id, i } = m.tale, w = WORLDS.find(q => q.id === id), had = t.done[id][i], n = tried(t, id, i, won), cheat = !had && helped(t, id, i);
      if (!won) { save(); return m.again(start(i)); }
      if (!had) bump('puzzled');
      save();
      play('win');
      const after = nextPuzzle(t, id), ready = bossOpen(t, id) && !t.beat[id], more = after < PER && puzzleOpen(t, id, i + 1) && i + 1 < PER && !t.done[id][i + 1] ? i + 1 : after;
      openSheet(el('h2', { textContent: cheat ? 'Solved. Sort of.' : n === 1 ? 'First go!' : had ? 'Did it again!' : 'Solved!' }), p(cheat ? 'You copied. Everybody saw.' : n === 1 ? 'Get you. That’s a gold number.' : n < 6 ? `It took you ${n} goes.` : `It took you ${n} goes. Nobody needs to know.`, 'fine'), said(w, pick(voice(m.skins[1]).hurt)),
        ...(more < PER ? [button('Next puzzle', 'yellow big', () => { shut(); go(more); })] : []),
        ...(ready ? [button(`Play ${nameOf(w)}`, more < PER ? '' : 'yellow big', () => { shut(); at = PER; step = 'puzzle'; it.open(); })] : []),
        button('Back to the story', '', () => { shut(); at = more; step = 'puzzle'; it.open(); }));
      ui.onClose(() => { at = more; step = 'puzzle'; it.open(); });
    },
    /** Starts the puzzle again, whatever is going on. Giving up halfway counts as a go. */
    reset(m) {
      if (m.paused || m.state.phase === 'over') return;
      if (m.pending?.winner === 0) return m.hurry();   // too late, you've done it
      const { i } = m.tale;
      if (m.pending || m.state.left[0] < start(i).left[0]) { play('tap'); return it.puzzled(m, false); }
      play('tap'); m.aimed = null; m.again(start(i));
    },
    /** Shows a shot that works, but only after the host has had a proper go at you. */
    solve(m) {
      const t = tale(), { w: id, i } = m.tale, w = WORLDS.find(q => q.id === id), nags = NAG[m.skins[1].id.replace('-alt', '')];
      if (m.paused || m.state.phase === 'over') return;
      if (!m.told) {
        m.asked = (m.asked ?? 0) + 1;
        $('taunt').textContent = PRESS[m.asked] ?? PRESS[0];
        if (m.asked <= nags.length) { play('bad'); ui.react(1, 'win'); return ui.butIn(1, nags[m.asked - 1]); }
      }
      if (m.pending || m.state.left[0] < start(i).left[0]) it.reset(m);
      if (!m.canAct) return;
      tell(t, id, i); save();
      m.showTip(levelOf(WORLDS.indexOf(w), i).s[0]);
      ui.toast('Follow the arrow, and pull until the dial reaches the blue mark');
    },
    /** The match at the end of a world. won: true, false, or null for a dead heat. */
    finish(m, won) {
      const t = tale(), w = WORLDS.find(q => q.id === m.tale.w);
      at = PER; step = 'puzzle'; sorry = won === null ? 'A draw?! Nobody wants a draw. Again.' : won ? '' : w.sorry;
      if (won) { if (!t.beat[w.id]) bump(`boss_${w.id}`); t.beat[w.id] = true; step = 'clue'; }
      else if (won === false) { (t.lost ??= {})[w.id] = (t.lost[w.id] ?? 0) + 1; if (levelFor(t, w) !== w.level) sorry += ' (They’ve had a few drinks to celebrate. Now’s your chance.)'; }
      save();
    },
    after: won => (won ? 'What do they know?' : 'Back to the story'),
    cast() {
      const w = world(), [me, them] = skins(w);
      return [actor(me, { mood: step === 'clue' ? 'win' : 'idle' }), actor(them, { mood: step === 'clue' ? 'sad' : 'idle' })];
    },
  };
  return it;
}
