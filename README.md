# Emberfall Vale — 5 Biomes, 12 Named Landmarks, 9 Quests, Horse, Cart & Sailboat, Day-Night Open World

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/nyaa-desu/makefun-open-world-game-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/nyaa-desu/makefun-open-world-game-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Wren the courier must light the vale: a complete open-world game in the browser, drawn entirely with Canvas 2D code — no images, no network, no libraries. Cross a 4800×3600 world of **5 biomes** (Ember Meadow, Pinewatch Forest, Cinder Dunes, Frostcap Peaks, Mirelight Marsh) between **12 named landmarks** — Lantern Town, Emberfall Keep, Sunspire Tower, Mirelight Dock, Frostgate Pass, Cinder Mine, Willow Shrine, Gullrock Lighthouse, Pinewatch Camp, Dune Bazaar, Bramble Mill and Starfall Observatory — following a dashed gold quest route on the minimap and in the world.

## What's inside

- **9-quest story chain**: parcel delivery, starfruit gathering, a shepherd rescue, beacon lighting, ore and spice runs, a lake crossing by sailboat, the Frostgate bell, and the Emberfall Festival finale — with a quest tracker, quest log (Q), objective beacon and distance readout.
- **3 vehicles**: Bramble the Horse (fast on land), the Lantern Cart (fast on roads, slow off them) and the Mirelight Sailboat (water only) — mount and dismount with F, each with its own handling.
- **A living world**: 10 named villagers with dialogue, deer, birds and fish, collectible starfruit, coin caches and lore stones, a river with bridges, a lake with an island lighthouse, roads joining every settlement.
- **Day–night cycle** with dawn/dusk tinting, lanterns and windows glowing after dark, biome weather particles (snow, marsh rain, dune sand, meadow pollen, pine leaves), drifting clouds and WebAudio bleeps plus a music-box loop.
- **Full world map** (M) with biome colours, roads, river, 12 labelled pins, legend and current task; minimap always on screen.
- Title screen, pause, win screen, stamina sprinting, dodge hop, mouse aim and hold-to-move.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Move, ride or sail |
| Mouse | Aim; hold to walk/ride toward the cursor |
| Shift | Sprint (stamina) |
| E | Talk / complete quest at the gold marker |
| F | Mount or dismount horse, cart, sailboat |
| Space | Dodge hop / gather |
| M | Full world map |
| Q | Quest log |
| N | Music on/off |
| P / Esc | Pause |

## Run it

Static files, no build step. From this directory:

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

or any static server pointed at `game/`, then open `index.html` in a desktop browser. Screenshot scenes: `?shot=cover`, `?shot=map`, `?shot=quest`, `?shot=vehicle`. Self-check: `?autotest=1` runs in-page assertions and reports `AUTOTEST PASS n/n`.

## Structure

- `game/index.html` — page shell and canvas
- `game/src/world-data.js` — biomes, 12 landmarks, river, lake, collectibles
- `game/src/terrain.js` — roads, bridges, water tests, decor generation and terrain rendering
- `game/src/hero.js` — Wren's movement, stamina, terrain rules
- `game/src/vehicles.js` — horse, cart and sailboat handling
- `game/src/quests.js` — the 9-quest chain and objective logic
- `game/src/npcs.js` — 10 named villagers and wildlife
- `game/src/render-world.js` — landmark buildings, characters, vehicles, route, weather
- `game/src/render-hud.js` — top bar, quest tracker, dialogue, title/pause/win screens
- `game/src/minimap.js` — minimap and full world map with pins and route
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — WebAudio bleeps and music box
- `game/src/main.js` — game state, update loop, screenshot scenes, autotest
- `main.ts` — hands `game/` and `screenshots/` in with a dossier

MIT licensed; see `LICENSE`.
