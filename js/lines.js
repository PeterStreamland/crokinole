// What everyone says. One voice per character, plus the announcer.
//
// chosen: picked on the select screen      intro / vs: before the match (vs is aimed at one opponent)
// great, bad: own shot went well or badly  hurt: the other player did something good
// taunt: the Trash talk button             dither: the other player is taking ages
// miss20: missed an open 20                peg: clattered a peg
// own: knocked out their own disc          carnage: cleared two or more at once
// behind, ahead: a big gap in the score    last: the other player is on their final disc
// choke: they wasted it                    streak: two 20s in a row
// dying: one of their discs just got knocked off
// welly: flicked at full power             fouls, doubt, accuse: Aaron, Maureen and the Chav's own habits
// ROWS, further down, are two-line arguments between a pair of them.

export const VOICES = {
  ryan: {
    stats: { Zoom: 10, Hygiene: 0, Alibi: 1 },
    intro: ['Don’t mind me. I was in this bush already.', 'Sorry about the hands. It’s jam. It’s mostly jam.', 'My solicitor says I can play as long as I don’t speak. Hello.', 'Before we start: you never saw me Tuesday.', 'Mmm. Lovely disc you’ve got there. Mind if I hold it?', 'I used to work in a school. USED to. Don’t look it up.'],
    great: ['*CLICK* Got the bastard from 400 yards!', 'That’s going on the shed wall!', 'Phwoar, look at the spin on that fucker!',
      'Oh yes. That’s one for the private collection.', 'Autofocus, baby! AUTOFUCKINGFOCUS!', 'Straight in the hole and I got the whole thing on film!', 'Ooooh, that was SMOOTH. Like a detective’s bald head.', 'That one IS admissible as evidence!', 'Slid it in there like a note under a door.', 'Take THAT, disciplinary panel!'],
    bad: ['Bollocks! Left the lens cap on!', 'My finger got stuck to the disc. Again.', 'Shit, a dog’s found my bush!',
      'Too much jam on the finger. Not enough on the disc.', 'Fuck. Motion blur.', 'I sneezed. It was a sneeze. Don’t look at the board.', 'No comment.', 'That wasn’t me. I’ve got three people who’ll say that wasn’t me.', 'Oi, is that an unmarked car?!', 'You try flicking with an ankle tag on.', 'This is my leaving do all over again.'],
    hurt: ['Oi! That’s a rented lens, you arsehole!', 'I’ll be blurring YOU out, dickhead.',
      'You’ve knocked me zoom out, you absolute tripod!', 'That was my GOOD bush!', 'Right, that’s going in the folder. You’re in the folder now.', 'They’ve already taken my laptop, what more do you WANT?!', 'I’m a person of interest, not a person of being HIT!', 'First the sack, now THIS?!'],
    taunt: ['I’ve got 900 photos of you missing, you useless tit.', 'I can see your shit technique from the next postcode.', 'Shake my hand. Go on. You’ll never get it back.',
      'Say cheese, you miserable git.', 'I’ve seen better shots from a disposable camera.', 'I know what you had for tea. I was there. Outside.', 'Come here often? I do. I’m not supposed to.', '*heavy breathing* …Sorry. That’s just how I breathe.', 'Certain offences? CERTAIN? Nothing’s certain, mate.', 'You’ve got lovely thumbs. Has anyone told you that? From a van?', 'I left that job with my head held high. And the photocopier.', 'I can’t tell you why they sacked me. My solicitor’s asleep.'],
    chosen: ['Oh, me? I was just passing. For six hours.', 'Mind the lens. And the hands. And the coat.', 'You picked me? Nobody picks me. I pick them.', 'It’s an ONGOING enquiry. That means I’ve not done it yet.', 'You’ll need to sign for me. I’m on bail.', 'These are ALLEGED offences. Alleged by loads of people.', 'I wasn’t sacked. The school “asked me to stop turning up”.'],
    dither: ['Take your time. I’m on a very long exposure.', 'I’ve filled two memory cards waiting for this shot.', 'My leg’s gone dead in this bush. FLICK IT.', 'Hurry up, I’ve got to sign in at the station by six.', 'I like watching you think. I like it a LOT.', 'I’ve had disciplinary hearings quicker than this.'],
    miss20: ['It was RIGHT THERE! I’ve got the photo to prove it!', 'I had a clear view of the hole and I still fucked it.', 'That was so close I need to zoom in.', 'So close. Like me and a conviction.'],
    peg: ['Who put a peg in my shot?!', 'Fucking peg photobombed me.', 'That peg’s been watching me. I know the signs.', 'That peg’s picked me out of a line-up!'],
    own: ['I’ve just cropped myself out.', 'That was one of mine. I panicked.', 'Deleted my own disc. Force of bloody habit.', 'Destroying evidence. Sorry. Reflex.'],
    carnage: ['Look at them scatter! Like when the security light comes on!', 'That’s a wide shot, that is!', 'Everybody out of frame!', 'They’re running! They always run!'],
    behind: ['I’m not losing. I’m observing from a distance.', 'I do my best work from behind. A hedge.', 'It’s fine. I’m just underexposed.', 'The trial’s not over yet. The MATCH. The match’s not over.', 'I’ve lost a job, a laptop and a very big bunch of keys. What’s one more?'],
    ahead: ['You’re looking a bit small from up here. Even with the big lens.', 'I’m winning AND I’ve got sticky fingers. Living the dream.', 'If I win this I’m putting it on my character reference.', 'Winning! That’s going on my CV. There’s a bit of a gap on my CV.'],
    last: ['Last disc. Try not to blink. I never do.', 'Big moment. I’ll be right behind you. Literally.', 'Last one. Then I’ve got to be home before the tag beeps.'],
    choke: ['Well, that’s going straight on the blooper reel.', 'Shat it. In glorious 48 megapixel.', 'Folded. Like my story did.', 'Sacked it right off. Like my old boss did.'],
    streak: ['Burst mode! BURST MODE!', 'Two in a row! I’ll need a fresh tissue. For the LENS.', 'Two for two! That’s also my number of outstanding warrants!'],
    welly: ['Shit, too much zoom!', 'I’ve pulled something. Again.', 'That left a skid mark!', 'Fast as me when the blue lights come on!'],
    dying: ['Delete… my… browser history…', 'Tell the hedge… I loved her…', 'Avenge me! And empty my camera roll! In THAT order!', 'I can see a light! …It’s the flash. I left the flash on.', 'You can’t… prosecute… a dead man… HA!', 'Don’t… ring them… for a reference…'],
    vs: { karl: 'I’ve got a lovely one of you asleep in the crumbs, Karl.', aaron: 'Nice shorts, Aaron. I’ve got them from eleven angles.', maureen: 'Evening, Maureen. Still got my reserved shelf?', lauren: 'Hold that sign up, Lauren. You’re blocking the good light.', chav: 'I’ve used that bench of yours. You’ll want to wipe it.', ryan: 'You look like a suspect. Good. YOU can do the line-up.' },
    win: 'NOT GUILTY! I mean, I win! Smile, loser! *CLICK*', lose: 'Fine. Officer? I’m ready to come out of the bush now.',
  },
  karl: {
    stats: { Biscuits: 10, Sharing: 0, Crumbs: 11 },
    intro: ['That’s Karl with a K. And no, you can’t have one.', 'Touch my Hobnobs and I’ll break your fucking thumbs.', 'I’m single, I own a deep fat fryer, and I’m ready to play.'],
    great: ['Mmmf! Fuckin’ *crunch* YES!', 'In the hole like a digestive in a brew!', 'I’d celebrate, but I’d have to put the biscuit down.',
      'Dunked it! And it didn’t even go soggy!', 'That’s worth a chocolate one. For me.', 'OH that’s crumbly! That’s BEAUTIFULLY crumbly!', 'Slipped in like a ninth pie past the ex-wife!'],
    bad: ['Shit, I dropped a crumb. NOBODY MOVE.', 'Greasy bastard fingers. It’s the butter.', 'I thought that disc was a biscuit. I licked it.',
      'I was chewing! You can’t flick and chew!', 'Ballsed it. That’s an emergency Bourbon.', 'There’s jam in the mechanism.', 'I’ve not been the same since she left. With the good ladle.'],
    hurt: ['You made me drop my custard cream, you monster!', 'Oi! Eyes off the packet, shithead!',
      'You’ve made me bite my own finger, you pillock!', 'That jolted the tin. YOU DO NOT JOLT THE TIN.', 'I nearly shared one then, out of shock. You bastard.', 'That hurt more than the divorce! And she took the FRYER!'],
    taunt: ['Did you just LOOK at my biscuit? Piss off!', 'I’ve got six packets here and you’re getting sod all.', 'You’re a rich tea. Snap in half and fuck off, basically.',
      'Hear that crunch? That’s the sound of none for you.', 'You flick like a man who buys supermarket-own custard creams.', 'There’s one left. Watch me eat it. Watch me.', 'You want fattening up, you do. Not with biscuits. NEVER with biscuits.', 'I gave my ex-wife nine pies a night. Biscuits? None. I’m not made of biscuits.', 'Open wide! …Sorry. Force of habit.'],
    chosen: ['Right, who’s been in my tin?', 'I’ve brought enough for everyone. Everyone is me.', 'Karl. With a K. As in Kustard Kream.', 'I fattened up one wife and I’d do it again. Not with BISCUITS, though.'],
    dither: ['I’ve eaten a whole packet waiting for you.', 'Flick it before this one goes soft!', 'I had a full belly when you started this shot. Now look at me.', 'I could’ve got a whole roast down the ex-wife by now.'],
    miss20: ['It went round the rim like a bloody Jammie Dodger!', 'So close. So close. I need a sit down and nine Hobnobs.', 'The hole’s the wrong size! It’s not even biscuit-shaped!'],
    peg: ['Snapped it right off the peg. Like a cheap Rich Tea.', 'What’s that peg for?! Hanging biscuits?', 'Bastard peg! That’s harder than my nan’s flapjack!'],
    own: ['I’ve knocked my own one off. I’ve basically SHARED.', 'That was mine! MINE! Put it back in the tin!', 'I’ve just binned a perfectly good biscuit.'],
    carnage: ['Crumbs EVERYWHERE!', 'Smashed ’em like a dropped packet of Garibaldis!', 'Look at the state of that! Get the hoover!', 'Cleared the table! Like the ex-wife on a Sunday!'],
    behind: ['I’m not worried. I’m stress eating, but I’m not worried.', 'I play better on a full stomach. Give me forty minutes.', 'You can have the lead. You can’t have the biscuit.', 'I’m a feeder, not a loser.'],
    ahead: ['I’m miles in front and I’ve still got both hands in the tin.', 'This is a cakewalk. DON’T mention cake. I’ve not got any.', 'I’m really piling it on now. It’s what I’m good at.'],
    last: ['Last disc. Just like the last biscuit. MINE.', 'No pressure. I’ll just be over here, crunching. Loudly.'],
    choke: ['Choked. And I should know, I inhaled a Hobnob in March.', 'Oh dear. Would you like a biscuit? Well, tough shit.', 'Full already? The ex-wife would’ve gone back for thirds.'],
    streak: ['Two on the bounce! DOUBLE CHOCOLATE!', 'I’m on a roll! A biscuit roll! It’s a real thing, look it up!', 'Seconds! SECONDS! I bloody LOVE seconds!'],
    welly: ['I put my whole belly into that!', 'OOF. Button’s gone.', 'That’s how I open a stubborn packet!'],
    dying: ['Bury me… with the biscuits… ALL of them…', 'Nobody… touches… the tin… *dies*', 'It’s going dark… like a Bournville…', 'My last wish… is that you have NONE.', 'Tell the ex… there’s a lasagne… in the freezer… the BIG freezer…'],
    vs: { ryan: 'There’s a detective on the phone, Ryan. No, you can’t have a biscuit.', aaron: 'There’s no rule about sharing, Aaron. I checked. I ate the page.', maureen: 'Maureen! Don’t you dare put the Hobnobs up to £2.40!', lauren: 'They’re not oppressed, Lauren, they’re Bourbons.', chav: 'Get your fag ash away from my shortbread!', karl: 'Karl with a K? I’M Karl with a K. Hands off the tin.' },
    win: 'Victory tastes like shortbread. You wouldn’t know. You’re not having any.', lose: 'Fine. You win. YOU’RE STILL NOT GETTING A BASTARD BISCUIT.',
  },
  aaron: {
    stats: { Rules: 10, Fun: 0, 'That Guy': 11 },
    intro: ['Before we begin, please turn to page 214.', 'I have laminated the rules. All of them.', 'I hate to be that guy, but I’ve brought a laser measure.', 'I hate to be that guy, but I’ll be being him all night.'],
    great: ['A legal shot, executed legally. *PHEEP*', 'I’ve checked with myself and it stands!', 'Goal awarded pending a 40-minute review!',
      'Textbook! And I should know, I wrote the bloody textbook!', 'Perfectly compliant! I’ve gone a bit light-headed!', 'That was within tolerance. I am VERY aroused by tolerance.', 'I hate to be that guy, but that was bloody magnificent.'],
    bad: ['I’m appealing that against myself.', 'The board is non-compliant and so is this chair.', 'I was fouled by the draught. *PHEEP*',
      'That didn’t count. The table was in a different postcode.', 'I demand a replay, a recount and a biscuit.', 'Rule 1: bollocks.', 'I hate to be that guy, but somebody BREATHED.'],
    hurt: ['*PHEEP* I’ll be submitting a form about that!', 'That’s going in the bloody incident log!',
      '*PHEEP* That’s contact! In a contact sport! Disgraceful!', 'I’m writing this down. In CAPITALS.', '*PHEEP* You’ll be hearing from my clipboard!', 'I hate to be that guy, but I’ll be ringing somebody about that.'],
    taunt: ['*PHEEP* Excessive smugness. That’s a caution.', 'Your elbow is offside, sunshine.', 'I’ve reviewed the footage and you’re still crap.',
      'I’ve seen better form on a tax return.', '*PHEEP* Being shit in a built-up area.', 'You’re one warning away from a stern leaflet.', 'I hate to be that guy, but you’re shit.', 'I say I hate to be that guy. I LOVE being that guy.', 'I hate to be that guy, but your mum’s offside.'],
    fouls: [
      '*PHEEP* Section 4, paragraph 9: illegal eyebrow movement!', '*PHEEP* Flicking with intent to flick!', '*PHEEP* Unlicensed breathing during a shot!',
      '*PHEEP* Rule 12b: that disc was enjoying itself!', '*PHEEP* Travelling! In a chair!', '*PHEEP* Backside less than 80% seated!',
      '*PHEEP* Failure to flick in a north-easterly spirit!', '*PHEEP* Fingernail exceeds regulation length!', '*PHEEP* Technical foul: farting on the backswing!',
      '*PHEEP* You flicked before I’d finished the paperwork!', '*PHEEP* Appendix F: looking at the disc in a funny way!', '*PHEEP* Too many bastards on the table!', '*PHEEP* I hate to be that guy, but your thumb’s not registered!', '*PHEEP* I hate to be that guy, but that sleeve is a WEAPON!', '*PHEEP* I hate to be that guy, but I heard you think a swear word!',
    ],
    chosen: ['Good choice. Sign here, here, and initial there.', 'I’ve brought my own whistle. And a spare. And a spare spare.', 'The name’s Gossage. Technical Gossage.', 'I hate to be that guy, but you’re holding your phone wrong.'],
    dither: ['*PHEEP* Time wasting! I’ve timed it! TWICE!', 'The rulebook allows 30 seconds. My patience allows four.', 'I could have laminated something by now.', 'I hate to be that guy, but it’s been eleven seconds.'],
    miss20: ['That hole has moved. I measured it this morning!', 'Four millimetres! FOUR BASTARD MILLIMETRES!', 'I’ll be requesting goal-line technology.', 'I hate to be that guy, but that hole is SHY of regulation.'],
    peg: ['That peg is offside!', '*PHEEP* Obstruction! By a peg! Send it off!', 'Peg 6. It’s always bloody peg 6.', 'I hate to be that guy, but has that peg got a licence?'],
    own: ['I’ve fouled myself.', '*PHEEP* I’m booking me. I deserve it.', 'That was a legal own goal and I hate every bit of it.', 'I hate to be that guy, but I’m reporting me to myself.'],
    carnage: ['Multiple dismissals! Oh, the PAPERWORK!', 'That’s a mass sending-off! Glorious!', 'Off! Off! You’re off as well! You were never on!', 'I hate to be that guy, but has anyone got a bigger form?'],
    behind: ['The score is provisional. Everything’s provisional.', 'I’m letting you win for audit purposes.', 'I’ll be appealing this round, the last round and your face.', 'I hate to be that guy, but can we check the adding up?'],
    ahead: ['I’m winning on points AND on admin.', 'Please hold still while I beat you by the book.', 'I hate to be that guy, but… scoreboard.'],
    last: ['Final disc. Any last words? Submit them in writing.', 'Last disc. I’ll be watching your elbow. And your soul.', 'I hate to be that guy, but that’s your last one. No pressure. SOME pressure.'],
    choke: ['*PHEEP* Bottling it in the final minute!', 'I’ll file that under B. For bollocksed.', 'I hate to be that guy, but HA HA HA HA HA.'],
    streak: ['Consecutive legal twenties! I may need to lie down!', 'Twice! TWICE! Get me the big binder!', 'I hate to be that guy, but I’ll need those two framed.'],
    welly: ['*PHEEP* I’m doing myself for speeding!', 'That was within the power limit. Barely. Shut up.', 'I’ve strained my flicking glute.', 'I hate to be that guy, but did everyone SEE that? I’ll need signatures.'],
    dying: ['*pheep…* …time of death… is non-compliant…', 'I died… 3 millimetres offside…', 'I’ll be… appealing… this…', 'Somebody… laminate me…', 'I hate… to be… that guy… but… ow…'],
    vs: { ryan: 'I’ve read your charge sheet, Ryan. It needed STAPLING.', karl: '*PHEEP* Crumbs on the playing surface, Karl!', maureen: 'Your shop’s fire exit is a disgrace, Maureen.', lauren: 'The megaphone needs a permit, Lauren. So does the attitude.', chav: '*PHEEP* No smoking, no swearing, no you.', aaron: 'Two referees? Finally. A fair game with no players.' },
    win: 'I hate to be that guy, but I won. Subject to an inquiry. Led by me.', lose: 'I hate to be that guy, but this result is void under sub-section arse.',
  },
  maureen: {
    stats: { Suspicion: 11, Patience: 1, Gossip: 10 },
    intro: ['No more than two schoolchildren at the board at once.', 'This is a crokinole board, not a bloody library.'],
    great: ['I AM over 20, love. WELL over.', 'Served! Next!', 'Ooh, that’s gone in lovely. Like a pickled egg.',
      'Straight in the till!', 'Get in there, you saucy little bugger!', 'Forty years behind a counter, love. These fingers know things.'],
    bad: ['Oh, bugger it. That’s going back on the shelf.', 'I was distracted by a shoplifter.', 'Arse. That’s come out of my wages.',
      'That one was past its sell-by.', 'I’ve got a bunion throwing me off.', 'Oh, balls. And we don’t even stock balls.'],
    hurt: ['You’re barred!', 'I’ve got you on CCTV, you little sod!',
      'You break it, you bloody bought it!', 'I’ve chased bigger than you down the high street in slippers!', 'That’s a week’s ban and no scratchcards!'],
    taunt: ['Are you buying that shot or just fondling it?', 'You’re not flicking that in here without a receipt.', 'I know your mother. She’s crap at this and all.',
      'You’ve got a face like a returned magazine.', 'Move along, love, there’s a queue behind you and it’s all better than you.', 'I’ve had pasties go round this board faster than you.'],
    doubt: {
      20: ['You can show me ID, I don’t believe you’re a 20.', 'A 20? With that face? Pull the other one, love.', 'That ID says 20. That ID also says “McLovely”. Out.', 'If you’re a 20 I’m the Queen of bloody Sheba.', 'I’ll need two forms of ID and a letter from your mum.'],
      15: ['You look like a 10 to me, love.', '15? You’ve drawn that on in biro.'],
      10: ['10? I wouldn’t sell you a sherbet dip.', 'You’re never a 10. You’re a 5 on tiptoes.'],
      5: ['A 5? Does your mother know you’re out?', 'Can’t serve you, pet. You’re only 5.'],
      other: ['I don’t care what you potted, where’s your ID?', 'I didn’t see that, so it didn’t happen.'],
    },
    chosen: ['What? I was on my break.', 'Yes, love? And don’t touch the magazines.', 'I’ll play. But if the bell goes, I’m gone.'],
    dither: ['Are you flicking that or reading it?', 'We close at six, love.', 'I’ve had milk go off quicker than this.'],
    miss20: ['It was in! It was in and it came out again! Like my Keith!', 'That hole wants ID and all, apparently.', 'Ooh, so close I could smell the lottery win.'],
    peg: ['Which daft sod stacked that there?', 'That peg’s barred!', 'I’ve hit the shelf edging.'],
    own: ['I’ve just short-changed myself.', 'That was mine, you silly mare. Me. I’m the silly mare.', 'Self-service. Never bloody works.'],
    carnage: ['Clean-up on aisle three!', 'EVERYBODY OUT! I’ve got the mop!', 'That’s what I call a clearance sale!'],
    behind: ['I’m not losing, I’m doing a stock check.', 'You’ve been fiddling that score. I’ve seen your sort.', 'I’ve been behind a counter all my life. Behind doesn’t scare me.'],
    ahead: ['Would you like a bag for that defeat? They’re 10p.', 'I’m thrashing you and I’ve still got my slippers on.'],
    last: ['Last orders! No, hang on, that’s the pub.', 'One disc left. Don’t spend it all at once.'],
    choke: ['Ooh. No refunds on that, love.', 'You’ve bottled that like cheap shandy.'],
    streak: ['Two for one! Offer ends NEVER!', 'Buy one, shove one up your arse free!'],
    welly: ['That’s how I shut the shutters!', 'Ooh, that’s gone right through me gusset.', 'I’ve not put that much into anything since 1987.'],
    dying: ['Who’s… going to do… the paper round…', 'Turn the sign… to CLOSED…', 'You’re barred… from the funeral…', 'Tell Keith… he’s still barred and all…'],
    vs: { ryan: 'Police were in about you, Ryan. I gave them your photo. YOU took it.', karl: 'You owe me for eleven packets, Karl. ELEVEN.', aaron: 'This is a shop, Aaron, not the bloody Hague.', lauren: 'Buy the paper or put it down, Lauren. Stop correcting it.', chav: 'You’re barred. You were barred yesterday and all.', maureen: 'You look nothing like the photo, love. And it’s MY photo.' },
    win: 'That’ll be £4.60, a grovelling apology, and don’t slam the door.', lose: 'I’m ringing head office. And your mother.',
  },
  lauren: {
    stats: { Outrage: 11, Chill: 0, Volume: 10 },
    intro: ['Why am I on THIS side of the board? Who decided that?', 'I’ve brought a petition. It’s about the pegs.', 'Is there a MAN in here? I can SMELL one.'],
    great: ['Smash the system! And the 20!', 'That hole has silenced me for the LAST time!', 'I did that with NO help from the pegs!',
      'The 20 has been LIBERATED!', 'Put THAT on a tote bag!', 'I didn’t ask permission and I didn’t bloody need it!', 'Every twenty makes a man cry! That’s SCIENCE!'],
    bad: ['That shot was sabotaged by Big Varnish!', 'Gravity has ALWAYS had it in for me!', 'Oh, so NOW friction applies?!',
      'That shot didn’t miss. It REFUSED TO CONFORM!', 'The table is sloped against me SPECIFICALLY!', 'I was tone-policed by a disc!', 'It missed because a man looked at it! A MAN LOOKED AT IT!'],
    hurt: ['Being hit is LITERALLY oppression!', 'I felt unsafe, unheard and slightly to the left!', 'Did you just flick me without a consultation?!',
      'That’s disc-crimination!', 'I’m starting a support group for this disc!', 'Do NOT mansplain momentum to me, you prick!', 'That disc is a MAN! I can tell! It’s round and it’s in my WAY!'],
    taunt: ['Why does the 20 get to be in the CENTRE? Who voted for that?', 'These pegs are literally gatekeeping!', 'It’s called a “ditch” and you think that’s FINE?!',
      'Your flicking technique is deeply problematic.', 'I’ve written a 40-part thread about how shit you are.', 'Check your privilege. And your aim. Both are terrible.', 'I hate men. All of them. Even snowmen. ESPECIALLY snowmen.', 'I did forty minutes on toilets at a christening. They cut the mic. COWARDS!', 'I got kicked out of book club for ranting about trans people. It was a COOKERY club!'],
    chosen: ['Oh, so you CHOSE me? Like a PRODUCT?', 'Finally. Representation.', 'I’ve got a megaphone and fourteen grievances. Let’s go.', 'My trans rants cost me my quiz team. WORTH IT! …I miss the quiz.'],
    dither: ['Your silence is violence! So is your slowness!', 'I’ve organised three marches while you lined that up!', 'Oh, take up ALL the time, why don’t you! TYPICAL!', 'Oh, you TYPICAL MAN! Even if you’re not one! TYPICAL MAN!'],
    miss20: ['The hole REJECTED me! For being too LOUD!', 'That’s a glass ceiling! It’s a hole with a GLASS CEILING!', 'So close! And they’ll STILL only pay me 78% of a 20!'],
    peg: ['DOWN WITH THE PEGS! It’s literally on my SIGN!', 'I have been BLOCKED! By a small wooden MAN!', 'Eight pegs! Not ONE of them was elected!', 'That peg’s a man. Just standing there. HELPING NOBODY.'],
    own: ['I’ve cancelled myself!', 'That was friendly fire and it was NOT friendly!', 'I’ve just oppressed my own disc. I need to sit with that.', 'I’ve taken out my own! Some MAN is behind this!'],
    carnage: ['THE REVOLUTION IS HERE AND IT’S ROUND!', 'Smash the discs! SMASH THEM ALL!', 'That was a peaceful protest!', 'Into the ditch, the LOT of you! It’s where MEN belong!'],
    behind: ['The scoring system is a SYSTEM! Think about it!', 'I’m losing because of society!', 'Points are a construct! A construct you’re HOARDING!', 'I’m only losing because numbers were invented by MEN!'],
    ahead: ['I’m winning and I’m STILL not happy!', 'Oh, is my massive lead making you UNCOMFORTABLE? GOOD!', 'Look at me go! And no man helped! One offered! I BIT him!'],
    last: ['Last disc! The whole movement is watching you!', 'No pressure! Except the crushing weight of HISTORY!', 'Last disc! I’ll be guarding the ditch! SOMEBODY has to check who goes in!'],
    choke: ['That was a systemic failure and the system is YOU!', 'Wow. I’m not angry. I’m bloody FURIOUS.', 'That’s the most MAN thing I have ever SEEN!'],
    streak: ['TWICE! They tried to stop me ONCE and I did it TWICE!', 'Two twenties! Put me on a fucking BANKNOTE!'],
    welly: ['THAT ONE WAS FOR THE SUFFRAGETTES!', 'RAGE IS A VALID TECHNIQUE!', 'I put 400 years of anger into that!', 'THAT’S FOR EVERY MAN WHO EVER SAID “ACTUALLY”!'],
    dying: ['I’m being… SILENCED… by DEATH…', 'Put it on… my placard…', 'Death is just… another man… telling me to be quiet…', 'I’ll be back… with a PETITION…', 'No men… at my funeral… except to carry me… I’m heavy…'],
    vs: { ryan: 'Point that lens at me and I’ll make you EAT it, Ryan!', karl: 'Hoarding biscuits is late-stage CAPITALISM, Karl!', aaron: 'Oh look, a man with a WHISTLE. How ORIGINAL.', maureen: 'Why are the pink razors dearer, Maureen? WHY?!', chav: 'I’m fighting for YOUR rights! Stop throwing chips at me!', lauren: 'I’m being silenced by MYSELF now?!' },
    win: 'I won, and frankly I’m bloody furious about it.', lose: 'I’m starting a march. From here to the kitchen.',
  },
  chav: {
    stats: { Volume: 11, Teeth: 1, Witnesses: 10 },
    intro: ['You startin’? You better not be startin’.', 'I was ’ere first! This is MY fuckin’ bench!'],
    great: ['GET IN! Oi, Shaz! SHAZ! Did ya see that?!', 'Have THAT, you mug!', 'Down in one! Like me breakfast cider!',
      'Smashed it! Like a bus stop!', 'OI OI! Who’s the daddy? ME! I’m the daddy!', 'That’s goin’ on me Facebook!'],
    bad: ['The wind done that! I’m callin’ the council!', 'Me nail come off! It’s in the fuckin’ ditch!', 'Shit, I’ve dropped me fag.',
      'Me trackies rode up!', 'I weren’t even ready! Do-over! DO-OVER!', 'That disc’s fuckin’ nicked, that’s why! Pulls to the left!'],
    hurt: ['That’s ASSAULT, that!', 'I’m tellin’ Our Darren! He’s got a moped!',
      'You’ve ’ad me lash off!', 'I’m pregnant! …I might be! You don’t know!', 'Right, ’old me cider. No, don’t drink it. ’OLD it.'],
    taunt: ['What you lookin’ at, bollock-chops?', 'I’ve ’ad kebabs with more fight than you!', 'Come round my bench and flick like that, I dare ya!',
      'Your mum flicks better than that, and I’ve SEEN ’er.', 'I’ve scraped better than you off me slider.', 'You smell like a Tuesday, mate.'],
    accuse: [
      'OI! You just tried to ’it me with that!', 'You was aimin’ for me FACE, you dirty bastard!', 'I’ve got witnesses! Shaz seen everythin’!',
      'You ’it me on PURPOSE! I felt the intent!', 'That’s attempted murder, that! With a biscuit!', 'You’ve ’ad it in for me since the swings!',
      'I’m recordin’ this! …Me phone’s dead. But I’m REMEMBERIN’ it!', 'Me back’s gone! Me neck’s gone! I want two grand!', 'You nearly ’ad me hoop out, you absolute prick!',
    ],
    chosen: ['Yeah? What? WHAT?!', 'You pickin’ me or pickin’ a fight? Same thing, innit.', '’Ang on, lemme finish me sausage roll.'],
    dither: ['’URRY UP! I’ve got court at two!', 'Me chips are goin’ cold, you slow twat!', 'I’ve been divorced faster than this!'],
    miss20: ['It was IN! It was IN! Ask Shaz!', 'That ’ole’s moved! Somebody’s MOVED it!', 'Are you ’avin’ a laugh?! That’s a fix!'],
    peg: ['Who left that there?! I could’ve been KILLED!', 'That peg started it!', 'Come ’ere, peg! Come ’ere and say that!'],
    own: ['I’ve ’eadbutted meself!', 'That was mine! Which one of you made me do that?!', 'I’ll do meself for that. I’ll ’ave me.'],
    carnage: ['It’s all kickin’ off! IT’S ALL KICKIN’ OFF!', 'Like Magaluf, that! Bodies EVERYWHERE!', '’AVE IT! ALL of ya!'],
    behind: ['I ain’t losin’, I’m on a payment plan.', 'You’re CHEATIN’! I dunno ’ow! But you ARE!', 'I’ll ’ave you after this. In the car park. By the trolleys.'],
    ahead: ['I’m batterin’ ya! Like a sausage!', 'Look at that score! Look at it! Now look at my arse!'],
    last: ['Last one! Don’t bottle it! I’ll bottle YOU!', 'Go on then, big man. Me whole family’s watchin’.'],
    choke: ['AAAAHAHA! You’ve shit the bed!', 'That was wank, that. Proper wank.'],
    streak: ['TWO! TWO OF ’EM! I’m on FIRE! Somebody put me out!', 'Again! AGAIN! Get the big cider out, Shaz!'],
    welly: ['I’VE DONE ME SHOULDER!', 'That’s ’ow ya knock on a door!', 'Whoops. That’s ’ow the conservatory went.'],
    dying: ['Tell Shaz… she can ’ave… me slippers…', 'Scatter me… round the big Tesco…', 'I ain’t dead… YOU’RE dead…', 'Who’s gonna finish… me cider…'],
    vs: { ryan: 'You’re that perv from the bush! I seen ya on Crimewatch!', karl: 'Give us a biscuit. Give us a BISCUIT, fat lad!', aaron: 'Blow that whistle again, I’ll make you SHIT it.', maureen: 'Twenty Lamberts and don’t gimme that look, Maureen!', lauren: 'What you shoutin’ for? I do the shoutin’ round ’ere!', chav: 'Is that MY tracksuit?! Get it OFF! …Not ’ere!' },
    win: 'I WON! Now piss off out me park!', lose: 'You’ve only won ’cause you kept tryin’ to ’it me!',
  },
};

