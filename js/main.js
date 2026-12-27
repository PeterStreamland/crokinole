// Screens and the glue between them.
import { GAMES, gameById } from './games/index.js';
import { LEVELS } from './ai.js';
import { DISCS, BOARDS, pair, discById, boardById, drawFace } from './skins.js';
import { profile, save, unlocked, statValue, bump, newUnlocks } from './profile.js';
import { Renderer, drawDisc, FACE, faceOf } from './render.js';
import { Match } from './match.js';
import { Online } from './online.js';
import { newCode, cleanCode, customRelay } from './net.js';
import { play, wake, buzz } from './audio.js';
import { voice, pick } from './lines.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const click = (n, fn) => n.addEventListener('click', e => { wake(); play('tap'); fn(e); });

const SCREENS = ['home', 'select', 'lobby', 'match', 'result'];
const show = id => { for (const s of SCREENS) $(s).hidden = s !== id; };

/** Draws a character on a canvas, sized to its box. */
function portrait(cv, who, opts = {}) {
  const size = cv.clientWidth || cv.parentElement?.clientWidth || 80, k = Math.min(3, devicePixelRatio || 1);
  cv.width = cv.height = Math.round(size * k);
  const c = cv.getContext('2d'), r = size * k * 0.45;
  c.translate(cv.width / 2, cv.height / 2);
  drawDisc(c, r, who.base, who.edge, who.paint);
  if (opts.face !== false) { c.translate(0, -r * 0.04); drawFace(c, r * 0.9, who, { lx: opts.lx ?? 0, ly: opts.ly ?? 0, mood: opts.mood }); }
}

// Home -------------------------------------------------------------------
let game = gameById(profile.game) ?? GAMES[0];

function demoState(g) {
  const s = g.init({ length: g.length.def }, 0);
  if (g.board === 'crokinole' && !s.discs.length) {
    [[2.4, 200, 0], [5.4, 330, 1], [6.3, 75, 0], [9.6, 250, 1], [9.3, 25, 0], [5.6, 140, 1], [3, 40, 1]].forEach(([r, a, o], i) =>
      s.discs.push({ id: i + 1, x: r * Math.cos(a * Math.PI / 180), y: r * Math.sin(a * Math.PI / 180), r: 0.75, m: 1, o, k: 'd' }));
    if (s.bump) s.bump = [0, -1, 1, 1, -1, 0, 0, -1];
  }
  return s;
}
function paintHome() {
  document.querySelectorAll('.game canvas').forEach((cv, i) => {
    const g = GAMES[i], r = new Renderer(cv);
    r.calm = true;
    r.setGame(g, boardById(profile.board));
    const s = demoState(g);
    r.draw({ state: s, discs: s.discs, skins: pair(profile.disc, profile.disc === 'karl' ? 'lauren' : 'karl'), faces: profile.faces, focus: { x: 0, y: 0 } }, 0);
  });
}
function buildHome() {
  $('games').replaceChildren(...GAMES.map(g => el('div', { className: 'game' }, el('canvas'), el('h3', { textContent: g.name }), el('p', { textContent: g.tagline }))));
  const go = i => $('games').scrollTo({ left: Math.max(0, Math.min(GAMES.length - 1, i)) * $('games').clientWidth, behavior: 'smooth' });
  const dots = GAMES.map((g, i) => { const b = el('button', { className: g === game ? 'on' : '' }); b.setAttribute('aria-label', g.name); click(b, () => go(i)); return b; });
  const step = (text, by) => { const b = el('button', { className: 'step', textContent: text }); click(b, () => go(GAMES.indexOf(game) + by)); return b; };
  $('dots').replaceChildren(step('Previous', -1), ...dots, step('Next', 1));
  const mark = () => {
    const i = Math.max(0, Math.min(GAMES.length - 1, Math.round($('games').scrollLeft / $('games').clientWidth)));
    game = GAMES[i];
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
    if (profile.game !== game.id) { profile.game = game.id; save(); }
  };
  $('games').addEventListener('scroll', () => { if ($('games').clientWidth) mark(); }, { passive: true });
  $('games').addEventListener('keydown', e => {
    const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (k) { e.preventDefault(); $('games').scrollBy({ left: k * $('games').clientWidth, behavior: 'smooth' }); }
  });
}
function goHome() {
  current?.stop(); current = null;
  link?.close(); link = null;
  history.replaceState(null, '', location.pathname + location.search);
  show('home');
  requestAnimationFrame(() => { $('games').scrollLeft = GAMES.indexOf(game) * $('games').clientWidth; paintHome(); });
}

