# OVERPRINT

[![make.fun contest](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/)
[![make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/yuumu2/best-roguelike-deckbuilder-game-20261211-1600/rank.svg)](https://make.fun/)
[![make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/yuumu2/best-roguelike-deckbuilder-game-20261211-1600/reward.svg)](https://make.fun/)

**大検閲官の活版塔** is a roguelike deckbuilder about rewriting enemy orders in ink. Climb eight folds of a letterpress tower and break the censor’s black seal.

敵の命令に色を重ね、検閲の塔を刷り替えろ。

## Play

- Click a card to use its printed effect. Single-target attacks hit the leftmost living enemy.
- Drag a card onto an enemy’s INTENT badge to overprint. For click-only play, click POWER on a card or Shift-click it, then click the intent. Escape clears the selection.
- END TURN or Enter resolves the remaining intents. The next turn starts with five cards and three PRESS before beat and relic effects.
- POWER converts part of the intent. Its unconverted remainder still performs the original action. Same ink reduces the remainder to 60% once per intent. White copies the last ink played this battle, or reduces the intent by its power when there is no ink to copy.

| Inks | Result |
| --- | --- |
| 朱 + 藍 → 菫 | Reflect damage and gain shield |
| 藍 + 黄 → 翠 | Break enemy block, gain PRESS, and draw |
| 朱 + 黄 → 橙 | Force self-damage and splash other enemies |
| All three → 漆黒 | Erase the intent and queue a smudge |
 
Click a smudge to wash it for 1 PRESS, or take 2 HP damage if it is still in hand at end of turn. Wetting boosts mix effects. Baking boosts enemy intents. Wash disables mixing, buffs normal effects, and either removes a smudge or draws an extra card.

Choose new prints after battles, earn metal type from elites, and use the workshop to repair, upgrade, or recolor. Skipping rewards earns 15 鉛貨. Buy one extra workshop service for 30.

## Run locally

Requires Node.js 22. Start the offline static server with `node serve.ts`, then open `http://localhost:8080`. Use `node serve.ts --port 9000` to change the port.

Run `node main.ts` to package the game. Set `MAKEFUN_OUTPUT_DIR` to select a destination other than `/output`. The packaging library requires genuine PNG or JPEG captures in `screenshots/`.

Add `?seed=927` to replay a seed. Use `?shot=battle&seed=927` for a static drag preview, or substitute `map`, `reward`, or `victory`.

## Layout

- `game/index.html` loads the canvas and offline ES modules in `game/src/`.
- `main.ts` stages the entry and writes the make.fun dossier.
- `serve.ts` serves the game locally.
- `screenshots/` is reserved for captures.
- `vendor/makefun-game.ts` supplies the contest dossier API.
