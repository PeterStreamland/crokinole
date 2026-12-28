// The tournament screen. js/cup.js decides what happens; this shows it and passes the taps along.
import { TIERS, STAGES, WINNERS, LOSERS, SYMPATHY, newRun, rival, matchOpts, okRun, winMatch, loseMatch, drawMatch, takePerk, choose, eventById } from './cup.js';
import { cards, perkById } from './games/cards.js';
import { discById, pair } from './skins.js';
import { DISGUISES, DEATHS, dress } from './silly.js';
import { bust } from './scene.js';
import { statValue } from './profile.js';

const HATS = DISGUISES.filter(d => d.id !== 'trophy');   // that one has to be won

export function makeCup(ui) {
  const { $, el, click, button, openSheet, closeSheet, show, pick, actor, profile, save, bump, play } = ui;
  const run = () => (okRun(profile.run) ? profile.run : null);
  const nameOf = (r, i = r.stage) => { const v = rival(r, i), n = discById(v.id).name; return v.evil ? `Evil ${n.replace(/^The /, '')}` : n; };
  /** Opponents turn up in the same daft outfit every time you see them. */
  const outfit = (r, i) => ({ wear: rival(r, i).evil ? 'none' : HATS[(i * 5 + r.tier * 3 + r.who.length) % HATS.length].id, die: DEATHS[(i * 3 + 1) % DEATHS.length].id });
  const skins = (r, i = Math.min(r.stage, STAGES.length - 1)) => dress(pair(r.who, rival(r, i).id), [ui.myFit(), outfit(r, i)]);
  const boonText = b => [b.cards && `${b.cards} extra card${b.cards > 1 ? 's' : ''}`, b.disc && `${Math.abs(b.disc)} ${b.disc > 0 ? 'extra' : 'fewer'} disc${Math.abs(b.disc) > 1 ? 's' : ''}`, b.points && `${Math.abs(b.points)} points ${b.points > 0 ? 'up' : 'down'}`].filter(Boolean).join(', ');

  function perkRow(r) {
    if (!r.perks.length) return [];
    return [el('div', { className: 'perk-row', role: 'group', ariaLabel: 'Your perks' }, ...r.perks.map(id => {
      const b = ui.cardEl('button', id, 'mini');
      click(b, () => openSheet(ui.cardEl('div', id, 'full'), button('Lovely', 'yellow', closeSheet)));
      return b;
    }))];
  }
  function ladder(r) {
    $('cup-ladder').replaceChildren(...STAGES.map((s, i) => {
      const cv = el('canvas'), n = el('li', { className: i < r.stage ? 'beaten' : i === r.stage ? 'next' : '', title: `${s.name}: ${nameOf(r, i)}` }, cv);
      n.setAttribute('aria-label', `${s.name}, ${nameOf(r, i)}${i < r.stage ? ', beaten' : i === r.stage ? ', next' : ''}`);
      bust(cv, r.order[i]);
      if (rival(r, i).evil) n.classList.add('evil');
      return n;
    }));
  }
  const body = (...kids) => { $('cup-body').replaceChildren(...kids); $('cup-body').scrollTop = 0; };
  const foot = (...kids) => $('cup-foot').replaceChildren(...kids);
  const h = (t, cls = '') => el('h3', { textContent: t, className: cls }), p = (t, cls = '') => el('p', { textContent: t, className: cls });
  const next = () => { save(); draw(); ui.restage(); };

  const STEPS = {
    map(r) {
      const v = rival(r), boon = boonText(r.boon);
      $('cup-title').textContent = v.stage.name;
      body(h(`You vs ${nameOf(r)}`), p(v.stage.where), el('div', { className: 'cheat' }, el('b', { textContent: v.cheat.name }), p(v.cheat.text)),
        ...(r.sorry ? [p(r.sorry, 'soft')] : []), ...(boon ? [p(`This match: ${boon}`, 'extra')] : []),
        ...(r.tier && !v.evil ? [p(`They’ve also got: ${r.foePerks.map(id => perkById(id).name).join(', ')}`, 'soft')] : []), ...perkRow(r));
      foot(button(r.live ? 'Back to the match' : 'Play', 'yellow big', () => go(r)), button('Give up', 'small', () => quit(r)));
    },
    perk(r) {
      $('cup-title').textContent = 'You won!';
      body(h('Pick a perk'), p('It lasts for the rest of the tournament. The final’s against your evil twin, and they’ll have it too.', 'soft'),
        el('div', { className: 'draft' }, ...r.offer.map(id => { const b = ui.cardEl('button', id, 'full'); click(b, () => { play('great'); takePerk(r, id); next(); }); return b; })));
      foot();
    },
    event(r) {
      const e = eventById(r.event);
      $('cup-title').textContent = 'Meanwhile…';
      body(h(e.title), p(e.text), el('div', { className: 'options' }, ...e.choices.map((c, i) => button(c.t, '', () => { choose(r, i); play(r.told.gains.some(g => !g.good) ? 'bad' : 'great'); next(); }))));
      foot();
    },
    told(r) {
      $('cup-title').textContent = 'Well.';
      body(h(eventById(r.event).title), p(r.told.text), el('ul', { className: 'gains' }, ...r.told.gains.map(g => el('li', { textContent: g.text, className: g.good ? 'good' : 'bad' }))));
      foot(button('Moving on', 'yellow big', () => { r.step = 'map'; r.sorry = null; next(); }));
    },
    champion(r) {
      const t = TIERS[r.tier];
      $('cup-title').textContent = 'CHAMPION!';
      body(h(`You’ve won ${t.name.replace('The', 'the')}`), p(t.prize), p(r.words), p(`${r.played} match${r.played > 1 ? 'es' : ''}, ${r.perks.length} perks, no dignity.`, 'soft'),
        p(r.tier < TIERS.length - 1 ? `Next time it’s ${TIERS[r.tier + 1].name.replace('The', 'the')}. Everybody’s better, and they’ve got perks too.` : 'There’s nothing left to win. Go outside.', 'good'));
      foot(button('Take it home', 'yellow big', () => done(r)));
    },
    out(r) {
      $('cup-title').textContent = 'You’re out';
      body(h(`Finished by ${nameOf(r)} in the ${rival(r).stage.name.replace('The ', '')}`), p(r.words), p(`Matches won: ${r.stage} of ${STAGES.length}. Any cards you unlocked are yours to keep.`, 'soft'), ...perkRow(r));
      foot(button('Enter again', 'yellow big', () => { done(r, false); cup.enter(); }), button('Home', 'small', () => done(r)));
    },
  };
  function draw() {
    const r = run();
    if (!r) return ui.goHome();
    const lives = $('cup-lives');
    lives.replaceChildren(...Array.from({ length: r.lives }, () => el('i')));
    lives.setAttribute('aria-label', `${r.lives} lives left`);
    $('cup').dataset.step = r.step;
    ladder(r); STEPS[r.step](r);
    if (r.step === 'champion') play('win');
  }
  function done(r, home = true) { profile.build = r.perks; profile.run = null; save(); if (home) ui.goHome(); }
  function quit(r) {
    openSheet(el('h2', { textContent: 'Give up?' }), p('Your run ends here. Your perks go in the bin and everybody will talk about you.'),
      button('Keep going', 'yellow', closeSheet), button('Yes, I’m a quitter', '', () => { closeSheet(); done(r); }));
  }
  function go(r) {
    const v = rival(r), live = r.live && r.live.phase !== 'over' ? r.live : null;
    ui.launch({ state: live ? structuredClone(live) : cards.init(matchOpts(r, ui.myCards()), Math.random() < 0.5 ? 0 : 1), level: v.level, skins: skins(r), resumed: !!live });
  }

  const cup = {
    label: () => { const r = run(); return r ? (r.step === 'champion' ? 'Your plunger!' : r.stage < STAGES.length ? `Cup: ${r.stage + 1} of ${STAGES.length}` : 'Tournament') : 'Tournament'; },
    enter() {
      if (run()) return cup.open();
      const t = TIERS[Math.min(statValue('cup_won'), TIERS.length - 1)];
      openSheet(el('h2', { textContent: t.name }), p('The world’s least prestigious crokinole tournament.'),
        el('ul', {}, ...[
          'Six card matches in a row, one short round each. The last one is against your evil twin.',
          'Every opponent cheats in their own special way. You’ll be told how.',
          'You’ve got three lives. Lose a match and you lose a life, then try them again.',
          'Win and you get a perk that lasts all tournament. Then something stupid happens.',
          'Winning matches unlocks new cards for good, even if you get knocked out.',
        ].map(x => el('li', { textContent: x }))), p(`First prize: ${t.name.replace('The', 'the')}. ${t.prize}`, 'fine'),
        button('Sign the waiver', 'yellow big', () => { closeSheet(); ui.select(); }));
    },
    begin(who) { profile.run = newRun(who, statValue('cup_won')); save(); cup.open(); },
    open() { if (!run()) return ui.goHome(); ui.show('cup'); draw(); ui.restage(); },
    /** Called every turn, so closing the page never costs you a match. */
    keep(state) { const r = run(); if (r && state.phase !== 'over') { r.live = state; save(); } },
    /** won: true, false, or null for a dead heat. */
    finish(won) {
      const r = run();
      if (!r) return;
      r.sorry = null;
      if (won === null) { drawMatch(r); r.sorry = 'A dead heat. Nobody knows what to do, so you’re playing it again.'; }
      else if (won) { bump('cup_beat'); winMatch(r); if (r.step === 'champion') { bump('cup_won'); r.words = pick(WINNERS); } }
      else { loseMatch(r); if (r.step === 'out') r.words = pick(LOSERS); else r.sorry = pick(SYMPATHY); }
      profile.build = r.perks;
      save();
    },
    /** What the button on the result screen says. */
    after() { const r = run(); return !r ? 'Carry on' : { champion: 'Collect your plunger', out: 'Face the music', perk: 'Pick a perk', map: r.boon.cards ? `Try again (${r.lives} ${r.lives > 1 ? 'lives' : 'life'} left)` : 'Play it again' }[r.step]; },
    /** Who's standing about on the tournament screen. */
    cast() {
      const r = run();
      if (!r) return [];
      const beaten = r.step === 'perk' || r.step === 'champion', at = Math.max(0, Math.min(STAGES.length - 1, r.stage - (beaten ? 1 : 0))), [me, them] = skins(r, at), e = r.step === 'event' || r.step === 'told' ? eventById(r.event) : null;
      if (r.step === 'champion') return [actor({ ...me, wear: 'trophy' }, { mood: 'win' }), actor(them, { mood: 'sad' })];
      if (r.step === 'perk') return [actor(me, { mood: 'win' }), actor(them, { mood: 'sad' })];
      if (r.step === 'out') return [actor(me, { mood: 'sad' }), actor(them, { mood: 'win' })];
      if (e) return e.who ? [actor(me), actor(dress(pair(r.who, e.who), [{}, {}])[1])] : [actor(me, { mood: r.step === 'told' && r.told.gains.some(g => !g.good) ? 'sad' : 'idle' })];
      return [actor(me), actor(them)];
    },
  };
  return cup;
}
