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
