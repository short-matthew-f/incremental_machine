# The Perfect Machine

[Play on GitHub Pages](https://short-matthew-f.github.io/incremental_machine/)

Spin a hand crank, connect a gear and fit the first belt pulley. Hold for steady rotation, drag in circles for extra speed, or use the space bar. Tap electrical sparks for chain payouts. After each stamina run, spend coins on new mechanisms and upgrades. Select the machine name to inspect the three scales.

- A small machine has 61 parts on three drive lines. Choose a motor, treasury or reactor on compression. Each of the six designs has 12 specialist components and its own spark behavior. Vent steam, chase relays, catch a moving sun, time the clock or tap echoes.
- Each compression opens three sockets in the current big machine. Complete the six builds and all 18 socket upgrades to ascend. The big machine becomes a permanent part of the universe.
- Each ascension opens nine universal sockets. Fit all 27 parts across three ascensions to finish the game. Older completed saves keep their ending.

## Try the larger runs

Open the machine map between small runs to play at a different scale. Each big part adds 2.5% to small output until ascension. Universal parts add 4% each across builds. Pausing a run lets you bank its current rewards early. Closing a run keeps it paused.

These practice links have their own temporary progress. Switch machines between runs using the tabs at the top.

| Practice | Control | Currency |
| --- | --- | --- |
| [Dynamo](https://short-matthew-f.github.io/incremental_machine/?practice=dynamo) | Slide the magnet across three power rails | Watts |
| [Observatory](https://short-matthew-f.github.io/incremental_machine/?practice=observatory) | Sweep a lens over drifting stars | Photons |
| [Cosmic Clock](https://short-matthew-f.github.io/incremental_machine/?practice=clock) | Tap as the long hand reaches a jewel | Ticks |
| [Universal machine](https://short-matthew-f.github.io/incremental_machine/?practice=universal) | Steer a satellite around the core to intercept comets | Stardust |

## Place parts by hand

[Open Free build](https://short-matthew-f.github.io/incremental_machine/?workbench) to experiment without spending coins. Choose any of 27 trays at the top. Pick a part and tap a plus sign, or drag directly onto the grid. The workbench saves separately from the campaign. Pause the preview to examine a connection, zoom in for crowded builds, or use Undo to reverse a move or clear.

In the campaign, open **Upgrades → Parts** and enable **Place by hand**. Select an affordable part, preview different connections and press **Install** to pay for it. Turning automatic placement back on keeps your layout. **Rearrange** lets you move parts or swap two of them at no cost. Save the layout when you like the result. The crank stays fixed and every part must have a path to it. Positions change the shape of the build and where sparks appear. Production rates stay the same.

## Install and save

On iPhone, open the game in Safari and choose **Share → Add to Home Screen**. Enable **Open as Web App** if offered. Start playing in the installed app to keep progress there. Game saves are local to the browser or installed web app. Clearing site data removes the save.

The game caches its files for offline play after the first successful install. A service worker checks for updates at launch, on return to the foreground and after reconnecting. It replaces the cache only after the whole release downloads. The page saves progress and reloads on activation. An interrupted run reopens paused.

## Develop

Use Node 22 or newer.

```sh
npm ci
npm start
```

Open http://127.0.0.1:4173. Rebuild after editing the files in `game/`. The output directory is `dist/`. Game art uses inline SVG. Run `node scripts/icons.js` to regenerate the raster home screen icons from the vector crank.

```sh
npm test
npx playwright install --with-deps chromium webkit
npm run test:browser
```

The game tests simulate an entire campaign. The browser suite checks purchases, storage, offline loading, updates and the finale. To test one browser, set `ENGINE` to `chromium` or `webkit`. For real-device QA, inspect the installed app on an iPhone in both orientations, especially the top edge and home indicator.

Pushes to main run the GitHub Pages workflow. It tests the simulation, copies the two locally served fonts and their licenses, builds the service worker with a content fingerprint and deploys only the static output.
