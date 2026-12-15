// Each machine has its own eight secondary mechanisms in addition to its four signature parts.
export const fittings=[
  [['Bellows','bellows'],['Coin sorter','drum'],['Clutch','magnet'],['Trip bell','bell'],['Rocking beam','scale'],['Punch die','hammer'],['Return spring','spring'],['Ratchet fork','fork']],
  [['Draft fan','fan'],['Furnace','furnace'],['Safety valve','valve'],['Steam whistle','pipes'],['Steam chest','vault'],['Feed pump','bellows'],['Water jacket','cell'],['Pressure dial','meter']],
  [['Inductor','coil'],['Switchboard','bridge'],['Fuse box','cell'],['Spark gap','fork'],['Magneto','magnet'],['Phase rotor','fan'],['Arc lamp','beacon'],['Flux meter','meter']],
  [['Transit scope','scope'],['Binary system','binary'],['Comet dish','dish'],['Sun mirror','mirror'],['Star chart','book'],['Iris shutter','iris'],['Celestial globe','gyroscope'],['Astrolabe','dial']],
  [['Escapement','fork'],['Chime drum','drum'],['Balance spring','spring'],['Tuning pipes','pipes'],['Calendar','book'],['Midnight bell','bell'],['Tide clock','moon'],['Hourglass','glass']],
  [['Phase lens','lens'],['Redshift sail','sail'],['Light trap','well'],['Antimatter jet','jet'],['Split horizon','fold'],['Mirror gate','portal'],['Void anchor','anchor'],['Seed galaxy','galaxy']]
]
export const properties=[
  '+8% drive speed','+15% yield','+1s stamina','+1 chain link',
  '+5% hand speed','+4% critical chance','+3 automatic RPM','+12% spark value',
  '+0.35s to catch sparks','+0.25s overdrive','+5% repeat chance','+0.3s coast'
]
export const prompts=[
  'Tap the spark!','Wait for green to vent','Tap the relay!','Catch the moving sun!',
  'Hit the clock on the beat','Tap both echoes!'
]
export const hints=[
  'Tap bolts to set off a chain. Every eighth turn stamps twice.',
  'Let the steam vent turn green before tapping for a triple chain. Pressure builds as you spin.',
  'Tap three sparks in quick succession to charge the grid. Each hit adds 25% output.',
  'The sun jumps between parts. Catch it during a solar flare for triple output.',
  'Time your tap as the dial turns green for double spark value. Your first six hits add a second each.',
  'Find the echo after each spark for a second payout. Every fifth turn repeats the chain.'
]

export const devices = ['crank','gear','belt','gear','special0','gear','special1','twin','special2','belt','wheel','special3','press','special0','pipe','twin','special1','wheel','special2','belt','press','special3','gear','special0','press','special1','twin','special2','press','special3','twin','special0','special1','special2','special3','wheel',
  'twin','special1','press','special2','belt','special3','wheel','special0','gear','special2','twin','special1','special3','wheel','pipe','special2','special1','twin','special0','special3','wheel','special1','special0','special3','crown']
export const specials=devices.flatMap((v,i)=>v.startsWith('special')?[i]:[])
