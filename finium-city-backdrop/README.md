# Finium Personal: living-city hero backdrop

This is a hero backdrop for the landing page: a fixed-camera, continuously animated 2D city.

People, vehicles, the weather and a quiet lavender financial layer make the street feel alive. The camera never moves.

The headline, subheading, nav and waitlist form stay **real HTML above it**.

- React + SVG, with no runtime dependencies besides React.
- The engine is **~21 KB gzipped**.
- The static fallback SVG is **~27 KB gzipped**.
- Engine work is **~0.6 ms per frame** (headless Chromium, 1920×1080, ~4,400 SVG nodes). Paint cost on real devices has not been measured yet.

> **Important: integration status.** I could not find the Finium Personal landing page in any repository this session can reach. I checked `semsales10/sem`, `semsales10/sempolymath` and `semsales10/finium-ai-workforce`.
>
> So `demo/` is a stand-in hero, and its nav, headline, subheading and form copy are **placeholders**. Integrating into the real page means doing the two steps below. Keep the page's approved structure, typography, messaging, navigation and functionality exactly as they are.

## Integration: replace only the backdrop

1. Copy `src/` into the landing page project, or use the built `dist/city-backdrop.js`, an ES module with React external. Copy `demo/static/city-backdrop.svg` to your public folder.
2. In the hero section, remove the old backdrop element and render the new one as the hero's **first child**:

```tsx
import { CityBackdrop } from "./city-backdrop"; // src/index.ts

<section className="hero" style={{ position: "relative", isolation: "isolate", overflow: "hidden" }}>
  <CityBackdrop staticSrc="/city-backdrop.svg" />      {/* absolutely positioned, pointer-events: none, aria-hidden */}
  <div className="hero__veil" aria-hidden="true" />     {/* optional porcelain gradient for contrast (see demo/index.html) */}
  {/* existing nav / headline / subheading / waitlist — unchanged, give them position: relative; z-index: 2 */}
</section>
```

3. Optional: copy the `.hero__veil` and paper-texture `.hero::after` rules from `demo/index.html`. The veil is a soft porcelain radial gradient behind the headline. On mobile it becomes a top-down gradient, so text contrast holds over the busiest frame.

Props:

| prop | default | purpose |
|---|---|---|
| `labels` | `true` | show the occasional illustrative amounts ($4.50, $28.40, $12.00, $85.20) |
| `fps` | `30` | frame cap (30 is plenty for this motion; 60 for very smooth displays) |
| `crops` | `DEFAULT_CROPS` | per-breakpoint composition (see below) |
| `staticSrc` | none | still image shown before JS mounts / without JS |
| `reducedMotion` | follows OS | force the still composition |

**Next.js:** the component is client-only, so put `"use client"` at the top of your wrapper or import it with `dynamic(() => import(...), { ssr: false })`. On SSR, the `staticSrc` still keeps the hero looking finished until the engine mounts.

## Composition and responsiveness

- **Desktop and landscape tablets (≥1024 px, aspect ≥ 1.2)** show the whole street, anchored to the bottom (`xMidYMax slice`).
- **Tablet landscape (≥600 px, aspect ≥ 1.0)** trims the outer edges.
- **Tablet portrait** uses a café-to-crossing crop anchored low, with the headline sitting in clear sky.
- **Phone (<600 px)** uses a deliberately composed crop: café window and counter, terrace, plaza and the network hub. It is not a shrunken city.

Phones also use `detail: "lite"`, which drops cloud shadows and the bench sitter.

The centre and upper-middle stay quiet for the headline. The far city there is low-contrast, birds keep to the upper edges, and no text is ever permanent.

## Performance and accessibility

- React renders one empty `<div>` **once**. The engine builds the SVG and animates it imperatively with `requestAnimationFrame`, so there are no React re-renders. Attribute writes are skipped when a value hasn't changed.
- It pauses when off-screen (`IntersectionObserver`) and when the tab is hidden (`visibilitychange`).
- With **`prefers-reduced-motion: reduce`**, it renders one composed still (`STILL_TIME`) and never starts the loop.
- There are no SVG filters on animated content. The paper texture is a single static CSS layer.
- The backdrop is `aria-hidden`, `pointer-events: none` and `contain: strict`.
- There is no audio.

## The systems (all exported from `src/index.ts`)

