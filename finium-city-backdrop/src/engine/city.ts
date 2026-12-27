/**
 * CityBackdrop engine: assembles the layers, compiles the choreography, wires everyday activity to the
 * financial layer and exposes one pure `update(t)`. The DOM is built once; frames only touch attributes.
 */
import { buildCity, GROUND, type Slot } from "./architecture";
import { buildEnvironment, steam } from "./environment";
import { buildFinance, PURPOSE, type TxEvent } from "./finance";
import { compile, sample, type Compiled, type Step } from "./paths";
import { buildRig, idlePose, makeSpec, phonePose, reachPose, sitPose, walkPose, type Hold, type Pose, type Rig, type Spec } from "./rig";
import { storefront } from "./storefront";
import { buildSignals, buildVehicles, simulate, TRAM_STOP } from "./traffic";
import { C, clamp, el, f1, LOOP, mod, setA, smooth, type Pt } from "./util";

export type Detail = "full" | "lite";
export type CityOptions = { detail?: Detail; labels?: boolean };

/** Depth: characters further up the image are further away. */
export const depthScale = (y: number) => clamp(0.27 + ((y - 716) * 0.17) / 324, 0.25, 0.46);
const BANDS = [0, 752, 800, 862]; // people layers interleave with the bike/west/east lanes

type Actor = { id: string; spec: Spec; c: Compiled; rig: Rig; seated?: boolean; parcel?: boolean; band: number; lastFace: number; turnAt: number; y: number };

