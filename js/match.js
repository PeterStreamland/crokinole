// Runs one match: turns, aiming, animation, the computer player and the online link.
import { DT } from './physics.js';
import { makeShot, setup, speedOf, polar, other } from './games/common.js';
import { think } from './ai.js';
import { play, buzz, wake } from './audio.js';
import { profile, bump } from './profile.js';
import { pullPower, pullLength, sway, roomFor, HANDS } from './aim.js';
import { shout, pick, voice, versus, rows } from './lines.js';
import { GOB } from './gob.js';

const TURN_SECS = 45;
const norm = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Match {
  /**
   * o: { g, state, kind: 'local'|'cpu'|'online', me, skins, names, level, guide, online, view, ui }
   * ui: { hud(m), say(seat, text), busy(), card(m, done), over(m), toast(text), slid(m), zoomed(m) }
   */
  constructor(o) {
    Object.assign(this, o);
    this.queue = []; this.sim = null; this.acc = 0; this.power = 0; this.spin = 0; this.stopped = false;
    this.rotTo = 0; this.clock = 0; this.dirty = true;
    if (this.online) this.wire();
    this.view.rot = this.rotTo = this.seatRot(this.kind === 'local' ? this.state.turn : this.me);
    this.last = performance.now();
    this.frame = this.frame.bind(this);
    this.bind();
    this.beginTurn();
    requestAnimationFrame(this.frame);
  }

  stop() { this.stopped = true; this.unbind?.(); clearTimeout(this.cardTimer); }
  seatRot(p) { return p === 0 ? 0 : Math.PI; }
  isMine(seat = this.state.turn) { return this.kind === 'local' || seat === this.me; }
  get canAct() { return !this.sim && !this.pending && this.state.phase === 'aim' && this.isMine() && !this.paused; }

  // Turn flow ------------------------------------------------------------
  beginTurn() {
    const { g, state } = this;
    this.sim = null; this.pending = null; this.thinking = null; this.power = 0; this.remote = null; this.pull = null; this.spin = 0;
    this.ui.hud(this);
    if (this.queue.length) return this.applyRemote(this.queue.shift());
    if (state.phase === 'over') { this.rotKeep = true; this.cardTimer = setTimeout(() => this.ui.over(this), 900); return; }
    if (state.phase === 'roundEnd') {
      this.cardTimer = setTimeout(() => this.ui.card(this, () => this.nextRound()), 700);
      return;
    }
    this.place = g.placement(state);
    this.clock = this.kind === 'online' ? TURN_SECS : 0;
    this.warned = 0; this.waited = 0; this.nagged = false; this.heckleAt = 3.5 + Math.random() * 4; this.rowAt = Math.random() < 0.4 ? 1.5 + Math.random() * 2 : Infinity;
    if (this.place.type === 'arc') {
      let off = 0;
      for (const a of [0, 5, -5, 10, -10, 16, -16, 22, -22, 30, -30, 38, -38]) if (Math.abs(a) <= this.place.half && g.canPlace(state, polar(this.place.r, this.place.center + a))) { off = a; break; }
      this.pos = polar(this.place.r, this.place.center + off);
      this.sel = -1;
    } else if (this.place.type === 'fixed') {
      this.sel = this.place.id;
      this.pos = this.disc(this.sel);
    } else {
      const ids = this.place.ids;
      this.sel = ids.includes(state.pick?.[state.turn]) ? state.pick[state.turn] : ids[0];
      this.pos = this.disc(this.sel);
    }
    this.aimAtDefault();
    this.turnBoard();
    if (this.place.type === 'arc') this.ui.slid(this);
    if (this.isMine()) { if (this.kind !== 'local') { play('turn'); buzz(20); } }
    else if (this.kind === 'cpu') { this.thinking = think(g, state, this.level); this.thought = null; this.thinkFor = 0; }
    this.dirty = true;
    this.mutter();
  }

  disc(id) { return this.state.discs.find(d => d.id === id); }

  aimAtDefault() {
    let t = { x: 0, y: 0 };
    if (this.place.type !== 'arc') {
      const { g, state } = this, foes = state.discs.filter(d => d.id !== this.sel && (g.legal ? g.legal(state, d) : d.o !== state.turn));
      foes.sort((a, b) => Math.hypot(a.x - this.pos.x, a.y - this.pos.y) - Math.hypot(b.x - this.pos.x, b.y - this.pos.y));
      if (foes[0]) t = foes[0];
    }
    this.aimAt(t);
  }
  aimAt(p) {
    const dx = p.x - this.pos.x, dy = p.y - this.pos.y;
    if (Math.hypot(dx, dy) < 0.4) return;
    this.angle = Math.atan2(dy, dx);
    this.target = { x: p.x, y: p.y };
    this.touched();
  }
  touched() { this.dirty = true; this.aimSent = false; }

  /** Turns the board so whoever is shooting does it from the bottom of the screen. */
  turnBoard() {
    if (!this.g.spins) { this.rotTo = this.seatRot(this.kind === 'local' ? this.state.turn : this.me); return; }
    if (!this.isMine()) return;
    if (Math.hypot(this.pos.x, this.pos.y) < 3) return;
    this.rotTo = Math.PI / 2 - Math.atan2(this.pos.y, this.pos.x);
  }

  nextRound() {
    clearTimeout(this.cardTimer);
    if (this.stopped || this.state.phase !== 'roundEnd') return;
    this.state = this.g.nextRound(this.state);
    this.beginTurn();
  }

  shotNow(p) { return makeShot(this.pos, this.angle, p, { s: this.g.spin ? this.spin : 0, id: this.sel }); }

  fire(p) {
    if (!this.canAct) return;
    if (this.place.type === 'arc' && !this.g.canPlace(this.state, this.pos)) { this.ui.toast('No room there. Slide your disc along the line'); play('bad'); return; }
    this.run(this.shotNow(p), null);
  }

  /** Plays a shot. `after` is given for remote shots, where the shooter's result is final. */
  run(shot, after) {
    const { g, state } = this;
    this.shooterSeat = state.turn;
    if (shot.pass) { after ??= g.pass(state); if (this.kind === 'online' && this.isMine()) this.online.shot(shot, after); return this.commit(after); }
    const mine = !after;
    after ??= g.resolve(state, setup(g, state, shot).run());
    if (this.kind === 'online' && mine) this.online.shot(shot, after);
    this.pending = after;
    this.sim = setup(g, state, shot);
    this.acc = 0; this.linger = 0; this.binned = 0; this.near = Infinity; this.welly = shot.p > 930;
    if (this.place.type === 'arc') this.pos = null;
    this.gain = (after.gained ?? [0, 0]).slice();
    this.lip = 0;
    if (shot.p > 700) this.gob(this.sim.shooter, GOB.flung, 0.35); else if (shot.p < 260) this.gob(this.sim.shooter, GOB.soft, 0.4);
    play('flick', shot.p / 1000); buzz(8 + shot.p / 60);
  }

  commit(after) {
    const seat = this.shooterSeat, n = after.note, sim = this.sim, before = this.state, shotId = sim?.shooter?.id;
    this.state = after;
    if (n) {
      if (n.kind === 'great') play(after.opts?.board === 'disco' ? 'disco' : 'great');
      else if (n.kind === 'bad') { play('bad'); buzz([30, 40, 30]); }
      this.ui.react(seat, n.kind === 'great' ? 'win' : n.kind === 'bad' ? 'sad' : 'idle');
      this.ui.toast(n.text, n.kind);
    }
    const g20 = after.gained?.[seat] ?? 0;
    if (g20 && this.kind !== 'local' && seat === this.me) bump('twenties', g20);
    if (g20 && this.kind === 'local') bump('twenties', g20);
    this.comment(before, after, seat, sim);
    if (sim) this.gossip(after, seat, sim);
    this.blowWhistle(other(seat));
    if (shotId !== undefined) { this.demandId(other(seat), shotId); this.cryFoul(other(seat), sim); }
    this.beginTurn();
  }

  /** Picks the most interesting thing about the shot and has somebody mention it. */
  comment(before, after, seat, sim) {
    const foe = other(seat), special = ['doubts', 'accuses', 'ref'].some(k => this.skins[foe][k]);
    const note = after.note?.kind, twenties = after.gained?.[seat] ?? 0;
    this.streak = twenties ? (this.streakSeat === seat ? this.streak : 0) + 1 : this.streakSeat === seat ? 0 : this.streak;
    if (twenties) this.streakSeat = seat;
    if (!sim) return void this.quip(seat, 'bad', 0.7);
    const gone = o => sim.discs.filter(d => d.o === o && d.out && d.out !== 'hole' && d.id !== sim.shooter.id).length;
    const holed = this.g.board === 'crokinole' && this.g.id !== 'curl' && this.g.id !== 'knockout';
    // Knock-offs count towards unlocks, for whoever is holding this phone.
    const lost = gone(seat) + (sim.shooter.o === seat && sim.shooter.out === 'ditch' ? 1 : 0), won = gone(foe), all = this.kind === 'local';
    if (all || seat === this.me) { bump('ditched', won); bump('died', lost); }
    if (all || foe === this.me) bump('died', won);
    const open = holed && !before.discs.some(d => d.o === foe);
    const last = before.left && before.left[seat] === 1;
    const said = [
      [seat, 'streak', twenties && this.streak > 1, 1],
      [foe, 'choke', last && note === 'bad', 0.85],
      [seat, 'miss20', open && !twenties && this.near < 2.4, 0.8],
      [seat, 'own', this.g.board === 'crokinole' && gone(seat) > 0 || this.g.id === 'knockout' && sim.shooter.out, 0.8],
      [seat, 'carnage', this.g.board === 'crokinole' && gone(foe) > 1, 0.85],
      [seat, 'great', note === 'great', 0.75],
      [seat, 'peg', holed && note !== 'great' && sim.pegHits.some(([, id]) => id === sim.shooter.id), 0.4],
      [seat, 'welly', this.welly, 0.6],
      [seat, 'bad', note === 'bad', 0.7],
    ].some(([who, mood, is, chance]) => is && this.quip(who, mood, chance));
    if (won && Math.random() < 0.4) this.quip(foe, 'dying', 1, 900);
    else if (!special && (note === 'great' || won)) this.quip(foe, 'hurt', said ? 0.3 : 0.5, 900);
  }

  /** Something to say as a turn begins: a big gap in the score, or the last disc of the round. */
  mutter() {
    const s = this.state, me = s.turn, foe = other(me);
    if (s.left?.[me] === 1 && (s.left[foe] <= 1)) { this.quip(foe, 'last', 0.6, 700); return; }
    const gap = { knockout: 3, carrooka: 14, crokinole: 40, blackhole: 40, pinball: 40 }[this.g.id];
    if (!gap || this.gapRound === s.round) return;
    const [a, b] = this.g.hud(s).big.map(Number), d = a - b;
    if (Math.abs(d) < gap) return;
    this.gapRound = s.round;
    const up = d > 0 ? 0 : 1;
    if (Math.random() < 0.5) this.quip(up, 'ahead', 1, 900); else this.quip(other(up), 'behind', 1, 900);
  }

  /** The two of them have a go at each other. Every argument gets an airing before any comes round again. */
  squabble() {
    if (!this.rows?.length) this.rows = rows(this.skins).map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(r => r[1]);
    const [seat, open, reply] = this.rows.pop();
    this.ui.say(seat, open); this.ui.say(other(seat), reply);
  }

  /** Whoever is waiting gets bored. */
  nag(dt) {
    this.waited += dt;
    if (this.waited > this.rowAt && !this.pull && !this.ui.busy()) { this.rowAt = Infinity; this.heckleAt = Math.max(this.heckleAt, this.waited + 6); this.squabble(); }
    if (this.waited > this.heckleAt && !this.pull) { this.heckleAt = this.waited + 7 + Math.random() * 6; this.heckle(); }
    if (this.nagged || this.waited < 11) return;
    this.nagged = true;
    const foe = other(this.state.turn);
    if (Math.random() < 0.3) { const l = versus(this.skins[foe], this.skins[this.state.turn]); if (l) return this.ui.say(foe, l); }
    this.quip(foe, 'dither');
  }

  /** Aaron calls technical fouls on the other player. Pure theatre: the score never changes. */
  blowWhistle(ref) {
    const lines = this.skins[ref].ref && voice(this.skins[ref]).fouls;
    if (!lines || this.state.phase !== 'aim' || Math.random() > 0.38) return;
    setTimeout(() => {
      if (this.stopped) return;
      play('whistle'); this.view.pop(0, 0, 'TECHNICAL FOUL!', '#ffdf1f'); this.ui.say(ref, pick(lines));
    }, 500);
  }

  /** Maureen refuses to believe any score the other player makes. Also pure theatre. */
  demandId(seat, shotId) {
    const doubt = this.skins[seat].doubts && voice(this.skins[seat]).doubt, s = this.state;
    if (!doubt) return;
    const d = this.g.ringValue && this.g.id !== 'curl' && s.discs.find(q => q.id === shotId);
    const worth = s.gained?.[other(seat)] ? 20 : d ? this.g.ringValue(d) : s.note?.kind === 'great' ? 'other' : 0;
    if (!worth || Math.random() > (worth === 20 ? 0.95 : 0.4)) return;
    setTimeout(() => {
      if (this.stopped) return;
      play('bad'); if (worth === 20) this.view.pop(0, 0, 'GOT ANY ID?', '#7ff0ea'); this.ui.say(seat, pick(doubt[worth]));
    }, 1100);
  }

  /** The Park Chav is certain you were aiming at her, above all when you were. */
  cryFoul(seat, sim) {
    if (!this.skins[seat].accuses) return;
    const hit = sim.discs.some(d => d.o === seat && sim.struck.has(d.id));
    if (Math.random() > (hit ? 0.7 : 0.2)) return;
    setTimeout(() => {
      if (this.stopped) return;
      this.view.shake = 8; play('bad'); this.view.pop(0, 0, 'OI!!', '#ff9ccb'); this.ui.say(seat, pick(voice(this.skins[seat]).accuse));
    }, 800);
  }

  /** A disc on the board gives somebody some lip. d can be a disc or a list to choose from. */
  gob(d, lines, chance = 1, delay = 0) {
    if (Array.isArray(d)) d = d[Math.floor(Math.random() * d.length)];
    if (!profile.gob || !d || !lines || Math.random() > chance) return false;
    const say = () => { if (!this.stopped && !this.pull && this.state.phase !== 'over') { this.view.chat(d.id, Array.isArray(lines) ? pick(lines) : lines); play('gob'); } };
    if (delay) setTimeout(say, delay); else say();
    return true;
  }
  /** The longer somebody takes over a shot, the more the discs have to say about it. */
  heckle() {
    const on = this.state.discs.filter(d => d.o >= 0 || this.g.board !== 'crokinole'), who = this.skins[this.state.turn], roll = Math.random();
    const own = this.place.type === 'arc' ? { id: this.g.shooter(this.state, { x: 0, y: 0 }).id } : this.disc(this.sel);
    if (!on.length || roll < 0.2) return this.gob(own, GOB.ghost);
    if (roll < 0.38 && on.length > 1) {
      const a = Math.floor(Math.random() * on.length), b = (a + 1 + Math.floor(Math.random() * (on.length - 1))) % on.length, [one, two] = pick(GOB.banter);
      this.gob(on[a], one); return this.gob(on[b], two, 1, 1900);
    }
    if (roll < 0.47 && GOB.place[this.state.opts.board]) return this.gob(on, GOB.place[this.state.opts.board]);
    if (roll < 0.62) return this.gob(on, GOB.digs[who.id.replace('-alt', '')]);
    if (roll < 0.72 && GOB.wear[who.wear]) return this.gob(on, GOB.wear[who.wear]);
    this.gob(on, GOB.aim);
  }
  /** What the discs make of the shot that has just finished. */
  gossip(after, seat, sim) {
    const foe = other(seat), on = after.discs.filter(d => d.o >= 0 || this.g.board !== 'crokinole'), team = o => on.filter(d => d.o === o);
    const dead = o => sim.discs.some(d => d.o === o && d.out && d.id !== sim.shooter.id), me = on.find(d => d.id === sim.shooter.id);
    if (after.phase !== 'aim') return;
    if (after.gained?.[seat]) this.gob(on, GOB.twenty, 0.5, 500);
    else if (dead(foe) && this.g.board === 'crokinole') { if (!this.gob(team(foe), GOB.grief, 0.45, 600)) this.gob(me, GOB.smug, 0.6, 500); }
    else if (me && this.g.board === 'crokinole' && this.near < 2 && this.g.id !== 'curl') this.gob(me, GOB.near, 0.6, 400);
    else if (after.note?.kind === 'bad' || !sim.struck.size) this.gob(on, GOB.miss, 0.65, 600);
  }
  quip(seat, mood, chance = 1, delay = 0) {
    const lines = voice(this.skins[seat])[mood];
    if (!lines || Math.random() > chance) return false;
    const line = pick(lines);
    setTimeout(() => { if (!this.stopped) this.ui.say(seat, line); }, delay);
    return true;
  }
  taunt(seat) {
    const now = performance.now();
    if (now - (this.taunted ?? -1e9) < 2200) return;
    this.taunted = now;
    if (this.kind === 'online') {
      if (seat !== this.me) return;
      const i = Math.floor(Math.random() * voice(this.skins[seat]).taunt.length);
      this.online.send('emote', { n: i });
      return this.ui.say(seat, voice(this.skins[seat]).taunt[i]);
    }
    this.quip(seat, 'taunt');
  }

  // Online ---------------------------------------------------------------
  wire() {
    const on = this.online.on;
    on.shot = (shot, after) => { const m = { shot, after }; if (this.sim) this.queue.push(m); else this.applyRemote(m); };
    on.resync = state => { this.queue = []; clearTimeout(this.cardTimer); this.ui.uncard(); this.state = structuredClone(state); this.beginTurn(); };
    on.aim = a => { if (!this.sim && !this.isMine()) { this.remote = a; this.dirty = true; } };
    on.emote = d => this.ui.say(other(this.me), voice(this.skins[other(this.me)]).taunt[Math.abs(d) % 60 % voice(this.skins[other(this.me)]).taunt.length]);
    on.peer = alive => { this.peerAlive = alive; this.ui.link(this); };
    on.status = () => this.ui.link(this);
    on.left = () => this.ui.left(this);
  }
  applyRemote({ shot, after }) {
    clearTimeout(this.cardTimer);
    this.ui.uncard();
    if (this.state.phase === 'roundEnd') { this.state = this.g.nextRound(this.state); this.place = this.g.placement(this.state); }
    if (this.state.phase !== 'aim' || this.isMine()) { this.state = structuredClone(after); return this.beginTurn(); }
    this.run(shot, structuredClone(after));
  }

  // Frame ----------------------------------------------------------------
  frame(now) {
    if (this.stopped) return;
    requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.sim) this.advance(dt);
    else if (this.thinking) this.ponder(dt);
    else if (this.pull) this.hold(dt);
    if (!this.sim && !this.thinking && this.state.phase === 'aim') this.nag(dt);
    if (this.clock > 0 && !this.sim && this.state.phase === 'aim') this.tick(dt);
    if (this.online && !this.sim && this.isMine() && !this.aimSent && now - (this.sentAt ?? 0) > 220 && this.state.phase === 'aim' && this.pos) {
      this.aimSent = true; this.sentAt = now;
      this.online.send('aim', { x: this.pos.x, y: this.pos.y, a: this.angle, id: this.sel, p: this.power });
    }
    if (!this.spinDrag) this.view.rot += norm(this.rotTo - this.view.rot) * (1 - Math.exp(-dt * 7));
    this.view.draw(this.scene(), dt);
  }

  tick(dt) {
    const before = Math.ceil(this.clock);
    this.clock = Math.max(0, this.clock - dt);
    const t = Math.ceil(this.clock);
    if (t !== before) { this.ui.clock(this); if (t <= 5 && t > 0 && this.isMine()) play('tick'); }
    if (this.clock === 0 && this.isMine()) { this.power = 0; this.pull = null; this.run({ pass: true }, null); }
  }

  ponder(dt) {
    this.thinkFor += dt;
    const until = performance.now() + 7;
    while (!this.thought && performance.now() < until) { const r = this.thinking.next(); if (r.done) this.thought = r.value; }
    if (!this.thought) return;
    const t = this.thought;
    if (this.place.type === 'arc') { const p = { x: t.x / 1e4, y: t.y / 1e4 }; this.pos = { x: this.pos.x + (p.x - this.pos.x) * 0.16, y: this.pos.y + (p.y - this.pos.y) * 0.16 }; }
    else if (this.place.type === 'pick' && this.sel !== t.id) { this.sel = t.id; this.pos = this.disc(t.id); }
    this.angle += norm(Math.atan2(t.dy, t.dx) - this.angle) * 0.12;
    this.dirty = true;
    this.power = Math.max(0, Math.min(1, (this.thinkFor - 0.75) / 0.5)) * t.p / 1000;   // winds up like a person would
    if (this.thinkFor > 1.35) { this.thinking = null; this.run(t, null); }
  }

  advance(dt) {
    const { sim, view, skins } = this;
    this.acc += dt;
    while (this.acc >= DT && !sim.done) { sim.step(); this.acc -= DT; if (!sim.shooter.out) this.near = Math.min(this.near, Math.hypot(sim.shooter.x, sim.shooter.y)); }
    let loud = 0;
    for (const e of sim.events) {
      if (e.type === 'hit' || e.type === 'peg' || e.type === 'rail' || e.type === 'bumper') {
        if (loud++ < 4) play(e.type, e.v);
        if (e.v > 35) { view.spark(e.x, e.y, '#fff3c9', Math.min(9, e.v / 9), e.v / 9); view.shake = Math.min(9, view.shake + e.v / 28); if (e.v > 60) buzz(12); }
        if (e.type === 'hit' && e.v > 14 && this.lip < 2) {
          const [a, b] = e.extra, d = a === sim.shooter ? b : a;
          if (this.gob(d, d.o >= 0 && d.o === this.shooterSeat ? GOB.friendly : GOB.hit, 0.4)) this.lip++;
        }
        if (e.type === 'bumper') view.spark(e.x, e.y, '#ff8fc0', 8, 9);
      } else if (e.type === 'sink') {
        play('sink'); buzz(25);
        const d = e.extra;
        view.fall(d, e.x, e.y, 'hole', this.g.id === 'knockout' || d.k === 'striker' ? this.owner(d) : null);
        if (d.o >= 0 && this.gain[d.o] > 0) {
          this.gain[d.o]--;
          view.spark(e.x, e.y, '#ffd60a', 26, 13);
          view.pop(e.x, e.y, shout(d.o === this.shooterSeat ? 'twenty' : 'given'), '#ffd60a');
        } else if (this.g.id === 'knockout') this.out(d);
      } else if (e.type === 'ditch') {
        play('ditch', e.v);
        const d = e.extra, l = Math.hypot(d.x, d.y) || 1, reach = this.g.id === 'knockout' ? l + 0.9 : 13.35;
        view.fall(d, d.x / l * reach, d.y / l * reach, 'ditch', this.owner(d));
        this.out(d);
      }
    }
    sim.events.length = 0;
    if (sim.done) {
      this.linger += dt;
      if (this.linger > 0.42) {
        // Discs that get taken off for a foul or a line call meet their end right where they were sitting.
        const keep = new Set(this.pending.discs.map(d => d.id));
        if (this.pending.phase === 'aim' || this.g.board === 'crokinole') for (const d of sim.live) if (!keep.has(d.id)) view.remove(d, this.owner(d));
        this.commit(this.pending);
      }
    }
  }
  owner(d) { return d.o >= 0 ? this.skins[d.o] : d.k === 'striker' ? this.skins[this.shooterSeat] : null; }
  out(d) {
    this.binned++;
    if (d.o < 0) return;
    if (d.o === this.shooterSeat) { if (this.g.id === 'knockout') this.view.pop(d.x, d.y, shout('own'), '#ff8a7a'); }
    else if (this.binned === 1) this.view.pop(d.x, d.y, shout('ditch'), '#fff');
    else if (this.binned === 3) this.view.pop(0, 0, shout('many'), '#ffd60a');
  }

  scene() {
    const { state, sim, skins } = this;
    const s = { state, skins, striker: skins[state.turn], faces: profile.faces, shooter: sim?.shooter?.id };
    if (sim) { s.discs = sim.live; return s; }
    s.discs = state.discs;
    if (state.phase !== 'aim' || !this.pos) return s;
    const mine = this.isMine();
    if (!mine && this.remote) {
      const r = this.remote;
      if (this.place.type === 'arc') this.pos = { x: r.x, y: r.y };
      else if (this.disc(r.id)) { this.sel = r.id; this.pos = this.disc(r.id); }
      this.angle += norm(r.a - this.angle) * 0.2;
      this.power += ((r.p || 0) - this.power) * 0.2;
      this.dirty = true;
    }
    if (this.place.type === 'arc') {
      const sh = this.g.shooter(state, { x: this.pos.x * 1e4, y: this.pos.y * 1e4 });
      s.ghost = { ...sh, x: this.pos.x, y: this.pos.y };
      s.focus = s.ghost;
      if (mine) { s.arc = this.place; s.glow = [sh.id]; s.selected = sh.id; }
    } else {
      s.focus = this.pos;
      if (mine) { s.glow = this.place.ids ?? [this.sel]; s.selected = this.sel; }
    }
    if (this.power > 0) { s.pull = { x: this.pos.x, y: this.pos.y, r: s.ghost?.r ?? this.disc(this.sel)?.r ?? 0.75, id: s.ghost?.id ?? this.sel, a: this.angle, p: this.power }; s.guide = this.guide(); }
    return s;
  }

  /** Runs the real physics ahead to draw the aiming line, so it can never lie. */
  guide() {
    if (this.guideMode === 'off') return null;
    if (!this.dirty) return this.line;
    this.dirty = false;
    const { g, state } = this, full = this.guideMode === 'long';
    const speed = g.curved ? speedOf(this.power * 1000, g.world(state).vmax) : 150;
    const sim = setup(g, state, this.shotNow(300), speed);
    sim.record = false;
    const me = sim.shooter, path = [{ x: me.x, y: me.y }], max = full ? 60 : g.board === 'carrooka' ? 13 : 6;
    let len = 0, px = me.x, py = me.y, pegs = 0;
    const out = { path };
    while (!sim.done && !me.out) {
      sim.step();
      len += Math.hypot(me.x - px, me.y - py); px = me.x; py = me.y;
      const turned = sim.pegHits.length > pegs;
      if (sim.steps % 3 === 0 || turned || sim.first !== null) path.push({ x: px, y: py });
      if (turned) { pegs = sim.pegHits.length; if (pegs > 1) break; }
      if (sim.first !== null) {
        out.ghost = { x: px, y: py, r: me.r };
        const d = sim.discs.find(q => q.id === sim.first), v = Math.hypot(d.vx, d.vy);
        out.ok = g.legal ? g.legal(state, d) : undefined;
        if ((full || g.board === 'carrooka') && v > 0) out.push = [{ x: d.x, y: d.y }, { x: d.x + d.vx / v * 2.4, y: d.y + d.vy / v * 2.4 }];
        break;
      }
      if (g.board === 'carrooka' && Math.hypot(px, py) > 13.4 - me.r - 0.05 && len > 1) { path.push({ x: px, y: py }); if (++pegs > 3) break; }
      if (len > max) break;
    }
    return (this.line = out);
  }

  // Input ----------------------------------------------------------------
  /** Screen pixels for a full-power pull. */
  /** Pixels of pull for full power: a comfortable length, or less if the edge of the window is in the way. */
  get reach() {
    const q = this.pull, hand = q?.hand ?? HANDS.touch, full = Math.max(120, Math.min(190, Math.min(innerWidth, innerHeight) * 0.4)) * hand.reach;
    return q && hand !== HANDS.keys && Math.hypot(q.sx, q.sy) > 4 ? Math.min(full, roomFor(q.x, q.y, q.sx, q.sy, innerWidth, innerHeight, hand === HANDS.touch ? Math.min(22, innerHeight * 0.03) : 8)) : full;
  }

  startPull(x, y, hand) { this.pull = { x, y, hand, dx: 0, dy: 0, sx: 0, sy: 0, held: 0, notch: 0 }; }
  /** Called every frame while a finger is down: smooths the drag, then adds the swing. */
  hold(dt) {
    const q = this.pull, k = 1 - Math.exp(-dt * q.hand.smooth * Math.max(0.55, Math.min(1, this.reach / 190)));   // short pulls need a steadier hand
    q.sx += (q.dx - q.sx) * k; q.sy += (q.dy - q.sy) * k;
    const l = Math.hypot(q.sx, q.sy), base = pullPower(l, this.reach);
    if (!base) { this.power = 0; q.held = 0; return; }
    q.held += dt;
    const w = sway(base, q.held, q.hand.wobble);
    this.angle = norm(Math.atan2(-q.sy, -q.sx) - this.view.rot + w.a);
    this.power = Math.max(0.01, Math.min(1, base + w.p));
    this.target = { x: this.pos.x + Math.cos(this.angle) * 12, y: this.pos.y + Math.sin(this.angle) * 12 };
    this.touched();
    const n = Math.floor(base * 10); if (n !== q.notch) { q.notch = n; play('tick'); buzz(4); }
  }
  letGo(fire) {
    const p = this.power;
    this.pull = null; this.power = 0; this.touched();
    if (fire && p > 0 && this.canAct) this.fire(p * 1000);
  }

  /** Slides the disc along its line. `by` is degrees, positive to the player's right. */
  slide(by) {
    if (!this.canAct || this.place.type !== 'arc' || this.pull) return;
    const c = this.place.center * Math.PI / 180, h = this.place.half * Math.PI / 180;
    this.putAt(c + Math.max(-h, Math.min(h, norm(Math.atan2(this.pos.y, this.pos.x) - c) - by * Math.PI / 180)));
  }
  putAt(a) {
    this.pos = { x: Math.cos(a) * this.place.r, y: Math.sin(a) * this.place.r };
    this.aimAt({ x: 0, y: 0 });
    this.ui.slid(this);
  }
  /** Where the disc is along its line, 0 (left) to 1 (right). */
  get along() { return 0.5 - norm(Math.atan2(this.pos.y, this.pos.x) - this.place.center * Math.PI / 180) / (this.place.half * Math.PI / 90); }

  /** Zoom buttons and keys. Zooming in heads towards your disc; 0 goes back to the whole board. */
  zoomBy(k) {
    const v = this.view;
    if (this.pull) return;
    if (!k) v.look(1, 0, 0);
    else { const [x, y] = this.pos ? v.toScreen(this.pos.x * 0.6, this.pos.y * 0.6) : [v.w / 2, v.h / 2]; v.zoomAt(k, x, y); }
    this.ui.zoomed(this);
  }

  bind() {
    const cv = this.view.cv, ac = new AbortController(), o = { signal: ac.signal };
    this.unbind = () => ac.abort();
    let mode = null, prev = 0, pid = null;
    const at = e => { const b = cv.getBoundingClientRect(); return this.view.toBoard(e.clientX - b.left, e.clientY - b.top); };
    const screenAngle = e => { const b = cv.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - this.view.cy, e.clientX - b.left - this.view.cx); };
    // Two fingers zoom and move the board. They always cancel a pull, so pinching can never take a shot.
    const fingers = new Map();
    let pinch = null;
    const here = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const spread = () => { const [a, b] = [...fingers.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
    const shift = (dx, dy) => this.view.look(this.view.zoom, this.view.panX + dx, this.view.panY + dy);
    cv.addEventListener('pointerdown', e => {
      wake();
      fingers.set(e.pointerId, here(e)); cv.setPointerCapture(e.pointerId);
      if (fingers.size === 2) {
        if (this.pull) this.letGo(false);
        this.spinDrag = false; pid = null; mode = null; pinch = spread(); return;
      }
      if (pid !== null || pinch) return;
      const p = at(e), near = this.pos && Math.hypot(p.x - this.pos.x, p.y - this.pos.y) < 2.2;
      if (e.button === 2 || e.button === 1 || (!this.canAct && this.view.zoom > 1)) { mode = 'move'; prev = here(e); }
      else if (this.g.spins && Math.hypot(p.x, p.y) > 13.2 && !this.sim && !near) { mode = 'spin'; prev = screenAngle(e); this.spinDrag = true; }
      else {
        if (!this.canAct) return;
        if (this.place.type === 'pick') {
          const d = this.place.ids.map(id => this.disc(id)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
          if (d.id !== this.sel && Math.hypot(d.x - p.x, d.y - p.y) < 1.4) { this.sel = d.id; this.pos = d; this.aimAtDefault(); play('tap'); }
        }
        mode = 'pull'; this.startPull(e.clientX, e.clientY, e.pointerType === 'mouse' ? HANDS.mouse : HANDS.touch);
      }
      pid = e.pointerId;
    }, o);
    cv.addEventListener('pointermove', e => {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, here(e));
      if (pinch && fingers.size === 2) {
        const n = spread(); shift(n.x - pinch.x, n.y - pinch.y); this.view.zoomAt(n.d / pinch.d, n.x, n.y); pinch = n; this.ui.zoomed(this); return;
      }
      if (e.pointerId !== pid) return;
      if (mode === 'move') { const n = here(e); shift(n[0] - prev[0], n[1] - prev[1]); prev = n; }
      else if (mode === 'spin') { const a = screenAngle(e); this.view.rot += norm(a - prev); this.rotTo = this.view.rot; prev = a; }
      else if (this.pull) { this.pull.dx = e.clientX - this.pull.x; this.pull.dy = e.clientY - this.pull.y; }
    }, o);
    const lift = e => { fingers.delete(e.pointerId); if (!fingers.size) pinch = null; };
    cv.addEventListener('contextmenu', e => e.preventDefault(), o);
    // Mouse wheel, or a pinch on a trackpad.
    cv.addEventListener('wheel', e => { e.preventDefault(); if (!this.pull) { this.view.zoomAt(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.012 : 0.004)), ...here(e)); this.ui.zoomed(this); } }, { ...o, passive: false });
    const end = e => {
      lift(e);
      if (e.pointerId !== pid) return;
      const was = mode;
      pid = null; mode = null; this.spinDrag = false;
      if (was !== 'pull' || !this.pull) return;
      const tap = Math.hypot(this.pull.dx, this.pull.dy) < 6, up = e.type === 'pointerup';
      this.letGo(up);
      // Tapping the line moves the disc there.
      if (tap && up && this.canAct && this.place.type === 'arc') {
        const p = at(e), a = norm(Math.atan2(p.y, p.x) - this.place.center * Math.PI / 180);
        if (Math.abs(Math.hypot(p.x, p.y) - this.place.r) < 1.6 && Math.abs(a) <= this.place.half * Math.PI / 180) { this.putAt(this.place.center * Math.PI / 180 + a); play('tap'); }
      }
    };
    cv.addEventListener('pointerup', end, o);
    cv.addEventListener('pointercancel', end, o);

    // Keyboard: arrows turn and pull, Enter lets go, Escape cancels, A and D slide the disc.
    addEventListener('keydown', e => {
      if (!document.querySelector('dialog[open]') && !e.ctrlKey && !e.metaKey && ['+', '=', '-', '0'].includes(e.key)) return this.zoomBy(e.key === '0' ? 0 : e.key === '-' ? 1 / 1.4 : 1.4);
      if (!this.canAct || pid !== null || document.querySelector('dialog[open]')) return;
      const turn = { ArrowLeft: 1, ArrowRight: -1 }[e.key], draw = { ArrowDown: 1, ArrowUp: -1 }[e.key], move = { a: -1, d: 1 }[e.key];
      if (move) { this.slide(move * 1.5); return; }
      if (turn || draw) {
        e.preventDefault();
        if (!this.pull) { this.startPull(0, 0, HANDS.keys); const a = this.angle + this.view.rot, l = pullLength(0.12, this.reach); this.pull.dx = this.pull.sx = -Math.cos(a) * l; this.pull.dy = this.pull.sy = -Math.sin(a) * l; }
        const q = this.pull, a = Math.atan2(q.dy, q.dx) - (turn ?? 0) * (e.shiftKey ? 0.05 : 0.007), l = Math.max(0, Math.min(this.reach, Math.hypot(q.dx, q.dy) + (draw ?? 0) * 3));
        q.dx = Math.cos(a) * l; q.dy = Math.sin(a) * l;
      } else if (e.key === 'Enter' && this.pull) { e.preventDefault(); this.letGo(true); }
      else if (e.key === 'Escape' && this.pull) this.letGo(false);
    }, o);
  }
}
