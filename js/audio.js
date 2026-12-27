// All sounds are synthesised, so there is nothing to download.
import { profile } from './profile.js';

let ac, out, noise;

/** Browsers only allow audio after a tap, so call this from pointer handlers. */
export function wake() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    out = ac.createDynamicsCompressor();
    out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}

function env(vol, len, at = 0) {
  const g = ac.createGain(), t = ac.currentTime + at;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  g.connect(out);
  return [g, t];
}
function tone(freq, vol, len, { type = 'sine', to = freq, at = 0 } = {}) {
  const [g, t] = env(vol, len, at), o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  o.connect(g); o.start(t); o.stop(t + len);
}
function burst(freq, q, vol, len, at = 0) {
  const [g, t] = env(vol, len, at), s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  s.connect(f); f.connect(g); s.start(t, Math.random() * 0.5, len);
}

const S = {
  hit(v) { const k = Math.min(1, v / 90); burst(2100 + 900 * k, 1.4, 0.15 + k, 0.035); tone(880 + 240 * k, 0.05 + 0.3 * k, 0.07, { type: 'triangle', to: 520 }); },
  peg(v) { const k = Math.min(1, v / 90); burst(1200, 1, 0.1 + 0.5 * k, 0.04); tone(420, 0.05 + 0.2 * k, 0.08); },
  rail(v) { const k = Math.min(1, v / 90); burst(500, 1, 0.1 + 0.7 * k, 0.06); tone(190, 0.05 + 0.3 * k, 0.1); },
  bumper(v) { tone(520, 0.2, 0.18, { type: 'square', to: 1300 }); burst(1800, 2, 0.3, 0.04); },
  sink() { tone(210, 0.6, 0.2, { to: 90 }); burst(700, 1, 0.4, 0.08, 0.02); burst(500, 1, 0.2, 0.08, 0.12); },
  ditch() { burst(260, 0.8, 0.5, 0.18); tone(120, 0.25, 0.16, { to: 70 }); },
  flick(v) { burst(3200, 0.8, 0.15 + 0.4 * v, 0.05); },
  tick() { burst(2600, 3, 0.12, 0.02); },
  tap() { tone(620, 0.1, 0.06, { type: 'triangle', to: 820 }); },
  great() { [659, 880, 1175].forEach((f, i) => tone(f, 0.18, 0.25, { type: 'triangle', at: i * 0.07 })); },
  bad() { tone(260, 0.18, 0.28, { type: 'triangle', to: 150 }); },
  gob() { const f = 170 + Math.random() * 160; for (let i = 0; i < 5; i++) tone(f * (0.8 + Math.random() * 0.6), 0.045, 0.05, { type: 'square', at: i * 0.06 }); },
  disco() { for (let i = 0; i < 8; i++) { tone(i % 2 ? 196 : 98, 0.16, 0.12, { type: 'sawtooth', at: i * 0.125 }); if (i % 2 === 0) tone(120, 0.3, 0.1, { to: 45, at: i * 0.125 }); else burst(7000, 1, 0.08, 0.05, i * 0.125); } },
  // Death scenes. Kept quiet, because somebody else is trying to aim.
  thud() { burst(180, 0.9, 0.3, 0.12); tone(95, 0.16, 0.12, { to: 55 }); },
  wobble() { for (let i = 0; i < 7; i++) tone(300 - i * 18, 0.06, 0.07, { type: 'triangle', at: i * 0.075 }); },
  ghost() { tone(420, 0.08, 1.1, { to: 900 }); tone(426, 0.06, 1.1, { to: 880, at: 0.05 }); },
  gasp() { burst(1500, 1.2, 0.16, 0.25); tone(330, 0.07, 0.3, { type: 'sawtooth', to: 520 }); },
  bell() { tone(392, 0.12, 0.9); tone(988, 0.04, 0.6); },
  pop() { tone(380, 0.14, 0.08, { to: 900 }); },
  squawk() { for (const at of [0, 0.16, 0.3]) tone(1250, 0.06, 0.13, { type: 'sawtooth', to: 720, at }); },
  splat() { burst(420, 1.4, 0.3, 0.1); tone(240, 0.1, 0.1, { to: 90 }); },
  splash() { burst(900, 0.5, 0.26, 0.4); burst(2400, 0.6, 0.12, 0.5, 0.05); },
  burp() { for (let i = 0; i < 6; i++) tone(120 - i * 6, 0.12, 0.08, { type: 'sawtooth', to: 80, at: i * 0.055 }); },
  flush() { burst(600, 0.4, 0.26, 1.0); burst(300, 1.2, 0.22, 0.9, 0.35); tone(300, 0.05, 0.9, { to: 90, at: 0.4 }); },
  fuse() { for (let i = 0; i < 12; i++) burst(4800, 1, 0.07, 0.06, i * 0.1); },
  boom() { burst(140, 0.5, 0.6, 0.6); burst(700, 0.5, 0.25, 0.3); tone(110, 0.3, 0.5, { to: 38 }); },
  inflate() { tone(260, 0.07, 0.7, { type: 'triangle', to: 980 }); },
  fart() { for (let i = 0; i < 22; i++) tone(150 + 60 * Math.sin(i * 0.9) - i * 2, 0.13, 0.07, { type: 'sawtooth', to: 90, at: i * 0.075 }); },
  ufo() { for (let i = 0; i < 8; i++) tone(i % 2 ? 620 : 480, 0.05, 0.14, { at: i * 0.1 }); },
  whistle() { for (let i = 0; i < 9; i++) tone(i % 2 ? 2350 : 2150, 0.12, 0.05, { type: 'square', at: i * 0.04 }); },
  turn() { tone(740, 0.14, 0.14, { type: 'triangle' }); tone(990, 0.14, 0.2, { type: 'triangle', at: 0.1 }); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, 0.35, { type: 'triangle', at: i * 0.11 })); },
  lose() { [440, 392, 330].forEach((f, i) => tone(f, 0.18, 0.4, { type: 'triangle', at: i * 0.17 })); },
};

export function play(name, v = 0) {
  if (!profile.sound || !ac || ac.state !== 'running') return;
  try { S[name](v); } catch { /* never let sound break a shot */ }
}
export function buzz(ms) { if (profile.buzz) try { navigator.vibrate?.(ms); } catch { /* unsupported */ } }