| system | file | what it does |
|---|---|---|
| `CityArchitecture` | `engine/architecture.ts` | Street, plaza, ground planes, vanishing point and building placement. |
| `BuildingFacade` | `engine/architecture.ts` | Volumes that show a side face and a roof plane in three-quarter view. Also cornices, windows with interior life (lamps, curtains, people crossing, office workers), doors that open and close, awnings with moving valances, and shop windows with sliding reflections. |
| `PedestrianRig` | `engine/rig.ts` | Articulated geometric character: shoulder → elbow → hand, hip → knee → ankle. It is grounded automatically and has bodies, clothes, hair, children and carried items. Poses: walk (opposing arms, heel strike and toe-off, bob, acceleration), idle, sit, reach, phone and pedal. |
| `PedestrianPath` | `engine/paths.ts` | Declarative routes compiled into periodic timelines: walk (with easing in and out), wait, cross (waits for the walk signal), enter and exit buildings, sit, reach, board, and turn. |
| `VehicleSystem` | `engine/traffic.ts` | Cars, vans, a tram and cyclists with spinning wheels and cranks. Car-following and red-light braking are simulated once, then recorded as a seamless loop. |
| `TrafficSignal` | `engine/traffic.ts` | A 20 s cycle with a pedestrian walk phase that drives both cars and crossings. |
| `StorefrontActivity` | `engine/storefront.ts` | Barista, cashier, boutique clerk and customers behind the glass, plus espresso steam and pendant lights. |
| `FinancialTransactionEvent` | `engine/finance.ts` | An everyday moment that emits a transaction. |
| `TransactionSignal` | `engine/finance.ts` | An origin pulse, then a lavender dot that travels a thin connection laid **along the architecture** (down a façade, along the plinth, onto the plaza). The line draws in behind the dot, then recedes. |
| `ProgrammableFinancialNetwork` | `engine/finance.ts` | A hub and three purpose nodes inlaid in the plaza paving. They are invisible at rest and resolve each signal. |
| `EnvironmentalMotion` | `engine/environment.ts` | Swaying trees, umbrellas, steam, birds, pecking pigeons and slow cloud shadows. |
| `CityBackdrop` | `CityBackdrop.tsx` | The React wrapper: crops, pause/resume, reduced motion and the static fallback. |

## The 60-second choreography (seamless, deterministic)

Every motion is a pure function of `t mod 60`, so the loop never visibly resets. All periodic motions divide 60 s, so trees, signals and steam line up across the boundary.

Traffic is recorded from the third simulated loop. The seam error measured at the boundary was 0.12 px; the only mismatch is a car that is still entirely off-screen.

Seeded variation (mulberry32) gives every character a stable look.

There are about **30 characters**:

- café guest
- grocery shopper with bags
- briefcase commuter who crosses and enters the office
- office worker who taps the transit validator and boards the tram
- tram waiter
- tram passenger who alights and crosses
- courier and the resident who answers the door
- parent and child
- phone walker, tote walker and others
- café terrace pair and restaurant terrace pair
- bench reader
- barista, cashier, boutique clerk and customer, two restaurant diners and a lobby walker
- four cyclists

Transactions (times are seconds into the loop):

| t | everyday moment | signal |
|---|---|---|
| 14.8 | office worker taps the transit validator | to the hub |
| 17.7 | boutique customer pays at the counter (retail) | to the hub |
| 22.2 | café guest pays at the counter | **$4.50** |
| 26.2 | restaurant diner settles the bill | **$85.20** |
| 32.0 | **payroll arrives** at an office window (inbound, up the building corner) | from the hub |
| 36.2–37.2 | **purpose-based allocations** | hub to three purpose nodes |
| 38.6 | grocery shopper pays at the checkout | **$28.40** |
| 44.4 | courier hands over a parcel (delivery) | **$12.00** |
| 50.0 | recurring household payment from an apartment | to the hub |

## Honesty notes

- All financial activity is **illustrative**. There are no balances, brands, account names or claims that any Finium service is live. Only four occasional amounts appear, and they are transient.
- The headline, subheading and nav copy in `demo/` are placeholders, not approved messaging.
- Only Chromium was tested (headless). Safari, Firefox and real phones still need a check before launch.

## Commands

```bash
npm install
npm run typecheck
npm run build
npx serve demo
```

`npm run build` writes `demo/dist/demo.js` and `dist/city-backdrop.js`. `npx serve demo` (or any static server) serves the demo hero.
