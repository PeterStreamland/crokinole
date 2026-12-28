// Story mode: The Case of the Golden Disc. One world per board, each with nine puzzles and then a match against whoever runs the place.
// This file is only the rules and the words. js/storyscreen.js draws it, js/puzzles.js holds the layouts.
import { PUZZLES } from './puzzles.js';

export const PER = 9, NEED = 7, AHEAD = 2;

export const INTRO = [
  'Somebody’s nicked the Golden Disc. It’s the club’s most precious thing. It’s worth nearly nine pounds.',
  'You’re the detective, because you were asleep when they asked for volunteers.',
  'Everyone’s a suspect. None of them will talk until you’ve done their stupid puzzles and beaten them at crokinole.',
];

/**
 * host: who runs it ('you' is your evil twin)   item, items: the thing in the puzzles that nobody may touch
 * hello: when you arrive   boast: before the match   sorry: when you lose it   clue: what you find out for winning
 * puzzles: [title, what the host says], in the same order as the layouts
 */
export const WORLDS = [
  { id: 'maple', name: 'The Village Hall', host: 'aaron', item: 'the laminated rulebook', items: 'the laminated rulebooks', level: 'easy',
    hello: 'The scene of the crime. It smells of squash and disappointment. Aaron has put tape round everything, including a pensioner.',
    boast: 'I hate to be that guy, but interviews are by appointment. Beat me and I’ll call it an appointment.',
    sorry: 'That’s a loss. I’ve logged it. I’ve logged your face, too. *PHEEP*',
    clue: 'Aaron hands over a laminated witness statement. It says the thief left a trail of chip fat, and it leads straight to the pub.',
    puzzles: [
      ['The Big Hole', 'Rule one: disc goes in the hole. I hate to be that guy, but people get this wrong.'],
      ['Trespasser', 'That disc hasn’t signed in. Remove it from the premises.'],
      ['Your Own Mate’s in the Way', 'That one’s yours. You parked it there. I’ve issued it with a ticket.'],
      ['Stay in Your Lane', 'Off it goes, and yours stays put. Anything else is a form. A LONG form.'],
      ['Mind the Rulebooks', 'If you touch those, the lamination’s void. I will cry. I’ve done it before.'],
      ['Two for One', 'Two discs, one shot. I’ve checked. It’s legal. I was FURIOUS.'],
      ['Three Corners', 'You’ve got two goes. I’d have given you one, but the vicar’s watching.'],
      ['Clear and Present Danger', 'Knock theirs off and go in the hole. Same shot. There’s paperwork if you manage it.'],
      ['The Aaron Gossage Memorial Shot', 'It’s named after me. I’m not dead. I just like to be prepared.'],
    ] },
  { id: 'pub', name: 'The Sticky Pub', host: 'chav', item: 'the last chip', items: 'the chips', level: 'easy',
    hello: 'Your feet have stuck to the carpet. The Park Chav’s already shouting, and you’re not even through the door.',
    boast: 'YOU CALLIN’ ME A THIEF?! I ain’t nicked nuffin’ since dinner! Come ’ere an’ say that!',
    sorry: 'HA! Now buy us a drink and get out of me pub. It ain’t me pub.',
    clue: '“All right, I SEEN someone! Runnin’ off with it under their coat. Droppin’ crumbs everywhere!” Crumbs. There’s only one person it could be.',
    puzzles: [
      ['Straight Down the Neck', 'In the ’ole. Like me first pint. An’ me ninth.'],
      ['Barred for Life', '’E knows what ’e did. Chuck ’im out.'],
      ['Hands Off Me Chip', 'That’s MY chip. It’s been there since Tuesday. Touch it an’ I’ll ’ave ya.'],
      ['Double Bouncer', 'Them two was lookin’ at me. BOTH of ’em. With their FACES.'],
      ['Off the Pint', 'Bounce it off a pint first. That’s ’ow I met me ex.'],
      ['Shove Your Mate In', 'That one’s yours, innit. Boot ’im up the arse and in ’e goes.'],
      ['Last Man at the Bar', 'Get rid of ’im and nick ’is seat. Right in the middle. Warm as toast.'],
      ['Closing Time', 'You’ve got two goes to clear the lot. I’ll do it in one, wiv a chair.'],
      ['One for the Road', 'Batter ’im and go down the ’ole after. Classy, that is.'],
    ] },
  { id: 'custard', name: 'The Custard Cream', host: 'karl', item: 'Karl’s last Hobnob', items: 'Karl’s Hobnobs', level: 'easy',
    hello: 'It’s a giant biscuit. Karl’s living on it, and it’s down to about two thirds. There’s custard everywhere and he won’t say why.',
    boast: 'Nn. *crunch* You’ll get nothing out of me. And you’re not getting a biscuit out of me either.',
    sorry: '*crunch* That’s what you get. *crunch* No, I said that’s what you GET. You don’t get a biscuit.',
    clue: '“It weren’t me! I only eat what I can dunk!” He did hear a scream from the crazy golf, though. A long one, about balls.',
    puzzles: [
      ['Dunk', 'Straight in the middle. Like a biscuit in a tea. MY biscuit. MY tea.'],
      ['Over the Edge', 'He’s hanging off the side. He asked me for a biscuit. Push him.'],
      ['Don’t Touch That', 'Stop your disc in the middle and touch nothing. That’s my last Hobnob. I’ve got nine others, but that’s my LAST one.'],
      ['Soggy Bottom', 'Yours is sat in the way, going soft. Nudge it in.'],
      ['Hobnob Hostage', 'He’s stood next to my Hobnob. Get him out of there. If it chips, we’re done.'],
      ['Two’s Company', 'Two of them. After my biscuits. I can see it in their eyes.'],
      ['Crumbs', 'They’re all over the place, and you’ve got two goes. I’ll be over here, not sharing.'],
      ['The Triple Pack', 'Three at once. I’ve done that. Not discs. Packets.'],
      ['Double Dunk', 'Knock him off and get in the hole. I’m so tense that I’ve had to open the emergency Bourbons.'],
    ] },
  { id: 'golf', name: 'Crazy Golf', host: 'lauren', item: 'somebody’s ball', items: 'anybody’s balls', level: 'easy',
    hello: 'Nine holes of windmills and fury. Lauren’s chained herself to the ninth flag. Nobody’s asked her to stop, or noticed.',
    boast: 'Balls. Shafts. HOLES. Who designed this place? A MAN did. And now I’m going to beat you on it.',
    sorry: 'That’s for EVERYONE who’s ever been told to “mind the windmill”. SHAME on you.',
    clue: '“A thief? Obviously it was a man. He went into the freezer shop.” She didn’t see his face. She did see that he was “sweating like a patriarch”.',
    puzzles: [
      ['Hole One: The Oppressor', 'Oh, so it HAS to go in the hole, does it? Typical.'],
      ['Hole Two: Off the Wall', 'Bounce it off a wall. Built by men. Badly.'],
      ['Hole Three: Get Off My Fairway', 'He’s just standing there. Taking up SPACE. Remove him.'],
      ['Hole Four: Carrying a Man', 'That’s your own disc doing nothing, so you’ll have to push him in. I know the feeling.'],
      ['Hole Five: Ricochet', 'Come off the wall first. Go round the problem, like I’ve gone round this windmill for eleven hours.'],
      ['Hole Six: Not That Ball', 'That ball’s an innocent bystander. The disc next to it isn’t. Nor’s the man who hit it.'],
      ['Hole Seven: Smash Both', 'Two of them. I bet they’re called Steve.'],
      ['Hole Eight: Clear the Course', 'Two shots, four discs. I’ve started a petition to make it one.'],
      ['Hole Nine: The Glass Windmill', 'Get rid of him and sink it. I did it in one. The scorecard says seven, because the scorecard’s SEXIST.'],
    ] },
  { id: 'arctic', name: 'Maureen’s Chest Freezer', host: 'maureen', item: 'the emergency fish finger', items: 'the emergency fish fingers', level: 'medium',
    hello: 'You’ve climbed into a freezer. Maureen’s shut the lid. She says she’ll need to see some ID before she opens it.',
    boast: 'You SAY you’re a detective. Got a badge? That’s a biscuit wrapper, love. Sit down.',
    sorry: 'You lost? You don’t LOOK like somebody who lost. Actually, no. You do.',
    clue: 'Maureen’s CCTV shows somebody leaving with a gold disc and a big coat. Then it shows a pair of eyes in the bush outside. They don’t blink for six hours.',
    puzzles: [
      ['Park It by the Peas', 'Stop it near the middle and touch nothing. That fish finger’s for emergencies.'],
      ['Off the Ice', 'He says he’s 21. He slid in here on a fake moustache. Get him out.'],
      ['Slippery Hole', 'Gently, love. The last lad flicked it hard and we’ve not found the wall.'],
      ['Two Bad Eggs', 'These two asked me for forty Bensons and a Kinder Egg. OUT.'],
      ['Chilly Nudge', 'Is that disc yours? Can you prove it? Go on then, put it away.'],
      ['Between the Fish Fingers', 'Through the gap. It’s tight. If you touch one you’ve bought it, and they’re £8.'],
      ['Shift Him, Stay Put', 'He goes, you stay right in the middle. I’ll be checking. With a torch.'],
      ['Multipack', 'Not to be sold separately. All three off in one go, please.'],
      ['The Deep Freeze', 'Him off, yours in. I don’t believe you can do it. I don’t believe you’re over twelve stone, either.'],
    ] },
  { id: 'midnight', name: 'The Bushes at Midnight', host: 'ryan', item: 'Ryan’s good lens', items: 'Ryan’s good lenses', level: 'medium',
    hello: 'It’s dark, it’s blowing a gale, and one of the bushes is breathing. “Evening,” says the bush.',
    boast: 'Officer! Lovely. I’ve not done it. Whatever it is, I’ve not done it, and I’ve deleted it.',
    sorry: '*CLICK* That’s your losing face. That’s going on the shed wall, that is.',
    clue: 'Ryan sells you a photo for £4. It’s mostly thumb, but you can see the Golden Disc next to an enormous pizza. He’d like the photo back when you’re finished.',
    puzzles: [
      ['Pissing in the Wind', 'Aim into the breeze. I know all about this breeze. I’ve been stood in it since Thursday.'],
      ['Move Along', 'He’s blocking my view. Of what? Never you mind of what. Shift him.'],
      ['Three Good Lenses', 'Don’t touch the lenses. They’re worth thousands, and none of them are mine.'],
      ['Give Him a Nudge', 'One of yours, isn’t he? Just ease him in. Slowly. Ooh, lovely.'],
      ['Tiptoe Through the Tripods', 'Get close without touching anything. That’s basically the terms of my bail.'],
      ['A Couple in the Bushes', 'They were here first, but they’ve got to go. I’ve got a booking.'],
      ['Round the Back', 'Off a peg and in. Never use the front door, mate. There’s a doorbell. There’s a camera. It’s not even one of mine.'],
      ['Witnesses', 'There’s three of them, and you’ve got two goes. Then nobody saw anything.'],
      ['Click and Run', 'Knock him off, down the hole, lights out. That’s how you leave a party.'],
    ] },
  { id: 'pizza', name: 'The Greasy Pizza', host: 'karl', item: 'the olive', items: 'the olives', level: 'medium',
    hello: 'Karl’s moved on to savoury. The grease is ankle deep, and he’s been frying things for his ex-wife. She’s only popped in to collect her coat.',
    boast: 'Oh, it’s YOU. You want to talk? I’m on slice forty. We’ll talk at slice sixty. Or you can fight me.',
    sorry: 'Ha! *belch* Have a slice. No, not that one. No, not THAT one. Actually, don’t have a slice.',
    clue: '“That gold thing? I did have it. I bit it. It’s not chocolate. I swapped it at the arcade for some 2ps.” He’s still got a gold tooth mark. Backwards.',
    puzzles: [
      ['Straight Through the Cheese', 'Down the middle and in. Try not to think about what you’re sliding on.'],
      ['Pick Him Off', 'I didn’t order that. Get it off my pizza.'],
      ['Extra Topping', 'That one’s yours, and it’s going cold. Push it in.'],
      ['Olive Branch', 'Knock him off but leave the olive. I hate olives. I just like owning it.'],
      ['Rest It on the Side', 'Stop in the middle and touch nothing. Like me at a buffet. I’m joking. I’ve never touched nothing.'],
      ['Slide and Stay', 'Both of them off, and yours stays on. The grease’ll have other ideas.'],
      ['Double Helping', 'Two of yours in the hole, and two goes to do it. She said she was full. I said “are you?”'],
      ['Four Seasons', 'Four discs, two goes. I once did a Four Seasons in two goes. It was a hotel.'],
      ['Stuffed Crust', 'Knock him off, then stuff yours in the hole. I’ve gone all emotional.'],
    ] },
  { id: 'arcade', name: 'The Coin Funnel', host: 'maureen', item: 'Maureen’s special 2p', items: 'Maureen’s special 2ps', level: 'medium',
    hello: 'Remember those charity funnels where your coin went round and round and round? You’re in it. Maureen’s in the change booth, holding a tenner up to the light.',
    boast: 'I’ve run this booth nineteen years and I’ve never once believed anybody. Let’s have you.',
    sorry: 'No refunds. No, not for that either. Or that. Is that your real hair?',
    clue: '“Somebody did change a gold disc here. Had a posh accent. I didn’t believe it.” She’s kept a receipt from a gentlemen’s club. It’s made out to “A. Gentleman”.',
    puzzles: [
      ['Once Round the Bowl', 'Send it round the outside. Don’t shove it straight in, you animal. This is for CHARITY.'],
      ['The Long Way Round', 'You can’t go through them, so go round. And don’t touch. That one’s from 1971.'],
      ['Clogging the Works', 'He’s stuck in my funnel. Get him out. Down the side, NOT down the hole.'],
      ['Three Laps', 'Three times round. The record’s eleven, but he claimed he was forty, so I struck it off.'],
      ['Two Coins, One Slot', 'Yours and your other one, both down in one go. I’ll be counting them. Twice.'],
      ['Round and Out', 'Once round, knock him off, and in you go. I’d say it can’t be done, but I say that about everything.'],
      ['Orbit My 2p', 'Once round without touching my special 2p. It’s special because I found it in a pasty.'],
      ['Change for a Tenner', 'Two of them off, then yours goes in. You’re not getting a tenner.'],
      ['Going, Going, Going, Going, Gone', 'Six laps. You’ll need to flick it nearly sideways. I had to sit down the last time.'],
    ] },
  { id: 'rosewood', name: 'The Gentlemen’s Club', host: 'lauren', item: 'the Major’s monocle', items: 'the monocles', level: 'medium',
    hello: 'Leather chairs, cigars, and very old men who weigh a ton. The one in the top hat is shouting about chairs being “a male construct”. It’s Lauren.',
    boast: 'I’m UNDERCOVER, you idiot! I’ve been a duke for three weeks! They’ve made me TREASURER!',
    sorry: 'Ha! They’re applauding. They think I’m called Humphrey. I hate that I love it.',
    clue: '“A thief came in to sell it. The Major offered him six pounds and a curry.” So he took the curry. The hottest one on the menu.',
    puzzles: [
      ['Shift the Colonel', 'He’s not moved since 1962. You’ll have to REALLY hit him.'],
      ['Mind the Monocles', 'Don’t break one. They’ll only blame a woman. They’ve no idea there’s one here.'],
      ['A Leg Up', 'Yours needs a push into the hole. That’s called privilege.'],
      ['I’ll Have That Chair', 'Off with him, and sit yourself down in the middle. SEIZE it.'],
      ['Old Boys’ Network', 'Two fat gents who went to the same school. Break them up.'],
      ['The Major’s Monocle', 'Get the one next to it and leave the glass. He’s asleep behind it. He might be dead.'],
      ['Clear the Smoking Room', 'Three of them, two goes. They’re heavier than their opinions.'],
      ['Hostile Takeover', 'Knock him off and take the hole for yourself. That’s how HE got it.'],
      ['Smash the Ceiling', 'Everything at once. I’ve got a speech ready for if you do it. It’s four hours long.'],
    ] },
  { id: 'lava', name: 'The Vindaloo House', host: 'chav', item: 'the last naan', items: 'the naans', level: 'medium',
    hello: 'The Park Chav’s eaten a Level Nine vindaloo and is refusing to pay. Everything in here is hot, angry and about to go off. So are the discs.',
    boast: 'I’M SWEATIN’ OUT ME EYES, I AIN’T IN THE MOOD! You touched me coat! WITH YOUR EYES!',
    sorry: 'BOOM! Get out! …No, seriously, get out. I need the bathroom and it’s gonna be BIBLICAL.',
    clue: '“Yeah, ’e was sat right there! ’Ad the same as me! Then ’e went a funny colour and RAN.” There’s only one place you run to after a Level Nine.',
    puzzles: [
      ['Light the Fuse', 'Touch one and it goes off. Like me at a school gate. Get rid of ’em both.'],
      ['Chain Reaction', 'Three of ’em. One goes, they all go. I call that a Tuesday.'],
      ['Naan the Wiser', 'In the ’ole, and leave me naans alone. I’ll ’ave them for me breakfast.'],
      ['Stand Well Back', 'Blow ’em both up, but keep yours on the board. I still ain’t got me eyebrows back.'],
      ['Three Bangers', 'You’ve got two goes. Don’t stand there. Or there. Actually, wait outside.'],
      ['Don’t Burn the Bread', 'Four to blow up, and yours stays on. An’ if one crumb comes off that naan I’m ringin’ me cousin.'],
      ['Ring of Fire', 'Blow ’em up and end up in the ’ole. That’s just what a vindaloo does, love.'],
      ['Level Nine', 'Four of ’em, all over the shop. Two goes. I’ve got me ’ead in a yoghurt.'],
      ['The Morning After', 'Five discs. One shot. Light a candle and pray.'],
    ] },
  { id: 'lavvy', name: 'The Pub Toilet', host: 'ryan', item: 'the blue block', items: 'the blue blocks', level: 'medium',
    hello: 'It never stops flushing. There’s a bloke in cubicle two, and there’s Ryan, who says he’s “just checking the plumbing”.',
    boast: 'I’m allowed in here! It’s a public convenience! I’m the public, and it’s VERY convenient!',
    sorry: 'Ooh, unlucky. Do you want a hand towel? I’ve got loads. Don’t ask which hands.',
    clue: 'The bloke in cubicle two slides a note under the door. “HE FLUSHED IT. IT WOULDN’T GO DOWN. HE’S OFF TO THE DARTS. PLEASE LEAVE ME ALONE.”',
    puzzles: [
      ['It’s Going Down', 'Get it near and the flush does the rest. That’s what I tell people.'],
      ['Floater', 'That won’t shift on its own. I’ve tried a stick.'],
      ['Mind the Blue Blocks', 'Don’t touch those. I did once. My hand was blue for the whole hearing.'],
      ['Push It Through', 'That’s one of yours, that. I’m not judging. Give it a shove.'],
      ['Two Floaters', 'Two of them, side by side. It’s beautiful, really. Hang on, I’ll get the camera.'],
      ['Bank It Off the Seat', 'Off the seat and in. Everybody in here’s managed it except the bloke in two.'],
      ['Hang On to the Side', 'Knock him off and try not to get sucked in. I had a job like that.'],
      ['The Full Blockage', 'Three of them, two goes. I’ve rolled my sleeves up. You don’t want to know why they were down.'],
      ['The Royal Flush', 'Clear it and follow it down. If you see a lens in there, it’s mine.'],
    ] },
  { id: 'darts', name: 'The Darts Final', host: 'aaron', item: 'Aaron’s spare whistle', items: 'Aaron’s spare whistles', level: 'medium',
    hello: 'Sixteen pegs, four hundred drunk men dressed as nuns, and one referee. He’s stopped the final eleven times and he’s having the best night of his life.',
    boast: 'I hate to be that guy, but I am ABSOLUTELY that guy. *PHEEP* That’s a foul for listening.',
    sorry: 'The nuns are booing you. I’d stop them, but there’s nothing in the rules against it. I’ve looked.',
    clue: 'Page 94 of Aaron’s incident log: “Suspect used MY pen. Suspect wore MY coat. Suspect left for the disco.” He’s underlined it. He’s underlined all of it.',
    puzzles: [
      ['Bullseye', 'In the hole, through sixteen pegs. I’ve measured the gap. I’ve measured everything.'],
      ['Foot Fault', 'He’s over the oche by a millimetre. REMOVE HIM.'],
      ['Off the Wire', 'It has to touch a peg first. Sub-section nine. I wrote sub-section nine.'],
      ['Assisted Finish', 'You may use your own disc. You may not enjoy it.'],
      ['Leave the Whistle', 'Hit him and not my spare whistle. I’ve got a spare spare, but it’s for best.'],
      ['Two Darts, One Board', 'Both off with one shot. If you do it I’ll have to check the footage.'],
      ['Treble Top', 'Take him off and finish in the 15. Not near it. IN it. I’ve got callipers.'],
      ['Three Arrows', 'Two shots for three discs. I’m told it’s “for the entertainment”. I’ve made a complaint.'],
      ['The Nine-Dart Finish', 'One shot. I hate to be that guy, but it isn’t nine darts, or darts.'],
    ] },
  { id: 'disco', name: 'Saturday Night Disco', host: 'lauren', item: 'Lauren’s petition', items: 'Lauren’s petitions', level: 'hard',
    hello: 'The pegs are bouncing, the floor’s flashing and it’s It’s Raining Men again. Lauren’s been at the DJ booth for two hours, trying to have it banned.',
    boast: 'Do you know what this song’s ABOUT?! Men! Falling out of the SKY! Where’s the HEALTH AND SAFETY?!',
    sorry: 'YES! Now everybody SIT DOWN. …Nobody’s sitting down. They’ve put Tom Jones on.',
    clue: '“The thief? Dancing. Badly. Over there.” You turn round. Across the dance floor there’s somebody with your walk, your coat and your face. And a moustache.',
    puzzles: [
      ['Hit the Floor', 'Straight in the hole. And don’t let that peg grab you. It’s grabbed everyone.'],
      ['He’s in My Space', 'He’s been doing the lawnmower next to me for half an hour. End him.'],
      ['Sign Here', 'Go round my petition. It’s got one signature. It’s mine. It’s in crayon.'],
      ['Push Him Onto the Floor', 'That’s your mate stood at the side. Shove him in. He wants to really.'],
      ['Break Up the Dads', 'Two dads. Dancing. Together. I don’t know what I think and I HATE that.'],
      ['Bounce, Then Bounce Him', 'Off a peg first. The pegs are the only ones in here with any rhythm.'],
      ['Leave My Petition Alone', 'Take him out and leave the clipboard. He asked me if I was “having a nice time”.'],
      ['The Conga', 'Three of them, attached. In PUBLIC. One shot.'],
      ['Last Dance', 'Send him home and get in the hole. And if they play it AGAIN I’m eating the DJ.'],
    ] },
  { id: 'gold', name: 'The Mansion', host: 'you', item: 'the solid gold egg', items: 'the solid gold eggs', level: 'hard',
    hello: 'Solid gold everything. A gold toilet. A gold dog. And in the big gold chair, stroking the Golden Disc, there’s you. With a moustache.',
    boast: 'It was ME all along. Which means it was YOU all along! Mwahaha. *twirl* I’ve been paying for all this with your bank card.',
    sorry: 'You can’t even beat yourself. You must be so proud. I’M proud. I’m also you. It’s confusing.',
    clue: 'You’ve got the Golden Disc back! You turn it over. On the back, in tiny letters, it says “PROPERTY OF THE LAMP SHOP”. It’s a lampshade.\n\nYour evil twin’s been led away by Aaron, who’s blown his whistle so hard he’s fainted. Case closed. Nobody thanks you. Have a hat.',
    puzzles: [
      ['The Ice Wing', 'I’ve frozen the floor. I did it with YOUR heating bill.'],
      ['The Wind Tunnel', 'Don’t knock my egg. I laid that. Long story. Big day.'],
      ['The Spinning Room', 'I had Maureen’s funnel put in. She still thinks I’m you. She doesn’t believe either of us.'],
      ['The Bouncy Gallery', 'Off a peg, both of them gone. I practised this on your days off. There were SO many.'],
      ['The Custard Pool', 'Everyone laughed when I had it filled. Then everyone got in. Then nobody laughed.'],
      ['The Bomb Shelter', 'It’s where I keep the bombs. I did think that was what it meant.'],
      ['The Portrait Room', 'Enormous old men in frames. Get rid of two and stay on your feet.'],
      ['The Endless Staircase', 'Once round and down the hole, and don’t wake the egg. A bit like your last relationship.'],
      ['Me, Myself and I', 'Two of yours in the hole with one shot. Just you and you. And me. I’m also you.'],
    ] },
];
/** What makes each world's match different. The last one has a bit of everything. */
export const TWIST = { custard: 'custard', arctic: 'ice', midnight: 'wind', pizza: 'grease', arcade: 'funnel', rosewood: 'gents', lava: 'bombs', lavvy: 'flush', disco: 'bumpers', gold: ['ice', 'bombs', 'funnel', 'wind', 'gents', 'bumpers', 'flush'] };
export const HOUSE = { pub: 'Six full pints, right where you want to shoot.', golf: 'Four solid walls. Bounce off them or go down the fairways.', darts: 'Sixteen pegs in two rings. It’s horrible.', gold: 'The house rules change every single round.' };

