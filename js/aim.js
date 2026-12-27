// Pull back and let go. One drag sets both the direction and the power, and your hand is never quite still.

export const DEAD = 16;          // pixels of pull that still count as changing your mind
export const REACH = 150;        // pixels for a full-power flick

/** Pixels pulled → power 0..1. Curved so gentle shots get most of the travel. */
export function pullPower(px, reach = REACH) {
  const f = Math.max(0, Math.min(1, (px - DEAD) / (reach - DEAD)));
  return f ** 1.5;
}
export const pullLength = (p, reach = REACH) => DEAD + (reach - DEAD) * p ** (1 / 1.5);

/**
 * How far the hand has drifted after holding for `t` seconds at power `p`.
 * Harder pulls shake more, and so does dithering for more than a second and a bit.
 * Returns { a: radians, p: change in power }.
 */
export function sway(p, t, phase = 0) {
  const ease = Math.min(1, t / 0.25), tired = Math.min(1.6, Math.max(0, t - 1.4) * 0.5);
  const wave = (f, k) => 0.65 * Math.sin(t * f + phase * k) + 0.35 * Math.sin(t * f * 1.73 + phase * k * 2.1 + 1);
  const deg = (2.5 + 1.6 * p) * (1 + tired) * ease;
  return { a: deg * Math.PI / 180 * wave(3.9, 1), p: (0.04 + 0.03 * p) * (1 + tired) * ease * wave(3.1, 1.6) };
}