/**
 * Arguments. 'a>b' is a starting on b: [what a says, what b says back]. Any pair can come up, so both ways round need one.
 * Ryan never says what he was sacked for, and Lauren always loses.
 */
export const ROWS = {
  'ryan>ryan': [['You got sacked and all?', 'We don’t talk about the glue.']],
  'ryan>karl': [['I’ve seen your ex-wife’s bins, Karl. That’s a LOT of pie tins.', 'That’s CATERING, Ryan. And stay out of her bins.'], ['Lend us a biscuit, Karl. I’ve just been sacked.', 'That was in March. And no.']],
  'ryan>aaron': [['It was a mutual decision, me and that school.', 'I hate to be that guy, but I’ve read the letter. It says OUT.'], ['You can’t book me. I’ve already been booked.', 'I hate to be that guy, but that was by the police.']],
  'ryan>maureen': [['Any jobs going, Maureen? I’m between jobs.', 'You’re between COURT DATES, love.'], ['Got any glue, Maureen?', 'After last time? NO.']],
  'ryan>lauren': [['I’ve lost my job, Lauren. You could be nice.', 'A man, out of work? One down. FOUR BILLION TO GO!']],
  'ryan>chav': [['I had a proper job, me. Big keys and everything.', 'They made ya give the keys BACK, Ryan.']],
  'karl>ryan': [['Go on then. Why did they sack you?', 'Glue. It was about GLUE. Next question.'], ['I used to butter her both sides, Ryan.', 'The bread, Karl? …Karl? The BREAD?']],
  'karl>karl': [['Give us one of yours.', 'You know I can’t do that, Karl.']],
  'karl>aaron': [['Fine figure of a woman, my ex. I did that. Me and lard.', 'I hate to be that guy, but that’s word for word in the divorce papers.']],
  'karl>maureen': [['Eleven pork pies, Maureen. They’re for the wife.', 'She’s been gone two years, Karl.']],
  'karl>lauren': [['I miss cooking for a woman. Six dinners a night.', 'She ESCAPED, Karl! She went out the WINDOW!'], ['You look peaky, Lauren. Have a pie.', 'DON’T YOU FEEDER ME, YOU MAN!']],
  'karl>chav': [['You look like you could manage a ninth sausage roll.', 'Don’t you fatten ME up, ya mucky sod! …What flavour?']],
  'aaron>ryan': [['I hate to be that guy, but your ankle’s beeping.', 'That’s my step counter. Leave it.'], ['I hate to be that guy, but WHICH offences?', 'CERTAIN ones. It’s in the name.']],
  'aaron>karl': [['I hate to be that guy, but could I have a biscuit?', 'Then DON’T be that guy.'], ['I hate to be that guy, but a gravy funnel isn’t cutlery.', 'It is in MY house.']],
  'aaron>aaron': [['I hate to be that guy.', 'I hate to be that guy, but I’M that guy.']],
  'aaron>maureen': [['I hate to be that guy, but this milk’s a day over.', 'Then don’t be him in MY shop.']],
  'aaron>lauren': [['I hate to be that guy, but…', 'THEN STOP BEING A GUY!']],
  'aaron>chav': [['I hate to be that guy, but this is a no-cider zone.', 'Then I’ll drink it fast, won’t I?']],
  'maureen>ryan': [['I saw your leaving card, Ryan. Nobody signed it.', 'The police did. Sort of.'], ['You were in the paper, Ryan. Page four.', 'Page FOUR?! What’s a man got to DO?']],
  'maureen>karl': [['Your ex-wife’s been in, Karl. She had a SALAD.', 'What have they DONE to her?!'], ['You fed that poor woman like a Christmas goose.', 'And did she get a biscuit? No. I’ve got STANDARDS.']],
  'maureen>aaron': [['You hate to be that guy and you’re ALWAYS that guy.', 'I hate to be that guy, but I’ve logged it. It’s 94%.']],
  'maureen>maureen': [['ID, please.', 'I asked first, love. ID.']],
  'maureen>lauren': [['My niece is trans, Lauren, and she’s better company than you.', 'I wrote her a LETTER! She sent it back with the spelling CORRECTED!'], ['Stop hiding leaflets about toilets in my birthday cards.', 'PEOPLE NEED TO KNOW, Maureen!']],
  'maureen>chav': [['That’s not a loyalty card. It’s a beer mat.', 'It’s LOYAL, innit? I’ve ’ad it years!']],
  'lauren>ryan': [['You are EVERYTHING that’s wrong with men, Ryan!', 'That’s not fair. There’s also Karl.'], ['Get out of that bush and face me like a MAN! Actually, DON’T!', 'I’m comfy, thanks.']],
  'lauren>karl': [['You FATTENED a woman, Karl! Like a PRIZE MARROW!', 'I gave her seconds! It’s called MANNERS!'], ['Men take EVERYTHING, Karl!', 'I gave her nine pies a day! …Not a biscuit, obviously.']],
  'lauren>aaron': [['Those rules were written by MEN, Aaron! MEN!', 'I hate to be that guy, but it was Susan.'], ['I want a rule about WHO can use WHICH DITCH!', 'I hate to be that guy, but it’s a ditch, Lauren. Everyone’s welcome.']],
  'lauren>maureen': [['Do you know WHO is using your toilet, Maureen?!', 'Me, love. With the radio on. Go HOME.'], ['Why do you stock MEN’S magazines?!', 'It’s Carp Monthly, Lauren. Have a sit down.']],
  'lauren>lauren': [['You’re not angry ENOUGH!', 'I was ABOUT to say that! You interrupted me! Like a MAN!']],
  'lauren>chav': [['We women must unite against trans people!', 'Me cousin Kayleigh’s trans, ya muppet. She’d batter ya.'], ['ALL men are bin juice! Say it with me!', 'Not Our Darren! …Nah, go on then.']],
  'chav>ryan': [['What’d ya do, Ryan? WHAT’D YA DO?!', 'No comment. That’s what I told them and all.'], ['Our Darren says that school changed the LOCKS!', 'Coincidence. Expensive coincidence.']],
  'chav>karl': [['I seen your ex, Karl! She’s doin’ ZUMBA!', 'Zumba?! After all my WORK?!'], ['Oi, feeder! FEED US A BISCUIT THEN!', 'Pies, yes. Biscuits, NEVER.']],
  'chav>aaron': [['Say “I ’ate to be that guy” again. Go on. SAY IT.', 'I hate to be that guy, but it’s “hate”. There’s an H.']],
  'chav>maureen': [['This street’s gone down’ill. A feeder, a perv AND a whistle!', 'And they all owe me for crisps.']],
  'chav>lauren': [['They chucked ya out of Spoons for guardin’ the bogs!', 'It was RESEARCH! For FOUR HOURS!'], ['Our Darren’s scared of ya, Lauren.', 'GOOD! He’s a MAN! …Is he alright, though?']],
  'chav>chav': [['What YOU lookin’ at?!', 'What YOU lookin’ at?!']],
};

