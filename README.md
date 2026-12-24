# Lantern Vale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/marijuana8041-lab/lantern-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/marijuana8041-lab/lantern-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

An open-world courier game in one hand-drawn valley. You are the lantern
courier: cross 3600×2600 of meadow, river and pine forest on foot or by
lantern cart, and chain four deliveries — Ember Market → Windmill Hill →
Pine Shrine → Tide Harbor → Lantern Lighthouse — before nightfall.

## How to play

- **WASD / arrows** move, **Shift** sprint (stamina bar), **R** restart.
- **E** interacts: pick up a delivery at the golden marker, hand it in at the
  destination landmark, hop on/off the lantern cart, or chat with villagers.
- The cart is more than twice as fast as walking — park it where you need it.
- A minimap (top right) shows the route, every landmark and your quest target;
  the HUD tracks quest, coins, travel mode and time of day.
- Day slides into dusk as you play: windows light up, fireflies come out, and
  the lighthouse beam switches on. Finish all four deliveries to light the vale.

## Run it

Static files, no build step and no network: serve `game/` with any static
server (`node serve.ts`, then open http://localhost:8080) or open
`game/index.html` in desktop Chrome.

## Source layout

- `game/src/main.js` — world generation, quests, cart, NPCs, rendering, HUD, minimap
- `game/src/audio.js` — synthesized WebAudio sound effects
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

MIT licensed; see `LICENSE`.
