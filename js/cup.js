// The tournament: six card matches in a row, with three lives, a perk after every win and something stupid in between.
// This file is only the rules and the words. js/cupscreen.js draws it. A run is plain data, kept in the profile.
import { PERKS, CHEATS } from './games/cards.js';

export const TIERS = [
  { name: 'The Golden Plunger', prize: 'It’s not gold. It has been used.' },
  { name: 'The Platinum Plunger', prize: 'It’s the same plunger, wrapped in kitchen foil.' },
  { name: 'The Diamond Plunger', prize: 'The diamonds are gravel. Please don’t lick it.' },
  { name: 'The Uranium Plunger', prize: 'It’s warm. It hums. Keep it away from your lap.' },
];
export const STAGES = [
  { name: 'Qualifying Round', board: 'lavvy', where: 'Held in the gents’. Somebody’s still in cubicle two, and he’d like you to keep it down.' },
  { name: 'Group Stage', board: 'pub', where: 'There’s one group and you’re all in it. The table was last wiped in 1994.' },
  { name: 'Last 16', board: 'pizza', where: 'There are seven of you. Nobody’s had the heart to tell the organisers.' },
  { name: 'Quarter-Final', board: 'golf', where: 'Moved to the crazy golf, because the pizza is now a crime scene.' },
  { name: 'Semi-Final', board: 'darts', where: 'Please mind the darts. The darts lads were here first and they’re not stopping.' },
  { name: 'The Grand Final', board: 'disco', where: 'Live from the function room. The christening’s been asked to dance round you.' },
];
const LEVEL = ['easy', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard', 'hard'];
export const LIVES = 3, MOST_LIVES = 5;
const ROSTER = ['ryan', 'karl', 'aaron', 'maureen', 'lauren', 'chav'];

const any = (list, rnd) => list[Math.floor(rnd() * list.length)];
const shuffle = (list, rnd) => list.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

/**
 * fx: life, cards, points and disc (all for the next match), perk (an id, or 'any').
 * A choice with several outcomes lists them with odds. who: skipped if you're playing as them.
 */
export const EVENTS = [
  { id: 'van', who: 'karl', title: 'The Burger Van', text: 'Karl’s running the burger van. He’ll sell you anything on the menu except a biscuit.', choices: [
    { t: 'Do the nine-pie challenge', out: [{ odds: 3, text: 'You finish all nine. Karl’s crying. He’s never been so proud of anyone. You can’t see your own feet.', fx: { perk: 'beef' } }, { odds: 1, text: 'Pie seven fought back. You’ve been sick in a tuba. There wasn’t even a band on.', fx: { disc: -1, points: 5 } }] },
    { t: 'Ask him for a biscuit', out: [{ odds: 4, text: 'He closes the hatch. Then he closes the van. Then he closes the road.', fx: { points: -5 } }, { odds: 1, text: 'He… he gives you one. A whole Hobnob. You’re both shaking. You will never speak of this.', fx: { life: 1 } }] }] },
  { id: 'photos', who: 'ryan', title: 'Official Photographer', text: 'Ryan falls out of a hedge holding a clipboard that says OFFICAL PHOTOGRAPHER. It’s spelt like that.', choices: [
    { t: 'Buy the photos, £4', out: [{ odds: 1, text: 'They’re all of your feet. But he’s used an old playing card as a bookmark.', fx: { cards: 1 } }] },
    { t: 'Tell the officials', out: [{ odds: 1, text: 'They say the enquiry is ongoing and give you ten points for coming forward. Ryan’s back in the hedge.', fx: { points: 10 } }] }] },
  { id: 'kit', who: 'aaron', title: 'Kit Inspection', text: 'Aaron hates to be that guy, but he’ll need to measure your finger.', choices: [
    { t: 'Submit to the inspection', out: [{ odds: 1, text: 'Fourteen violations, and one of them is your face. He’s so happy that he laminates you a card.', fx: { cards: 2, points: -5 } }] },
    { t: 'Slip him a fiver', out: [{ odds: 2, text: 'He hates to be that guy, but it turns out he IS that guy. There’s an envelope with your name on it.', fx: { perk: 'envelope' } }, { odds: 1, text: 'He logs the fiver as evidence, then the attempt, then the sweating. *PHEEP*', fx: { disc: -1 } }] }] },
  { id: 'shop', who: 'maureen', title: 'Maureen’s Pop-Up Shop', text: 'Maureen’s set up a stall in the car park. Everything’s £2.40 more than it should be.', choices: [
    { t: 'Buy a scratchcard', out: [{ odds: 1, text: 'You’ve won! She won’t cash it without ID, but she gives you a kidney from the freezer to make you go away.', fx: { life: 1 } }, { odds: 1, text: 'You’ve won another scratchcard. That one’s won you another scratchcard. It’s dark now.', fx: { points: -5 } }] },
    { t: 'Show her your ID', out: [{ odds: 1, text: 'She holds it up to the light for nine minutes. “Hmm. Go on then.” You’ve never felt so alive.', fx: { perk: 'any' } }] }] },
  { id: 'picket', who: 'lauren', title: 'Picket Line', text: 'Lauren’s blocking the door to protest about the hand dryer, which she says is “basically a man”.', choices: [
    { t: 'Sign the petition', out: [{ odds: 1, text: 'It was a direct debit. You’re now treasurer. On the plus side, the placards have cards stapled to them.', fx: { cards: 2, disc: -1 } }] },
    { t: 'Dry your hands', out: [{ odds: 1, text: 'She calls you a collaborator. The hand dryer calls you nothing, because it’s a hand dryer. You feel oddly tough.', fx: { perk: 'rhino', points: -5 } }] }] },
  { id: 'pram', who: 'chav', title: 'Pram Full of Discs', text: 'The Park Chav’s flogging discs out of a pram. “They ain’t nicked. They’re PRE-LOVED.”', choices: [
    { t: 'Buy one', out: [{ odds: 2, text: 'It’s a real disc! It’s got somebody else’s name on it, and theirs is crossed out too.', fx: { disc: 1 } }, { odds: 1, text: 'It’s a coaster. It’s wet. She’s gone, and so has the pram, and so has your left shoe.', fx: { points: -5 } }] },
    { t: 'Politely say no', out: [{ odds: 1, text: '“ME DISCS NOT GOOD ENOUGH FOR YA?!” She throws one at your head. You catch it with your head.', fx: { disc: 1, points: -10 } }] }] },
  { id: 'wee', title: 'Random Drugs Test', text: 'You need to wee in a cup. The only cup they’ve got is the trophy.', choices: [
    { t: 'Go on then', out: [{ odds: 1, text: 'Clean! They give you ten points and a wipe.', fx: { points: 10 } }, { odds: 1, text: 'You’ve tested positive for gravy. They’ve never seen numbers like it.', fx: { disc: -1, perk: 'beef' } }] },
    { t: 'Use somebody else’s', out: [{ odds: 1, text: 'Good news: you’re clean. Bad news: you’re pregnant. Congratulations, though.', fx: { cards: 1, points: 5 } }] }] },
  { id: 'lost', title: 'Lost Property', text: 'There’s a big box marked LOST PROPERTY. It’s breathing.', choices: [
    { t: 'Stick your hand in', out: [{ odds: 2, text: 'Umbrella, umbrella, teeth, umbrella… ooh, hello. That’s going in your pocket.', fx: { perk: 'any' } }, { odds: 1, text: 'It bit you. It’s got your watch on now. It’s telling people the time.', fx: { life: -1, cards: 2 } }] },
    { t: 'Back away slowly', out: [{ odds: 1, text: 'You tread on something. It’s a card. The box says “you’re welcome”.', fx: { cards: 1 } }] }] },
  { id: 'cubicle', title: 'Envelope Under the Door', text: 'You’re on the toilet when an envelope slides under the door. You weren’t expecting post.', choices: [
    { t: 'Take the envelope', out: [{ odds: 1, text: 'It’s stuffed with tenners and a note that says “LOSE”. You can’t read, as far as anyone knows.', fx: { perk: 'envelope' } }] },
    { t: 'Slide it back', out: [{ odds: 1, text: 'It comes back with two cards in it. You slide those back. It goes on like this for an hour. You make a friend.', fx: { cards: 2 } }] }] },
  { id: 'buffet', title: 'The Buffet', text: 'There’s one egg sandwich left. It was made for a different tournament.', choices: [
    { t: 'Eat it', out: [{ odds: 1, text: 'Delicious! You feel incredible! You can hear COLOURS!', fx: { life: 1 } }, { odds: 1, text: 'You’ve lost four pounds in ten minutes, and the respect of everyone in the queue.', fx: { life: -1, perk: 'any' } }] },
    { t: 'Eat the napkin', out: [{ odds: 1, text: 'High in fibre, low in regret. A judge nods at you.', fx: { points: 5 } }] }] },
  { id: 'press', title: 'Press Conference', text: 'The world’s media is here. It’s one bloke, and he thought this was the queue for the toilet.', choices: [
    { t: 'Talk an enormous game', out: [{ odds: 1, text: '“I’ll batter ’em all. I’ll batter their nans.” Their nans have been in touch. Their nans are coming.', fx: { cards: 2, points: -5 } }] },
    { t: 'Burst into tears', out: [{ odds: 1, text: 'You talk for forty minutes about your dad. The bloke hugs you. He really does need the toilet.', fx: { points: 10 } }] }] },
  { id: 'stuck', title: 'Stuck in the Cubicle', text: 'The lock’s jammed and your match is in four minutes.', choices: [
    { t: 'Climb over the top', out: [{ odds: 2, text: 'You land like a cat. A big, fat, damp cat. The bloke in cubicle two gives you a nine.', fx: { points: 10 } }, { odds: 1, text: 'You land in cubicle two. He asked you all to keep it down.', fx: { disc: -1, cards: 1 } }] },
    { t: 'Shout for help', out: [{ odds: 1, text: 'Nobody comes. You’re in there six hours. You find religion, and a spare kidney behind the cistern.', fx: { life: 1, disc: -1 } }] }] },
  { id: 'anthem', title: 'The National Anthem', text: 'They’ve asked you to sing the national anthem. Of Denmark. In thirty seconds.', choices: [
    { t: 'Sing it anyway', out: [{ odds: 1, text: 'You sing the word “bacon” for four minutes. The one Danish man here is openly weeping. He gives you his cards.', fx: { cards: 2 } }, { odds: 1, text: 'You’ve started a small war. You can’t go back to the Lidl.', fx: { points: -10, perk: 'any' } }] },
    { t: 'Mime', out: [{ odds: 1, text: 'There’s no backing track. You’ve just stood there gulping like a trout. Five points for commitment.', fx: { points: 5 } }] }] },
];
export const eventById = id => EVENTS.find(e => e.id === id) ?? EVENTS[0];

export const WINNERS = [
  'You’ve done it. You’ve beaten everyone, including yourself. Prize money: £11, less the £12 entry fee.',
  'A brass band plays. It’s three men and a kazoo. Somebody’s fired a confetti cannon and it was full of ham.',
  'The mayor shakes your hand, then looks at his hand. You’ll be on page nine of the paper, under the bins.',
];
export const LOSERS = [
  'You leave through the kitchen. The chef doesn’t look up. He’s seen better. He’s seen better TODAY.',
  'They’ve already given your chair to a coat.',
  'Your mum was watching. She’s asked if you can go by a different surname.',
  'They hold a minute’s silence. It was going to happen anyway, there’s just nobody clapping.',
  'You get a certificate that says YOU WAS HERE. It’s laminated, at least.',
  'The bloke from cubicle two gives you a sad little thumbs up. He’s not washed his hands.',
];
export const SYMPATHY = ['You’ve been given sympathy cards. Actual cards. You can play them.', 'Have some sympathy cards. Somebody’s crossed out “Sorry about your cat”.', 'The crowd felt so awkward that they had a whip-round and got you some cards.'];

export function newRun(who, tier = 0, rnd = Math.random) {
  return { who, tier: Math.min(tier, TIERS.length - 1), order: [...shuffle(ROSTER.filter(id => id !== who), rnd), who], stage: 0, lives: LIVES, perks: [], boon: {}, step: 'map', offer: null, event: null, seen: [], live: null, played: 0, foePerks: spares(tier, [], rnd) };
}
const spares = (n, not, rnd) => shuffle(PERKS.filter(p => !p.once && !not.includes(p.id)), rnd).slice(0, n).map(p => p.id);

/** Whoever you're up against now: character, how they cheat, how good they are, where it is. */
export function rival(run, stage = run.stage) {
  const i = Math.min(stage, STAGES.length - 1), id = run.order[i], evil = id === run.who;
  return { id, evil, stage: STAGES[i], cheat: CHEATS[evil ? 'evil' : id], level: LEVEL[i + run.tier] };
}
export function matchOpts(run, pool) {
  const r = rival(run), extra = run.foePerks ?? [];
  return { length: 1, count: 6, board: r.stage.board, cards: pool, cheat: r.cheat.id, boon: run.boon, perks: [run.perks, r.evil ? [...new Set([...run.perks, ...extra])] : extra] };
}
/** A run saved by an older or broken version is thrown away rather than trusted. */
export const okRun = r => !!r && ROSTER.includes(r.who) && Array.isArray(r.order) && r.order.length === STAGES.length && r.order.every(id => ROSTER.includes(id)) && Array.isArray(r.perks) && r.stage >= 0 && r.stage <= STAGES.length && r.lives >= 0 && ['map', 'perk', 'event', 'told', 'champion', 'out'].includes(r.step);

const fresh = run => PERKS.filter(p => (p.once ? run.lives < MOST_LIVES : !run.perks.includes(p.id)));

export function winMatch(run, rnd = Math.random) {
  run.live = null; run.boon = {}; run.stage++; run.played++;
  if (run.stage >= STAGES.length) { run.step = 'champion'; return; }
  run.foePerks = spares(run.tier, [], rnd);
  run.offer = shuffle(fresh(run), rnd).slice(0, 3).map(p => p.id);
  run.step = 'perk';
}
export function loseMatch(run) {
  run.live = null; run.lives--; run.played++;
  run.boon = { cards: 2, points: 5 };
  run.step = run.lives > 0 ? 'map' : 'out';
}
/** Nobody won, so nobody pays for it. */
export function drawMatch(run) { run.live = null; run.played++; }

export function takePerk(run, id, rnd = Math.random) {
  gain(run, { perk: id }, rnd);
  run.offer = null;
  const left = EVENTS.filter(e => e.who !== run.who && !run.seen.includes(e.id));
  run.event = any(left.length ? left : EVENTS.filter(e => e.who !== run.who), rnd).id;
  run.seen.push(run.event);
  run.step = 'event';
}
/** Applies what an event does, and returns what to tell the player: [{ text, good }] */
function gain(run, fx, rnd) {
  const told = [], say = (text, good) => told.push({ text, good });
  if (fx.perk) {
    const left = fresh(run), p = (fx.perk !== 'any' && left.find(q => q.id === fx.perk)) || any(left.filter(q => !q.once), rnd) || left[0];
    if (p?.once) { run.lives = Math.min(MOST_LIVES, run.lives + 1); say(`${p.name}: 1 more life`, true); } else if (p) { run.perks.push(p.id); say(`New perk: ${p.name}`, true); }
  }
  if (fx.life) {
    const was = run.lives; run.lives = Math.max(1, Math.min(MOST_LIVES, was + fx.life));   // an egg sandwich can hurt you, but it can't knock you out
    say(run.lives > was ? '1 more life' : run.lives < was ? 'You lose a life' : fx.life > 0 ? 'You’ve already got as many lives as you can carry' : 'You cling on to your last life', run.lives >= was);
  }
  for (const [k, unit] of [['cards', 'card'], ['disc', 'disc'], ['points', 'point']]) if (fx[k]) {
    run.boon[k] = (run.boon[k] ?? 0) + fx[k];
    const n = Math.abs(fx[k]);
    say(`Next match: ${n} ${fx[k] > 0 ? 'extra' : 'fewer'} ${unit}${n > 1 ? 's' : ''}`, fx[k] > 0);
  }
  return told;
}
export function choose(run, i, rnd = Math.random) {
  const { out } = eventById(run.event).choices[i];
  let k = rnd() * out.reduce((n, o) => n + o.odds, 0);
  const o = out.find(q => (k -= q.odds) < 0) ?? out[0];
  run.told = { text: o.text, gains: gain(run, o.fx, rnd) };
  run.step = 'told';
  return run.told;
}
