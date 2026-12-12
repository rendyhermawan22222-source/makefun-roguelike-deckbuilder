# KILNBOUND — stoke the kiln, don't melt

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rendyhermawan22222-source/makefun-roguelike-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/rendyhermawan22222-source/makefun-roguelike-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder inside a living kiln-city. Every attack you
play **stokes the kiln's heat**: at 3 / 6 / 9 heat (Warm / Hot / White-hot)
every attack deals +2 / +4 / +7 — but ending your turn at 9+ heat burns you
for heat−7. Stoke, strike, vent, climb: the heat thermometer, your hand, your
energy and every enemy's telegraphed intent are on screen from the first fight.

**48 cards · 16 enemy kinds + 4 elites + 3 bosses · 18 relics · 6 glazes
(potions) · 8 events · 3 acts × 8 floors · 3 kiln-tenders · 6 kiln heats
(ascensions)**

## The run

- Pick a tender — **Mara the Stoker** (heat aggression), **Tobin the Glazer**
  (Ash poison), or **Sef the Shaper** (Block and thorns) — each with their own
  10-card deck and starting relic.
- Climb a branching map of shelves in each act: ⚔ combat, ♜ elite (relic),
  ? event, ♨ rest (heal or refire/upgrade a card), ◉ shop (cards, relic,
  glaze, card removal), ✦ treasure, and a ♚ boss at floor 8 — Mother of
  Kilns, the White-Hot Saint, and finally Grandfather Furnace.
- Combat: 3 energy, draw 5, draw/discard/exhaust piles, Block, Might,
  Plated, Thorns, Ash (poison), Cracked (vulnerable, +50% taken), Damp
  (weak, −25% dealt), powers, glazes, and enemy intents that tell the truth.
- After every fight, draft 1 of 3 cards (or skip). Elites and bosses drop
  relics. The score formula is printed in the HUD and updates live:
  `Score = floors×250 + kills×120 + gold + relics×400 + HP×10`.

## How to play

- **Mouse** — click cards to play them at the targeted enemy; click an enemy
  to target it; click glowing map shelves to travel.
- **Keys** — `1–9` play a card, `←/→` change target, `E` end turn,
  `D` deck, `H` help, `M` mute, `Esc` close.
- `?seed=N` — the same seed always fires the same kiln (same map, same draws).

## Balance

`tools/simulate.mjs` plays whole runs headlessly through the real rules with a
greedy bot (540 runs): at kiln heat 0 the bot wins 15–22% depending on tender
(a human drafting deliberately does better); at kiln heat 5 it wins ~1%.
Run it with `node tools/simulate.mjs`.

## Layout

- `game/index.html` — page and all CSS (kiln-brick, heat thermometer, fanned hand)
- `game/src/data.js` — 48 cards, enemies, elites, bosses, relics, glazes, events, tenders
- `game/src/world.js` — pure run rules: map, combat, rewards, shop, rest, events
- `game/src/render.js` — dense HUD, intents, hand, map, every screen
- `game/src/main.js` — boot, keyboard + mouse
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=combat|map|reward|boss&seed=7`)
- `game/src/audio.js` — synthesised WebAudio (no audio files)
- `game/src/random.js` — seeded RNG
- `tools/simulate.mjs` — headless balance bot
- `main.ts` — hands the game in: copies `game/` + `screenshots/`, writes the dossier

## Play it

```sh
node serve.ts   # http://localhost:8080
```

No dependencies, no network requests, no external assets. Screenshots are real
renders of the game's own code, staged by `game/src/shots.js`.

## Licence

MIT — see `LICENSE`.
