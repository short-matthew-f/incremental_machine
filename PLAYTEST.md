# The Perfect Machine playtest

## Campaign pacing

All nine simulated campaigns completed the 18 builds, 54 big sockets and 27 universal sockets. These times include a modeled pause between runs, purchases and Lab actions. They exclude breaks and extra time spent planning layouts or learning the controls. Three seeds per profile give a check on randomness. The ranges describe those simulations only.

| Profile | Parts at 20 min | First compression | First ascension | Second ascension | Finish |
| --- | ---: | ---: | ---: | ---: | ---: |
| Active | 48–49 | 25–26 min | 114–116 min | 211–213 min | 4 h 55–57 min |
| Steady | 30–32 | 37–38 min | 176–178 min | 314–317 min | 7 h 08–10 min |
| Relaxed | 21–22 | 63–68 min | 266–275 min | 437–445 min | 9 h 37–45 min |

| Profile | Crank | Spark attempts | Typical tap delay | Upper target attempts | Between runs | Per purchase |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Active | 1.55× | 96% | 0.35 s | 93% | 2 s | 1.5 s |
| Steady | Hold | 75% | 0.65 s | 75% | 4 s | 2 s |
| Relaxed | Hold until 42 automatic RPM, then let go | 33% | 1.1 s | 53% | 6 s | 3 s |

The simulator uses the live game functions, 50 ms steps, automatic positioning and a cheapest-first policy once the gear and belt are installed. It alternates lines by buying the lowest available part ID. It tries an earned design when available and fills each larger machine's newly opened sockets before continuing. Tap delays vary up to 30% around the typical delay. The clock profile taps accurately inside the central arc on attempted targets. The simulation does not exploit the bulk purchase shortcut.

Each shop visit before the crown attempts one crew hire or research purchase and one evolution, plus the extra deck or wormhole once unlocked. A Lab action takes twice the normal purchase time and research takes three times as long. Relaxed play enables the Builder. The other profiles buy parts themselves. The table counts the last completed shopping visit by minute 20 and the first two ascensions before the corresponding universal runs.

All nine simulations found something to buy or change after each small run, including Lab actions. The longest stretch without a purchase at a larger scale was two runs. In the steady profiles, players made 430–431 small runs and 81–85 upper runs and learned 201–203 research nodes. Their serialized saves were under 70 KiB. A separate engine test completes the game without investing in the Lab.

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

- The 24 engine tests cover shaft ratios, flow and feedback, event payouts, research forks, helper ranks, spending controls, evolutions and refunds, placement, checkpoint migration, archives, all upper mechanics and the ending.
- The Chromium and WebKit suites exercise touch placement, swaps, bulk purchase, the Lab, file transfer, campaign controls, the universal finale and powering the universe from the first crank. Chromium checks automatic reload with an active save. Local WebKit checks offline startup by stopping the server.
- Visual checks included 320 × 568, 393 × 852 with simulated 59 px top and 34 px bottom insets, and 844 × 390 landscape. A full-load check used a 61-part Infinity Engine with all six helpers, advanced transmissions, a second deck and a wormhole.
- A seven-second Chromium offline audio render of overlapping music, motor, impacts and event cues peaked at about 0.45 on a 0–1 scale, with silence at the end. Physical iPhone performance, status bar appearance and speaker balance still need hardware checks.