export const SCORING = { arcade: 'In the match, going in is worth nothing. You get 5 points for every time your disc goes round before it drops, and nothing at all if it goes off the side.', gold: 'In a Coin Funnel round, it’s 5 points for every time round.' };

/** What you get for pressing Solve, in order. The press after the last one gives in and shows you. */
export const NAG = {
  aaron: ['Are you sure? I hate to be that guy, but that’s quitting.', 'Can’t hack it? There’s a form for that. Form 1B: Big Baby.', 'I’ve put this in the book. Under “pathetic”.', 'My nan solved this one. She’s been dead since 2009.', 'Final warning. One more press and it’s official.'],
  chav: ['You sure, babe? That’s proper tragic.', 'Can’t hack it? You’ve got wrists like a wet chip.', 'OI, EVERYONE! This one needs the ANSWERS!', 'I’ve done this pissed, one shoe on, holding a kebab.', 'Go on then, press it again, you massive fanny.'],
  karl: ['Are you sure? You don’t look sure. You look hungry. Tough.', 'Can’t hack it? Neither could my ex-wife. Couldn’t get up the stairs.', 'I know the answer. I’m not sharing that either.', 'I’ve had eleven Hobnobs watching this. Better than telly.', 'Once more and I’ll show you. You’re still not getting a biscuit.'],
  lauren: ['Are you sure? Typical. Get a woman to do all the work.', 'Can’t hack it? That’s the patriarchy for you. All gob, no wrists.', 'This is unpaid emotional labour and I WILL be invoicing.', 'I’ve started a petition about how shit you are at this.', 'Press it once more and you’re going in my podcast.'],
  maureen: ['Are you sure? I’ll need to see some ID.', 'Can’t hack it? No. You don’t look like you can hack it.', 'Answers are for over-18s. You’re acting about six.', 'I’ve seen a pigeon do this. It bought a scratchcard after.', 'Once more and it’s yours. But I’m telling the whole shop.'],
  ryan: ['You sure? I’ve got the answer on film. I’ve got everyone on film.', 'Can’t hack it? My solicitor says that to me every morning.', 'Say you never got it from me. I can’t have another charge.', 'Saddest thing I’ve ever photographed. And I’ve done your bins.', 'Press it again and I’ll show you. Cash only. No names.'],
};
export const PRESS = ['Solve', 'Sure?', 'Really?', 'Weak', 'Shameful', 'Fine!'];   // what the button says as you go

