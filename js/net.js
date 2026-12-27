// Finds the other phone and passes messages between the two.
//
// There is no game server. Both phones connect to free public MQTT relays over secure
// WebSockets and swap small encrypted messages on a channel derived from the room code.
// Every message goes through all relays that are up, and duplicates are dropped, so a match
// survives any one relay failing. To use your own relay, open the page with
// ?relay=wss://your.host/mqtt (it is carried into the invite link).

const RELAYS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ALPHABET[b % ALPHABET.length]).join('');
export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
export const customRelay = () => {
  const r = new URLSearchParams(location.search).get('relay');
  return r && /^wss?:\/\//.test(r) ? r : null;
};

const enc = new TextEncoder(), dec = new TextDecoder();
const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };

function packet(type, ...parts) {
  const len = parts.reduce((n, p) => n + p.length, 0), head = [type];
  let n = len;
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 128; head.push(b); } while (n);
  const out = new Uint8Array(head.length + len);
  out.set(head);
  let at = head.length;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/** The small slice of MQTT 3.1.1 this needs: connect, subscribe, publish at QoS 0, ping. */
class Relay {
  constructor(url, topic, onData, onState) {
    Object.assign(this, { url, topic, onData, onState, up: false, closed: false, wait: 1000 });
    this.open();
  }
  open() {
    if (this.closed) return;
    clearTimeout(this.timer);
    this.buf = new Uint8Array(0);
    let ws;
    try { ws = new WebSocket(this.url, 'mqtt'); } catch { return this.retry(); }
    this.ws = ws;
    ws.binaryType = 'arraybuffer';
    const giveUp = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => ws.send(packet(0x10, str('MQTT'), [4, 2, 0, 40], str('cc' + newId())));
    ws.onmessage = e => { if (this.ws === ws) this.read(new Uint8Array(e.data), giveUp); };
    ws.onclose = () => { clearTimeout(giveUp); if (this.ws === ws) { this.set(false); this.retry(); } };
  }
  retry() {
    clearInterval(this.ping);
    if (this.closed) return;
    this.timer = setTimeout(() => this.open(), this.wait);
    this.wait = Math.min(15000, this.wait * 1.7);
  }
  /** Phones silently kill sockets in the background; reconnect as soon as we're visible again. */
  wake() {
    if (this.closed) return;
    if (!this.ws || this.ws.readyState > 1) { this.wait = 1000; this.open(); }
  }
  set(up) { if (this.up !== up) { this.up = up; this.onState(); } }
  read(chunk, giveUp) {
    const b = new Uint8Array(this.buf.length + chunk.length);
    b.set(this.buf); b.set(chunk, this.buf.length);
    let at = 0;
    for (;;) {
      let len = 0, mul = 1, i = at + 1, more = true;
      while (more) { if (i >= b.length) { this.buf = b.slice(at); return; } len += (b[i] & 127) * mul; mul *= 128; more = b[i++] > 127; }
      if (i + len > b.length) { this.buf = b.slice(at); return; }
      const type = b[at] >> 4, body = b.subarray(i, i + len);
      if (type === 2) {
        clearTimeout(giveUp);
        if (body[1] !== 0) { this.ws.close(); return; }
        this.ws.send(packet(0x82, [0, 1], str(this.topic), [0]));
        clearInterval(this.ping);
        this.ping = setInterval(() => { if (this.ws.readyState === 1) this.ws.send(packet(0xc0)); }, 25000);
      } else if (type === 9) { this.wait = 1000; this.set(true); }
      else if (type === 3) this.onData(body.slice(2 + (body[0] << 8 | body[1])));
      at = i + len;
    }
  }
  send(data) { if (this.up && this.ws.readyState === 1) this.ws.send(packet(0x30, str(this.topic), data)); }
  close() { this.closed = true; clearTimeout(this.timer); clearInterval(this.ping); this.ws?.close(); }
}

/** An encrypted two-way channel shared by everyone who knows the code. */
export class Channel {
  static async open(code, me, handlers) {
    const ch = new Channel();
    ch.me = me; ch.h = handlers; ch.seen = new Set(); ch.n = 0; ch.run = newId();
    const raw = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('crokinole-club/1'), iterations: 120000 }, raw, 384));
    ch.key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const topic = 'crokclub/1/' + Array.from(bits.slice(32), b => b.toString(16).padStart(2, '0')).join('');
    const own = customRelay();
    ch.relays = (own ? [own] : RELAYS).map(u => new Relay(u, topic, d => ch.receive(d), () => handlers.state?.(ch.up)));
    ch.onVis = () => { if (!document.hidden) ch.relays.forEach(r => r.wake()); };
    document.addEventListener('visibilitychange', ch.onVis);
    addEventListener('online', ch.onVis);
    return ch;
  }
  get up() { return this.relays?.filter(r => r.up).length ?? 0; }
  async send(type, data = {}) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const msg = enc.encode(JSON.stringify({ i: `${this.run}.${this.n++}`, f: this.me, t: type, d: data }));
    const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.key, msg));
    const out = new Uint8Array(12 + body.length);
    out.set(iv); out.set(body, 12);
    this.relays.forEach(r => r.send(out));
  }
  async receive(data) {
    if (data.length < 29 || data.length > 60000) return;
    let m;
    try { m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, this.key, data.slice(12)))); } catch { return; }
    if (m.f === this.me || this.seen.has(m.i)) return;
    this.seen.add(m.i);
    if (this.seen.size > 600) this.seen.delete(this.seen.values().next().value);
    this.h.message(m.t, m.d ?? {}, m.f);
  }
  close() {
    this.relays.forEach(r => r.close());
    document.removeEventListener('visibilitychange', this.onVis);
    removeEventListener('online', this.onVis);
  }
}
