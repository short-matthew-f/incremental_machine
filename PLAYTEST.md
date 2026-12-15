# The Perfect Machine playtest

## Campaign pacing

I replayed each profile with three seeds, 7543, 50441 and 72919. All nine campaigns completed the 18 builds, 54 big sockets and 27 universal sockets. Times include the modeled pause between runs and time to buy upgrades. They exclude real breaks. They are estimates from the economy and input simulation. They do not measure how long people spend designing layouts, exploring, or learning the controls.

| Profile | Parts after 20 min | First compression | First ascension | Second ascension | Finish |
| --- | ---: | ---: | ---: | ---: | ---: |
| Active | 48 | 27–28 min | 2 h 03–04 min | 4 h 02–04 min | 5 h 39–41 min |
| Steady | 32–34 | 42–44 min | 3 h 30–38 min | 6 h 39–50 min | 9 h 03–14 min |
| Relaxed | 22 | 86–88 min | 7 h 16–21 min | 12 h 53 min to 13 h | 16 h 31–42 min |

| Profile | Crank | Spark attempts | Typical tap delay | Upper target attempts | Between runs | Per purchase |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Active | 1.55× | 96% | 0.35 s | 93% | 2 s | 1.5 s |
| Steady | Hold | 75% | 0.65 s | 75% | 4 s | 2 s |
| Relaxed | Hold until 42 automatic RPM, then let go | 33% | 1.1 s | 53% | 6 s | 3 s |

The simulator uses the live game functions, 50 ms steps, automatic positioning and a cheapest-first policy once the gear and belt are installed. It alternates lines by buying the lowest available part ID. It tries an earned design when available and fills each larger machine's newly opened sockets before continuing. Tap delays vary up to 30% around the typical delay. The clock profile taps accurately inside the central arc on attempted targets. The simulation does not exploit the bulk purchase shortcut.

In the initial relaxed replay, switching to automatic drive early pushed first compression to 145 minutes. The revised opening costs, hands-free starter assistance and gold chains brought that to 86 minutes with the same seed. Across the nine revised replays, the longest streak of runs without an affordable purchase was one small run and two larger runs. Playing only one line or ignoring upgrades can produce different outcomes.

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

- Engine tests cover purchases, gear ratios, actual pulse paths, discovery, activation, saved layouts across ascension, exported checkpoints, older saves, all upper mechanics and the end condition.
- Browser tests cover touch placement and swaps, saved runs, bulk purchase, file import, sample and real archives, the universal finale, and controls in all four practice games. Chromium tests automatic reload and offline startup. Local WebKit checks offline startup by stopping the server.
- Visual checks include a 320 × 568 phone, a 393 × 852 viewport with simulated 59 px top and 34 px bottom insets, and 844 × 390 landscape. These are browser checks. Physical iPhone performance, the installed iOS status bar and speaker balance still need a hardware check.
