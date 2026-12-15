# The Perfect Machine playtest

## Refit experiments in v1.2.0

Run `node tests/refit.js` for 1,200 simulated runs across 12, 43 and 58 parts. At each size all four machines start with the same frames, placement and upgrades. The table shows **income per run divided by the next part price at 43 parts**, averaged over 25 seeded runs per cell. A value of 1 buys the next part. The script uses a prepared build with every upgrade rank costing less than half the next part price. A real save can have different gearing, ranks and timing.

| Plan | Motor only | Hold | Hold and catch sparks | Time releases, catch sparks and tap warnings |
| --- | ---: | ---: | ---: | ---: |
| Original | 0.40 | 0.50 | 2.70 | 2.70 |
| Brass Cyclone | 0.56 | 0.68 | 3.31 | 6.31 |
| Penny Volcano | 1.00 | 1.22 | 4.97 | 4.97 |
| Thunder Choir | 0.56 | 0.66 | 5.93 | 5.99 |

Penny Volcano earned the most on motor power. Thunder Choir led while holding and catching. Brass Cyclone rewarded releasing the crank when wound. The last two columns assume the player catches every spark after roughly 0.55 seconds. The first three columns let each warning expire.

Nine additional campaigns used seed 7543, equipping the same plan as soon as six parts were available on each small machine. All finished the universe. In the table each cell gives **minutes to first compression / minutes to finish**. Run `timeline(profile,7543,plan)` from `tests/timeline.js` with plan 0, 1 or 2 in table order. The default campaign below leaves original tools installed.

| Plan | Active | Steady | Relaxed |
| --- | ---: | ---: | ---: |
| Brass Cyclone | 19.4 / 240.6 | 24.0 / 328.1 | 49.2 / 545.1 |
| Penny Volcano | 21.9 / 256.0 | 28.3 / 364.1 | 46.4 / 493.0 |
| Thunder Choir | 19.7 / 248.5 | 27.9 / 355.5 | 48.0 / 488.5 |

A separate Chromium touch-layout check used a staged 43-part save with a Starter. One hold and release triggered a sprint. Letting the runaway expire gave the coast reward. Switching to Penny Volcano without buying upgrades delivered nine press payouts in 74 motor turns and unlocked Ghost. Previous build restored Brass Cyclone. This check used a 393 × 852 viewport with simulated safe areas.

## Workshop usability review

An independent AI playtester used touch controls in mobile Chromium at 390 × 844. It played the opening, sampled saves at 3, 6, 16 and 61 parts, compressed Crankworks and tried a Dynamo run. It returned at 360 × 720 to check the revised workshop. These are observations from a guided test of specific scenarios. We have no human retention data.

| What got in the way | What changed |
| --- | --- |
| The first 12 seconds disappeared while the tester stopped cranking to read. | Once an unpowered crank stops, the clock waits for a hand. Active sparks and the final second still count down. |
| The tester expected a Speed pinion to double payouts. Identical percentage labels made three choices look interchangeable. | Show the shared coin gain once. Explain the difference between branch speed, branch torque and the Flywheel’s whole-machine speed. Mark the Flywheel as an easy first choice. |
| It was hard to see why moving a Stamp press mattered. | Show the input shaft, resulting ratio, neighbor bonus and total coins per turn. Trace the driven branch and suggest a useful socket or swap. |
| The Starter was the most satisfying upgrade. The tester bought it in a bundle without realizing it. | Flag hands-free runs before and after purchase. Show the bundle contents, confirm each purchase, spin the machine briefly and offer one-step Undo. |
| The third wheel could fall below the fold. A list of locked designs and a large research map made the next action hard to spot. | Keep all three first choices visible at 360 × 720. Add a scroll button, prioritize ready designs, preview recipes and jump to affordable research. |
| A first research purchase appeared free. | Show the Journal reward when a discovery earns back the insight just spent. |

**One placement comparison.** The same Stamp press earned a 1% layout bonus downstream of the Speed pinion at half torque. Directly after the Torque wheel it earned 4% from double torque and 6% from adjacency. That 10% layout bonus also came with a Coin foundry discovery. Equipping the blueprint is a separate choice. On the second pass the tester could compare both spots and confirm that Undo restored the price and reversed the discovery.

**Remaining friction.** With 61 parts, a full view on a phone is too dense for precise finger selection. The part picker and zoom help. Players can also leave placement automatic and skip the Lab. Compression itself was clear in the test, and the first Dynamo payout bought a useful upgrade.