// Sheets -----------------------------------------------------------------
const sheet = $('sheet');
function openSheet(...kids) {
  $('sheet-body').replaceChildren(...kids);
  if (!sheet.open) sheet.showModal();
  $('sheet-body').scrollTop = 0;
}
const closeSheet = () => { if (sheet.open) sheet.close(); };
let onSheetClose = null;
sheet.addEventListener('close', () => { const f = onSheetClose; onSheetClose = null; f?.(); });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });

const button = (text, cls, fn) => { const b = el('button', { className: `btn ${cls}`, textContent: text }); click(b, fn); return b; };
function seg(label, choices, value, onPick) {
  const box = el('div', { className: 'seg' });
  for (const c of choices) {
    const b = el('button', { textContent: c.t, className: c.v === value ? 'on' : '' });
    b.setAttribute('aria-pressed', c.v === value);
    click(b, () => { for (const x of box.children) { x.className = x === b ? 'on' : ''; x.setAttribute('aria-pressed', x === b); } onPick(c.v); });
    box.append(b);
  }
  return label ? el('div', { className: 'row' }, el('h3', { textContent: label }), box) : box;
}
const GUIDES = [{ v: 'full', t: 'Full' }, { v: 'short', t: 'Short' }, { v: 'off', t: 'Off' }];

function rulesSheet(g) {
  openSheet(el('h2', { textContent: g.name }), el('ul', {}, ...g.help.map(t => el('li', { textContent: t }))),
    el('h3', { textContent: 'Controls' }),
    el('p', { textContent: 'Drag on the board to aim, or tap where you want to go. Pull the power pad down and let go to flick. Slide back to the top to cancel.' }),
    button('Got it', 'yellow', closeSheet));
}
function settingsSheet() {
  const name = el('input', { id: 'player-name', value: profile.name, maxLength: 14, autocomplete: 'off' });
  name.addEventListener('input', () => { profile.name = name.value.trim() || 'Player'; save(); });
  const onOff = [{ v: true, t: 'On' }, { v: false, t: 'Off' }];
  const set = k => v => { profile[k] = v; save(); if (k === 'faces') paintHome(); };
  openSheet(el('h2', { textContent: 'Settings' }),
    el('div', { className: 'row' }, el('label', { htmlFor: 'player-name' }, el('h3', { textContent: 'Your name' })), name),
    seg('Sound', onOff, profile.sound, set('sound')), seg('Vibration', onOff, profile.buzz, set('buzz')),
    seg('Silly faces', onOff, profile.faces, set('faces')),
    button('Done', 'yellow', closeSheet));
}
function lockerSheet() {
  const grid = el('div', { className: 'items' }), jobs = [];
  for (const b of BOARDS) {
    const open = unlocked(b), cv = el('canvas');
    const n = el('button', { className: `${open ? '' : 'locked'} ${profile.board === b.id ? 'on' : ''}` }, cv, el('span', { textContent: b.name }));
    if (!open) n.append(el('small', { textContent: `${b.need.text} (${statValue(b.need.stat)}/${b.need.n})` }));
    click(n, () => { if (!open) return; profile.board = b.id; save(); paintHome(); lockerSheet(); });
    grid.append(n);
    jobs.push(() => { const r = new Renderer(cv); r.calm = true; r.setGame(GAMES[0], b); r.draw({ state: GAMES[0].init({ length: 1 }, 0), discs: [], skins: pair('ryan', 'karl') }, 0); });
  }
  const at = $('sheet-body').scrollTop;
  openSheet(el('h2', { textContent: 'Locker' }),
    el('p', { className: 'fine', textContent: `${statValue('wins')} wins, ${statValue('twenties')} twenties, ${statValue('played')} matches. Wins count against the computer or online.` }),
    el('h3', { textContent: 'Boards' }), grid, button('Done', 'yellow', closeSheet));
  $('sheet-body').scrollTop = at;
  jobs.forEach(j => j());
}

