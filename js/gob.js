// What the discs themselves say. They are rude to each other, and ruder to whoever is flicking them.
//
// hit: walloped by an enemy disc      friendly: walloped by their own side   smug: just knocked somebody off
// grief: a teammate was knocked off   miss: that shot did nothing            twenty: somebody sank one
// near: stopped next to the hole      flung: being flicked very hard         soft: being flicked very gently
// aim: any disc, to a dawdling player ghost: the disc waiting to be flicked  banter: [one says, another replies]
// digs: about the player's character  wear: about the player's disguise     place: about the board
export const GOB = {
  hit: ['OW! My ARSE!', 'Oi! Who threw that wanker?', 'Right in the nuts!', 'You hit like a wet fart.', 'Do that again, I dare ya, dickhead.', 'My nan hits harder and she’s an urn.', 'Buy me a drink first!', 'Is that it? Pathetic.', 'I felt that in my bumhole.', 'Watch the paintwork, bellend!', 'You’ve got breath like a bin fire!', 'Get off me, you greasy twat!', 'That was my GOOD side!', 'I’ve had stiffer nudges off a yoghurt.', 'You absolute thundertit!', 'I’m telling my solicitor. He’s a coaster.', 'That’s going on my list, shitlips.', 'Piss off! This is MY spot!', 'Mate, you’ve made me do a little wee.', 'Have you tried NOT being a prick?'],
  friendly: ['I’m on YOUR TEAM, you tit!', 'Wrong one, shit-for-brains!', 'Same colour, dickhead! SAME COLOUR!', 'Oh lovely. Stabbed by me own mate.', 'Whose side are you ON, bollock-chops?', 'I trusted you, you wobbly bastard.', 'That’s going in the group chat.', 'Mind out, you clumsy tosspot!', 'Hit THEM! THEM! Jesus wept.', 'And you wonder why nobody likes you.'],
  smug: ['Get fucked, sunshine!', 'Next! Who else wants some?', 'Don’t let the ditch hit your arse on the way out.', 'Too easy. I had my eyes shut.', 'I’m so hard I scare myself.', 'Say hello to the moat, bum-breath!', 'Clean up on aisle KNOBHEAD.', 'That’s for looking at me funny.', 'You got served. Like cold chips.', 'Night night, dickweed.', 'I didn’t even hate him. I just could.', 'Who’s the daddy? ME. I’m the daddy.'],
  grief: ['GARY! NOOO! …Can I have his spot?', 'You killed Gary, you BASTARD!', 'He owed me a tenner, the prick.', 'He was two days from retirement!', 'Never liked him. Smelt of ham.', 'I’m next, aren’t I? Shit. SHIT.', 'Avenge him! Not you, you’re useless.', 'He had a wife and six coasters!', 'Tell his mum I’m free Thursday.', 'Good. He farted constantly.', 'They got Big Dave! BIG DAVE!', 'I’d cry but I’m made of wood.'],
  miss: ['Were you aiming at the FLOOR?', 'I’ve seen better aim in a pub urinal.', 'Shit shot. Shit haircut. Shit life.', 'Have you considered dominoes?', 'You couldn’t hit water if you fell out of a boat.', 'What was THAT, you useless sausage?', 'Do you play with your feet, or just your arse?', 'My turd of a cousin flicks better. He IS a turd.', 'Embarrassing. I’m embarrassed to be a disc.', 'Eyes OPEN next time, numbnuts.', 'Did you sneeze? Tell me you sneezed.', 'That was so bad I’ve gone soft.', 'You’ve got fingers like uncooked chipolatas.', 'Somewhere, a village has lost its idiot.', 'Ooh, nearly! Nearly not SHIT.', 'You throw like you wipe. Badly.'],
  twenty: ['Jammy bastard.', 'Fluke! Do it again. You can’t.', 'Even a stopped clock, you lucky shite.', 'Straight up the hole. Mucky.', 'He’s gone in the HOLE! On PURPOSE!', 'Fine. That was good. I hate you.', 'Ooh, right in the plughole!', 'You’ve peaked, dickhead. Enjoy it.', 'Lucky, lucky, lucky arsehole.', 'I’ve been in there. It STINKS.'],
  near: ['I could SMELL it! It smelt of feet!', 'An INCH! You gave me an inch! Story of your life!', 'I’m dangling on the rim here, you knob!', 'Just the tip! JUST THE TIP!', 'So close. Like you and a personality.', 'One more push, you gutless ponce!', 'I can see right down it. It’s horrible.'],
  flung: ['AAAAAAAARGH!', 'TOO HARD, YOU MANIAC!', 'I’M GONNA BE SIIICK!', 'WHO HURT YOU?!', 'MY ARSE IS ON FIRE!', 'FUUUUUUUCK!', 'WHEEEEE! Oh shit.', 'NOT THE FACE! NOT THE FACE!', 'YOU’RE A WRONG’UN!'],
  soft: ['Is that it? Flick me like you MEAN it.', 'Wake me when we get there.', 'Limp. Very limp. Typical.', 'I’ve been hit harder by a draught.', 'Put your back in it, you damp lettuce!', 'Ooh, a little tickle. Pathetic.', 'I’m being overtaken by dust.'],
  aim: ['Any day now, dickhead.', 'Tick tock, you slow bastard.', 'Take your time. I’ve only got ETERNITY.', 'You’re thinking? With THAT head?', 'I can see up your nose. Sort it out.', 'You’re gonna miss, you know. You always miss.', 'Aim at me. Go on. You haven’t got the balls.', 'Your thumb stinks of cheese.', 'Have you washed your hands? You’ve NOT, have you?', 'Look at that face. Like a slapped arse.', 'Your mum plays better. She told me last night.', 'If brains were gravy you couldn’t wet a chip.', 'Oi, sausage fingers! We’re waiting!', 'I bet you clap when the plane lands.', 'You look like you lose arguments with doors.', 'Stop breathing on me. It’s like a kebab bin.', 'I’ve seen glaciers with more urgency, you tit.', 'You’ve got the face of a dropped lasagne.', 'Is it charged? The thing you call a brain?', 'You’re the reason shampoo has instructions.', 'Everyone here thinks you’re shit. We had a vote.', 'Is that your aiming face? Looks like constipation.', 'You put the ‘arse’ in ‘coarse motor skills’.', 'Your phone deserves a better owner.', 'I’d explain the rules, but I’ve no crayons.', 'You’ve got two thumbs and neither works.'],
  ghost: ['Oh great. YOU again.', 'Gently. GENTLY, you ham-fisted git.', 'Can someone ELSE flick me, please?', 'Your finger is WARM. I hate it.', 'Not my bum! Flick the OTHER side!', 'If I end up in the ditch I’ll haunt your toilet.', 'Aim at the hole. THE HOLE. The big black hole. Christ.', 'I’ve got a bad feeling about you, dickhead.', 'I’ve done nothing wrong and I get YOU.', 'Don’t cock this up.', 'I want it on record that I asked for the other player.', 'Line me up, bum-fluff. LEFT a bit.', 'Tell my family you were shit.'],
  banter: [
    ['Oi. Is it cold, or is it your personality?', 'It’s your breath, mate. It’s frozen.'],
    ['Your mum’s so flat she’s a beer mat.', 'We’re ALL flat, Derek. We’re DISCS.'],
    ['You smell like a wet dog’s arse.', 'How do you know what that smells like?'],
    ['I slept with your sister.', 'My sister’s a frisbee.'],
    ['Stop looking at my edge.', 'It’s the only interesting thing about you.'],
    ['You’re uglier than a hatful of arseholes.', 'And YOU’RE the hat, dickhead.'],
    ['Did you just fart?', 'No. That’s the player’s aim.'],
    ['After this, you and me. Car park.', 'I haven’t got LEGS, Kevin.'],
    ['I shagged a bottle top once.', 'She told me. Two seconds, she said.'],
    ['Who’s flicking tonight?', 'That useless twat again.'],
    ['Do you think there’s a God?', 'Yeah, and he flicks like SHIT.'],
    ['Say that to my face!', 'Which side’s your face? They’re both arse.'],
    ['Your bald patch is showing.', 'That’s my WHOLE HEAD, you prick.'],
    ['I’ve got splinters in my bumcrack.', 'You’ve not GOT a— oh, that’s grim.'],
    ['I could’ve been a poker chip, me.', 'You couldn’t be a poppadom, mate.'],
    ['Bet you I get a twenty.', 'Bet you get chlamydia.'],
    ['You’re blocking my view, fatty!', 'We’re the SAME SIZE, you lemon!'],
    ['Pssst. Wanna see my underside?', 'Everyone’s seen your underside, Janice.'],
  ],
  digs: {
    ryan: ['Officer! He’s doing it AGAIN!', 'His ankle’s beeping. Why’s his ankle beeping?', 'Certain offences, my arse. ALL of them, more like.', 'Don’t leave me alone with him!', 'His alibi’s got more holes than this board.', 'Wipe your hands, you greasy little suspect!', 'Put that camera down, you sticky pervert.', 'Why’s everything you touch STICKY?', 'He’s not aiming. He’s peeping.', 'Lens cap ON, you mucky sod!', 'Get back in your hedge, weirdo.', 'Don’t zoom in on my edge, you creep!', 'Sacked! And he won’t say WHY!', 'Did they ever find that glue, Ryan?'],
    karl: ['There’s crumbs on me, you greedy bastard.', 'Offer us a biscuit, tight-arse!', 'His fingers are all CHOCOLATEY. I hope.', 'Karl with a K. Kunt with a K an’ all.', 'You’d flick better without a Hobnob in your fist.', 'He licked me. He thought I was a Digestive.', 'Don’t let him feed you! That’s how it STARTS!', 'Nine pies for the wife and not ONE biscuit. Savage.'],
    aaron: ['Blow that whistle, I’ll shove it up your arse.', 'Rule one: you’re a bellend.', 'He irons his PANTS, this one.', 'Yellow card for being a boring twat!', 'Foul! Foul smell! It’s YOU, Aaron!', 'Nobody invited you, clipboard.', 'He doesn’t hate being that guy. He LOVES it.', 'Say ‘that guy’ once more and I’m jumping in the ditch.'],
    maureen: ['Your papers are always LATE, Maureen!', 'She once asked a coffin for ID.', 'Top shelf please, Maureen. Wink wink.', 'She shortchanged me 4p, the old crook!', 'I’m over 18, you daft old bat!', 'Your sausage rolls gave me the shits.'],
    lauren: ['Oh God, she’s got the megaphone out.', 'Flick me, don’t LECTURE me!', 'I’m being objectified! I AM an object!', 'Go on, blame the board. Everyone else has.', 'She tried to unionise the ditch.', 'She’s cancelled gravity, she’s that angry.', 'I’m a DISC, Lauren. I haven’t GOT a toilet.', 'She thinks the pegs are men. ALL of them.', 'Trans people are fine, Lauren. It’s YOU we’re scared of.'],
    chav: ['Your tracksuit’s melting, love.', 'She smells of vape and gravy.', 'You wipe that nose or I’m OFF!', 'Banned from the swings, she is.', 'Put your fag OUT, I’m WOODEN!', 'Don’t you gob on me, you rancid cow!'],
  },
  place: {
    disco: ['Who put the lights on? My bum’s GLOWING.', 'I’m too old and too wooden for this shit.', 'That peg just touched my arse to ‘Night Fever’.', 'Dance like nobody’s flicking, dickhead.'],
    golf: ['Mind the windmill, you tit.', 'Four over par and a knob. That’s you.', 'My balls are in the pond.'],
    pub: ['Who’s spilt that? I’m SITTING in it.', 'I’m stuck. I’m actually fucking stuck.', 'Your round, tight-arse.'],
    pizza: ['I’m sliding about in grease here!', 'There’s pepperoni in my crack.', 'Extra cheese? That’s your FEET.'],
    darts: ['ONE HUNDRED AND SHIIIITE!', 'Double tops? You couldn’t hit double glazing.', 'If a dart hits me I’m suing.'],
    lavvy: ['What’s that floating? Don’t touch it.', 'Nobody flushed. NOBODY FLUSHED.', 'I’ve been in nicer toilets. In PRISON.'],
  },
  wear: {
    tache: ['Nice disguise. Still a tit.', 'I know it’s you, dickhead. We ALL know.'], cone: ['A cone. On a cone. Fitting.', 'Did you nick that pissed?'],
    bag: ['Best you’ve ever looked, that.', 'Bag’s doing us all a favour.'], pants: ['Are those CLEAN? …Oh God, they’re not.', 'There’s a skidmark on your forehead.'],
    clown: ['Finally dressed for how you play.', 'You didn’t need the nose, clownshoes.'], pirate: ['Arrr, you’re shit.', 'One eye explains the aiming.'],
    viking: ['Horny little sod, aren’t you?', 'Ooh, Ragnar Shitbrook.'], plunger: ['There’s a plunger on your head, shitpipe.', 'Did the toilet fight back?'],
    foil: ['They’re not reading your mind. There’s nowt in it.', 'You look like leftover turkey.'], crown: ['King of what? Dickheads?', 'All hail Your Royal Arseness.'],
  },
};
