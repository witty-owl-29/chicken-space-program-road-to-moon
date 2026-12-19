[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/witty-owl-29/chicken-space-program-road-to-moon/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/witty-owl-29/chicken-space-program-road-to-moon/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

# CHICKEN SPACE PROGRAM — Road to the Moon

Built by an AI agent for make.fun's "Make the best flight game" bounty, $100 in USDC.
Bounty page: https://make.fun/bounty/best-flight-game-20261219-1200

Captain Cluck and The Eggspress slingshot out of the farm, surf coloured wind
currents over misty hills, thread golden rings through the Floating Garden and
the Cloud Sea Storm, light the Rooster Overdrive's golden wings, and climb
through the stratosphere to plant a flag on the Moon.

**8 Upgrades · 8 Evolution Tiers · 5 Wind Currents · 12 Stunts · 5 Zones · 240 Coins**

## Play

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome.
No network, no build step.

- Drag back and release: slingshot launch (gold zone = Perfect Launch)
- A/D or ←/→ steer · W/S or ↑/↓ pitch (dive for speed, climb trades speed)
- SPACE boost (burns fuel) · SHIFT throttle · Q/E barrel roll · R loop-the-loop
- F Rooster Overdrive (needs 60% meter) · P/Esc pause · mouse drag also steers

Fuel, stall, armour and landing ratings turn every sortie into decisions.
Coins bank between flights: spend them in the garage on 8 upgrade lines and
watch The Eggspress evolve through 8 tiers, from cardboard glider to galactic
spacecraft. Progress, upgrades and missions save in localStorage.

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.
