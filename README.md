# STARDRAFT — Chart the Veil

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![Leaderboard](https://make.fun/badge/best-space-exploration-game-20261204-1200/annkochan/stardraft/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard)
[![Bounties](https://make.fun/badge/best-space-exploration-game-20261204-1200/annkochan/stardraft/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An original space exploration game for the make.fun bounty
**[Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200)**.

Pilot a survey ship across an uncharted sector drawn like a vintage
astronomical atlas — ink-dark space, gold chart lines, coral signals.
Scan for uncharted signals, land a rover on patterned worlds, recover
**3 Star Cores**, catalogue **8+ discoveries**, and return to Port
Meridian. Every discovery draws a new constellation line on your
chart, so no two finished charts look the same.

## Play

Open `app/index.html` in a desktop browser. Fully static and offline —
no network, no build step, no external assets. Keyboard + mouse.

| Input | Action |
|---|---|
| WASD / Arrow keys | Thrust (ship) / drive (rover) |
| Space / Mouse click | Scan pulse — reveals signals in range |
| E | Land, survey, collect, dock, lift off |
| Shift | Boost (burns extra fuel) |
| M | Full sector chart |
| R | Restart after an ending |

## What's in the sector

- 12 points of interest: 6 landable worlds (ringed giant, lava world,
  ice world, spore forest, ocean world, canyon world), asteroid belts,
  a derelict survey hulk, a comet, and two anomalies
- Resources on the HUD at all times: Fuel, Energy, Hull, Samples,
  Data, Credits and Star Cores — all numeric
- A Discovery Journal that stamps every catalogue entry, core
  recovery, scan result and hull warning
- Rover surface surveys with per-planet terrain, sample fields and
  buried Star Cores
- Win, lose and score endings; a full sector chart view (M)

## Files

- `main.ts` — program/v1 entry point: the sector chart data, game
  rules and validation, and the hand-in program (`node main.ts`
  copies `app/` and `screenshots/` to the output directory and
  writes its own `dossier.json` there; it never writes beside
  itself and always finishes with exit code 0)
- `app/` — the playable game (`index.html`, `game.js`, `style.css`),
  vanilla Canvas 2D, zero dependencies
- `serve.ts` — tiny local static server for `app/` (`node serve.ts`)
- `shots.json` — screenshot specifications
- `dossier.json` — the entry's dossier (also regenerated into the
  output directory on every run of `main.ts`)
- `screenshots/` — gameplay screenshots (4, first is the cover)

## License

MIT — see `LICENSE`.
