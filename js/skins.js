// The disc characters, board styles, and what it takes to unlock each one.

import { disguiseById } from './silly.js';

const TAU = Math.PI * 2;
const dot = (c, x, y, r, s) => { c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, r, pts, s) => { c.fillStyle = s; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x * r, y * r)); c.fill(); };
const text = (c, r, t, y, size, s) => { c.fillStyle = s; c.font = `${r * size}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, y * r); };

/**
 * paint(ctx, r) adds markings under the face. eyes / brow / mouth pick the parts drawFace uses.
 * group is the colour family, used to stop two players looking alike.
 */
export const DISCS = [
  { id: 'ryan', name: 'Sticky Ryan', bio: 'Currently helping police with their enquiries into certain offences. Says it’s a mix-up. Won’t say what with.', group: 'sludge', base: '#b3a63a', edge: '#5a5010', eyes: 'squint', mouth: 'leer',
    paint: (c, r) => { for (const [x, y] of [[-0.6, 0.12], [-0.46, 0.3], [0.6, 0.16], [0.48, 0.32], [-0.62, 0.36], [0.64, 0.38]]) dot(c, x * r, y * r, r * 0.045, '#5a5010');
      // Slicked down with something. Probably not gel.
      c.fillStyle = '#2c1d18'; c.beginPath(); c.moveTo(-0.92 * r, -0.36 * r); c.quadraticCurveTo(-0.7 * r, -1.02 * r, 0, -0.98 * r); c.quadraticCurveTo(0.7 * r, -1.02 * r, 0.92 * r, -0.36 * r); c.quadraticCurveTo(0.5 * r, -0.72 * r, -0.1 * r, -0.6 * r); c.quadraticCurveTo(-0.6 * r, -0.6 * r, -0.92 * r, -0.36 * r); c.fill();
      c.strokeStyle = '#8f7a68'; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(-0.5 * r, -0.72 * r); c.quadraticCurveTo(0, -0.92 * r, 0.42 * r, -0.76 * r); c.stroke(); },
    over: (c, r) => {
      c.strokeStyle = '#1b1a20'; c.lineWidth = r * 0.09; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-0.3 * r, 0.2 * r); c.lineTo(-0.05 * r, 0.13 * r); c.moveTo(0.05 * r, 0.12 * r); c.lineTo(0.36 * r, 0.1 * r); c.stroke();
      dot(c, 0.72 * r, -0.32 * r, r * 0.09, '#bfe6ff'); dot(c, -0.76 * r, -0.12 * r, r * 0.07, '#bfe6ff');
      c.beginPath(); c.moveTo(-0.9 * r, 0.16 * r); c.quadraticCurveTo(-0.62 * r, 0.62 * r, -0.36 * r, 0.7 * r); c.moveTo(0.9 * r, 0.16 * r); c.quadraticCurveTo(0.62 * r, 0.62 * r, 0.36 * r, 0.7 * r); c.stroke();
      c.fillStyle = '#26242c'; c.beginPath(); c.roundRect(-0.42 * r, 0.52 * r, 0.84 * r, 0.44 * r, r * 0.08); c.roundRect(-0.16 * r, 0.43 * r, 0.32 * r, 0.14 * r, r * 0.04); c.fill();
      dot(c, 0, 0.75 * r, 0.2 * r, '#8b8f9c'); dot(c, 0, 0.75 * r, 0.14 * r, '#0c1a38'); dot(c, -0.04 * r, 0.7 * r, 0.045 * r, '#cfe6ff'); dot(c, 0.31 * r, 0.62 * r, 0.05 * r, '#ff4a3d');
    } },
  { id: 'karl', name: 'Karl with a K', bio: 'Always eating a biscuit. Never once offered you one.', group: 'tan', base: '#f0b088', edge: '#8e4c2a', brow: 'guard', mouth: 'chew',
    over: (c, r) => {
      c.save(); c.translate(0.36 * r, 0.56 * r); c.rotate(-0.3);
      c.fillStyle = '#7c4a17'; c.beginPath(); c.arc(0, 0, 0.36 * r, 0, TAU); c.fill();
      c.fillStyle = '#dc9a45'; c.beginPath(); c.arc(0, -0.02 * r, 0.31 * r, 0, TAU); c.fill();
      for (const [x, y] of [[0.1, -0.14], [0.14, 0.1], [-0.05, 0.14], [0.02, -0.02]]) dot(c, x * r, y * r, 0.05 * r, '#5a2f0c');
      dot(c, -0.3 * r, -0.16 * r, 0.13 * r, '#3a1420'); dot(c, -0.33 * r, 0.03 * r, 0.11 * r, '#3a1420');
      c.restore();
      for (const [x, y] of [[-0.42, 0.42], [-0.3, 0.7], [-0.52, 0.62], [-0.12, 0.8], [-0.2, 0.34]]) dot(c, x * r, y * r, 0.05 * r, '#a5641f');
    } },
  { id: 'aaron', name: 'Aaron Gossage', bio: 'Has read the rulebook. Will read it to you.', group: 'grey', base: '#eef0f4', edge: '#23242b', brow: 'stern', mouth: 'none', ref: true,
    paint: (c, r) => { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = '#23242b'; for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) c.fillRect((x - 0.11) * r, 0.26 * r, 0.22 * r, r); c.restore(); },
    over: (c, r) => {
      c.strokeStyle = '#ee2f3c'; c.lineWidth = 0.07 * r; c.beginPath(); c.moveTo(-0.2 * r, 0.5 * r); c.quadraticCurveTo(-0.7 * r, 0.6 * r, -0.86 * r, 0.24 * r); c.stroke();
      c.fillStyle = '#ffc21a'; c.strokeStyle = '#7a5200'; c.lineWidth = 0.05 * r;
      c.beginPath(); c.roundRect(-0.28 * r, 0.34 * r, 0.66 * r, 0.2 * r, 0.05 * r); c.fill(); c.stroke();
      c.beginPath(); c.arc(-0.1 * r, 0.56 * r, 0.22 * r, 0, TAU); c.fill(); c.stroke(); dot(c, -0.1 * r, 0.56 * r, 0.08 * r, '#7a5200');
      c.save(); c.translate(0.7 * r, 0.44 * r); c.rotate(0.25); c.fillStyle = '#ffdf1f'; c.strokeStyle = '#14121c'; c.fillRect(-0.14 * r, -0.24 * r, 0.3 * r, 0.44 * r); c.strokeRect(-0.14 * r, -0.24 * r, 0.3 * r, 0.44 * r); c.restore();
    } },
  { id: 'maureen', name: 'Maureen', bio: 'Runs the newsagent’s. Doesn’t believe you’re a 20.', group: 'teal', base: '#f3c3a4', edge: '#0f8f8a', eyes: 'narrow', mouth: 'purse', doubts: true,
    paint: (c, r) => {
      c.fillStyle = '#12a59f'; c.beginPath(); c.arc(0, 0, r, 0.18 * Math.PI, 0.82 * Math.PI); c.fill();
      for (let i = 0; i < 9; i++) { const a = Math.PI * (0.98 + i * 0.13); dot(c, Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76, r * 0.25, i % 2 ? '#a99bd0' : '#c3b7e4'); }
    },
    over: (c, r) => {
      c.strokeStyle = '#c21f4c'; c.lineWidth = 0.075 * r;
      for (const x of [-0.33, 0.33]) { c.beginPath(); c.roundRect((x - 0.29) * r, -0.32 * r, 0.58 * r, 0.42 * r, 0.16 * r); c.stroke(); }
      c.beginPath(); c.moveTo(-0.05 * r, -0.14 * r); c.lineTo(0.05 * r, -0.14 * r); c.moveTo(-0.6 * r, -0.26 * r); c.lineTo(-0.78 * r, -0.42 * r); c.moveTo(0.6 * r, -0.26 * r); c.lineTo(0.78 * r, -0.42 * r); c.stroke();
      c.strokeStyle = '#ffd24a'; c.lineWidth = 0.045 * r; c.beginPath(); c.moveTo(-0.76 * r, -0.3 * r); c.quadraticCurveTo(-0.86 * r, 0.3 * r, -0.5 * r, 0.62 * r); c.moveTo(0.76 * r, -0.3 * r); c.quadraticCurveTo(0.86 * r, 0.3 * r, 0.5 * r, 0.62 * r); c.stroke();
      c.fillStyle = '#fff'; c.fillRect(-0.24 * r, 0.7 * r, 0.48 * r, 0.2 * r); c.fillStyle = '#c21f4c'; c.fillRect(-0.18 * r, 0.77 * r, 0.36 * r, 0.06 * r);
    } },
  { id: 'lauren', name: 'Lauren', bio: 'Is being oppressed by this board, right now, as we speak.', group: 'purple', base: '#b57bff', edge: '#4a1c8f', brow: 'angry', mouth: 'shout',
    paint: (c, r) => { poly(c, r, [[-0.86, -0.3], [-0.74, -0.68], [-0.4, -0.94], [0.1, -1], [0.55, -0.84], [0.86, -0.42], [0.5, -0.56], [0.2, -0.5], [-0.1, -0.62], [-0.5, -0.46]], '#19c98b'); },
    over: (c, r) => {
      c.save(); c.translate(0.5 * r, 0.5 * r); c.rotate(-0.25); c.strokeStyle = '#14121c'; c.lineWidth = 0.05 * r; c.lineJoin = 'round';
      c.fillStyle = '#ff4a3d'; c.beginPath(); c.moveTo(-0.3 * r, -0.08 * r); c.lineTo(0.28 * r, -0.28 * r); c.lineTo(0.28 * r, 0.28 * r); c.lineTo(-0.3 * r, 0.08 * r); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0.28 * r, 0, 0.09 * r, 0.28 * r, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
      c.save(); c.translate(-0.62 * r, 0.5 * r); c.rotate(-0.2); c.fillStyle = '#a5723c'; c.fillRect(-0.04 * r, 0.1 * r, 0.08 * r, 0.36 * r);
      c.fillStyle = '#fff'; c.strokeStyle = '#14121c'; c.lineWidth = 0.04 * r; c.fillRect(-0.27 * r, -0.2 * r, 0.54 * r, 0.34 * r); c.strokeRect(-0.27 * r, -0.2 * r, 0.54 * r, 0.34 * r); c.translate(0, -0.02 * r); text(c, r, 'NO', 0, 0.28, '#ee2f3c'); c.restore();
    } },
  { id: 'chav', name: 'The Park Chav', bio: 'That’s her bench. That’s her park. You’re trying to hit her.', group: 'orange', base: '#f3853a', edge: '#e02a7c', brow: 'drawn', mouth: 'tooth', accuses: true,
    paint: (c, r) => {
      c.fillStyle = '#ff62a8'; c.beginPath(); c.arc(0, 0, r, 0.2 * Math.PI, 0.8 * Math.PI); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 0.05 * r; c.beginPath(); c.moveTo(0, 0.62 * r); c.lineTo(0, r); c.stroke();
      c.fillStyle = '#f7dc6f'; c.beginPath(); c.arc(0, 0, r, 1.12 * Math.PI, 1.88 * Math.PI); c.fill(); dot(c, 0, -0.84 * r, 0.24 * r, '#e8bf3a'); c.fillStyle = '#ff62a8'; c.fillRect(-0.2 * r, -0.66 * r, 0.4 * r, 0.09 * r);
      for (const [x, y] of [[-0.5, 0.18], [0.52, 0.22], [0.42, 0.1]]) dot(c, x * r, y * r, 0.06 * r, '#c03a1e');
    },
    over: (c, r) => {
      c.strokeStyle = '#ffd24a'; c.lineWidth = 0.075 * r; for (const x of [-0.78, 0.78]) { c.beginPath(); c.arc(x * r, 0.24 * r, 0.17 * r, 0, TAU); c.stroke(); }
      c.save(); c.translate(0.2 * r, 0.46 * r); c.rotate(0.35); c.fillStyle = '#fff'; c.fillRect(0, -0.04 * r, 0.36 * r, 0.09 * r); c.fillStyle = '#e8a23a'; c.fillRect(0, -0.04 * r, 0.1 * r, 0.09 * r); dot(c, 0.38 * r, 0.005 * r, 0.06 * r, '#ff3b1f'); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 0.05 * r; c.beginPath(); c.moveTo(0.56 * r, 0.5 * r); c.quadraticCurveTo(0.7 * r, 0.36 * r, 0.56 * r, 0.24 * r); c.stroke();
    } },
];

const PLAIN = { mouth: 'flat' };

/**
 * Draws a face on a disc of radius r. lx,ly (-1..1) is where it is looking.
 * mood: 'calm' | 'scared' | 'happy' | 'dead'. who.wear puts a disguise on top, unless look.bald is set.
 */
export function drawFace(c, r, who = PLAIN, look = {}) {
  features(c, r, who, look);
  who.over?.(c, r);
  if (who.wear && !look.bald) { c.save(); c.scale(r, r); disguiseById(who.wear).wear(c); c.restore(); }
}
function features(c, r, who, { lx = 0, ly = 0, mood = 'calm', blink = false } = {}) {
  const ink = '#14121c', scared = mood === 'scared';
  c.lineCap = 'round'; c.lineJoin = 'round';
  const stroke = (w, pts, s = ink) => { c.strokeStyle = s; c.lineWidth = r * w; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x * r, y * r)); c.stroke(); };
  const eyes = who.eyes ?? 'two';
  const y = -0.12;

  if (mood === 'dead') {
    for (const x of [-0.34, 0.34]) { stroke(0.14, [[x - 0.2, y - 0.2], [x + 0.2, y + 0.2]]); stroke(0.14, [[x + 0.2, y - 0.2], [x - 0.2, y + 0.2]]); }
    stroke(0.11, [[-0.3, 0.42], [0.3, 0.42]]); c.fillStyle = '#ff6f8a'; c.beginPath(); c.ellipse(0.14 * r, 0.58 * r, 0.14 * r, 0.2 * r, 0, 0, TAU); c.fill(); return;
  }
  const size = 0.3 * (scared ? 1.2 : 1);
  for (const x of [-0.33, 0.33]) {
    if (blink) { stroke(0.1, [[x - size * 0.8, y], [x + size * 0.8, y]]); continue; }
    dot(c, x * r, y * r, r * size, '#fff');
    const px = (x + lx * size * 0.42) * r, py = (y + ly * size * 0.42) * r;
    dot(c, px, py, r * size * (scared ? 0.34 : 0.55), ink);
    if (eyes === 'squint' && !scared && x > 0) {
      // One eye is permanently screwed shut from the viewfinder.
      dot(c, x * r, y * r, r * size * 1.06, who.base); stroke(0.1, [[x - 0.26, y - 0.1], [x + 0.2, y + 0.02], [x - 0.26, y + 0.12]]);
    }
    if (eyes === 'narrow' && !scared) {
      // Permanently unconvinced: lids closed in from above and below.
      c.fillStyle = who.base; c.fillRect((x - size * 1.1) * r, (y - size * 1.1) * r, size * 2.2 * r, size * 0.72 * r); c.fillRect((x - size * 1.1) * r, (y + size * 0.42) * r, size * 2.2 * r, size * 0.7 * r);
      stroke(0.07, [[x - size, y - size * 0.36], [x + size, y - size * 0.36]]);
    }
  }
  if (!scared) {
    const b = y - 0.36;
    if (who.brow === 'angry') { stroke(0.13, [[-0.62, b - 0.06], [-0.14, b + 0.16]]); stroke(0.13, [[0.62, b - 0.06], [0.14, b + 0.16]]); }
    if (who.brow === 'guard') { stroke(0.12, [[-0.62, b + 0.02], [-0.16, b + 0.12]], '#5e2f15'); stroke(0.12, [[0.62, b - 0.12], [0.16, b - 0.02]], '#5e2f15'); }
    if (who.brow === 'drawn') for (const k of [-1, 1]) { c.strokeStyle = '#3a1c0c'; c.lineWidth = r * 0.13; c.beginPath(); c.moveTo(k * 0.12 * r, (b + 0.1) * r); c.quadraticCurveTo(k * 0.36 * r, (b - 0.26) * r, k * 0.66 * r, (b + 0.12) * r); c.stroke(); }
    if (who.brow === 'stern') { stroke(0.12, [[-0.62, b + 0.06], [-0.14, b + 0.12]]); stroke(0.12, [[0.62, b + 0.06], [0.14, b + 0.12]]); }
  }

  const m = 0.48;
  if (scared) { c.fillStyle = ink; c.beginPath(); c.ellipse(0, (m + 0.06) * r, r * 0.15, r * 0.2, 0, 0, TAU); c.fill(); return; }
  if (mood === 'happy') { c.fillStyle = ink; c.beginPath(); c.arc(0, (m - 0.14) * r, r * 0.4, 0, Math.PI); c.fill(); return; }
  switch (who.mouth) {
    case 'none': break;
    case 'purse': c.fillStyle = '#c21f4c'; c.beginPath(); c.ellipse(0, 0.4 * r, 0.15 * r, 0.1 * r, 0, 0, TAU); c.fill(); stroke(0.04, [[-0.13, 0.4], [0.13, 0.4]], '#6d0c28'); break;
    case 'leer': c.fillStyle = '#fff'; c.strokeStyle = ink; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(-0.3 * r, 0.24 * r); c.quadraticCurveTo(0.1 * r, 0.3 * r, 0.42 * r, 0.14 * r); c.quadraticCurveTo(0.2 * r, 0.5 * r, -0.3 * r, 0.24 * r); c.fill(); c.stroke(); break;
    case 'chew': c.fillStyle = '#3a1420'; c.beginPath(); c.ellipse(-0.06 * r, 0.5 * r, r * 0.26, r * 0.17, -0.2, 0, TAU); c.fill(); break;
    case 'tooth': c.fillStyle = ink; c.beginPath(); c.ellipse(0, 0.46 * r, r * 0.3, r * 0.19, 0, 0, TAU); c.fill(); c.fillStyle = '#e9d27a'; c.fillRect(-0.15 * r, 0.28 * r, 0.13 * r, 0.17 * r); break;
    case 'shout': c.fillStyle = ink; c.beginPath(); c.ellipse(-0.06 * r, 0.48 * r, r * 0.24, r * 0.2, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.fillRect(-0.2 * r, 0.31 * r, 0.28 * r, 0.08 * r); break;
    default: stroke(0.1, [[-0.2, m + 0.02], [0.2, m + 0.02]]);
  }
}

export const BOARDS = [
  { id: 'maple', name: 'Maple', wood: ['#f0cb8e', '#d9a45e'], grain: '#a86a2a', line: '#5b3413', ditch: '#24160c', rim: ['#7a4522', '#4a2611'], felt: ['#2b9a5c', '#17683b'] },
  { id: 'midnight', name: 'Midnight', wood: ['#36507c', '#1d2f52'], grain: '#0f1c36', line: '#f1c75b', ditch: '#0a0f1c', rim: ['#24365a', '#101a30'], felt: ['#2b5fae', '#163a75'], need: { stat: 'wins', n: 1, text: 'Win a match' } },
  { id: 'rosewood', name: 'Rosewood', wood: ['#b5563c', '#7f2d20'], grain: '#4c140e', line: '#ffe0b0', ditch: '#1c0907', rim: ['#4a1a14', '#260a08'], felt: ['#a92f3d', '#6d1522'], need: { stat: 'win_carrooka', n: 1, text: 'Win at Carrooka' } },
  { id: 'arctic', name: 'Arctic', wood: ['#eef5f8', '#c4d8e2'], grain: '#9bb8c6', line: '#1f6f98', ditch: '#17303d', rim: ['#5e8496', '#2f4f5e'], felt: ['#58a9b8', '#2b7386'], need: { stat: 'wins', n: 5, text: 'Win 5 matches' } },
  { id: 'arcade', name: 'Arcade', wood: ['#432a73', '#241247'], grain: '#180a35', line: '#3df2d0', ditch: '#0b0419', rim: ['#ff4f8b', '#8d1a4b'], felt: ['#5b2a9a', '#301158'], need: { stat: 'modes', n: 7, text: 'Finish a match in all 7 games' } },
  { id: 'custard', name: 'Custard Cream', wood: ['#ffe9a8', '#eec468'], grain: '#c98f2c', line: '#a8651a', ditch: '#5a3410', rim: ['#d99a45', '#99601f'], felt: ['#d9a83c', '#a3731a'], need: { stat: 'twenties', n: 20, text: 'Sink 20 twenties' } },
  { id: 'lava', name: 'Vindaloo', wood: ['#5a1f16', '#2c0b08'], grain: '#ff6a1c', line: '#ffb52e', ditch: '#120302', rim: ['#c43a12', '#5e1505'], felt: ['#a63a16', '#5c1507'], need: { stat: 'win_knockout', n: 1, text: 'Win at Knockout' } },
  { id: 'gold', name: 'Tasteless Gold', wood: ['#ffe27a', '#d69a14'], grain: '#9a6400', line: '#5c3700', ditch: '#231400', rim: ['#f0b91e', '#8a5a00'], felt: ['#7a1f8f', '#45105a'], need: { stat: 'winHard', n: 3, text: 'Beat the Hard computer 3 times' } },
];

export const discById = id => DISCS.find(d => d.id === id) ?? DISCS[0];
export const boardById = id => BOARDS.find(b => b.id === id) ?? BOARDS[0];

const CLASH = { tan: ['pale', 'gold', 'teal', 'orange'], teal: ['pale', 'gold'], sludge: ['gold'], grey: ['pale'], purple: ['blue'], orange: ['gold', 'red'] };
const ALTS = [
  { group: 'blue', base: '#2b8bff', edge: '#0d3f87' }, { group: 'gold', base: '#ffc21a', edge: '#946000' },
  { group: 'pale', base: '#f6ead0', edge: '#a28a58' }, { group: 'red', base: '#ee2f3c', edge: '#8a0f19' },
];

/** Two players must never share a colour. Like any good arcade fighter, player 2 gets the alternate palette. */
export function pair(a, b) {
  const one = discById(a), two = discById(b);
  const clash = g => g === one.group || CLASH[one.group]?.includes(g) || CLASH[g]?.includes(one.group);
  if (!clash(two.group)) return [one, two];
  const alt = ALTS.find(x => !clash(x.group) && x.group !== two.group);
  return [one, { ...two, ...alt, id: `${two.id}-alt` }];
}
