# Emberwick Light — a point and click game

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/mrizki158/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/mrizki158/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

**Emberwick Light** is a complete, original point and click adventure for the
[make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
You are Wren, apprentice keeper of the Emberwick lighthouse. The great lamp
has gone dark on a stormy night and the ship *Aurora* is steering blind for
the rocks. Talk to old Maren, find the oil, dry the wick, strike the flint —
and light the lamp before the ship runs aground.

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- **Click** a hotspot to walk over and use it. Hovering shows what it does.
- **Click** an inventory item to pick it up, then click a hotspot to use it there.
- **Click** Maren to talk — she remembers what you have done and tells you
  what the lamp still needs.
- **Keys:** `1–4` select an inventory item, `Esc` puts it away, `Space` or
  click advances dialogue.

## The puzzle chain

1. Talk to Maren — she hands you the brass locker key.
2. Use the key on the locker — take the spare oil can.
3. Use the oil can on the great lens — the lamp drinks, but the wick is soaked.
4. Work the bellows until the wick is dry.
5. Strike the flint on the lens — the beam sweeps out and the *Aurora* turns.

Every step is driven by the story, not by combining everything with
everything: Maren's dialogue changes after each step, and wrong uses get a
plain-spoken answer instead of a silent shrug.

## Files

- `game/index.html` — the page that loads the game
- `game/style.css` — page chrome around the canvas
- `game/js/main.js` — game loop, input, cursor, walking, hotspots
- `game/js/scene.js` — paints the lamp room: dusk sky, sea, lens, props
- `game/js/characters.js` — draws Wren and Maren, walk cycle, glow
- `game/js/dialogue.js` — dialogue box, typewriter lines, Maren's memory
- `game/js/inventory.js` — inventory strip, item select and use
- `game/js/puzzles.js` — the five-step puzzle chain and its state
- `game/js/audio.js` — synthesised sounds (WebAudio, no audio files)
- `main.ts` — the make.fun hand-in program (copies `game/` and
  `screenshots/`, writes `dossier.json`)
- `screenshots/` — three renders of the game itself: the opening scene, the
  lamp oiled, and the lamp lit with the *Aurora* saved

## License

MIT — see [LICENSE](LICENSE).