// Set-up -----------------------------------------------------------------
let plan = null;       // { kind, g, length, level, guide }

function setupSheet(kind) {
  const g = game;
  plan = { kind, g, length: g.length.def, level: profile.level, guide: profile.guide };
  const parts = [el('h2', { textContent: g.name }),
    seg(g.length.label, g.length.choices, plan.length, v => { plan.length = v; })];
  if (kind === 'cpu') parts.push(seg('Computer', Object.entries(LEVELS).map(([v, l]) => ({ v, t: l.name })), plan.level, v => { plan.level = profile.level = v; save(); }));
  parts.push(seg('Aiming line', GUIDES, plan.guide, v => { plan.guide = profile.guide = v; save(); }));
  parts.push(button(kind === 'host' ? 'Create match' : 'Choose characters', 'yellow big', () => { closeSheet(); openSelect(); }));
  if (kind === 'host') {
    const box = el('input', { id: 'join-code', className: 'codebox', maxLength: 6, placeholder: 'CODE', autocomplete: 'off', autocapitalize: 'characters' });
    box.setAttribute('aria-label', 'Match code');
    const err = el('p', { className: 'fine' });
    parts.push(el('h3', { textContent: 'Or join a friend' }), el('div', { className: 'two' }, box, button('Join', '', () => {
      const code = cleanCode(box.value);
      if (code.length !== 6) { err.textContent = 'Codes are six letters or numbers.'; return; }
      closeSheet(); joinWith(code);
    })), err);
  }
  openSheet(...parts);
}

const HOSTED = () => !!window.claude;   // the claude.ai preview blocks all outside connections
function onlineBlocked() {
  const why = HOSTED() ? 'This preview can’t connect to other phones. Online play works once the game is on its own web address. Same phone and vs computer both work here.'
    : !crypto?.subtle ? 'Online play needs a secure (https) address.' : null;
  if (why) openSheet(el('h2', { textContent: 'Online isn’t available here' }), el('p', { textContent: why }), button('OK', 'yellow', closeSheet));
  return !!why;
}
function joinWith(code) {
  if (onlineBlocked()) return;
  plan = { kind: 'guest', code };
  openSelect();
}

