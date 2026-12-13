# Tideledger — Dawn Lagoon Fishing

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Rynstore/tideledger-fishing/rank.svg)](https://make.fun)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Rynstore/tideledger-fishing/reward.svg)](https://make.fun)

One sunrise, one rod, one ledger to fill. **Tideledger** is an original
canvas fishing game set on a dawn lagoon: hold and release to cast into
deeper, rarer water, hook the instant the bobber dives, then work a
tension mini-game — reel hard, but ease off when the fish surges or the
line snaps. Every catch is weighed, valued and written into the day's
ledger; spend the coins between casts on a sturdier rod, glow bait, or
lantern oil to stretch the daylight. Six species from Ember Minnow to
the legendary Gilded Sturgeon, each with its own rarity, weight and
fight, and a graded end-of-day summary of what the day was worth.

## Play

Static files, no build step, no network requests. Serve `game/` with any
static server, or from this directory:

```sh
node serve.ts        # then open the local address it prints
```

Controls: hold/release **SPACE** or **mouse** to cast, hook and reel ·
**B** shop (keys 1–3 buy) · **H** help · **P** pause · **M** mute ·
**R** restart.

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json`.
