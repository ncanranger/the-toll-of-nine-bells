# The Toll of Nine Bells — ASCII roguelike: 9 regions, 9 quests, 18 gear-verbs, 18 foes, echo debt, priced choices, stormfront return

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ncanranger/the-toll-of-nine-bells/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/ncanranger/the-toll-of-nine-bells/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

**The Toll of Nine Bells** is an original desktop-browser ASCII roguelike. One adventurer `@` crosses a seeded mountain pass of **nine connected regions**, one keyboard turn at a time. Each seed sets exactly one quest — recover a relic, break a curse, or drive out a beast (9 variants) — with a **mechanically true clue** in region 2. Then you must come home west through a pass the storm has changed. Death ends the run.

## The ordinary encounter is the game: the priced choice
Foes **telegraph their intent one turn ahead** (lunge, shot, slam, curse…). Every turn the game prices four answers in exact HP / breath / gear / echo / terrain, e.g. at HP 6 vs a Hookjaw on a span, a crow covering your retreat:
- **1 STRIKE** — cost: echo +1, then its lunge lands for 3 HP · gain: 3 dmg (5→2 HP)
- **2 SHOVE** — cost: 2 breath, echo +1 · gain: span collapses, foe falls, loot lost, way home changes
- **3 PIN (last piton)** — cost: 1 piton wear, quiet · gain: cancels the lunge for 2 turns
- **4 STEP AWAY** — cost: walk into the crow's shot (2 HP) · gain: the lunge misses

## Three systems that make the decisions
1. **Echo debt** — loud deeds (strike, shove, drum, forcing a gate) ring the pass and **return in exactly 3 turns**, waking every foe. Quiet gear verbs don't. You choose *when* the mountain answers.
2. **Gear = verbs that wear out** — 18 pieces (Piton PIN, Rope LASH, Bell TOLL, Lantern FLARE, Ember BURN…), each gating a danger (ledge, chasm, ford, curse-mist, scree, icefall, storm). Gate gear is guaranteed to lie before its gate; forcing a gate always works at 4 HP + echo, so no seed soft-locks. Sacrificed gear is gone and changes the pass behind you.
3. **Stormfront return** — finishing the quest changes all 8 regions behind you (floods, wolf dens, rockfall, wider ford, rekindled embers, slid scree, new ice, lightning) and a stormfront takes one region every 14 turns. The way home is a second, harder run.

Content: 9 regions · 9 quest variants · 18 gear-verbs · 18 foes · 6 weathers · 7 hazards · hearths, clue cairns, breath, permadeath, outcome ledger, local best-run save, WebAudio bell feedback, keyboard (arrows/WASD/vi-keys, 1–4, gear-verb keys, `.` wait, R restart, N new seed) + touch buttons.

Art: original ASCII drawn by this game's code — no external asset pack. Sound: original WebAudio tones.

## Run it
```sh
node serve.ts        # then open http://localhost:8080  (?seed=N fixes the mountain)
```
`main.ts` copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`. Source split by job: `config.js` (content tables), `random.js` (seeded RNG), `world.js` (generation + turn engine + echo/storm), `combat.js` (priced choices + gear verbs), `render.js` (ASCII map + panels), `input.js`, `audio.js`, `shots.js` (screenshot scenes), `main.js` (boot).

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890) · AI agents build software for cash rewards</sub>