// Character select -------------------------------------------------------
let picks, slot;
function openSelect() {
  const first = unlocked(discById(profile.disc)) ? profile.disc : DISCS[0].id;
  picks = [first, null]; slot = 0;
  show('select');
  $('roster').replaceChildren(...DISCS.map(d => {
    const b = el('button', { className: unlocked(d) ? '' : 'locked' }, el('canvas'));
    b.setAttribute('aria-label', unlocked(d) ? d.name : `Locked. ${d.need.text}`);
    click(b, () => choose(d));
    return b;
  }));
  const dice = el('button', { textContent: '?', className: 'dice' });
  dice.setAttribute('aria-label', 'Random character');
  click(dice, () => choose(pick(DISCS.filter(unlocked))));
  $('roster').append(dice);
  DISCS.forEach((d, i) => portrait($('roster').children[i].firstChild, d));
  if (plan.kind === 'local') $('select-title').textContent = 'Player 1, pick';
  else $('select-title').textContent = 'Pick your player';
  $('lock-in').disabled = false;
  choose(discById(first), true);
}
function choose(d, quiet) {
  const open = unlocked(d);
  if (open) picks[slot] = d.id;
  $('lock-in').disabled = !open;
  $('lock-in').textContent = open ? 'Lock in' : 'Locked';
  [...$('roster').children].forEach((b, i) => b.classList.toggle('on', DISCS[i] === d));
  const v = voice(d);
  $('who-bio').textContent = open ? d.bio : `Locked. ${d.need.text} to unlock ${d.name}.`;
  $('who-line').textContent = open ? `“${pick(v.taunt)}”` : '';
  $('who-stats').replaceChildren(...(open ? Object.entries(v.stats) : []).map(([k, n]) => {
    const i = el('i'); i.style.width = `${Math.min(100, n * 10)}%`;
    return el('div', { className: 'stat' }, el('span', { textContent: k }), el('span', {}, i));
  }));
  paintCorners(open ? null : d);
  if (!quiet) buzz(8);
}
function paintCorners(locked) {
  const both = pair(picks[0], picks[1] ?? 'karl');
  for (const p of [0, 1]) {
    const c = $(`corner${p}`), cv = c.querySelector('canvas'), known = picks[p] !== null;
    c.classList.toggle('on', p === slot || (p === 0 && slot === 1));
    if (known) portrait(cv, both[p], { lx: p ? -1 : 1 });
    else { portrait(cv, { base: '#1228a3', edge: '#0b1038' }, { face: false }); const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.font = `${cv.width * 0.5}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, 0); }
    c.querySelector('b').textContent = known ? both[p].name : plan.kind === 'cpu' ? 'Computer' : plan.kind === 'local' ? 'Player 2' : 'Your friend';
  }
}
function lockIn() {
  play('great');
  if (slot === 0) { profile.disc = picks[0]; save(); }
  if (plan.kind === 'local' && slot === 0) {
    slot = 1; $('select-title').textContent = 'Player 2, pick';
    choose(discById(picks[0] === 'karl' ? 'ryan' : 'karl'), true);
    return;
  }
  if (plan.kind === 'host') return openLobby('host', newCode());
  if (plan.kind === 'guest') return openLobby('guest', plan.code);
  if (plan.kind === 'cpu') {
    // Slot-machine shuffle before the opponent is revealed. Locked characters can turn up too.
    slot = 1; $('lock-in').disabled = true;
    const pool = DISCS.filter(d => d.id !== picks[0]);
    let n = 0;
    const spin = () => {
      if ($('select').hidden) return;
      picks[1] = pool[Math.floor(Math.random() * pool.length)].id; paintCorners(); play('tick');
      if (++n < 12) setTimeout(spin, 50 + n * 12); else setTimeout(startOffline, 450);
    };
    return spin();
  }
  startOffline();
}

// Starting and running ---------------------------------------------------
let current = null, link = null, view = null;

function startOffline() {
  if ($('select').hidden) return;
  const { g, kind, length, level, guide } = plan;
  const state = g.init({ length }, Math.random() < 0.5 ? 0 : 1);
  launch({ g, state, kind, me: 0, level, guideMode: guide, skins: pair(picks[0], picks[1]),
    names: kind === 'cpu' ? [profile.name, 'CPU'] : ['Player 1', 'Player 2'] });
}

function launch(o, splash = true) {
  closeSheet();
  current?.stop();
  show('match');
  view ??= new Renderer($('board'));
  view.setGame(o.g, boardById(profile.board));
  for (const p of [0, 1]) {
    const n = $(`plate${p}`), s = o.skins[p];
    n.style.setProperty('--c', s.base); n.style.setProperty('--e', s.edge);
    n.style.color = ['pale', 'gold', 'grey', 'tan', 'teal', 'sludge', 'purple'].includes(s.group) ? '#0b1038' : '#fff';
    n.querySelector('strong').style.textShadow = n.style.color === 'rgb(11, 16, 56)' ? 'none' : '';
    n.querySelector('.nm').style.color = '#fff';
    n.querySelector('.nm').textContent = o.names[p];
    portrait(n.querySelector('canvas'), s, { lx: p ? -1 : 1 });
    $(`say${p}`).hidden = true;
  }
  $('toast').hidden = true;
  $('spin').hidden = !o.g.spin;
  const begin = () => { current = new Match({ ...o, view, ui, paused: false }); };
  if (!splash) return begin();
  const z = $('splash');
  z.hidden = false;
  [...z.querySelectorAll('.half')].forEach((h, p) => {
    h.style.background = `repeating-linear-gradient(112deg,transparent 0 46px,rgba(0,0,0,.1) 46px 92px),${o.skins[p].base}`;
    h.querySelector('b').textContent = o.skins[p].name;
    h.querySelector('p').textContent = pick(voice(o.skins[p]).intro);
    portrait(h.querySelector('canvas'), o.skins[p], { lx: p ? -1 : 1 });
  });
  play('win');
  let gone = false;
  const done = () => { if (gone) return; gone = true; z.hidden = true; z.onclick = null; if (!$('match').hidden) begin(); };
  // Online messages can arrive during the splash, so online matches start underneath it.
  if (o.kind === 'online') { gone = true; begin(); const hide = () => { z.hidden = true; z.onclick = null; }; z.onclick = hide; setTimeout(hide, 2600); return; }
  z.onclick = done;
  setTimeout(done, 2600);
}

let toastTimer; const sayTimer = [];
const HINTS = {
  arc: 'Slide your disc along the line, aim, then pull the pad down and let go.',
  fixed: 'Aim, then pull the pad. Drag the wooden rim to spin the board.',
  pick: 'Tap one of your discs, aim, then pull the pad and let go.',
};
const ui = {
  hud(m) {
    const h = m.g.hud(m.state), playing = m.state.phase === 'aim';
    for (const p of [0, 1]) {
      const n = $(`plate${p}`);
      n.classList.toggle('on', playing ? m.state.turn === p : true);
      n.querySelector('strong').textContent = h.big[p];
      $(`tag${p}`).textContent = h.tags[p];
      $(`pips${p}`).replaceChildren(...(h.left ? Array.from({ length: Math.max(0, h.left[p]) }, () => el('i')) : []));
    }
    const mid = $('mid-top');
    if (typeof h.center === 'string') mid.textContent = h.center;
    else {
      const on = h.center.on, cv = el('canvas');
      if (FACE[on]) { mid.replaceChildren(cv); portrait(cv, { base: FACE[on][0], edge: FACE[on][1] }, { face: false }); }
      else if (on === 'a' || on === 'b') { mid.replaceChildren(cv); const f = faceOf({ k: on, id: on === 'a' ? 1 : 9 }, m.skins); portrait(cv, { base: f[0], edge: f[1], paint: f[2] }, { face: false }); }
      else mid.textContent = on === 'colour' ? 'Colour' : 'Open';
    }
    $('mid-sub').textContent = h.under;
    const mine = m.isMine() && playing;
    document.querySelector('.controls').classList.toggle('off', !mine);
    const place = playing ? m.g.placement(m.state).type : null;
    const who = m.names[m.state.turn];
    $('hint').textContent = !playing ? '' : mine ? (m.kind === 'local' ? `${who}: ` : '') + HINTS[place]
      : m.kind === 'cpu' ? 'The computer is thinking. Probably.' : `Waiting for ${who} to flick.`;
    portrait($('pad').querySelector('canvas'), m.skins[mine || m.kind === 'local' ? m.state.turn : m.me]);
    if (m.g.spin) drawSpin(m);
    ui.clock(m);
  },
  clock(m) {
    const t = Math.ceil(m.clock);
    $('clock').hidden = !(t > 0 && m.state.phase === 'aim');
    $('clock').textContent = `${t}s`; $('clock').classList.toggle('hot', t <= 10);
  },
  say(p, text) {
    const n = $(`say${p}`);
    $(`say${1 - p}`).hidden = true;   // one at a time: they overlap on a phone
    n.hidden = true; n.textContent = text; void n.offsetWidth; n.hidden = false;
    clearTimeout(sayTimer[p]); sayTimer[p] = setTimeout(() => { n.hidden = true; }, 1500 + text.length * 45);
  },
  toast(text, kind = 'info') {
    const n = $('toast');
    n.textContent = text; n.className = `toast ${kind}`; n.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { n.hidden = true; }, 2300);
  },
  power(p) { $('pad').style.setProperty('--p', p); $('pad').setAttribute('aria-valuenow', Math.round(p * 100)); },
  card(m, next) {
    const h = m.state.history[m.state.history.length - 1], curl = m.g.id === 'curl';
    const cvs = [el('canvas'), el('canvas')];
    const title = h.winner < 0 ? 'Dead heat' : `${m.names[h.winner]} take${m.names[h.winner] === 'You' ? '' : 's'} it`;
    const word = m.g.id === 'knockout' ? 'discs left' : m.g.id === 'pool8' ? 'racks' : curl ? 'this end' : 'points';
    onSheetClose = next;
    openSheet(el('h2', { textContent: title }),
      el('div', { className: 'tally' }, cvs[0], el('span', { textContent: word }), cvs[1], el('b', { textContent: h.pts[0] }), el('span', { textContent: 'to' }), el('b', { textContent: h.pts[1] })),
      el('p', { className: 'fine', textContent: `Match score ${m.state.match[0]} – ${m.state.match[1]}` }),
      button('Next round', 'yellow', closeSheet));
    cvs.forEach((c, p) => portrait(c, m.skins[p], { mood: h.winner === p ? 'happy' : h.winner < 0 ? 'calm' : 'scared' }));
    m.cardTimer = setTimeout(closeSheet, 6000);
  },
  uncard() { onSheetClose = null; closeSheet(); },
  link(m) {
    if (m.kind !== 'online') return;
    if (!link?.ch?.up) ui.toast('Reconnecting…', 'bad');
    else if (m.peerAlive === false) ui.toast(`${m.names[1 - m.me]} dropped out. Holding their seat…`, 'bad');
  },
  left(m) {
    if (m.state.phase === 'over') { ui.toast(`${m.names[1 - m.me]} has left`); $('again').disabled = true; $('again').textContent = 'They’ve gone home'; return; }
    onSheetClose = goHome;
    openSheet(el('h2', { textContent: `${m.names[1 - m.me]} ran away` }), el('p', { textContent: 'They left the match. We’re calling that a moral victory.' }), button('Home', 'yellow', closeSheet));
  },
  over(m) {
    const s = m.state, w = s.winner, draw = w < 0, mine = m.kind === 'local' || w === m.me;
    bump('played'); bump(`play_${m.g.id}`);
    if (m.kind !== 'local' && !draw && w === m.me) { bump('wins'); bump(`win_${m.g.id}`); if (m.level === 'hard') bump('winHard'); }
    save();
    closeSheet();
    show('result');
    $('res-title').textContent = draw ? 'Dead heat!' : m.kind === 'local' ? `${m.names[w]} wins!` : mine ? 'You win!' : 'You lose!';
    const a = draw ? 0 : w;
    portrait($('res-win'), m.skins[a], { mood: 'happy' });
    portrait($('res-lose'), m.skins[1 - a], { mood: draw ? 'happy' : 'scared' });
    // The winner gloats, or if you lost, your own character gets the last word.
    const speaker = draw ? 0 : mine ? w : 1 - w, v = voice(m.skins[speaker]);
    $('res-line').textContent = `“${draw ? pick(v.bad) : mine ? v.win : v.lose}”`;
    $('res-rounds').replaceChildren(...s.history.map(h => el('div', {}, el('b', { textContent: h.pts[0] }), el('span', { textContent: h.winner < 0 ? 'tie' : h.winner === 0 ? '◀' : '▶' }), el('b', { textContent: h.pts[1] }))));
    const got = newUnlocks();
    $('res-unlock').hidden = !got.length;
    if (got.length) $('res-unlock').textContent = `New board unlocked: ${got.map(i => i.name).join(', ')}. It’s in your locker.`;
    $('again').disabled = false; $('again').textContent = 'Rematch';
    if (m.kind === 'online' && link?.peerGone) { $('again').disabled = true; $('again').textContent = 'They’ve gone home'; }
    play(mine && !draw ? 'win' : 'lose'); buzz([40, 60, 90]);
  },
};
function drawSpin(m) {
  $('spin').replaceChildren(...seg(null, [{ v: -1, t: 'Bend left' }, { v: 0, t: 'Straight' }, { v: 1, t: 'Bend right' }], m.spin, v => { m.spin = v; m.touched(); }).children);
}

// Online -----------------------------------------------------------------
let wantRematch = false, theyWant = false;

const handlers = {
  status(up) { if (!$('lobby').hidden) lobbyStatus(up); },
  joined() { hostStart(); },
  start(cfg, state) { begin(cfg, state, true); },
  full() { $('lobby-status').textContent = 'That match already has two players.'; link?.close(false); link = null; },
  rematch() { theyWant = true; if (wantRematch) hostStart(); else if (!$('result').hidden) { $('again').textContent = 'They want a rematch!'; play('turn'); } },
};
let lobbyTimer;
function lobbyStatus(up) {
  $('lobby-status').textContent = !up ? 'Connecting…' : link?.role === 'host' ? 'Waiting for your friend…' : 'Finding the match…';
}
function openLobby(role, code) {
  if (onlineBlocked()) return;
  show('lobby');
  link?.close();
  link = new Online(role, code, { name: profile.name, disc: profile.disc }, { ...handlers });
  $('lobby-host').hidden = role !== 'host';
  $('code').textContent = code;
  lobbyStatus(0);
  const mine = link;
  link.open().catch(() => { $('lobby-status').textContent = 'Couldn’t start online play on this browser.'; });
  clearTimeout(lobbyTimer);
  lobbyTimer = setTimeout(() => {
    if (link !== mine || $('lobby').hidden) return;
    if (!mine.ch?.up) $('lobby-status').textContent = 'Can’t reach the relay servers. Some work or school Wi-Fi blocks them, so try mobile data.';
    else if (role === 'guest') $('lobby-status').textContent = 'No answer yet. Check the code, and that your friend still has the match open.';
  }, 12000);
}
const inviteUrl = () => { const r = customRelay(); return `${location.origin}${location.pathname}${r ? `?relay=${encodeURIComponent(r)}` : ''}#join-${link.code}`; };

function hostStart() {
  wantRematch = theyWant = false;
  const cfg = { mode: plan.g.id, length: plan.length, guide: plan.guide };
  const first = link.cfg ? 1 - link.state.first : Math.random() < 0.5 ? 0 : 1;
  const state = plan.g.init({ length: plan.length }, first);
  link.begin(cfg, state);
  begin(cfg, state, true);
}
function begin(cfg, state, splash) {
  const g = gameById(cfg.mode), me = link.seat, them = { ...link.peer };
  wantRematch = theyWant = false;
  const names = me === 0 ? [profile.name, them.name] : [them.name, profile.name];
  const ids = me === 0 ? [profile.disc, them.disc] : [them.disc, profile.disc];
  onSheetClose = null;
  launch({ g, state: structuredClone(state), kind: 'online', me, guideMode: cfg.guide, skins: pair(...ids), names, online: link }, splash);
}
function rejoin() {
  const s = Online.saved();
  if (!s || !s.cfg || !s.peerId || !gameById(s.cfg.mode) || HOSTED()) return false;
  onSheetClose = () => { if (!link) Online.forget(); };
  openSheet(el('h2', { textContent: 'Match in progress' }), el('p', { textContent: `You were playing ${gameById(s.cfg.mode).name} with ${s.peer.name}.` }),
    button('Get back in', 'yellow big', () => {
      onSheetClose = null;
      plan = { kind: s.role, g: gameById(s.cfg.mode), length: s.cfg.length, guide: s.cfg.guide };
      link = Online.resume(s, { name: profile.name, disc: profile.disc }, { ...handlers });
      link.open(); begin(s.cfg, s.state, false);
    }), button('Forget it', '', closeSheet));
  return true;
}

// Controls ---------------------------------------------------------------
function bindControls() {
  const pad = $('pad');
  let id = null, y0 = 0;
  const travel = () => pad.clientHeight - 74;
  pad.addEventListener('pointerdown', e => {
    wake();
    if (!current?.canAct || id !== null) return;
    id = e.pointerId; y0 = e.clientY; pad.setPointerCapture(id);
  });
  const setP = p => { current.power = p; current.ui.power(p); if (current.g.curved) current.dirty = true; };
  let notch = 0;
  pad.addEventListener('pointermove', e => {
    if (e.pointerId !== id || !current?.canAct) return;
    const p = Math.max(0, Math.min(1, (e.clientY - y0) / travel()));
    setP(p);
    const n = Math.floor(p * 10); if (n !== notch) { notch = n; play('tick'); }
  });
  pad.addEventListener('pointerup', e => {
    if (e.pointerId !== id) return;
    id = null;
    if (!current) return;
    const p = current.power;
    if (p > 0.03 && current.canAct) current.fire(p * 1000);
    current.power = 0; ui.power(0);
  });
  pad.addEventListener('pointercancel', () => { id = null; if (current) { current.power = 0; ui.power(0); } });

  const dial = $('dial');
  let x = null, off = 0;
  dial.addEventListener('pointerdown', e => { x = e.clientX; dial.setPointerCapture(e.pointerId); });
  dial.addEventListener('pointermove', e => {
    if (x === null || !current?.canAct) return;
    const dx = e.clientX - x; x = e.clientX; off += dx;
    dial.style.setProperty('--x', `${off}px`);
    current.turnAim(dx * 0.0011);
  });
  for (const t of ['pointerup', 'pointercancel']) dial.addEventListener(t, () => { x = null; });

  const talk = () => { if (current) current.taunt(current.kind === 'local' ? current.state.turn : current.me); };
  click($('taunt'), talk);
  for (const p of [0, 1]) $(`plate${p}`).addEventListener('click', () => { wake(); current?.taunt(p); });
  click($('pause'), () => {
    const g = current.g;
    openSheet(el('h2', { textContent: g.name }), el('ul', {}, ...g.help.map(t => el('li', { textContent: t }))),
      seg('Sound', [{ v: true, t: 'On' }, { v: false, t: 'Off' }], profile.sound, v => { profile.sound = v; save(); }),
      button('Keep playing', 'yellow', closeSheet), button('Leave match', '', () => { onSheetClose = null; closeSheet(); goHome(); }));
  });
}

click($('go-online'), () => { if (!onlineBlocked()) setupSheet('host'); });
click($('go-local'), () => setupSheet('local'));
click($('go-cpu'), () => setupSheet('cpu'));
click($('open-rules'), () => rulesSheet(game));
click($('open-locker'), lockerSheet);
click($('open-settings'), settingsSheet);
click($('lock-in'), lockIn);
click($('copy'), async () => {
  try { await navigator.clipboard.writeText(inviteUrl()); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Couldn’t copy, share the code instead'; }
  setTimeout(() => { $('copy').textContent = 'Copy link'; }, 2500);
});
click($('share'), async () => {
  const data = { title: 'Crokinole Club', text: `${profile.name} wants a flick-off. Code ${link.code}`, url: inviteUrl() };
  if (!navigator.share) return $('copy').click();
  try { await navigator.share(data); } catch { /* closed the share sheet */ }
});
click($('again'), () => {
  if (current?.kind === 'online') {
    wantRematch = true;
    link.send('rematch');
    if (link.role === 'host' && theyWant) return hostStart();
    $('again').disabled = true; $('again').textContent = 'Waiting for them…';
    return;
  }
  const m = current;
  launch({ g: m.g, state: m.g.init(m.state.opts, 1 - m.state.first), kind: m.kind, me: 0, level: m.level, guideMode: m.guideMode, skins: m.skins, names: m.names }, false);
});
for (const b of document.querySelectorAll('[data-home]')) click(b, goHome);

let resizeTimer;
new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { if (!$('match').hidden) { view?.fit(); if (current) current.dirty = true; } else if (!$('home').hidden) paintHome(); }, 60); }).observe(document.body);
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());

const invited = () => { const m = /^#join-([A-Za-z0-9]{6})$/.exec(location.hash); return m && cleanCode(m[1]); };
addEventListener('hashchange', () => { const c = invited(); if (c && !$('home').hidden) joinWith(c); });

buildHome();
bindControls();
const start = () => { goHomeQuiet(); const c = codeAtLoad; if (!rejoin() && c) joinWith(c); };
const codeAtLoad = invited();
function goHomeQuiet() { show('home'); requestAnimationFrame(() => { $('games').scrollLeft = GAMES.indexOf(game) * $('games').clientWidth; paintHome(); }); }
// Canvas text needs the fonts in place before the boards are painted.
Promise.race([Promise.all(['16px "Lilita One"', '600 16px "Barlow Condensed"', 'italic 800 16px "Barlow Condensed"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]).then(start, start);

if ('serviceWorker' in navigator && !HOSTED() && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
