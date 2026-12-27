// Screens and the glue between them.
import { GAMES, gameById } from './games/index.js';
import { LEVELS } from './ai.js';
import { DISCS, BOARDS, pair, discById, boardById, drawFace } from './skins.js';
import { profile, save, unlocked, statValue, bump, newUnlocks } from './profile.js';
import { DISGUISES, DEATHS, disguiseById, deathById, dress } from './silly.js';
import { Renderer, deathFrame, drawDisc, FACE, faceOf } from './render.js';
import { Match } from './match.js';
import { Online } from './online.js';
import { newCode, cleanCode, customRelay } from './net.js';
import { play, wake, buzz } from './audio.js';
import { voice, pick, versus, rows } from './lines.js';
import { pixelate } from './pixel.js';
import { Scene, bust, logo } from './scene.js';
import { SPEECH } from './cast.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const click = (n, fn) => n.addEventListener('click', e => { wake(); play('tap'); fn(e); });

const SCREENS = ['home', 'select', 'lobby', 'match', 'result'];
const show = id => { for (const s of SCREENS) $(s).hidden = s !== id; hush(); restage(); };
const bare = who => who.id.replace('-alt', '');
const actor = (who, more) => ({ id: bare(who), look: who.id.endsWith('-alt') ? 'alt' : '', wear: who.wear, evil: who.evil, ...more });
const myFit = () => ({ wear: profile.wear, die: profile.die });
const badge = () => ({ name: profile.name, disc: profile.disc, ...myFit() });
/** You and somebody else, for showing off outside a match. */
const mates = rival => dress(pair(profile.disc, profile.disc === 'karl' ? rival : 'karl'), [myFit()]);
const tint = who => SPEECH[bare(who)];

// Staging ----------------------------------------------------------------
const scene = new Scene($('scene'));
let splashing = null, ending = null;

/** Two people facing each other inside an empty box on the page. */
function duo(box, people) {
  const b = box.getBoundingClientRect(), wide = Math.min(b.width, 620), tall = people.some(p => p.wear && p.wear !== 'none') ? 192 : 172, px = Math.min(wide / 205, (b.height - 4) / tall, 3);
  const mid = b.left + b.width / 2, gap = Math.min(wide * 0.25, 74 * px);
  return { floor: b.bottom - 2, px: Math.max(0.6, px), actors: people.map((p, i) => ({ x: mid + (i ? gap : -gap), flip: i === 1, ...p })) };
}
/** Lines the harbour and its people up with whatever screen is showing. */
function restage() {
  const on = SCREENS.find(s => !$(s).hidden), W = innerWidth, H = innerHeight, low = W > H && H <= 560, wide = W >= H * 1.25, base = Math.min(W / 205, H / 230);
  if (splashing) {
    const px = Math.min(W / 205, H * 0.5 / 172, 3), floor = H * 0.74, x = Math.min(W * 0.25, 74 * px);
    $('splash').style.setProperty('--head', `${floor - 172 * px}px`); $('splash').style.setProperty('--floor', `${floor}px`);
    return scene.set({ floor, px, actors: splashing.map((s, i) => actor(s, { x: W / 2 + (i ? x : -x), flip: i === 1 })) });
  }
  if (on === 'select') return scene.set(duo($('select-stage'), stand));
  if (on === 'lobby') return scene.set(duo($('lobby-stage'), [actor(mates('chav')[0]), { id: 'maureen', look: 'shadow' }]));
  if (on === 'result' && ending) return scene.set(duo($('result-stage'), ending));
  const col = $(on).getBoundingClientRect(), room = col.left;
  if (on === 'home') {
    const floor = low ? H * 0.8 : document.querySelector('.modes').getBoundingClientRect().top - 2, px = Math.min(2.4, (floor - 60) / 172), two = mates('chav');
    return scene.set({ floor, px: room > 200 ? px : base, actors: room > 200 ? two.map((s, i) => actor(s, { x: i ? W - room * 0.5 : room * 0.5, flip: i === 1 })) : [] });
  }
  if (on === 'match') {
    const st = document.querySelector('.stage').getBoundingClientRect(), skins = playing ?? [], say = $('say').style;
    if (wide) {   // board down one side, everything else down the other, with them standing in the gap
      const l = document.querySelector('.under').getBoundingClientRect(), floor = document.querySelector('.controls').getBoundingClientRect().top - (low ? 0 : 6);
      const hats = skins.some(s => s.wear && s.wear !== 'none'), px = Math.max(0.6, Math.min((floor - l.bottom - (low ? 0 : 84)) / (hats ? 192 : 172), l.width / 215)), gap = Math.min(l.width * 0.27, 125 * px), mid = l.left + l.width / 2;
      const xs = [mid - gap, mid + gap];
      $('say').classList.toggle('above', !low);
      say.setProperty('--y', low ? '8px' : `${floor - (hats ? 196 : 176) * px}px`);
      spots = low ? [st.left + st.width / 2, st.left + st.width / 2] : xs;
      return scene.set({ floor, px, actors: skins.map((s, i) => actor(s, { x: xs[i], flip: i === 1 })) });
    }
    // Phones: they loom behind the board, one in each corner.
    const px = Math.min(st.width / 205, 1.9), feet = st.top + 166 * px, inset = 38 * px;
    say.setProperty('--y', `${st.top + 2}px`); $('say').classList.remove('above');
    spots = [st.left + st.width / 2, st.left + st.width / 2];
    return scene.set({ floor: Math.min(H - 60, st.bottom), px, actors: skins.map((s, i) => actor(s, { x: i ? st.right - inset : st.left + inset, feet, flip: i === 1 })) });
  }
  scene.set({ floor: H * 0.8, px: base });
}
let stand = [], playing = null, spots = [0, 0];

