# INKBOUND — Roguelike Deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mmc467/inkbound-deck/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mmc467/inkbound-deck/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

You are the Paper Knight, climbing the **Drowned Library** in 8 floors. Every card is written in living ink: spend ⚗ Ink to play them, read enemy intents before they strike, and draft a deck strong enough to dethrone 👑 the Flood Librarian.

## How to play

- **Map:** choose your next room on the branching map — ⚔️ fights, 💀 elites (win relics), 🔥 rest/upgrade, 🪙 shops, ❓ mystery events, and the boss at the top.
- **Combat:** each turn you draw 5 cards and get 3 Ink. Click a card, then a target. Enemies telegraph their next move (⚔️ attack, 🛡️ Ward, 💧 Soak, 💪 buff…) so you can plan around it. Space / END TURN passes the turn.
- **Build:** after each fight pick 1 of 3 cards (common / uncommon / rare), buy cards and relics in shops, remove weak starters, upgrade cards at rests. Statuses combo: Soak ticks damage, Exposed amplifies, Weak blunts, Might stacks.
- **Keys:** 1–9 play cards, ←/→ pick a target, Space ends turn, Esc cancels.

## Run it

Static files, no build step, no network: serve `game/` with any static server (or open `game/index.html`) in desktop Chrome. All art is procedural CSS/SVG — there are no external assets.

`node main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` for the make.fun hand-in.

<sub>Built for [make.fun](https://make.fun)</sub>
