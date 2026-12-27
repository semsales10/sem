# Finium — Living Blueprint City

A standalone animated background: an architectural cyanotype blueprint of a living city street, drawn in ivory linework and animated for 60 seconds as a seamless loop.

- **Not included:** UI, text, branding, audio or camera movement.
- **Built with:** React, Remotion and native SVG. No WebGL and no raster sprites.

## What's here

| File | Spec |
|---|---|
| `renders/FiniumLivingBlueprintCity_1080p_60s_loop.mp4` | 1920×1080 · 30 fps · 1800 frames · H.264 · no audio |
| `renders/FiniumLivingBlueprintCity_1080p_60s_loop.webm` | 1920×1080 · VP9 · no audio |
| `renders/FiniumLivingBlueprintCity_Vertical_1080x1920_60s_loop.mp4` | 1080×1920 vertical variant |
| `renders/FiniumLivingBlueprintCity_still_4K.png` | 3840×2160 high-res still (t = 13.6 s, two deals clicking and two wires landing) |
| 4K MP4 (3840×2160) | Too large for git; render it with `npm run render:4k`. The file was also delivered directly. |

## Run / export

```bash
npm install
npm run dev              # Remotion Studio preview
npm run render:4k        # 3840×2160 MP4, 60 s, muted
npm run render:hd        # 1920×1080 MP4
npm run render:webm      # 1920×1080 WebM (VP9)
npm run render:vertical  # 1080×1920 MP4
npm run still            # 4K PNG; change the frame with --props='{"at":27.5}'
```

**Render speed:** about 0.3 s/frame at 1080p and about 0.45 s/frame at 4K on a 4-core CPU with `--concurrency=3`. A full 4K render takes about 14 minutes.

**Memory:** if Chrome runs out of memory, lower `--concurrency`.

## The loop

- **Timing:** every moving system is periodic in 60 s.
- **Seam:**
  - Pedestrians run on compiled periodic timelines.
  - Vehicles use an IDM car-following simulation. It is warmed up for 4 loops and then recorded, and the seam error is 0.000 m. Signals use a 30 s cycle.
  - Every oscillation (trees, steam, birds, idle motion) is snapped to a whole number of cycles per loop. Frame 1799 flows into frame 0 with no fade.
- **Grain:** the paper texture is a single stable image composited over the drawing. It is not regenerated per frame.

## Choreography (seconds)

| Time | What happens |
|---|---|
| 0–10 | A customer enters the café and pays at the counter: lavender ring with "+$4.50". The barista hands over the cup and the customer leaves by the corner door. |
| 10–20 | The bus arrives and doors open; passengers alight and board. A transit confirmation tick appears. Pedestrians cross on the walk signal. Grocery checkout shows "$42.80". |
| 20–30 | Office workers leave the office. The delivery van double-parks and a courier carries a box into the grocery. **Income** flows from the office to the residential entrance, then the allocation node splits into finer paths. |
| 30–40 | Cyclists pass and the van departs. A restaurant table pays ("+$28.60"). |
| 40–50 | Recurring obligation: three calm pulses at the residential entrance ("↻ monthly"). A parent and child cross. |
| 50–60 | The scene settles into ambient flow and returns seamlessly to the café beat. |

All amounts are fictional and illustrative.

### The financial network (always on)

- **Nodes:** every building has a routing node on its fascia band, and there are rails along both curbs.
- **Links:** nodes connect along the facades, across the avenue in arches, along the crosswalks, and through risers. All links converge on a **clearing hub** on the civic dome at the vanishing point.
- **Flow:**
  - Packets run along every link continuously.
  - Each street payment travels hop by hop from the till, up its building, along the rails and into the hub.
  - Background settlement traffic (110 routed transactions per loop) keeps 8–12 in flight. Small amount tags pop where payments land.
- **Wires hitting** (warm accent `#F1DFC1`): a comet streaks along a multi-hop route and lands with corner brackets snapping in, two rings, a crosshair and a `WIRE · RECEIVED` / `SETTLED` tag. The hit then cascades to neighbouring nodes. Fourteen wires run per loop, including payroll from the office to the home.
- **Deals clicking** (lavender): two buildings reach toward each other along an arch. Brackets click shut where they meet, followed by a ring and a tick, a `DEAL · MATCHED` tag, and two-way traffic on the new link. Ten deals run per loop.

Program and graph: `src/blueprint/network.tsx` (geometry and drawing) and `finance.tsx` (the timeline).

## Architecture (`src/blueprint/`)

| File | Contents |
|---|---|
| `camera.ts` | Fixed shift-lens perspective cameras: `wide` 16:9 and `tall` 9:16. |
| `pen.ts`, `render.tsx` | Line-weight pen classes and hidden-line removal through paper-coloured fills. |
| `world.ts`, `arch.ts` | `ArchitecturalBuilding`, `BuildingFacade`, `WindowGrid`, `Balcony`, `Storefront` and `InteriorArchitecture`: café, grocery, restaurant, office, flats and rowhouses with drawn interiors. |
| `ground.ts` | `Street`, `Sidewalk`, `PedestrianCrossing` and the `PerspectiveGrid` drafting guides. |
| `rig.tsx` | `BlueprintCharacter`, `CharacterRig` and `WalkingCycle`: a 3D skeleton with planted feet, IK knees, acts (pay, sip, type, stock, serve and others) and props (cups, bags, trays, boxes, umbrellas). |
| `routes.ts`, `cast.ts` | `PedestrianRoute`: about 45 scripted characters, with entering and leaving through doors and seated diners. |
| `traffic.ts`, `vehicles.tsx` | `VehicleRoute` and `BlueprintVehicle`: cars, taxi, SUV, van, bus and bikes, with wheel rotation, braking, signals, yielding to pedestrians, the bus stop and the van stop. |
| `signals.ts`, `env.tsx` | Traffic and pedestrian signals, `TransitStop`, `EnvironmentalTree`, streetlights, terraces, parasols, steam and birds. |
| `finance.tsx`, `network.tsx` | `FinancialTransaction`, `FinancialAnnotation`, `FinancialConnection`, `FinancialRoutingNode` and `TransactionPulse`, plus the interconnected network (wires, deals, clearing hub). |
| `BlueprintCity.tsx` | `BlueprintCity`, `BlueprintBackground`, `CyanotypeTexture` and `ArchitecturalOcclusion`, which composes all layers in painter's order. |

## Palette

| Role | Colours |
|---|---|
| Ground | `#316D8B` |
| Supporting tones | `#285D79`, `#397D99`, `#478CA5` |
| Linework | `#E6E9D9`, `#BACCD0`, `#83AABB` |
| Finance | `#D6CCF5`, `#B9A4E8` |
| Warm accent | `#F1DFC1` |

## Notes

- **Reference image:** the brief mentioned a supplied architectural blueprint image, but none was attached. The city is built from the written spec. If you supply the image, the facade proportions and street layout in `world.ts` can be matched to it.