## Part tricks in v1.1.0

The engine checks all 60 installed parts across 18 builds for a distinct trick title and SVG model within each build. The 230 names include chapter variants, later editions and 20 tools rebuilt at ascension. Tricks share visual motifs and mechanical rules. A separate check covers a slow clock ending on a fraction of a second and a saved run resuming without repeating its first payout.

## Campaign pacing

All nine simulated campaigns completed the 18 builds, 54 big sockets and 27 universal sockets. These times include a modeled pause between runs, purchases and Lab actions. They exclude breaks and extra time spent planning layouts or learning the controls. Three seeds per profile give a check on randomness. The ranges describe those simulations only.

| Profile | Parts at 20 min | First compression | First ascension | Second ascension | Finish |
| --- | ---: | ---: | ---: | ---: | ---: |
| Active | 49–51 | 24–25 min | 111–113 min | 209–210 min | 4 h 51–53 min |
| Steady | 34–35 | 34–36 min | 169–171 min | 306–312 min | 7 h 00–05 min |
| Relaxed | 24 | 54–58 min | 255–256 min | 425–429 min | 9 h 25–30 min |

| Profile | Crank | Spark attempts | Typical tap delay | Upper target attempts | Between runs | Per purchase |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Active | 1.55× | 96% | 0.35 s | 93% | 2 s | 1.5 s |
| Steady | Hold | 75% | 0.65 s | 75% | 4 s | 2 s |
| Relaxed | Hold until 42 automatic RPM, then let go | 33% | 1.1 s | 53% | 6 s | 3 s |

The simulator uses the live game functions, 50 ms steps, automatic positioning and a cheapest-first policy once the gear and belt are installed. It alternates lines by buying the lowest available part ID. It tries an earned design when available and fills each larger machine's newly opened sockets before continuing. Tap delays vary up to 30% around the typical delay. The clock profile taps accurately inside the central arc on attempted targets. The simulation does not exploit the bulk purchase shortcut.

Each shop visit before the crown attempts one crew hire or research purchase and one evolution, plus the extra deck or wormhole once unlocked. A Lab action takes twice the normal purchase time and research takes three times as long. Relaxed play enables the Builder. The other profiles buy parts themselves. The table counts the last completed shopping visit by minute 20 and the first two ascensions before the corresponding universal runs.

All nine simulations found something to buy or change after each small run, including Lab actions. The longest stretch without a purchase at a larger scale was three runs. In the steady profiles, players made 407–411 small runs and 80–81 upper runs and learned 200–203 research nodes. Their serialized saves were under 70 KiB. A separate engine test completes the game without investing in the Lab.

Run `npm run timeline` for the three profiles at seed 7543. To reproduce all nine, run the following from the repository.

```sh
node --input-type=module <<'JS'
import {timeline} from './tests/timeline.js'
for (const profile of ['active','steady','relaxed']) {
  for (const seed of [7543,50441,72919]) {
    const {events,soon,summary}=timeline(profile,seed)
    console.log(seed, summary, soon.filter(p=>p[0]<=20).at(-1), events[0], events[5], events[11])
  }
}
JS
```

## Checks

- The 39 engine tests cover refits, combinations, legacy powers, orders, malfunction timing, shop forecasts, automatic layout suggestions, all 12 blueprint previews, shaft ratios, flow and feedback, event payouts, research forks, helper ranks, spending controls, evolutions and refunds, placement, checkpoint migration, archives, all upper mechanics and the ending.
- The Chromium and WebKit suites exercise release and build labels, trick previews, live trick activation, touch placement, 43-part refits, recipe previews, malfunction choices, a custom part refund, swaps, bulk purchase, the Lab, file transfer, campaign controls, the universal finale and powering the universe from the first crank. Chromium checks automatic reload with an active save. Local WebKit checks offline startup by stopping the server.
- Workshop overflow checks covered ten viewport sizes from 320 × 568 to 1280 × 800. Visual checks included 568 × 320, 393 × 852 with simulated 59 px top and 34 px bottom insets, and 844 × 390 landscape. A full-load check used a 61-part Infinity Engine with all six helpers, advanced transmissions, a second deck and a wormhole.
- A seven-second Chromium offline audio render of overlapping music, motor, impacts and event cues peaked at about 0.45 on a 0–1 scale, with silence at the end. Physical iPhone performance, status bar appearance and speaker balance still need hardware checks.