export const createCity = (svg: SVGSVGElement, opts: CityOptions = {}) => {
  const detail = opts.detail ?? "full";
  const L = (name: string) => el("g", { "data-layer": name }, svg);
  const layers = {
    far: L("far"), sky: L("sky"), ground: L("ground"), shadows: L("shadows"), build: L("build"), interiors: L("interiors"), glass: L("glass"),
    envBack: L("envBack"), finance: L("finance"), pigeons: L("pigeons"), people0: L("people-back"), terrace: L("terrace"), signalsBack: L("signals"),
    bikeW: L("lane-bikeW"), people1: L("people-760"), west: L("lane-west"), people2: L("people-800"), east: L("lane-east"), bikeE: L("lane-bikeE"),
    frontBack: L("front-furniture"), people3: L("people-front"), envFront: L("envFront"), overlay: L("overlay"),
  };
  const bands = [layers.people0, layers.people1, layers.people2, layers.people3];

  // ---- vehicles first: the tram's arrival time drives the boarding choreography
  const tracks = simulate();
  const vehicles = buildVehicles({ west: layers.west, east: layers.east, bikeE: layers.bikeE, bikeW: layers.bikeW }, tracks);
  const signals = buildSignals(layers.signalsBack);
  const arch = buildCity(svg, layers, detail);
  const env = buildEnvironment(layers, detail);
  const tram = TRAM_STOP.arrive;

  // ---- outdoor choreography
  const actors: Actor[] = [];
  const add = (id: string, spec: Spec, steps: Step[], start: Pt, phase: number, speed?: number, extra: Partial<Actor> = {}) => {
    const c = compile(steps, LOOP, mod(phase, LOOP), start, speed ?? 165 * depthScale(start[1]));
    const band = bandOf(start[1]);
    const rig = buildRig(bands[band], spec);
    const a: Actor = { id, spec, c, rig, band, lastFace: 1, turnAt: -99, y: start[1], ...extra };
    actors.push(a);
    for (const d of c.doors) arch.doorOpen(d.id, d.t);
    return a;
  };
  const bandOf = (y: number) => { let b = 0; for (let i = 0; i < BANDS.length; i++) if (y >= BANDS[i]) b = i; return b; };
  const S = (seed: number, o: Partial<Spec> = {}) => makeSpec(seed, o);

  const cafeGuest = add("cafe-guest", S(3, { top: C.navy, jacket: "#5E6A80", hairStyle: "short", glasses: true }), [
    { hold: "tote" }, { walk: [750, 722] }, { enter: "cafeDoor" }, { hide: 9 }, { exit: "cafeDoor", at: [750, 722] }, { hold: "cup" }, { face: -1 }, { walk: [-90, 727] },
  ], [-90, 738], 1, 50);
  const grocer = add("grocery-shopper", S(8, { top: C.terracotta, hairStyle: "bun", skirt: false }), [
    { walk: [506, 722] }, { enter: "groceryDoor" }, { hide: 11 }, { exit: "groceryDoor", at: [506, 722] }, { hold: "bags" }, { face: -1 }, { walk: [-90, 726] },
  ], [-90, 732], 21, 48);
  add("office-arrival", S(15, { top: "#F1EEE8", jacket: C.navy, pants: "#2E3242", hairStyle: "crop" }), [
    { hold: "briefcase" }, { walk: [1196, 900] }, { cross: [1222, 744], speed: 58 }, { walk: [1588, 720] }, { enter: "officeDoor" },
  ], [-90, 1000], 3, 66);
  const transitRider = add("transit-rider", S(21, { top: C.sage, hairStyle: "ponytail" }), [
    { exit: "officeDoor", at: [1588, 720] }, { hold: "phone" }, { walk: [1490, 730] }, { hold: "none" }, { reach: 1.6, event: "transit" }, { walk: [1546, 742] }, { board: mod(tram + 2.6, LOOP) },
  ], [1588, 720], tram - 9, 46);
  add("tram-waiter", S(27, { top: C.lav, hairStyle: "curly", glasses: false }), [
    { walk: [1612, 728] }, { wait: 2, pose: "phone" }, { walk: [1580, 742] }, { board: mod(tram + 3.4, LOOP) },
  ], [2010, 726], tram - 26, 46);
  add("tram-alighter", S(33, { top: "#CFB58E", hairStyle: "cap", pants: "#4E5A50" }), [
    { exit: "tram", at: [1640, 744] }, { face: -1 }, { walk: [1240, 742] }, { cross: [1226, 902], speed: 58 }, { walk: [-90, 1012], speed: 68 },
  ], [1640, 744], tram + 1.6, 48);
  const courier = add("courier", S(41, { top: "#7E9877", jacket: "#7E9877", hairStyle: "cap", pants: "#3A3F52" }), [
    { hold: "parcel" }, { face: -1 }, { walk: [1806, 722] }, { wait: 0.8 }, { hold: "none" }, { reach: 2, event: "delivery" }, { face: 1 }, { walk: [2010, 734] },
  ], [2010, 730], 38, 50, { parcel: true });
  const tDelivery = courier.c.events[0].t;
  add("resident", S(47, { top: C.cream, hairStyle: "long", skirt: true }), [
    { exit: "town1", at: [1782, 718] }, { wait: 3.2 }, { enter: "town1" },
  ], [1782, 718], tDelivery - 1.6, 40);
  add("parent", S(52, { top: "#8FA7BF", hairStyle: "short" }), [{ walk: [2010, 1006] }], [-90, 1006], 9, 54);
  add("child", S(53, { child: true, top: "#E3B04A", hairStyle: "curly", pants: "#46506B" }), [{ walk: [2050, 1016] }], [-50, 1016], 9, 55.1);
  add("phone-walker", S(61, { top: "#B96F58", hairStyle: "long" }), [{ hold: "phone" }, { face: -1 }, { walk: [1120, 958] }, { wait: 2.6, pose: "phone" }, { walk: [-90, 952] }], [2010, 960], 30, 70);
  add("tote-walker", S(66, { top: C.cream, jacket: "#C98B6B", hairStyle: "bun" }), [{ hold: "tote" }, { face: -1 }, { walk: [-90, 1046] }], [2010, 1042], 13, 74);
  add("back-walker", S(71, { top: "#5E6A80", hairStyle: "bald" }), [{ walk: [2010, 738] }], [-90, 738], 41, 46);
  add("plaza-crosser", S(77, { top: C.lavSoft, jacket: "#6F58AE", hairStyle: "crop" }), [
    { face: -1 }, { walk: [1262, 900] }, { cross: [1250, 744], speed: 58 }, { walk: [1010, 712] }, { walk: [985, 652], speed: 40 }, { enter: "plaza" },
  ], [2010, 934], 46, 70);
  add("front-walker-east", S(83, { top: C.sage, pants: "#C9BBA5", hairStyle: "short" }), [{ walk: [2010, 976] }], [-90, 976], 36, 72);
  // seated: café terrace, restaurant terrace, bench
  const seat = (id: string, spec: Spec, at: Pt, face: 1 | -1, steps: Step[] = [{ sit: LOOP }], chairless = false) => {
    if (!chairless) {
    const chair = el("g", { transform: `translate(${at[0]},${at[1]}) scale(${depthScale(at[1]) * face},${depthScale(at[1])})` }, bands[bandOf(at[1])]);
    el("rect", { x: -34, y: -100, width: 60, height: 9, rx: 3, fill: "#6B6E7C" }, chair);
    el("rect", { x: -38, y: -200, width: 9, height: 200, rx: 3, fill: "#6B6E7C" }, chair);
    el("rect", { x: 20, y: -100, width: 7, height: 100, fill: "#6B6E7C" }, chair);
    }
    return add(id, spec, [{ face }, ...steps], at, 0, 40, { seated: true });
  };
  seat("terrace-1", S(91, { top: C.terracotta, hairStyle: "long" }), [796, 708], 1);
  seat("terrace-2", S(92, { top: C.navy, hairStyle: "short", glasses: true }), [866, 708], -1);
  const diner = seat("diner-1", S(95, { top: "#A9BBA0", hairStyle: "bun" }), [1072, 708], 1, [{ sit: 25 }, { reach: 2.2, event: "restaurant" }, { sit: LOOP - 27.2 }]);
  seat("diner-2", S(96, { top: "#D9C3A3", hairStyle: "curly" }), [1138, 708], -1);
  if (detail === "full") seat("bench", S(99, { top: "#6F58AE", hairStyle: "short", pants: "#3A3F52" }), [954, 970], 1, [{ sit: LOOP }], true);

  // ---- StorefrontActivity: people and objects inside the shop windows
  const interiors: ((t: number) => void)[] = [];
  const slot = (id: string): Slot => Object.values(arch.buildings).flatMap((b) => b.slots).find((s) => s.id === id)!;
  const { insider, counter } = storefront(interiors);

  // café: barista, espresso machine, pendants, the guest at the counter
  const cafe = slot("cafe");
  { const back = el("g", {}, cafe.g);
    for (let i = 0; i < 3; i++) el("rect", { x: cafe.x + 8, y: cafe.y + 18 + i * 14, width: 70, height: 3, fill: "#B8976E" }, back);
    for (let i = 0; i < 9; i++) el("rect", { x: cafe.x + 12 + (i % 5) * 13, y: cafe.y + 9 + Math.floor(i / 5) * 14, width: 8, height: 9, rx: 1, fill: [C.white, C.terracotta, C.sage][i % 3] }, back);
    const pend = el("g", {}, back);
    [0.35, 0.62, 0.88].forEach((k) => { el("line", { x1: cafe.x + cafe.w * k, y1: cafe.y, x2: cafe.x + cafe.w * k, y2: cafe.y + 16, stroke: C.charcoal, "stroke-width": 1 }, pend); el("path", { d: `M${cafe.x + cafe.w * k - 7} ${cafe.y + 22} L${cafe.x + cafe.w * k + 7} ${cafe.y + 22} L${cafe.x + cafe.w * k + 4} ${cafe.y + 15} L${cafe.x + cafe.w * k - 4} ${cafe.y + 15} Z`, fill: "#E3B04A" }, pend); });
  }
  const barista = el("g", {}, cafe.g);
  insider(cafe, S(201, { top: C.white, apron: "#46506B", hairStyle: "ponytail" }), [[0, 588], [9, 588], [10.5, 604], [20, 604], [21.5, 588], [40, 588], [41.5, 604], [52, 604]], { behind: barista, face: 1 });
  counter(cafe, cafe.x, cafe.x + 92, cafe.y + 62, "#8C6E4E");
  { const m = el("g", {}, cafe.g); el("rect", { x: cafe.x + 8, y: cafe.y + 42, width: 26, height: 16, rx: 2, fill: "#A9A4AE" }, m); el("rect", { x: cafe.x + 12, y: cafe.y + 58, width: 6, height: 4, fill: C.charcoal }, m); }
  steam(cafe.g, cafe.x + 20, cafe.y + 44, 0.6, interiors, 0.3);
  const cIn = cafeGuest.c.doors[0].t, cOut = cafeGuest.c.doors[1].t;
  insider(cafe, cafeGuest.spec, [[cIn, cafe.x + cafe.w + 16], [cIn + 1.8, cafe.x + 112], [cOut - 2, cafe.x + 112], [cOut, cafe.x + cafe.w + 16]], { vis: [cIn, cOut], reach: [[cIn + 3.2, 1.4]] });
  const tCafe = cIn + 3.9;

  // grocery: shelves, cashier, the shopper paying
  const gro = slot("grocery");
  { const back = el("g", {}, gro.g);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) el("rect", { x: gro.x + 54 + k * 10, y: gro.y + 10 + r * 16, width: 8, height: 11, rx: 1, fill: [C.sage, C.terracotta, "#E3B04A", C.paleBlue, C.cream][(r * 3 + k) % 5] }, back);
    for (let r = 0; r < 4; r++) el("rect", { x: gro.x + 50, y: gro.y + 21 + r * 16, width: 96, height: 2.5, fill: "#B8976E" }, back); }
  const cash = el("g", {}, gro.g);
  insider(gro, S(211, { top: C.sage, apron: "#7E9877", hairStyle: "short" }), null, { x: gro.x + 30, face: 1, behind: cash });
  counter(gro, gro.x, gro.x + 64, gro.y + 66, "#D9C8A8");
  const gIn = grocer.c.doors[0].t, gOut = grocer.c.doors[1].t;
  insider(gro, grocer.spec, [[gIn, gro.x + gro.w + 16], [gIn + 1.8, gro.x + 86], [gOut - 2, gro.x + 86], [gOut, gro.x + gro.w + 16]], { vis: [gIn, gOut], reach: [[gIn + 4, 1.4]] });
  const tGrocery = gIn + 4.7;

  // boutique (retail): clothes rail, clerk, a browser who pays
  const bou = slot("boutique");
  { const back = el("g", {}, bou.g);
    el("rect", { x: bou.x + 70, y: bou.y + 14, width: 74, height: 2.5, fill: C.charcoal }, back);
    for (let i = 0; i < 7; i++) el("path", { d: `M${bou.x + 74 + i * 10} ${bou.y + 16} l-4 8 l0 26 l10 0 l0 -26 z`, fill: [C.lav, C.cream, C.terracotta, C.sage, C.navy, C.tan, C.paleBlue][i] }, back); }
  const clerk = el("g", {}, bou.g);
  insider(bou, S(221, { top: C.charcoal, hairStyle: "long" }), null, { x: bou.x + 22, face: 1, behind: clerk });
  counter(bou, bou.x, bou.x + 44, bou.y + 56, "#E8DCC6");
  insider(bou, S(222, { top: "#C98B6B", hairStyle: "crop" }), [[0, bou.x + 120], [8, bou.x + 96], [14, bou.x + 96], [15.6, bou.x + 62], [21, bou.x + 62], [22.6, bou.x + 110], [40, bou.x + 128], [48, bou.x + 104]], { reach: [[17, 1.4]] });
  const tRetail = 17.7;

  // restaurant interior: two diners
  const res = slot("restaurant");
  [res.x + 34, res.x + 86].forEach((x, i) => { insider(res, S(231 + i, { top: i ? C.navy : "#E3B04A" }), null, { x, face: i ? -1 : 1 }); });
  // office lobby: someone crossing
  const lob = slot("lobby");
  insider(lob, S(241, { top: "#5E6A80", jacket: "#46506B" }), [[0, lob.x - 20], [9, lob.x + lob.w + 20], [30, lob.x + lob.w + 20], [39, lob.x - 20]], {});

  // ---- the financial layer
  const ev = (o: TxEvent) => o;
  const events: TxEvent[] = [
    ev({ id: "cafe", kind: "cafe", t: tCafe, origin: [cafe.x + 86, cafe.y + 52], amount: "$4.50" }),
    ev({ id: "grocery", kind: "grocery", t: tGrocery, origin: [gro.x + 58, gro.y + 56], amount: "$28.40" }),
    ev({ id: "retail", kind: "retail", t: tRetail, origin: [bou.x + 38, bou.y + 46], via: [[bou.x + 38, 706]] }),
    ev({ id: "restaurant", kind: "restaurant", t: diner.c.events[0].t, origin: [1096, 660], amount: "$85.20" }),
    ev({ id: "transit", kind: "transit", t: transitRider.c.events[0].t, origin: [1474, 670] }),
    ev({ id: "payroll", kind: "payroll", t: 32, origin: [1366, 407], inbound: true, target: [1386, 407], via: [[1366, 407]] }),
    ...PURPOSE.map((p, i) => ev({ id: `alloc-${i}`, kind: "allocation", t: 36.2 + i * 0.5, origin: p, target: p })),
    ev({ id: "delivery", kind: "delivery", t: tDelivery, origin: [1794, 662], amount: "$12.00" }),
    ev({ id: "household", kind: "household", t: 50, origin: [251, 501], via: [[300, 501]] }),
  ];
  const finance = buildFinance(layers.finance, events, { labels: opts.labels ?? true });
  // the office window that receives payroll warms briefly
  const payWin = el("rect", { x: 1384, y: 392, width: 46, height: 30, fill: C.lavSoft, opacity: 0 }, layers.glass);

  // ---- per-frame
  let frame = 0;
  const update = (t: number) => {
    t = mod(t, LOOP);
    signals(t); vehicles.update(t); arch.update(t); env(t); finance.update(t);
    for (const f of interiors) f(t);
    const pw = mod(t - 32 - 2.6, LOOP); setA(payWin, "opacity", (pw < 4 ? 0.75 * Math.min(smooth(pw / 0.4), 1 - smooth((pw - 2) / 2)) : 0).toFixed(3));
    for (const a of actors) {
      const s = sample(a.c, t);
      const sc = depthScale(s.y);
      if (a.lastFace !== s.face) { a.turnAt = t; a.lastFace = s.face; }
      const dt = mod(t - a.turnAt, LOOP), turnK = dt < 0.3 ? Math.abs(1 - (2 * dt) / 0.3) : 1;
      let p: Pose;
      if (a.seated) p = s.kind === "reach" ? reachPose(sitPose(t, a.spec.build * 7), s.k) : sitPose(t, a.spec.build * 7, Math.max(0, Math.sin(t * 0.5 + a.spec.build * 9)) ** 12);
      else if (s.kind === "walk" && s.v > 0.5) {
        const amp = clamp(0.35 + (0.65 * s.v) / s.vmax), carry = s.hold === "bags" || s.hold === "parcel";
        p = walkPose(mod(s.dist / (254 * sc * a.spec.height * (a.spec.child ? 0.6 : 1)), 1), amp, carry);
        if (a.parcel && s.hold === "parcel") p = { ...p, armN: [44, 76], armF: [40, 80] };
        if (s.hold === "phone") p = phonePose(p);
      } else {
        p = idlePose(t, a.spec.build * 13);
        if (s.kind === "reach") p = reachPose(p, s.k);
        else if (s.pose === "phone" || s.hold === "phone") p = phonePose(p);
        if (a.parcel && s.hold === "parcel") p = { ...p, armN: [44, 76], armF: [40, 80] };
      }
      a.rig.hold(s.hold as Hold);
      a.rig.pose(p);
      a.rig.place(s.x, s.y, sc, s.face * Math.max(0.12, turnK), s.opacity);
      const b = bandOf(s.y);
      if (b !== a.band) { a.band = b; bands[b].appendChild(a.rig.g); }
      a.y = s.y;
    }
    // keep each people layer depth-sorted (cheap: a few elements, checked every 12 frames)
    if (frame++ % 12 === 0) for (let b = 0; b < bands.length; b++) {
      const mine = actors.filter((a) => a.band === b && !a.seated).sort((x, y) => x.y - y.y);
      const kids = Array.from(bands[b].children);
      let ordered = true, last = -1;
      for (const a of mine) { const i = kids.indexOf(a.rig.g); if (i < last) { ordered = false; break; } last = i; }
      if (!ordered) for (const a of mine) bands[b].appendChild(a.rig.g);
    }
  };
  void f1; void GROUND;
  return { update, events: finance.events, loop: LOOP, actors: actors.length + 7 + 4 };
};
