// What everyone says. One voice per character, plus the announcer.

export const VOICES = {
  ryan: {
    stats: { Zoom: 10, Hygiene: 0, Stealth: 3 },
    intro: ['Don’t mind me. I was in this bush already.', 'Sorry about the hands. It’s jam. It’s mostly jam.'],
    great: ['*CLICK* Got the bastard from 400 yards!', 'That’s going on the shed wall!', 'Phwoar, look at the spin on that fucker!'],
    bad: ['Bollocks! Left the lens cap on!', 'My finger got stuck to the disc. Again.', 'Shit, a dog’s found my bush!'],
    hurt: ['Oi! That’s a rented lens, you arsehole!', 'I’ll be blurring YOU out, dickhead.'],
    taunt: ['I’ve got 900 photos of you missing, you useless tit.', 'I can see your shit technique from the next postcode.', 'Shake my hand. Go on. You’ll never get it back.'],
    win: 'Smile, loser! *CLICK* Ugly as arse, that one.', lose: 'Delete that. DELETE IT. I’ll be in my sodding bush.',
  },
  karl: {
    stats: { Biscuits: 10, Sharing: 0, Crumbs: 11 },
    intro: ['That’s Karl with a K. And no, you can’t have one.', 'Touch my Hobnobs and I’ll break your fucking thumbs.'],
    great: ['Mmmf! Fuckin’ *crunch* YES!', 'In the hole like a digestive in a brew!', 'I’d celebrate, but I’d have to put the biscuit down.'],
    bad: ['Shit, I dropped a crumb. NOBODY MOVE.', 'Greasy bastard fingers. It’s the butter.', 'I thought that disc was a biscuit. I licked it.'],
    hurt: ['You made me drop my custard cream, you monster!', 'Oi! Eyes off the packet, shithead!'],
    taunt: ['Did you just LOOK at my biscuit? Piss off!', 'I’ve got six packets here and you’re getting sod all.', 'You’re a rich tea. Snap in half and fuck off, basically.'],
    win: 'Victory tastes like shortbread. You wouldn’t know. You’re not having any.', lose: 'Fine. You win. YOU’RE STILL NOT GETTING A BASTARD BISCUIT.',
  },
  aaron: {
    stats: { Rules: 11, Fun: 0, Whistle: 10 },
    intro: ['Before we begin, please turn to page 214.', 'I have laminated the rules. All of them.'],
    great: ['A legal shot, executed legally. *PHEEP*', 'I’ve checked with myself and it stands!', 'Goal awarded pending a 40-minute review!'],
    bad: ['I’m appealing that against myself.', 'The board is non-compliant and so is this chair.', 'I was fouled by the draught. *PHEEP*'],
    hurt: ['*PHEEP* I’ll be submitting a form about that!', 'That’s going in the bloody incident log!'],
    taunt: ['*PHEEP* Excessive smugness. That’s a caution.', 'Your elbow is offside, sunshine.', 'I’ve reviewed the footage and you’re still crap.'],
    fouls: [
      '*PHEEP* Section 4, paragraph 9: illegal eyebrow movement!', '*PHEEP* Flicking with intent to flick!', '*PHEEP* Unlicensed breathing during a shot!',
      '*PHEEP* Rule 12b: that disc was enjoying itself!', '*PHEEP* Travelling! In a chair!', '*PHEEP* Backside less than 80% seated!',
      '*PHEEP* Failure to flick in a north-easterly spirit!', '*PHEEP* Fingernail exceeds regulation length!', '*PHEEP* Technical foul: farting on the backswing!',
      '*PHEEP* You flicked before I’d finished the paperwork!', '*PHEEP* Appendix F: looking at the disc in a funny way!', '*PHEEP* Too many bastards on the table!',
    ],
    win: 'I win, subject to a stewards’ inquiry led by me.', lose: 'I’m declaring this result void under sub-section arse.',
  },
  maureen: {
    stats: { Suspicion: 11, Patience: 1, Gossip: 10 },
    intro: ['No more than two schoolchildren at the board at once.', 'This is a crokinole board, not a bloody library.'],
    great: ['I AM over 20, love. WELL over.', 'Served! Next!', 'Ooh, that’s gone in lovely. Like a pickled egg.'],
    bad: ['Oh, bugger it. That’s going back on the shelf.', 'I was distracted by a shoplifter.', 'Arse. That’s come out of my wages.'],
    hurt: ['You’re barred!', 'I’ve got you on CCTV, you little sod!'],
    taunt: ['Are you buying that shot or just fondling it?', 'You’re not flicking that in here without a receipt.', 'I know your mother. She’s crap at this and all.'],
    doubt: {
      20: ['You can show me ID, I don’t believe you’re a 20.', 'A 20? With that face? Pull the other one, love.', 'That ID says 20. That ID also says “McLovely”. Out.', 'If you’re a 20 I’m the Queen of bloody Sheba.', 'I’ll need two forms of ID and a letter from your mum.'],
      15: ['You look like a 10 to me, love.', '15? You’ve drawn that on in biro.'],
      10: ['10? I wouldn’t sell you a sherbet dip.', 'You’re never a 10. You’re a 5 on tiptoes.'],
      5: ['A 5? Does your mother know you’re out?', 'Can’t serve you, pet. You’re only 5.'],
      other: ['I don’t care what you potted, where’s your ID?', 'I didn’t see that, so it didn’t happen.'],
    },
    win: 'That’ll be £4.60, a grovelling apology, and don’t slam the door.', lose: 'I’m ringing head office. And your mother.',
  },
  lauren: {
    stats: { Outrage: 11, Chill: 0, Volume: 10 },
    intro: ['Why am I on THIS side of the board? Who decided that?', 'I’ve brought a petition. It’s about the pegs.'],
    great: ['Smash the system! And the 20!', 'That hole has silenced me for the LAST time!', 'I did that with NO help from the pegs!'],
    bad: ['That shot was sabotaged by Big Varnish!', 'Gravity has ALWAYS had it in for me!', 'Oh, so NOW friction applies?!'],
    hurt: ['Being hit is LITERALLY oppression!', 'I felt unsafe, unheard and slightly to the left!', 'Did you just flick me without a consultation?!'],
    taunt: ['Why does the 20 get to be in the CENTRE? Who voted for that?', 'These pegs are literally gatekeeping!', 'It’s called a “ditch” and you think that’s FINE?!'],
    win: 'I won, and frankly I’m bloody furious about it.', lose: 'I’m starting a march. From here to the kitchen.',
  },
  chav: {
    stats: { Volume: 11, Teeth: 1, Witnesses: 10 },
    intro: ['You startin’? You better not be startin’.', 'I was ’ere first! This is MY fuckin’ bench!'],
    great: ['GET IN! Oi, Shaz! SHAZ! Did ya see that?!', 'Have THAT, you mug!', 'Down in one! Like me breakfast cider!'],
    bad: ['The wind done that! I’m callin’ the council!', 'Me nail come off! It’s in the fuckin’ ditch!', 'Shit, I’ve dropped me fag.'],
    hurt: ['That’s ASSAULT, that!', 'I’m tellin’ Our Darren! He’s got a moped!'],
    taunt: ['What you lookin’ at, bollock-chops?', 'I’ve ’ad kebabs with more fight than you!', 'Come round my bench and flick like that, I dare ya!'],
    accuse: [
      'OI! You just tried to ’it me with that!', 'You was aimin’ for me FACE, you dirty bastard!', 'I’ve got witnesses! Shaz seen everythin’!',
      'You ’it me on PURPOSE! I felt the intent!', 'That’s attempted murder, that! With a biscuit!', 'You’ve ’ad it in for me since the swings!',
      'I’m recordin’ this! …Me phone’s dead. But I’m REMEMBERIN’ it!', 'Me back’s gone! Me neck’s gone! I want two grand!', 'You nearly ’ad me hoop out, you absolute prick!',
    ],
    win: 'I WON! Now piss off out me park!', lose: 'You’ve only won ’cause you kept tryin’ to ’it me!',
  },
};

const SHOUTS = {
  twenty: ['TWENTY!', 'GET IN!', 'PLOP!', 'DOWN THE HATCH!', 'HOLY SHIT!', 'HOLE-Y MOLY!', 'BISCUIT IN THE BASKET!'],
  given: ['OH NO…', 'HOW GENEROUS!', 'WRONG BISCUIT!'],
  ditch: ['IN THE BIN!', 'SEE YA!', 'YEETED!', 'BUGGER OFF!', 'TO THE MOAT!'],
  many: ['CARNAGE!', 'BLOODY HELL!', 'MASSIVE CLEAR-OUT!'],
  own: ['OWN GOAL!', 'BINNED YOURSELF!', 'YOU MUPPET!'],
};

const last = {};
/** Picks a line without repeating the previous one from the same list. */
export function pick(list) {
  if (list.length < 2) return list[0];
  let i;
  do i = Math.floor(Math.random() * list.length); while (last[list[0]] === i);
  last[list[0]] = i;
  return list[i];
}
export const shout = k => pick(SHOUTS[k]);
export const voice = who => VOICES[who.id.replace('-alt', '')];
