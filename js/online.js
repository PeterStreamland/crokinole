// Keeps two phones in step. The host owns the settings; whoever shoots owns that shot's result.
// Each shot carries the state it led to, and heartbeats carry a shot count, so a phone that
// drops out, sleeps or reloads is brought back up to date by the other one.
import { Channel, newId } from './net.js';
import { gameById } from './games/index.js';

const BEAT = 3000;
const SAVE = 'crokinole-club-live';

const badge = p => ({ name: String(p?.name ?? 'Player').slice(0, 14), disc: String(p?.disc ?? 'ryan').slice(0, 20), wear: String(p?.wear ?? 'none').slice(0, 20), die: String(p?.die ?? 'keel').slice(0, 20), perks: Array.isArray(p?.perks) ? p.perks.slice(0, 16).map(q => String(q).slice(0, 20)) : [] });
const finite = (...n) => n.every(Number.isFinite);
const okShot = s => s && finite(s.x, s.y, s.dx, s.dy, s.p, s.s, s.id) && s.p >= 0 && s.p <= 1000 && Math.abs(s.s) <= 1;
/** Dodgy Deck: taking or playing a card, sent down the same pipe as shots. */
const okAct = s => s && (s.act === 'pick' || s.act === 'play') && finite(s.i, s.x ?? 0, s.y ?? 0, s.id ?? 0);
const okState = (s, mode) => s && s.mode === mode && Array.isArray(s.discs) && s.discs.length < 40 &&
  s.discs.every(d => finite(d.id, d.x, d.y, d.r, d.m, d.o)) && (s.turn === 0 || s.turn === 1) && ['aim', 'roundEnd', 'over'].includes(s.phase);

/** on: { status(up), joined(), start(cfg, state), shot(shot, after, seq), resync(state), aim(a), emote(n), rematch(), left(), full(), peer(alive) } */
export class Online {
  constructor(role, code, me, on) {
    Object.assign(this, { role, code, on, me: badge(me), id: newId(), peerId: null, peer: null, game: 0, cfg: null, state: null, seq: 0, last: null, heard: 0, alive: false });
  }

  static saved() {
    try { const s = JSON.parse(sessionStorage.getItem(SAVE)); return s && Date.now() - s.at < 30 * 60e3 ? s : null; } catch { return null; }
  }
  static forget() { try { sessionStorage.removeItem(SAVE); } catch { /* fine */ } }
  static resume(s, me, on) {
    const o = new Online(s.role, s.code, me, on);
    Object.assign(o, { id: s.id, peerId: s.peerId, peer: s.peer, game: s.game, cfg: s.cfg, state: s.state, seq: s.seq });
    return o;
  }
  save() {
    const { role, code, id, peerId, peer, game, cfg, state, seq } = this;
    try { sessionStorage.setItem(SAVE, JSON.stringify({ role, code, id, peerId, peer, game, cfg, state, seq, at: Date.now() })); } catch { /* fine */ }
  }

  async open() {
    this.ch = await Channel.open(this.code, this.id, { state: up => { this.on.status?.(up); if (up) this.beat(); }, message: (t, d, f) => this.receive(t, d, f) });
    if (this.dead) return this.ch.close();
    this.timer = setInterval(() => this.beat(), BEAT);
  }
  close(tell = true) {
    this.dead = true;
    clearInterval(this.timer);
    Online.forget();
    if (!this.ch) return;
    if (tell && this.peerId) this.ch.send('bye').then(() => setTimeout(() => this.ch.close(), 400)); else this.ch.close();
  }

  get seat() { return this.role === 'host' ? 0 : 1; }
  send(t, d) { this.ch?.send(t, d); }

  beat() {
    const alive = this.peerId !== null && Date.now() - this.heard < BEAT * 3.4;
    if (alive !== this.alive) { this.alive = alive; this.on.peer?.(alive); }
    if (this.role === 'guest' && !this.cfg) this.send('hello', this.me);
    else if (this.peerId) this.send('beat', { g: this.game, q: this.seq });
  }

  /** Host only: begins a game, or a rematch, with these settings. */
  begin(cfg, state) {
    this.game++; this.cfg = cfg; this.state = state; this.seq = 0; this.last = null;
    this.save();
    this.send('welcome', this.full());
  }
  full() { return { ...this.me, g: this.game, cfg: this.cfg, st: this.state, q: this.seq, to: this.peerId }; }

  /** Called by the shooter as the shot is taken. */
  shot(shot, after) {
    this.seq++; this.state = after; this.last = shot;
    this.save();
    this.send('shot', { g: this.game, q: this.seq, shot, st: after });
  }

  receive(t, d, from) {
    if (this.dead) return;
    if (this.role === 'host' && t === 'hello') {
      if (this.peerId && this.peerId !== from) return this.send('full', { to: from });
      const first = !this.peerId;
      this.peerId = from; this.peer = badge(d); this.heard = Date.now();
      if (first) this.on.joined?.(); else if (this.cfg) this.send('welcome', this.full());
      return;
    }
    if (t === 'full') { if (d.to === this.id) this.on.full?.(); return; }
    if (this.role === 'guest' && t === 'welcome') {
      if (d.to !== this.id || !gameById(d.cfg?.mode) || !okState(d.st, d.cfg.mode) || d.g <= this.game) return;
      this.peerId = from; this.peer = badge(d); this.heard = Date.now();
      Object.assign(this, { game: d.g, cfg: d.cfg, state: d.st, seq: d.q, last: null });
      this.save();
      return this.on.start?.(d.cfg, d.st);
    }
    if (from !== this.peerId) return;
    this.heard = Date.now();
    if (!this.alive) { this.alive = true; this.on.peer?.(true); }

    if (t === 'beat') {
      if (d.g < this.game && this.role === 'host') this.send('welcome', this.full());
      else if (d.g > this.game && this.role === 'guest') this.send('hello', this.me);
      else if (d.g === this.game && d.q < this.seq) this.send('shot', { g: this.game, q: this.seq, shot: this.last, st: this.state });
    } else if (t === 'shot') {
      if (d.g !== this.game || !(d.q > this.seq) || !okState(d.st, this.cfg.mode)) return;
      const next = d.q === this.seq + 1 && (d.shot?.pass || okAct(d.shot) || okShot(d.shot));
      this.seq = d.q; this.state = d.st; this.last = d.shot;
      this.save();
      if (next) this.on.shot?.(d.shot, d.st); else this.on.resync?.(d.st);
    } else if (t === 'aim') { if (finite(d.x, d.y, d.a, d.id)) this.on.aim?.(d); }
    else if (t === 'emote') this.on.emote?.(d.n | 0);
    else if (t === 'rematch') this.on.rematch?.();
    else if (t === 'bye') { this.peerGone = true; this.on.left?.(); }
  }
}
