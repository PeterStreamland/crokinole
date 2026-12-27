// The disc characters, board styles, and what it takes to unlock each one.

import { disguiseById, villain } from './silly.js';

const TAU = Math.PI * 2;
const dot = (c, x, y, r, s) => { c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, r, pts, s) => { c.fillStyle = s; c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x * r, y * r)); c.fill(); };
const text = (c, r, t, y, size, s) => { c.fillStyle = s; c.font = `${r * size}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, y * r); };

/**
 * paint(ctx, r) adds markings under the face. eyes / brow / mouth pick the parts drawFace uses.
 * group is the colour family, used to stop two players looking alike.
 */
export const DISCS = [
  { id: 'ryan', name: 'Sticky Ryan', bio: 'Sacked from his job at a school. Helping police with their enquiries into certain offences. Won’t discuss either.', group: 'sludge', base: '#b3a63a', edge: '#5a5010', eyes: 'squint', mouth: 'leer',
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
  { id: 'karl', name: 'Karl with a K', bio: 'Fattened up his ex-wife on nine pies a day. Never once offered her a biscuit. You’re not getting one either.', group: 'tan', base: '#f0b088', edge: '#8e4c2a', brow: 'guard', mouth: 'chew',
    over: (c, r) => {
      c.save(); c.translate(0.36 * r, 0.56 * r); c.rotate(-0.3);
      c.fillStyle = '#7c4a17'; c.beginPath(); c.arc(0, 0, 0.36 * r, 0, TAU); c.fill();
      c.fillStyle = '#dc9a45'; c.beginPath(); c.arc(0, -0.02 * r, 0.31 * r, 0, TAU); c.fill();
      for (const [x, y] of [[0.1, -0.14], [0.14, 0.1], [-0.05, 0.14], [0.02, -0.02]]) dot(c, x * r, y * r, 0.05 * r, '#5a2f0c');
      dot(c, -0.3 * r, -0.16 * r, 0.13 * r, '#3a1420'); dot(c, -0.33 * r, 0.03 * r, 0.11 * r, '#3a1420');
      c.restore();
      for (const [x, y] of [[-0.42, 0.42], [-0.3, 0.7], [-0.52, 0.62], [-0.12, 0.8], [-0.2, 0.34]]) dot(c, x * r, y * r, 0.05 * r, '#a5641f');
    } },
  { id: 'aaron', name: 'Aaron Gossage', bio: 'Hates to be that guy. Is always, without exception, that guy.', group: 'grey', base: '#eef0f4', edge: '#23242b', brow: 'stern', mouth: 'none', ref: true,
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
  { id: 'lauren', name: 'Lauren', bio: 'Hates men. Rants about trans people until everyone leaves. Thinks the board is oppressing her.', group: 'purple', base: '#b57bff', edge: '#4a1c8f', brow: 'angry', mouth: 'shout',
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
  if (who.evil) { c.save(); c.scale(r, r); if (who.wear !== 'bag') villain(c); c.restore(); }
  if (who.wear && !look.bald) { c.save(); c.scale(r, r); disguiseById(who.wear).wear(c); if (who.evil && who.wear === 'bag') villain(c); c.restore(); }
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
  { id: 'arcade', name: 'Arcade', wood: ['#432a73', '#241247'], grain: '#180a35', line: '#3df2d0', ditch: '#0b0419', rim: ['#ff4f8b', '#8d1a4b'], felt: ['#5b2a9a', '#301158'], need: { stat: 'modes', n: 7, text: 'Finish a match in 7 different games' } },
  { id: 'custard', name: 'Custard Cream', wood: ['#ffe9a8', '#eec468'], grain: '#c98f2c', line: '#a8651a', ditch: '#5a3410', rim: ['#d99a45', '#99601f'], felt: ['#d9a83c', '#a3731a'], need: { stat: 'twenties', n: 20, text: 'Sink 20 twenties' } },
  { id: 'lava', name: 'Vindaloo', wood: ['#5a1f16', '#2c0b08'], grain: '#ff6a1c', line: '#ffb52e', ditch: '#120302', rim: ['#c43a12', '#5e1505'], felt: ['#a63a16', '#5c1507'], need: { stat: 'win_knockout', n: 1, text: 'Win at Knockout' } },
  { id: 'gold', name: 'Tasteless Gold', wood: ['#ffe27a', '#d69a14'], grain: '#9a6400', line: '#5c3700', ditch: '#231400', rim: ['#f0b91e', '#8a5a00'], felt: ['#7a1f8f', '#45105a'], need: { stat: 'winHard', n: 3, text: 'Beat the Hard computer 3 times' } },

  // Boards with their own peg layouts. The id has to match one in js/games/layouts.js.
  // paint(c): on the wood, under the lines. glow(c, t, R): drawn live, every frame.
  { id: 'disco', name: 'Saturday Night Disco', about: '12 pegs that dance to new spots every round', wood: ['#3a1a66', '#1a0a3a'], grain: '#120428', line: '#ffffff', ditch: '#05010d', rim: ['#c9ccda', '#5c5f78'], felt: ['#4a1c86', '#200a48'], peg: ['#ffffff', '#ff3fb4'],
    glow(c, t, R) {
      if (!R) return;
      c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip();
      const S = 2.6, n = Math.ceil(R / S);
      for (let x = -n; x < n; x++) for (let y = -n; y < n; y++) {
        // Colours drift rather than flash, so it's easy on the eyes and you can still see your shot.
        c.fillStyle = `hsl(${(x * 47 + y * 83 + t * 34) % 360},92%,${54 + 9 * Math.sin(t * 1.4 + x * 1.7 + y * 2.3)}%)`; c.globalAlpha = (x + y) & 1 ? 0.44 : 0.2; c.fillRect(x * S + 0.05, y * S + 0.05, S - 0.1, S - 0.1);
      }
      for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * TAU / 5, d = 6 + 3 * Math.sin(t * 0.7 + i * 2); dot(c, Math.cos(a) * d, Math.sin(a) * d, 1.7, `hsla(${i * 72},100%,80%,.3)`); }
      c.globalAlpha = 0.75; for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * 0.22, d = 2 + (i * 1.7) % 10.5; dot(c, Math.cos(a) * d, Math.sin(a) * d, 0.13, '#fff'); }
      c.globalAlpha = 0.9; c.strokeStyle = '#fff'; c.lineWidth = 0.12; for (const r of [4, 8]) if (R > 11) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
      c.restore();
    } },
  { id: 'golf', name: 'Crazy Golf', about: 'Four solid walls. Use the fairways or bounce off them', wood: ['#5fc04a', '#2f8f3a'], grain: '#1d6a2a', line: '#ffffff', ditch: '#1c4f8f', rim: ['#b5552e', '#6d2c14'], felt: ['#48a83e', '#1f6b2c'], peg: ['#ffffff', '#d8402f'],
    paint(c) {
      for (let i = 0; i < 10; i++) if (i % 2) { c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(-13 + i * 2.6, -13, 2.6, 26); }
      for (const [x, y, a] of [[10.6, 1.6, 0.4], [-10.6, -1.6, 0.4]]) { c.fillStyle = '#e9d08c'; c.beginPath(); c.ellipse(x, y, 1.1, 1.8, a, 0, TAU); c.fill(); }
      c.lineCap = 'round'; for (const a of [45, 135, 225, 315]) { const k = a * Math.PI / 180; for (const [w, s] of [[1.15, '#5a2412'], [0.8, '#c4603a']]) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(Math.cos(k) * 3.2, Math.sin(k) * 3.2); c.lineTo(Math.cos(k) * 7.1, Math.sin(k) * 7.1); c.stroke(); } }
    } },
  { id: 'pub', name: 'Sticky Pub Table', about: 'Six full pints in the way. Don’t spill them', wood: ['#9a5a2c', '#5e3014'], grain: '#2e1406', line: '#f3d9a0', ditch: '#140803', rim: ['#4a2611', '#210e05'], felt: ['#7a1f2a', '#430d14'], peg: ['#f4f0e2', '#f0a51e'], pegFill: 0.74, need: { stat: 'losses', n: 3, text: 'Lose 3 matches' },
    paint(c) {
      for (const [x, y, r] of [[6, 6.5, 1.3], [-7.5, 4, 1.3], [8.8, -3, 1.3], [-3.5, -8.8, 1.3], [-9.5, -4.5, 1.3], [2.2, 9.6, 1.3]]) { c.strokeStyle = 'rgba(40,14,4,.5)'; c.lineWidth = 0.22; c.beginPath(); c.arc(x, y, r, 0.4, 5.9); c.stroke(); }
      c.fillStyle = 'rgba(240,170,40,.3)'; c.beginPath(); c.ellipse(-8.2, 7, 2.4, 1.3, 0.5, 0, TAU); c.ellipse(-6, 8.6, 0.8, 0.5, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(30,10,2,.7)'; c.textAlign = 'center'; c.font = '1.15px "Jersey 10", sans-serif'; c.save(); c.translate(7.4, 2.2); c.rotate(-0.35); c.fillText('KARL OWES ME £4', 0, 0); c.restore(); c.save(); c.translate(-6.2, -6); c.rotate(0.3); c.fillText('BOLLOCKS', 0, 0); c.restore();
      dot(c, 9.6, 5.2, 0.32, '#efe9dc'); c.fillStyle = '#e8893a'; c.fillRect(9.9, 5, 0.9, 0.4);
    } },
  { id: 'pizza', name: 'Greasy Pizza', about: '10 fat slices of pepperoni, badly arranged', wood: ['#ffd76a', '#f0a23a'], grain: '#d9681e', line: '#a5281a', ditch: '#3a1206', rim: ['#dca05a', '#9a5a22'], felt: ['#c63a22', '#7c170c'], peg: ['#7d1710', '#cf3a26'], pegFill: 0.82, need: { stat: 'twenties', n: 10, text: 'Sink 10 twenties' },
    paint(c) {
      for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * 12.4; c.fillStyle = i % 3 ? 'rgba(255,244,190,.55)' : 'rgba(214,66,28,.42)'; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, 1.3, 0.9, a, 0, TAU); c.fill(); }
      for (let i = 0; i < 9; i++) { const a = i * 1.9 + 1, d = 5.4 + (i * 2.3) % 6; c.fillStyle = '#3f8f35'; c.beginPath(); c.ellipse(Math.cos(a) * d, Math.sin(a) * d, 0.62, 0.28, a * 2, 0, TAU); c.fill(); }
      c.strokeStyle = '#c67c2e'; c.lineWidth = 0.9; c.beginPath(); c.arc(0, 0, 12.6, 0, TAU); c.stroke();
    } },
  { id: 'darts', name: 'Dartboard', about: '16 pegs in two rings. Properly horrible', wood: ['#efe2bd', '#d3c08e'], grain: '#a08a5a', line: '#e0a21a', ditch: '#0a0a0c', rim: ['#2a2a30', '#0c0c10'], felt: ['#1f8a4a', '#0d4a26'], peg: ['#ffffff', '#1f6dff'], pegFill: 0.72, need: { stat: 'wins', n: 4, text: 'Win 4 matches' },
    paint(c) {
      const band = (r0, r1, i, s) => { const a = (i * 18 - 9) * Math.PI / 180, b = a + Math.PI / 10; c.fillStyle = s; c.beginPath(); c.arc(0, 0, r1, a, b); c.arc(0, 0, r0, b, a, true); c.fill(); };
      for (let i = 0; i < 20; i++) { if (i % 2) band(1.9, 12, i, '#26242c'); for (const [a, b] of [[7.1, 7.9], [11.1, 11.9]]) band(a, b, i, i % 2 ? '#c9282a' : '#1f8a4a'); }
      dot(c, 0, 0, 1.9, '#1f8a4a'); dot(c, 0, 0, 1.2, '#c9282a'); c.fillStyle = '#16151b'; c.beginPath(); c.arc(0, 0, 13, 0, TAU); c.arc(0, 0, 12, 0, TAU, true); c.fill();
    } },
  { id: 'lavvy', name: 'The Pub Toilet', about: 'A seat down each side and something floating out front', wood: ['#eef4f6', '#cfdde2'], grain: '#a9bcc4', line: '#2f7fa8', ditch: '#22343c', rim: ['#7fa8b4', '#3f6470'], felt: ['#5fa8b8', '#2f6a78'], peg: ['#7a4a26', '#fff2d8'], pegFill: 0.6, need: { stat: 'died', n: 40, text: 'Get 40 discs knocked off' },
    paint(c) {
      c.strokeStyle = 'rgba(70,110,125,.4)'; c.lineWidth = 0.09; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 2.1, -13); c.lineTo(i * 2.1, 13); c.moveTo(-13, i * 2.1); c.lineTo(13, i * 2.1); c.stroke(); }
      c.fillStyle = 'rgba(226,200,60,.45)'; for (const [x, y, r] of [[8.4, 6.4, 1.2], [9.7, 7.4, 0.5], [-9, -5.5, 0.9], [7.6, 8, 0.35]]) dot(c, x, y, r, 'rgba(226,200,60,.45)');
      c.fillStyle = '#7fc0e6'; c.beginPath(); c.arc(0, 0, 3.6, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 0.16; c.beginPath(); c.arc(0, 0, 2.4, 0.3, 2.2); c.stroke(); c.beginPath(); c.arc(0, 0, 1.6, 3.4, 5.4); c.stroke();
      for (const [w, s] of [[1.5, '#8a9ca4'], [1.2, '#ffffff']]) { c.strokeStyle = s; c.lineWidth = w; for (const k of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, 4, k - 0.95, k + 0.95); c.stroke(); } }
    } },
];

export const discById = id => DISCS.find(d => d.id === id) ?? DISCS[0];
export const boardById = id => BOARDS.find(b => b.id === id) ?? BOARDS[0];

const CLASH = { tan: ['pale', 'gold', 'teal', 'orange'], teal: ['pale', 'gold'], sludge: ['gold'], grey: ['pale'], purple: ['blue'], orange: ['gold', 'red'] };
const ALTS = [
  { group: 'blue', base: '#2b8bff', edge: '#0d3f87' }, { group: 'gold', base: '#ffc21a', edge: '#946000' },
  { group: 'pale', base: '#f6ead0', edge: '#a28a58' }, { group: 'red', base: '#ee2f3c', edge: '#8a0f19' },
];

/** Two players must never share a colour. Like any good arcade fighter, player 2 gets the alternate palette.
 *  Two of the same character makes player 2 the evil one, moustache and all. */
export function pair(a, b) {
  const one = discById(a), two = discById(b);
  const evil = one.id === two.id;
  const clash = g => g === one.group || CLASH[one.group]?.includes(g) || CLASH[g]?.includes(one.group);
  if (!clash(two.group)) return [one, two];
  const alt = ALTS.find(x => !clash(x.group) && x.group !== two.group);
  return [one, { ...two, ...alt, id: `${two.id}-alt`, evil }];
}