// Speech: one line at a time, coloured by whoever is talking.
let lines = [], talking = null;
function hush() { lines = []; clearTimeout(talking); talking = null; $('say').hidden = true; }
function speak(p, text) {
  if (lines.length > 1) lines.pop();
  lines.push([p, text]);
  if (!talking) nextLine();
}
function nextLine() {
  const n = $('say'), l = lines.shift();
  if (!l) { talking = null; n.hidden = true; return; }
  const [p, text] = l, ms = 1300 + text.length * 42;
  n.hidden = true; n.textContent = text; n.style.color = tint(playing[p]); n.style.setProperty('--x', `${spots[p]}px`); void n.offsetWidth; n.hidden = false;
  scene.say(p, ms - 500);
  talking = setTimeout(nextLine, ms);
}

/** Draws a character on a canvas, sized to its box. */
function portrait(cv, who, opts = {}) {
  const n = Math.max(14, Math.round((cv.clientWidth || cv.parentElement?.clientWidth || 80) / 1.5)), hat = opts.face !== false && who.wear && who.wear !== 'none', r = n * (hat ? 0.36 : 0.46);
  const art = pixelate(n, n, c => {
    c.translate(n / 2, hat ? n * 0.62 : n / 2);
    drawDisc(c, r, who.base, who.edge, who.paint);
    if (opts.face !== false) { c.translate(0, -r * 0.04); drawFace(c, r * 0.9, who, { lx: opts.lx ?? 0, ly: opts.ly ?? 0, mood: opts.mood }); }
  }, { levels: 14, dither: 0.4 });
  cv.width = cv.height = n; cv.getContext('2d').drawImage(art, 0, 0);
}

// Home -------------------------------------------------------------------
let game = gameById(profile.game) ?? GAMES[0];

