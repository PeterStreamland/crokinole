// Pull back and let go. One drag sets both the direction and the power, and your hand swings on a steady beat.

export const DEAD = 16;          // pixels of pull that still count as changing your mind
export const REACH = 150;        // pixels for a full-power flick

/**
 * How each way of shooting is treated. A trackpad reports itself as a mouse, so they share a setting.
 * wobble: share of the hand sway. reach: how much longer the pull is. smooth: lower irons out more jitter.
 */
export const HANDS = {
  touch: { wobble: 1, reach: 1, smooth: 28 },
  mouse: { wobble: 0.4, reach: 1.6, smooth: 14 },
  keys: { wobble: 0.3, reach: 1.6, smooth: 14 },
};

/** Pixels pulled → power 0..1. Curved so gentle shots get most of the travel. */
export function pullPower(px, reach = REACH) {
  const f = Math.max(0, Math.min(1, (px - DEAD) / (reach - DEAD)));
  return f ** 1.5;
}
export const pullLength = (p, reach = REACH) => DEAD + (reach - DEAD) * p ** (1 / 1.5);

export const BEAT = 1.8;         // seconds for one full swing, always the same

/**
 * How far the hand has drifted after holding for `t` seconds at power `p`.
 * No luck involved: the aim swings right, back through the middle, then left, on a fixed beat, so a
 * release can be timed. The swing is small until you pull near full power or hold on too long.
 * Returns { a: radians, p: change in power }.
 */
export function sway(p, t, wobble = 1) {
  const strain = Math.max(0, p - 0.7) / 0.3, tired = Math.min(1, Math.max(0, t - 3) / 4);
  const swing = wobble * Math.sin(t / BEAT * Math.PI * 2);
  return { a: (0.9 + 1.5 * strain * strain + 2.2 * tired) * Math.PI / 180 * swing, p: 0.03 * tired * swing };
}