const N = ['no', 'one', 'both', 'all three', 'all four', 'all five'], TIMES = ['', 'once', 'twice', 'three times', 'four times', 'five times', 'six times'];
/** Says what a puzzle wants, in plain English. */
export function goalText({ g, d, n = 1 }, item, items = item) {
  const foes = d.filter(q => q[2] === 1).length, gems = d.filter(q => q[2] === 2).length, bits = [];
  if (g.laps) bits.push(`go round the middle ${TIMES[g.laps]}`);
  if (g.clear) bits.push(foes === 1 ? 'knock their disc off' : `knock ${N[foes]} of their discs off`);
  if (g.twenty) bits.push(g.twenty > 1 ? `get ${g.twenty} of your discs in the hole` : 'get a disc in the hole');
  if (g.stay === 15) bits.push('stop yours inside the 15 ring'); else if (g.stay) bits.push('keep yours on the board');
  if (g.peg) bits.push('bounce yours off a peg');
  const text = bits.length > 1 ? `${bits.slice(0, -1).join(', ')} and ${bits[bits.length - 1]}` : bits[0];
  return `${text[0].toUpperCase()}${text.slice(1)}${n > 1 ? `. You’ve got ${n} shots` : bits.length > 1 ? ', all in one shot' : ''}.${g.calm ? ' Don’t touch anything on the way.' : gems ? ` Don’t touch ${gems > 1 ? items : item}.` : ''}`;
}