function demoState(g) {
  const s = g.init({ length: g.length.def, board: boardById(profile.board).id }, 0);
  if (g.board === 'crokinole' && !s.discs.length) {
    [[2.4, 200, 0], [5.4, 330, 1], [6.3, 75, 0], [9.6, 250, 1], [9.3, 25, 0], [5.6, 140, 1], [3, 40, 1]].forEach(([r, a, o], i) =>
      s.discs.push({ id: i + 1, x: r * Math.cos(a * Math.PI / 180), y: r * Math.sin(a * Math.PI / 180), r: 0.75, m: 1, o, k: 'd' }));
    const hit = d => g.world(s).pegs.some(p => Math.hypot(p.x - d.x, p.y - d.y) < p.r + d.r);
    s.discs = s.discs.filter(d => !hit(d));
    if (s.bump) s.bump = s.bump.map((_, i) => [0, -1, 1, 1, -1, 0, 0, -1][i % 8]);
  }
  return s;
}
function paintHome() {
  document.querySelectorAll('.game canvas').forEach((cv, i) => {
    const g = GAMES[i], r = new Renderer(cv);
    r.calm = true;
    r.setGame(g, boardById(profile.board));
    const s = demoState(g);
    r.draw({ state: s, discs: s.discs, skins: mates('lauren'), faces: profile.faces, focus: { x: 0, y: 0 } }, 0);
  });
}
function buildHome() {
  $('games').replaceChildren(...GAMES.map(g => el('div', { className: 'game' }, el('canvas'), el('h3', { textContent: g.name }), el('p', { textContent: g.tagline }))));
  const go = i => $('games').scrollTo({ left: Math.max(0, Math.min(GAMES.length - 1, i)) * $('games').clientWidth, behavior: 'smooth' });
  const names = GAMES.map((g, i) => { const b = el('button', { textContent: g.name }); click(b, () => go(i)); return b; });
  $('picker').replaceChildren(...names);
  click($('prev'), () => go((GAMES.indexOf(game) + GAMES.length - 1) % GAMES.length));
  click($('next'), () => go((GAMES.indexOf(game) + 1) % GAMES.length));
  const mark = () => {
    const i = Math.max(0, Math.min(GAMES.length - 1, Math.round($('games').scrollLeft / $('games').clientWidth)));
    game = GAMES[i];
    names.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-pressed', k === i); });
    if (profile.game !== game.id) { profile.game = game.id; save(); }
  };
  names[GAMES.indexOf(game)].className = 'on';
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
/** The title and the closing buttons stay put, and whatever is between them scrolls if it has to. */
function openSheet(...kids) {
  const isBtn = k => k.classList.contains('btn'), head = kids[0].tagName === 'H2' ? 1 : 0;
  let end = kids.length;
  while (end > head && isBtn(kids[end - 1])) end--;
  if (kids.length - end > 2) end = kids.length;   // a whole stack of them would leave no room on a small phone
  $('sheet-head').replaceChildren(...kids.slice(0, head));
  $('sheet-body').replaceChildren(...kids.slice(head, end));
  $('sheet-foot').replaceChildren(...kids.slice(end));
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
const GUIDES = [{ v: 'normal', t: 'Normal' }, { v: 'long', t: 'Long' }, { v: 'off', t: 'Off' }];

function rulesSheet(g) {
  openSheet(el('h2', { textContent: g.name }), el('ul', {}, ...g.help.map(t => el('li', { textContent: t }))),
    el('h3', { textContent: 'Controls' }),
    el('p', { textContent: 'Pull back from your disc and let go. The direction you pull sets the aim and the distance sets the power. Your aim swings slowly from side to side on a steady beat, so time your release. It swings wider near full power or if you hold on too long. Push back to the start to cancel. Pinch with two fingers to zoom and move the board, or use the + button or mouse wheel. You can start the pull anywhere on the board, and starting higher up gives you a longer, finer pull. With a mouse, drag with the right button to move it. On a keyboard: left and right aim, down pulls back, Enter lets go, Escape cancels, A and D slide the disc, + and - zoom.' }),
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
    seg('Gobby discs', onOff, profile.gob, set('gob')),
    button('Done', 'yellow', closeSheet));
}
let shelf = 'wear', lockerReel = 0;
function lockerSheet() {
  const grid = el('div', { className: 'items' }), jobs = [], me = mates('chav')[0];
  const [key, all] = { wear: ['wear', DISGUISES], die: ['die', DEATHS], board: ['board', BOARDS] }[shelf];
  for (const b of all) {
    const open = unlocked(b), cv = el('canvas');
    const n = el('button', { className: `${open ? '' : 'locked'} ${profile[key] === b.id ? 'on' : ''} ${shelf}` }, cv, el('span', { textContent: b.name }));
    n.setAttribute('aria-pressed', profile[key] === b.id); n.setAttribute('aria-disabled', !open);
    if (!open) n.append(el('small', { textContent: `${b.need.text} (${Math.min(statValue(b.need.stat), b.need.n)}/${b.need.n})` }));
    click(n, () => { if (!open) return; profile[key] = b.id; save(); paintHome(); restage(); lockerSheet(); });
    grid.append(n);
    if (shelf === 'board') { jobs.push([0, () => boardShot(cv, GAMES[0], b)]); if (b.about && open) n.append(el('small', { textContent: b.about })); }
    else if (shelf === 'wear') jobs.push([0, () => portrait(cv, { ...me, wear: b.id })]);
    else jobs.push([1, () => reel(cv, me, b.id, 13)]);
  }
  const at = $('sheet-body').scrollTop;
  openSheet(el('h2', { textContent: 'Locker' }),
    seg(null, [{ v: 'wear', t: 'Disguises' }, { v: 'die', t: 'Deaths' }, { v: 'board', t: 'Boards' }], shelf, v => { shelf = v; $('sheet-body').scrollTop = 0; lockerSheet(); }),
    el('p', { className: 'fine', textContent: shelf === 'die' ? 'What your discs do when they get knocked off. It never holds up the next shot.' : shelf === 'wear' ? 'Worn by you and all your discs.' : 'You can also change board when you set up a game. Online, the host picks. Wins count against the computer or online.' }),
    grid,
    el('p', { className: 'fine', textContent: `${statValue('wins')} wins, ${statValue('twenties')} twenties, ${statValue('ditched')} discs knocked off, ${statValue('died')} lost, ${statValue('played')} matches.` }),
    button('Done', 'yellow', closeSheet));
  $('sheet-body').scrollTop = at;
  jobs.forEach(([, j]) => j());
  clearInterval(lockerReel);
  if (shelf === 'die') lockerReel = setInterval(() => { if (!grid.isConnected || !sheet.open) return clearInterval(lockerReel); jobs.forEach(([, j]) => j()); }, 90);
}

// Set-up -----------------------------------------------------------------
let plan = null;       // { kind, g, length, level, guide }

/** Draws an empty board in a small canvas. */
function boardShot(cv, g, b) {
  const r = new Renderer(cv); r.calm = true; r.setGame(g, b);
  r.draw({ state: g.init({ length: g.length.def, board: b.id }, 0), discs: [], skins: pair('ryan', 'karl') }, 0);
}
/** What a board does in this game. Pegs only exist in some of them. */
const pegNote = (g, b) => (!b.about ? 'Normal pegs' : g.board === 'carrooka' || g.id === 'curl' ? 'Just for looks here, this game has no pegs' : b.about);
function boardPicker(g) {
  const open = BOARDS.filter(unlocked), cv = el('canvas'), name = el('b'), note = el('small');
  const paint = () => { const b = boardById(plan.board); name.textContent = b.name; note.textContent = pegNote(g, b); if (cv.isConnected) boardShot(cv, g, b); };
  const step = n => () => { plan.board = profile.board = open[(open.findIndex(b => b.id === plan.board) + n + open.length) % open.length].id; save(); paint(); paintHome(); };
  const less = button('<', '', step(-1)), more = button('>', '', step(1));
  less.setAttribute('aria-label', 'Previous board'); more.setAttribute('aria-label', 'Next board');
  paint(); requestAnimationFrame(paint);
  return el('div', { className: 'row' }, el('h3', { textContent: `Board (${open.length} of ${BOARDS.length} unlocked)` }), el('div', { className: 'chooser' }, less, cv, el('div', {}, name, note), more));
}
function setupSheet(kind) {
  const g = game;
  plan = { kind, g, length: g.length.def, count: g.tokens?.choices.some(c => c.v === profile.counts?.[g.id]) ? profile.counts[g.id] : g.tokens?.def, board: unlocked(boardById(profile.board)) ? boardById(profile.board).id : BOARDS[0].id, level: profile.level, guide: profile.guide };
  const parts = [el('h2', { textContent: g.name }),
    seg(g.length.label, g.length.choices, plan.length, v => { plan.length = v; })];
  if (g.tokens) parts.push(seg(g.tokens.label, g.tokens.choices, plan.count, v => { plan.count = v; profile.counts = { ...profile.counts, [g.id]: v }; save(); }));
  parts.push(boardPicker(g));
  if (kind === 'cpu') parts.push(seg('Computer', Object.entries(LEVELS).map(([v, l]) => ({ v, t: l.name })), plan.level, v => { plan.level = profile.level = v; save(); }));
  parts.push(seg('Aiming line', GUIDES, plan.guide, v => { plan.guide = profile.guide = v; save(); }));
  if (kind === 'host') {
    const box = el('input', { id: 'join-code', className: 'codebox', maxLength: 6, placeholder: 'CODE', autocomplete: 'off', autocapitalize: 'characters' });
    box.setAttribute('aria-label', 'Match code');
    const err = el('p', { className: 'fine' });
    parts.push(el('h3', { textContent: 'Joining a friend instead?' }), el('div', { className: 'two' }, box, button('Join', '', () => {
      const code = cleanCode(box.value);
      if (code.length !== 6) { err.textContent = 'Codes are six letters or numbers.'; return; }
      closeSheet(); joinWith(code);
    })), err);
  }
  parts.push(button(kind === 'host' ? 'Create match' : 'Choose characters', 'yellow big', () => { closeSheet(); openSelect(); }));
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
let picks, slot, fits, deathShow = 0;
function openSelect() {
  const first = unlocked(discById(profile.disc)) ? profile.disc : DISCS[0].id;
  picks = [first, null]; slot = 0;
  const own = (all, id) => { const i = all.find(x => x.id === id); return i && unlocked(i) ? id : all[0].id; };
  fits = [{ wear: own(DISGUISES, profile.wear), die: own(DEATHS, profile.die) }, { wear: own(DISGUISES, profile.wear2), die: own(DEATHS, profile.die2) }];
  clearInterval(deathShow);
  deathShow = setInterval(() => { if ($('select').hidden) return clearInterval(deathShow); reel($('pick-die').querySelector('canvas'), dressed()[slot], fits[slot].die); }, 90);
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
  DISCS.forEach((d, i) => bust($('roster').children[i].firstChild, d.id));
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
  $('who-line').textContent = open ? pick(v.chosen) : ''; $('who-line').style.color = tint(d);
  $('who-stats').replaceChildren(...(open ? Object.entries(v.stats) : []).map(([k, n]) => {
    const i = el('i'); i.style.width = `${Math.min(100, n * 10)}%`;
    return el('div', { className: 'stat' }, el('span', { textContent: k }), el('span', {}, i));
  }));
  paintCorners();
  scene.say(slot, 1500);
  if (!quiet) buzz(8);
}
const dressed = () => dress(pair(picks[0], picks[1] ?? 'karl'), fits);
/** Plays a death scene on a loop in a small canvas. */
function reel(cv, who, kind, r = 7) {
  const f = deathFrame(who, kind, r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.45 : performance.now() / 1000 / deathById(kind).secs % 1);
  if (cv.width !== f.width) { cv.width = f.width; cv.height = f.height; }
  const c = cv.getContext('2d'); c.clearRect(0, 0, f.width, f.height); c.drawImage(f, 0, 0);
}
/** Steps to the next unlocked disguise or death. */
function swap(kind, all) {
  const open = all.filter(unlocked), i = open.findIndex(x => x.id === fits[slot][kind]);
  fits[slot][kind] = open[(i + 1) % open.length].id;
  paintCorners(); buzz(8);
}
function paintCorners() {
  const both = dressed();
  for (const [k, all, by] of [['wear', DISGUISES, disguiseById], ['die', DEATHS, deathById]]) {
    const b = $(`pick-${k}`), n = all.filter(unlocked).length;
    b.querySelector('span').textContent = `${k === 'wear' ? 'Disguise' : 'Death'} ${n}/${all.length}`;
    b.querySelector('b').textContent = by(fits[slot][k]).name;
  }
  stand = [0, 1].map(p => (picks[p] !== null ? actor(both[p]) : { id: 'aaron', look: 'shadow' }));
  for (const p of [0, 1]) $(`corner${p}`).textContent = picks[p] !== null ? titles(both)[p] : plan.kind === 'cpu' ? 'Computer' : plan.kind === 'local' ? 'Player 2' : 'Your friend';
  restage();
}
function lockIn() {
  play('great');
  if (slot === 0) Object.assign(profile, { disc: picks[0], ...fits[0] });
  else Object.assign(profile, { wear2: fits[1].wear, die2: fits[1].die });
  save();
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
    // The computer has everything unlocked, the smug git.
    fits[1] = { wear: pick(DISGUISES).id, die: pick(DEATHS).id };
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
  const { g, kind, length, count, board, level, guide } = plan;
  const state = g.init({ length, count, board }, Math.random() < 0.5 ? 0 : 1);
  launch({ g, state, kind, me: 0, level, guideMode: guide, skins: dressed() });
}

/** Character names. A mirror match needs some way to tell them apart. */
const titles = s => [s[0].name, s[1].evil ? `Evil ${s[1].name.replace(/^The /, '')}` : s[1].name];

function launch(o, splash = true) {
  if (o.kind !== 'online') o.names = titles(o.skins);
  closeSheet();
  current?.stop();
  playing = o.skins; splashing = splash ? o.skins : null;
  document.body.classList.toggle('splashing', splash);
  show('match');
  if (!view) { view = new Renderer($('board')); view.sfx = play; }
  view.setGame(o.g, boardById(o.state.opts.board));
  for (const p of [0, 1]) {
    const n = $(`plate${p}`), s = o.skins[p];
    n.style.setProperty('--c', s.base); n.style.setProperty('--e', s.edge);
    const nm = n.querySelector('.nm'); nm.textContent = titles(o.skins)[p]; nm.classList.toggle('long', nm.textContent.length > 15);
    portrait(n.querySelector('canvas'), s, { lx: p ? -1 : 1 });
  }
  $('toast').hidden = true;
  $('spin').hidden = !o.g.spin;
  const begin = () => { current = new Match({ ...o, view, ui, paused: false }); ui.zoomed(current); };
  if (!splash) return begin();
  const z = $('splash');
  z.hidden = false;
  const chat = [versus(o.skins[0], o.skins[1]) ?? pick(voice(o.skins[0]).intro), pick(voice(o.skins[1]).intro)];
  if (Math.random() < 0.5) { chat[0] = pick(voice(o.skins[0]).intro); chat[1] = versus(o.skins[1], o.skins[0]) ?? chat[1]; }
  if (Math.random() < 0.5) { const [, open, reply] = pick(rows(o.skins).filter(r => r[0] === 0)); chat[0] = open; chat[1] = reply; }
  [...z.querySelectorAll('.half')].forEach((h, p) => {
    h.querySelector('b').textContent = titles(o.skins)[p];
    const l = h.querySelector('p'); l.textContent = chat[p]; l.style.color = tint(o.skins[p]);
  });
  scene.say(0, 1500); setTimeout(() => scene.say(1, 1500), 1500);
  const clear = () => { z.hidden = true; z.onclick = null; splashing = null; document.body.classList.remove('splashing'); if (!$('match').hidden) restage(); };
  play('win');
  let gone = false;
  const done = () => { if (gone) return; gone = true; clear(); if (!$('match').hidden) begin(); };
  // Online messages can arrive during the splash, so online matches start underneath it.
  if (o.kind === 'online') { gone = true; begin(); z.onclick = clear; setTimeout(() => { if (!z.hidden) clear(); }, 3600); return; }
  z.onclick = done;
  setTimeout(done, 3600);
}

let toastTimer;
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
    $('slide').hidden = m.g.id === 'knockout';
    $('slide').style.visibility = place && place !== 'arc' ? 'hidden' : '';
    if (place === 'arc') portrait($('slide').querySelector('canvas'), m.skins[mine || m.kind === 'local' ? m.state.turn : m.me]);
    if (m.g.spin) drawSpin(m);
    ui.clock(m);
  },
  clock(m) {
    const t = Math.ceil(m.clock);
    $('clock').hidden = !(t > 0 && m.state.phase === 'aim');
    $('clock').textContent = `${t}s`; $('clock').classList.toggle('hot', t <= 10);
  },
  say: speak,
  busy: () => !!talking,
  zoomed(m) { $('zoom-out').hidden = m.view.zoom <= 1.01; $('zoom-in').hidden = m.view.zoom >= 2.59; },
  react(p, mood) { scene.react(p, mood, 2200); },
  toast(text, kind = 'info') {
    const n = $('toast');
    n.textContent = text; n.className = `toast ${kind}`; n.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { n.hidden = true; }, 2300);
  },
  slid(m) { $('slide').style.setProperty('--x', m.along); $('slide').setAttribute('aria-valuenow', Math.round(m.along * 100)); },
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
    if (m.kind !== 'local' && !draw && w === m.me) { bump('wins'); bump(`win_${m.g.id}`); if (m.kind === 'online') bump('winOnline'); if (m.level === 'hard') bump('winHard'); }
    if (m.kind !== 'local' && !draw && w !== m.me) bump('losses');
    save();
    closeSheet();
    $('res-title').textContent = draw ? 'Dead heat!' : m.kind === 'local' ? `${m.names[w]} wins!` : mine ? 'You win!' : 'You lose!';
    const a = draw ? 0 : w;
    ending = [actor(m.skins[a], { mood: draw ? 'sad' : 'win' }), actor(m.skins[1 - a], { mood: 'sad' })];
    // The winner gloats, or if you lost, your own character gets the last word.
    const speaker = draw ? 0 : mine ? w : 1 - w, v = voice(m.skins[speaker]);
    $('res-line').textContent = pick(draw ? v.bad : mine ? v.win : v.lose); $('res-line').style.color = tint(m.skins[speaker]);
    $('res-rounds').replaceChildren(...s.history.map(h => el('div', {}, el('b', { textContent: h.pts[0] }), el('span', { textContent: h.winner < 0 ? 'tie' : h.winner === 0 ? '◀' : '▶' }), el('b', { textContent: h.pts[1] }))));
    const got = newUnlocks();
    $('res-unlock').hidden = !got.length;
    if (got.length) $('res-unlock').textContent = `Unlocked! ${got.map(i => `${i.name} (${i.kind})`).join(', ')}. Find ${got.length > 1 ? 'them' : 'it'} in your locker.`;
    $('again').disabled = false; $('again').textContent = 'Rematch';
    if (m.kind === 'online' && link?.peerGone) { $('again').disabled = true; $('again').textContent = 'They’ve gone home'; }
    show('result'); scene.say(!draw && !mine ? 1 : 0, 2200);
    play(mine && !draw ? 'win' : 'lose'); buzz([40, 60, 90]);
  },
};
function drawSpin(m) {
  $('spin').replaceChildren(...seg(null, [{ v: -1, t: 'Bend left' }, { v: 0, t: 'Straight' }, { v: 1, t: 'Bend right' }], m.spin, v => { m.spin = v; m.touched(); drawSpin(m); }).children);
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
  link = new Online(role, code, badge(), { ...handlers });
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
  const cfg = { mode: plan.g.id, length: plan.length, count: plan.count, board: plan.board, guide: plan.guide };
  const first = link.cfg ? 1 - link.state.first : Math.random() < 0.5 ? 0 : 1;
  const state = plan.g.init({ length: plan.length, count: plan.count, board: plan.board }, first);
  link.begin(cfg, state);
  begin(cfg, state, true);
}
function begin(cfg, state, splash) {
  const g = gameById(cfg.mode), me = link.seat, them = { ...link.peer };
  wantRematch = theyWant = false;
  const names = me === 0 ? [profile.name, them.name] : [them.name, profile.name];
  const ids = me === 0 ? [profile.disc, them.disc] : [them.disc, profile.disc];
  onSheetClose = null;
  launch({ g, state: structuredClone(state), kind: 'online', me, guideMode: cfg.guide, skins: dress(pair(...ids), me === 0 ? [myFit(), them] : [them, myFit()]), names, online: link }, splash);
}
function rejoin() {
  const s = Online.saved();
  if (!s || !s.cfg || !s.peerId || !gameById(s.cfg.mode) || HOSTED()) return false;
  onSheetClose = () => { if (!link) Online.forget(); };
  openSheet(el('h2', { textContent: 'Match in progress' }), el('p', { textContent: `You were playing ${gameById(s.cfg.mode).name} with ${s.peer.name}.` }),
    button('Get back in', 'yellow big', () => {
      onSheetClose = null;
      plan = { kind: s.role, g: gameById(s.cfg.mode), length: s.cfg.length, count: s.cfg.count, board: s.cfg.board, guide: s.cfg.guide };
      link = Online.resume(s, badge(), { ...handlers });
      link.open(); begin(s.cfg, s.state, false);
    }), button('Forget it', '', closeSheet));
  return true;
}

