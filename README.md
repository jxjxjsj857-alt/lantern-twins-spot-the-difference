# lantern-twins-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jxjxjsj857-alt/lantern-twins-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jxjxjsj857-alt/lantern-twins-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

🏮 **Lantern Twins** — a spot-the-difference game across five hand-painted (in code)
picture pairs: a night market, a harbor at dawn, an alpine village, a garden tea
house, and the market again at its sneakiest. Every difference is a designed detail —
a lantern recoloured, a sheep wandered off, a church clock telling another time —
never a smudge. A magnifier lens follows your mouse, streaks multiply your score,
hints pulse a hiding place, wrong clicks cost five seconds, and the whole game is
playable by keyboard alone (arrows + Enter). Synthesized pentatonic plucks climb
with your streak; there are no image or audio assets at all, every scene is drawn
procedurally on canvas.

## Run it

```sh
# play: serve the static game folder with any static server, e.g.
npx serve game        # then open the printed URL in desktop Chrome

# hand-in build (copies game/ + screenshots/ and writes dossier.json):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it is built

- `game/src/scenes.js` — the four picture pairs; each paints itself plain and with
  a set of designed differences switched on, graded obvious → fair → sneaky.
- `game/src/drawing.js` — shared painters: lanterns, string lights, cats, boats…
- `game/src/game.js` — levels, clock, scoring, streaks, hints, mistakes.
- `game/src/render.js` — gilt frames, found markers, hint pulses, magnifier lens.
- `game/src/input.js` — mouse lens + clicks, twin keyboard crosshair.
- `game/src/audio.js` — WebAudio-synthesized sound, no files.
- `main.ts` — copies `game/` and `screenshots/` to the output and writes the dossier.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
