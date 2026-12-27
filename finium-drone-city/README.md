# Finium Drone City

Run `npm install`, then `npm run dev` to preview in Remotion Studio. `npm run render` renders the 4K loop; use a GPU machine for that. Renders are in `renders/`.


This is a standalone 3D backdrop. It has no UI, no copy, no audio and no watermark. The camera is a fixed drone position:
it never moves, zooms or cuts. All motion comes from the city itself.

## Compositions (`src/Root.tsx`, folder **FiniumDroneCity**)

| id | size | frames | quality |
|---|---|---|---|
| `FiniumDroneCity` | 3840×2160 | 2700 (90 s @ 30 fps) | final: full shadows, AO, AA |
| `FiniumDroneCityHD` | 1920×1080 | 2700 | preview |
| `FiniumDroneCityStill` / `FiniumDroneCityStill4K` | 1080p / 4K | 1 | prop `at` = loop time in seconds |

On a machine with a GPU:

```bash
npx remotion render src/index.ts FiniumDroneCity out/drone/FiniumDroneCity_4K.mp4 --gl=angle
```

```bash
npx remotion still src/index.ts FiniumDroneCityStill4K out/drone/still_4k.png --props='{"at":55}'
```

On CPU only (SwiftShader), add `--gl=swangle`. Expect about 2.3 s per frame at 1080p preview quality, and many
times that at 4K final. The 4K loop should therefore be rendered on a GPU, or split into `--frames` chunks across machines.

## Determinism and loop

Every element is a pure function of `t = frame/30 mod 90`. There is no `Math.random`, no `useFrame` and no simulation state between
frames.

- **Traffic** is simulated once at load: four warm-up loops, then the fifth loop is recorded. That makes it exactly periodic. Vehicles
  follow car-following, signal, amber, yield and dwell logic.
- **People** run on scripted routes. `compile()` throws if any route is longer than 90 s. Each rig blends into its frame-0 pose over
  the final 3 s.
- **Environment rates** (trees, flags, water, steam, birds, cloud drift) are whole numbers of cycles per loop.

## Systems (named as in the brief)

| System | File |
|---|---|
| CityScene, FixedDroneCamera, AtmosphericLighting (`DRONE_LOOK`) | `CityScene.tsx` |
| UrbanDistrict, UrbanBlock, CityLevelOfDetail (instanced far skyline) | `district.tsx` |
| ResidentialBuilding, CommercialBuilding, OfficeBuilding, Storefront, InteriorEnvironment | `buildings.tsx` |
| PedestrianRig, PedestrianController, CharacterAnimationSystem | `people.tsx` (routes in `routes.ts`, cast in `cast.ts`) |
| VehicleController, TrafficController, PublicTransportationSystem | `traffic.tsx` (signal plan in `signals.ts`) |
| FinancialEventSystem, FinancialInfrastructureNetwork, TransactionPulse | `finance.tsx` |
| EnvironmentalAnimation | `environment.tsx` |
| Grid, palette, camera constants | `core.ts` |

## What happens in the loop (seconds)

| t | Event |
|---|---|
| ~12 | **A** Coffee: a resident taps at the café counter. A pulse runs from the café to the Market St channel. |
| ~44 | **D** Retail: a shopper pays, leaves with a bag, meets a friend and talks. |
| ~50 | **E** Payroll: a pulse runs from the HQ to the residential coordination node on Elm St. At ~55 it splits into four: essentials (to the grocery), savings (a riser up the facade), obligations (to the service office) and discretionary (to retail). |
| ~67 | **B** Groceries: checkout. A paper bag appears in hand, and the shopper crosses at the light and goes home. |
| ~69–79 | Bus dwell. **C** Transit at ~74: riders board, including a parent and child coming from the playground. |
| ~84 | **F** Recurring bill: a pulse runs from home to the service office. |
| ongoing | Signals cycle every 30 s. Right-turners yield to pedestrians. A delivery van double-parks with its hazards on and a courier makes a drop. Cyclists, a jogger lapping the park, café and restaurant diners, office desk workers, a rooftop gardener, a flower-kiosk sale and about 46 residents going door to door. |

The amounts ($4.50, $68.40, $2.75, $36.00, payroll split 50/15/25/10, $85) exist only as data in `finance.tsx`. They set
pulse size; nothing is written on screen. The pulses are illustrative only and do not represent real Finium functionality or real
transactions.

Alex (navy overshirt, cream shirt, blue trousers, tan sneakers, watch) appears as an ordinary resident. He leaves the apartments,
checks his watch at the crossing and heads south. He is deliberately not the focus.

## Tuning

- **Camera:** `DRONE` in `core.ts` (about 30° down, about 22° yaw, FOV 46). It is fixed by design.
- **Light, haze, grade:** `DRONE_LOOK` in `CityScene.tsx`.
- **Palette:** `C` in `core.ts`. Lavender is used only for the network, a few accents and one flag.
- **Crowd density:** `buildAmbient()` in `people.tsx`, the count of door-to-door residents.
- **Layers:** `CityWorld` accepts `layers` to switch off people, traffic, finance or environment for clean plates.

## Honest limits

- The figures use a block-style rig: articulated hips, knees, shoulders, elbows and neck. Faces are minimal at drone distance by design.
  Figures more than 84 m from the camera switch to a cheaper LOD rig.
- Interiors read through glazing (counters, seating, pendants, desks). They are not full set dressing.
- The CPU renders here are 1080p. 4K is supported by the source and needs a GPU to be practical.
