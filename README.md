# Crokinole Club

A two-player disc-flicking game for phone browsers, with ridiculous characters. Contains swearing.

## Games

| Game | What it is |
| --- | --- |
| Crokinole | The classic: 8 discs each, 20 / 15 / 10 / 5, must hit an opposing disc |
| Carrooka | Snooker meets carrom on a board you spin |
| Carrooka 8 | 8-ball on the same board |
| Knockout | All discs start in play, last colour standing, the board shrinks |
| Black Hole | Crokinole with gravity, so shots bend |
| Pinball | Springy pegs that light up in your colour for bonus points |
| Curl | Curling, with guards and bending stones |

Play a friend online, share one phone, or take on the computer. Sharing a phone works two ways: pass it round, or lay it flat and play **head to head** from opposite ends, where the board stays put and the controls turn to face whoever's go it is.

## Run it

No build step and no dependencies. You need Node 22 or newer for the local server and tests.

```bash
npm start
```

```bash
npm test
```

## Put it online

It is a plain static site, so any https host works. With GitHub Pages: **Settings → Pages → Deploy from a branch**, then pick the branch and the root folder. On a phone, "Add to Home Screen" makes it full screen and playable offline (apart from online matches).

## How online play works

There is no game server. The invite code produces an encryption key and a private channel name, and both phones exchange small encrypted messages through free public MQTT relays (EMQX, HiveMQ and Mosquitto) at the same time. If one relay fails, the others carry on. The relays only ever see encrypted data.

Those relays come with no uptime promise. To use your own, add `?relay=wss://your.host/mqtt` to the address. Invite links include it automatically.

Physics uses only operations that give identical results in every browser, so both phones replay each shot from the same numbers. The shooter's result is final, and a phone that drops out or reloads catches up from the other.

## Adding a character

1. Add an entry to `DISCS` in `js/skins.js`: colours, a brow and mouth, and optional `paint` (behind the face) and `over` (in front) drawings for their disc.
2. Draw their full body in `BODIES` in `js/cast.js`, add a colour for their speech to `SPEECH`, and a crop position to `bust` in `js/scene.js`. Everything is drawn as shapes and turned into pixel art by `js/pixel.js`.
3. Add where their eyes, nose, mouth and hat line are to `HEADS` in `js/cast.js`, so disguises and the evil twin's moustache fit.
4. Add a voice with the same id in `js/lines.js`. The top of that file says when each kind of line is used. Give everyone else a `vs` line for them too, add an argument with everyone to `ROWS` (both ways round), and give the discs some `digs` at them in `js/gob.js`.
5. Run `npm test`, which checks no lines are missing.

## Shooting

Pull back and let go. Direction sets the aim and distance sets the power. The aim swings on a fixed beat with no randomness, so releases can be timed. `js/aim.js` holds all the numbers, including the steadier settings for mouse, trackpad and keyboard.

Pinch to zoom and move the board. On a desktop use the + and - buttons, the mouse wheel or the + and - keys, and drag with the right button to move it.

## Boards and disc counts

Boards live in `BOARDS` in `js/skins.js`. Some have their own peg layout, kept under the same id in `js/games/layouts.js`. Layouts must look the same from both ends, and the tests check that, along with every game finishing on every board. Pegs only matter in Crokinole, Knockout, Black Hole and Pinball. The board and the number of discs are chosen when setting up a game and stored in the match itself, so online both phones play on the host's choice.

## Disguises, deaths and lip

`js/silly.js` holds the disguises and the death scenes, including what unlocks each one. A disguise is one drawing around a head of radius 1 that is told where the eyes, nose and mouth are, and shows on the character and their discs. A death is a drawing of its state at time 0 to 1, with a list of sound cues. Both are only for looks: each phone draws them itself from the ids swapped when players join. Deaths play where the disc went off, or where it sat if it was taken off, underneath the live discs and never hold up a turn.

`js/gob.js` holds everything the discs say. Bubbles disappear as soon as someone pulls back. "Gobby discs" in Settings turns them off.

## Story mode: The Case of the Golden Disc

One world per board, 14 in all. Each has nine puzzles that get harder, then a match against whoever runs the place. Solving seven opens the match, and winning it opens the next world and unlocks that board. The puzzles ask for a 20, a clearance, a shot off a peg, a disc parked in the 15, laps of the funnel, and combinations of those, sometimes with something precious that you mustn't touch.

Goes are unlimited. A miss puts you straight back, and touching the board cuts a shot short and starts the next one. Solve shows a shot that works, but the host takes the mick five times first, and you can't get a gold number after looking.

Most worlds change the physics, for the puzzles and the match alike: ice, wind, custard puddles, grease, heavy discs, exploding discs, bouncy pegs, a constant flush, and a coin funnel where discs orbit the hole. In the funnel's match you score 5 for each lap.

- `js/story.js`: the worlds, the words, and what's unlocked when. `js/storyscreen.js` draws it.
- `js/games/puzzle.js`: puzzle rules and the end-of-world match. `js/games/twists.js`: the house rules.
- `js/places.js`: the painted backdrop for each world.
- `js/puzzles.js`: the layouts, each stored with a shot that solves it. The tests play every one.
- `tools/puzzles.mjs`: finds the layouts. It tries thousands of shots at random set-ups, works out how often a player with a slightly shaky hand would make the best one, and keeps the layout closest to the difficulty wanted. `tools/plan.mjs` says what each puzzle should ask for. After changing the physics or a house rule, run it again for that world: `node tools/puzzles.mjs maple 9`.

## Dodgy Deck and the tournament

`js/games/cards.js` is ordinary Crokinole plus a deck. Everybody picks one of three cards at the start of a round (four if they're losing), gets another for a 20, and can play one before each shot. The cards are random, the shots never are. All the luck comes from numbers stored in the match, so both phones deal the same cards, and picking or playing a card travels online as if it were a shot.

To add a card, put it in `CARDS`, draw it an icon in `js/cardart.js` and give the discs something to say about it in `js/gob.js`. The tests check all three, and that a game can still finish with it in play.

`js/cup.js` is the tournament: six short matches, three lives, an opponent who cheats, a perk after every win, a stupid event after every perk, and your evil twin in the final. It knows nothing about the page, and `js/cupscreen.js` draws it. Progress is saved after every shot.

## Rules notes

Carrooka's maker doesn't publish full rules or dimensions online, so the spot positions, the break line and the shorter 3 and 6 red games are this project's own interpretation. Discs are drawn slightly larger than real ones, relative to the board, to suit a phone screen.

Fonts: Jersey 10 and Lilita One, both under the SIL Open Font License (see `fonts/`).