/**
 * Dodgy Deck and the tournament.
 * play: they've just played a card      hit: a card's just been played on them
 * boast: before a tournament match      cheat: their own special way of cheating has just paid off
 */
export const DECK = {
  ryan: {
    play: ['This card’s a bit sticky. Don’t ask.', 'I had this up my sleeve. I had a lot of things up my sleeve.', 'My brief told me not to play this one. So.', 'Found this in a hedge. Finders keepers.', 'Hold still. This’ll only take a sec. *CLICK*'],
    hit: ['That’s ENTRAPMENT!', 'I’m calling my solicitor! …He’s blocked me.', 'Oi, that’s worse than what I did! Allegedly!', 'I’ve been stitched up! AGAIN!'],
    boast: ['I’m only allowed out till nine, so let’s crack on.', 'I’ve been watching your matches. All of them. And your house.', 'If anyone asks, I was here all day.'],
    cheat: ['Your card? What card? *licks fingers*', 'It fell in me pocket. They all fall in me pocket.', 'You weren’t using that, were you? It’s sticky now.'],
  },
  karl: {
    play: ['I was using this as a bookmark. In the biscuit tin.', 'Mind the grease. That’s flavour.', 'Have some of THAT. It’s the only thing you’re getting.', 'I’d have eaten this card, but it’s got no filling.', 'Get that down you!'],
    hit: ['I’ve dropped my BUN!', 'That’s put me right off my fourth lunch!', 'You’ll pay for that! In PASTRY!', 'I’ve gone all wobbly. Wobblier.'],
    boast: ['I’ve only had eleven breakfasts, so go easy.', 'I’d wish you luck, but I don’t share.', 'You’re looking thin. We’ll sort that out after.'],
    cheat: ['Sorry, was that a disc? I thought it was a Digestive.', 'Bit chewy. Bit woody. I’d have another.', 'I licked it, so it’s mine. Then I ate it.'],
  },
  aaron: {
    play: ['Section 9, paragraph 4: get fucked.', 'I hate to be that guy, but this is entirely legal.', 'I’ve had this card notarised.', 'Playing a card. For the record. I’m keeping a record.', 'I hate to be that guy… no, do you know what? I LOVE it.'],
    hit: ['That card is NOT in the laminated version!', 'I hate to be that guy, but FUCK OFF!', '*PHEEP* *PHEEP* *PHEEEEEEP*', 'I shall be writing to somebody!'],
    boast: ['I’ll be playing AND refereeing. There’s no conflict. I checked with me.', 'I hate to be that guy, but you’re standing on the wrong tile.', 'I have never lost a match I was in charge of.'],
    cheat: ['Disallowed! Wrong font!', 'I hate to be that guy, but that card’s upside down. In spirit.', '*PHEEP* That card’s out of date. Since just now.'],
  },
  maureen: {
    play: ['That’s £2.40, love.', 'I keep this one under the counter. With the other things.', 'You’ll have to be over 18 to have that done to you.', 'It was that or a Take a Break.', 'I’ve been saving this since decimalisation.'],
    hit: ['You’re BARRED!', 'I’ll be having a word with your mother!', 'Forty years behind that till and I’ve never been so rude to anyone as I’m about to be!', 'That’s coming out of your paper round!'],
    boast: ['Have you got ID for this tournament? Have you got ID for that FACE?', 'I’ve shut the shop for this. There’s a queue of furious pensioners.', 'I’ve seen your browsing. In my magazines. Don’t think I haven’t.'],
    cheat: ['A 20? You? I don’t believe you’re a day over 15.', 'That’s a fake 20. I’ve seen hundreds.', 'You can show me all the ID you like. That’s not a 20.'],
  },
  lauren: {
    play: ['This card is an act of RESISTANCE!', 'I’m taking up SPACE! And your DISC!', 'I drew this card MYSELF! In GLITTER!', 'Consider yourself CALLED OUT!', 'It’s not cheating if I’m ANGRY!'],
    hit: ['This is what men are LIKE! Even the women!', 'I’m being SILENCED! *through megaphone*', 'That card’s got TESTICLES! I can TELL!', 'I’m starting a petition! ANOTHER one!'],
    boast: ['I’ve organised the pegs. They’re with ME.', 'This tournament’s run by MEN! And Susan!', 'I’ve written to complain about you and I’ve not even met you!'],
    cheat: ['The pegs have CHOSEN a side!', 'It’s not cheating, it’s REPARATIONS!', 'Look at them walk out! It’s BEAUTIFUL!'],
  },
  chav: {
    play: ['’AVE IT, YA MUG!', 'Our Darren showed me this one. He’s inside now.', 'I nicked this off a kid. Well, he was thirty.', 'Get THAT up ya!', 'Hold me cider. No, HOLD it. I’m doin’ a card.'],
    hit: ['OI! THAT’S ASSAULT, THAT IS!', 'You done that on PURPOSE! They done it on PURPOSE!', 'Me BACK! Me NECK! Me BENEFITS!', 'I’m ringin’ our Darren!'],
    boast: ['I’ve been barred from better tournaments than this.', 'Look at me funny and I’ll sue. I’ve got a fella.', 'I ain’t even warmed up. I’ve only ’ad three cans.'],
    cheat: ['WHIPLASH! That’s three points! KER-CHING!', 'Ooh, me neck! Ooh, me OTHER neck!', 'That’s gonna cost ya! I’ve got a neck brace in the pram!'],
  },
};
/** What your own evil twin has to say for themselves in the final. */
export const TWIN = ['I’m you, but with a moustache. And talent.', 'I know what you did with that sock.', 'I’ve seen your search history. I MADE your search history.', 'There’s only room in these pants for one of us.', 'Mwahaha. *twirl* Sorry. I’ve been practising.'];