// Controls ---------------------------------------------------------------
function bindControls() {
  const slider = $('slide');
  let x = null;
  slider.addEventListener('pointerdown', e => { wake(); x = e.clientX; slider.setPointerCapture(e.pointerId); });
  slider.addEventListener('pointermove', e => {
    if (x === null || !current?.canAct) return;
    current.slide((e.clientX - x) / (slider.clientWidth - 56) * current.place.half * 2); x = e.clientX;
  });
  for (const t of ['pointerup', 'pointercancel']) slider.addEventListener(t, () => { x = null; });

  click($('zoom-in'), () => current?.zoomBy(1.5));
  click($('zoom-out'), () => current?.zoomBy(current.view.zoom < 1.6 ? 0 : 1 / 1.5));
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
click($('pick-wear'), () => swap('wear', DISGUISES));
click($('pick-die'), () => swap('die', DEATHS));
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
  launch({ g: m.g, state: m.g.init(m.state.opts, 1 - m.state.first), kind: m.kind, me: 0, level: m.level, guideMode: m.guideMode, skins: m.skins }, false);
});
for (const b of document.querySelectorAll('[data-home]')) click(b, goHome);

new ResizeObserver(() => { if (!$('match').hidden) { view?.fit(); if (current) current.dirty = true; } }).observe($('board'));
let resizeTimer;
new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { restage(); if (!$('match').hidden) { view?.fit(); if (current) current.dirty = true; } else if (!$('home').hidden) paintHome(); }, 60); }).observe(document.body);
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());

const invited = () => { const m = /^#join-([A-Za-z0-9]{6})$/.exec(location.hash); return m && cleanCode(m[1]); };
addEventListener('hashchange', () => { const c = invited(); if (c && !$('home').hidden) joinWith(c); });

buildHome();
bindControls();
const start = () => { logo($('logo')); goHomeQuiet(); const c = codeAtLoad; if (!rejoin() && c) joinWith(c); };
const codeAtLoad = invited();
function goHomeQuiet() { show('home'); requestAnimationFrame(() => { $('games').scrollLeft = GAMES.indexOf(game) * $('games').clientWidth; paintHome(); }); }
// Canvas text needs the fonts in place before the boards are painted.
Promise.race([Promise.all(['16px "Lilita One"', '16px "Jersey 10"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]).then(start, start);

if ('serviceWorker' in navigator && !HOSTED() && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
