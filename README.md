# The Cartographer's Vault

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/zhangyia24/cartographers-vault-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/zhangyia24/cartographers-vault-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room game built for the [make.fun](https://make.fun) bounty
"Make the best escape room game".

You wake in the chart room of a drowned observatory as the tide rises.
The iron door carries three locks: a brass padlock, a glowing keypad and
a dial lock of moon, wave and star. Search the room, chain the clues —
a key under the rug, a journal in the desk, a crank behind the vent,
an orrery that remembers the sky — and open the door before the water
takes the charts.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
```

Everything runs offline from the files in `game/`; there are no network
requests, no build step and no dependencies. Click objects in the room,
collect items into the inventory bar, select an item to use it, and ask
for a hint if the room stalls you. Keyboard: `H` hint, `Esc` close a
close-up, digits type on the keypad.

## Layout

- `game/index.html` — the page shell
- `game/src/art.js` — hand-drawn SVG scenes: the room and its close-ups
- `game/src/state.js` — game state, inventory and the clue chain
- `game/src/puzzles.js` — what each object does when clicked
- `game/src/audio.js` — WebAudio clicks, chimes and the tide
- `game/src/main.js` — rendering, input and the hint system
- `game/src/styles.css` — brass, teal and moonlight
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game in a browser

MIT licensed; see `LICENSE`.