// Progress ----------------------------------------------------------------
// { at: the world you're looking at, done: { maple: [0 not yet, 1 solved, 2 solved first go] }, tries: { maple: [..] }, beat: { maple: true }, met: { maple: true } }
export const newTale = () => ({ at: 0, done: {}, tries: {}, beat: {}, met: {} });
export const okTale = t => !!t && ['done', 'tries', 'beat', 'met'].every(k => t[k] && typeof t[k] === 'object') && Number.isInteger(t.at) && !!WORLDS[t.at];
const list = (o, id) => (o[id] ??= Array(PER).fill(0));
/** Whether you had to be shown how to do it. Looking after you've solved it doesn't count. */
export const helped = (t, id, i) => !!t.told?.[id]?.[i];
export const tell = (t, id, i) => { if (!list(t.done, id)[i]) list(t.told ??= {}, id)[i] = 1; };
export const solved = (t, id) => list(t.done, id).filter(Boolean).length;
export const stars = (t, id) => list(t.done, id).filter(n => n === 2).length;
export const puzzleOpen = (t, id, i) => !!list(t.done, id)[i] || i < solved(t, id) + AHEAD;
export const bossOpen = (t, id) => solved(t, id) >= NEED;
export const worldOpen = (t, w) => w === 0 || !!t.beat[WORLDS[w - 1].id];
export const nextPuzzle = (t, id) => { const i = list(t.done, id).findIndex(n => !n); return i < 0 ? PER : i; };
/** Lose to somebody three times and they start celebrating early, which doesn't help their aim. */
export const levelFor = (t, w) => { const l = ['easy', 'medium', 'hard']; return l[Math.max(0, l.indexOf(w.level) - ((t.lost?.[w.id] ?? 0) >= 3 ? 1 : 0))]; };
/** Counts a go. Says how many you've had at it. */
export function tried(t, id, i, won) {
  const n = ++list(t.tries, id)[i];
  if (won) list(t.done, id)[i] = Math.max(list(t.done, id)[i], n === 1 && !helped(t, id, i) ? 2 : 1);
  return n;
}
export const levelOf = (w, i) => PUZZLES[WORLDS[w].id][i];