const SHOUTS = {
  twenty: ['TWENTY!', 'GET IN!', 'PLOP!', 'DOWN THE HATCH!', 'HOLY SHIT!', 'HOLE-Y MOLY!', 'BISCUIT IN THE BASKET!', 'IN THE PLUGHOLE!', 'UP THE CHUFF!', 'NOTHING BUT HOLE!', 'FILTHY!', 'OOH, MATRON!'],
  given: ['OH NO…', 'HOW GENEROUS!', 'WRONG BISCUIT!', 'YOU ABSOLUTE DOUGHNUT!', 'CHARITY SHOT!'],
  ditch: ['IN THE BIN!', 'SEE YA!', 'YEETED!', 'BUGGER OFF!', 'TO THE MOAT!', 'GET OUT OF IT!', 'TAXI FOR ONE!', 'OFF YOU FUCK!'],
  many: ['CARNAGE!', 'BLOODY HELL!', 'MASSIVE CLEAR-OUT!', 'ABSOLUTE SCENES!', 'BUMS EVERYWHERE!'],
  boom: ['KABOOM!', 'BUUUURP!', 'FSSSSHHHH!', 'EVERYBODY OUT!'],
  birth: ['IT’S TWINS!', 'PLOP! PLOP!', 'WHO’S THE DAD?!', 'BOIL SOME WATER!'],
  own: ['OWN GOAL!', 'BINNED YOURSELF!', 'YOU MUPPET!', 'SELF-SERVICE!', 'NICE ONE, KNOBHEAD!'],
};

const last = {};
/** Picks a line without repeating the previous one from the same list. */
export function pick(list) {
  if (typeof list === 'string') return list;
  if (list.length < 2) return list[0];
  let i;
  do i = Math.floor(Math.random() * list.length); while (last[list[0]] === i);
  last[list[0]] = i;
  return list[i];
}
export const shout = k => pick(SHOUTS[k]);
export const deck = who => DECK[who.id.replace('-alt', '')];
export const voice = who => VOICES[who.id.replace('-alt', '')];
/** What a says to b before a match. */
export const versus = (a, b) => voice(a).vs?.[b.id.replace('-alt', '')];
/** Every argument these two can have, as [who starts (0 or 1), opening line, reply]. */
export const rows = pair => {
  const [a, b] = pair.map(w => w.id.replace('-alt', '')), all = (ROWS[`${a}>${b}`] ?? []).map(r => [0, ...r]);
  return a === b ? all : [...all, ...(ROWS[`${b}>${a}`] ?? []).map(r => [1, ...r])];
};
