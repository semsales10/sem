/**
 * PedestrianRig + PedestrianController + CharacterAnimationSystem.
 *
 * ~85 people: scripted vignettes (café purchase, grocery run, retail purchase and a sidewalk conversation, parent and
 * child, people waiting at the lights, bus boarding and alighting, the delivery worker, an office worker heading out,
 * a jogger, park benches, restaurant terrace and waiter, rooftop gardener, office desks) plus ambient residents whose
 * routes are generated on the sidewalk graph (door → sidewalks → signalised crossings → door).
 * LOD: full articulated Figure near the camera, a lighter articulated rig (same joints, fewer pieces) further away.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Figure, hipHeight, type Spec } from "../three/figure/Figure";
import { carryR, lerpRig, lookAround, phoneR, runR, stand, walkR } from "../three/figure/moves";
import type { Rig } from "../three/figure/rig";
import { bagArm, holdHandAdult, holdHandChild, jump, payTap, readSeated, seatedLean, talk, deskType } from "../three/living/moves2";
import { benchSit } from "../three/figure/moves";
import { Cup, PhoneMesh } from "../three/things/env";
import { cyl, rbox } from "../three/engine/geometry";
import { mulberry32 } from "../three/engine/rng";
import { std } from "../three/assets/props";
import { C, DRONE, LOOP, mod, XN, ZE, type V3 } from "./core";
import { PED_CROSS, SIGNALS } from "./signals";
import { SHOPS, SITES } from "./buildings";
import { EVENTS as TRAFFIC_EVENTS, tracks } from "./traffic";
import { compile, autoPhase, sample, lerpAngle, type Compiled, type P2, type Step, type Hold, type Sample } from "./routes";
import { ALEX, BARISTA_D, childSpec, COURIER_D, crowdSpec, GROCER_D, OFFICE_SPECS } from "./cast";

const TAU = Math.PI * 2;
const HN = Math.PI, HS = 0, HE = Math.PI / 2, HW = -Math.PI / 2; // Figure headings
const OFF = 5.4; // sidewalk centreline from street centre
const MK = ZE[1], ELM = ZE[2], OAK = ZE[3];
const mkN = MK - OFF, mkS = MK + OFF, elmN = ELM - OFF, elmS = ELM + OFF;

// ----------------------------------------------------------------------------- doors
export type DoorSite = { id: string; x: number; z: number; ry: number; j: number; sz: 1 | -1; i: number; leaf: boolean; w?: number };
export const DOORS: DoorSite[] = [
  { id: "apt", x: -5 + 7 + 13 * 0.22, z: 19.0, ry: 0, j: 1, sz: -1, i: 4, leaf: true },
  { id: "apt2", x: -48.5 + 8 * 0.22, z: 19.0, ry: 0, j: 1, sz: -1, i: 3, leaf: true },
  { id: "towers", x: 99 + 15 * 0.22, z: 18.0, ry: 0, j: 1, sz: -1, i: 6, leaf: true },
  { id: "complex", x: -44 + 17 * 0.22, z: -25.5, ry: 0, j: 2, sz: -1, i: 3, leaf: true },
  { id: "mixed", x: 67 + 18 * 0.22, z: -25.5, ry: 0, j: 2, sz: -1, i: 5, leaf: true },
  { id: "rearCafe", x: 15 - 22 * 0.22, z: -10.5, ry: Math.PI, j: 2, sz: 1, i: 4, leaf: true },
  { id: "rearGrocery", x: -36 - 30 * 0.22, z: -10.5, ry: Math.PI, j: 2, sz: 1, i: 3, leaf: true },
  { id: "office", x: 16.8, z: -26.0, ry: 0, j: 2, sz: -1, i: 4, leaf: false },
  { id: "restaurant", x: SITES.restaurantDoor[0], z: 19.0, ry: 0, j: 1, sz: -1, i: 3, leaf: false },
  { id: "retail", x: SITES.retailDoor[0], z: 19.0, ry: 0, j: 1, sz: -1, i: 4, leaf: false },
  { id: "bistro", x: SITES.bistroDoor[0], z: -25.0, ry: 0, j: 2, sz: -1, i: 5, leaf: false },
  { id: "oakComplex", x: -36 - 32 * 0.22, z: -54.0, ry: Math.PI, j: 3, sz: 1, i: 3, leaf: true },
  { id: "oakMixed", x: 60 - 30 * 0.22, z: -54.5, ry: Math.PI, j: 3, sz: 1, i: 5, leaf: true },
];
const door = (id: string) => DOORS.find((d) => d.id === id)!;
/** Just outside / just inside a door. */
const outP = (d: DoorSite, k = 0.7): P2 => [d.x + Math.sin(d.ry) * k, d.z + Math.cos(d.ry) * k];
const inP = (d: DoorSite, k = 1.3): P2 => [d.x - Math.sin(d.ry) * k, d.z - Math.cos(d.ry) * k];
const streetZ = (j: number) => ZE[j];
const sidewalkP = (d: DoorSite): P2 => [d.x, streetZ(d.j) + d.sz * OFF];

// ----------------------------------------------------------------------------- sidewalk graph (ambient routing)
type Node = { i: number; j: number; sx: 1 | -1; sz: 1 | -1 };
const nodeKey = (n: Node) => `${n.i},${n.j},${n.sx},${n.sz}`;
const nodeP = (n: Node): P2 => [XN[n.i] + n.sx * OFF, ZE[n.j] + n.sz * OFF];
type Edge = { a: string; b: string; kind: "along" | "cross"; dir?: "ew" | "ns"; at?: P2; len: number };
const GRAPH = (() => {
  const nodes = new Map<string, Node>();
  const edges = new Map<string, Edge[]>();
  const sig = new Set(SIGNALS.map((s) => `${s.i},${s.j}`));
  const add = (a: Node, b: Node, kind: Edge["kind"], dir?: Edge["dir"], at?: P2) => {
    const ka = nodeKey(a), kb = nodeKey(b);
    nodes.set(ka, a); nodes.set(kb, b);
    const pa = nodeP(a), pb = nodeP(b);
    const len = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) + (kind === "cross" ? 14 : 0);
    (edges.get(ka) ?? edges.set(ka, []).get(ka)!).push({ a: ka, b: kb, kind, dir, at, len });
    (edges.get(kb) ?? edges.set(kb, []).get(kb)!).push({ a: kb, b: ka, kind, dir, at, len });
  };
  const S = [1, -1] as const;
  for (let i = 2; i <= 7; i++) for (let j = 1; j <= 3; j++) {
    if (!sig.has(`${i},${j}`)) continue;
    const at: P2 = [XN[i], ZE[j]];
    for (const sz of S) if (!(i === 5 && j === 1 && sz === 1)) add({ i, j, sx: -1, sz }, { i, j, sx: 1, sz }, "cross", "ew", at); // crossing the avenue
    for (const sx of S) if (!(i === 4 && j === 1 && sx === -1)) add({ i, j, sx, sz: -1 }, { i, j, sx, sz: 1 }, "cross", "ns", at); // crossing the street
    if (i < 7) for (const sz of S) if (!(i === 5 && j === 2 && sz === 1)) add({ i, j, sx: 1, sz }, { i: i + 1, j, sx: -1, sz }, "along");
    if (j < 3) for (const sx of S) add({ i, j, sx, sz: -1 }, { i, j: j + 1, sx, sz: 1 }, "along");
  }
  return { nodes, edges };
})();
const shortest = (from: { key: string; d: number }[], targets: Map<string, number>) => {
  const dist = new Map<string, number>(), prev = new Map<string, Edge | null>();
  const open: { k: string; d: number }[] = [];
  for (const f of from) { dist.set(f.key, f.d); prev.set(f.key, null); open.push({ k: f.key, d: f.d }); }
  let best: { k: string; d: number } | null = null;
  while (open.length) {
    open.sort((a, b) => a.d - b.d);
    const cur = open.shift()!;
    if (cur.d > (dist.get(cur.k) ?? Infinity)) continue;
    if (targets.has(cur.k)) { const tot = cur.d + targets.get(cur.k)!; if (!best || tot < best.d) best = { k: cur.k, d: tot }; }
    for (const e of GRAPH.edges.get(cur.k) ?? []) {
      const nd = cur.d + e.len;
      if (nd < (dist.get(e.b) ?? Infinity)) { dist.set(e.b, nd); prev.set(e.b, e); open.push({ k: e.b, d: nd }); }
    }
  }
  if (!best) return null;
  const path: Edge[] = [];
  let k = best.k;
  while (prev.get(k)) { const e = prev.get(k)!; path.unshift(e); k = e.a; }
  return { start: k, end: best.k, path };
};
const right = (a: P2, b: P2, off: number): [P2, P2] => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
  const rx = -dz / L, rz = dx / L;
  return [[a[0] + rx * off, a[1] + rz * off], [b[0] + rx * off, b[1] + rz * off]];
};
/** Steps from door A to door B along sidewalks and signalised crossings. */
const doorToDoor = (A: DoorSite, B: DoorSite, lane = 0.28): Step[] | null => {
  const ends = (d: DoorSite) => [{ i: d.i, j: d.j, sx: 1 as const, sz: d.sz }, { i: d.i + 1, j: d.j, sx: -1 as const, sz: d.sz }].filter((n) => GRAPH.nodes.has(nodeKey(n)));
  const sa = sidewalkP(A), sb = sidewalkP(B);
  const from = ends(A).map((n) => ({ key: nodeKey(n), d: Math.hypot(nodeP(n)[0] - sa[0], nodeP(n)[1] - sa[1]) }));
  const targets = new Map(ends(B).map((n) => [nodeKey(n), Math.hypot(nodeP(n)[0] - sb[0], nodeP(n)[1] - sb[1])] as [string, number]));
  if (!from.length || !targets.size) return null;
  const sameEdge = A.j === B.j && A.sz === B.sz && A.i === B.i;
  const steps: Step[] = [{ teleport: inP(A) }, { door: A.id }, { walk: outP(A) }];
  if (sameEdge) { const [p, q] = right(sa, sb, lane); steps.push({ walk: [p, q] }); }
  else {
    const r = shortest(from, targets);
    if (!r) return null;
    const first = nodeP(GRAPH.nodes.get(r.start)!);
    const [p0, p1] = right(sa, first, lane);
    steps.push({ walk: [p0, p1] });
    for (const e of r.path) {
      const pa = nodeP(GRAPH.nodes.get(e.a)!), pb = nodeP(GRAPH.nodes.get(e.b)!);
      if (e.kind === "along") { const [p, q] = right(pa, pb, lane); steps.push({ walk: [p, q] }); }
      else steps.push({ walk: pa }, { cross: pb, at: e.at!, dir: e.dir! });
    }
    const last = nodeP(GRAPH.nodes.get(r.end)!);
    const [q0, q1] = right(last, sb, lane);
    steps.push({ walk: [q0, q1] });
  }
  steps.push({ walk: outP(B) }, { walk: inP(B) }, { door: B.id }, { hide: 0 });
  return steps;
};

// ----------------------------------------------------------------------------- actors
type ActorDef = { key: string; spec: Spec; route: Compiled; scale?: number; floor?: number; seed: number; lite?: boolean; child?: { of: string; side: number; play?: [number, number, P2] } };
const ACTORS: ActorDef[] = [];
const DOOR_EVENTS: { id: string; t: number }[] = [];
export const PEOPLE_EVENTS: { id: string; t: number; x: number; z: number }[] = [];
const add = (key: string, spec: Spec, route: Compiled, extra: Partial<ActorDef> = {}) => {
  ACTORS.push({ key, spec, route, seed: ACTORS.length * 13 + 7, ...extra });
  DOOR_EVENTS.push(...route.doors);
  PEOPLE_EVENTS.push(...route.events);
  return route;
};
const ev = (r: Compiled, id: string) => r.events.find((e) => e.id === id)!.t;

const build = () => {
  tracks(); // fills the bus/van timings
  const BUS_T = TRAFFIC_EVENTS.busArrive, VAN_T = TRAFFIC_EVENTS.vanArrive;
  const busFront = SITES.busStop[0] + 1.5;
  const frontDoor: P2 = [busFront - 5.75 + 3.8, ELM + 2 + 1.55];
  const rearDoor: P2 = [busFront - 5.75 - 0.6, ELM + 2 + 1.55];
  const SOUTH = 60; // beyond the bottom of the frame
  const benchP = (k: number): { p: P2; h: number } => {
    const a = (k / 4) * TAU + Math.PI / 4, f = SITES.fountain;
    return { p: [f[0] + Math.cos(a) * 7.2, f[2] + Math.sin(a) * 7.2], h: -a - Math.PI / 2 };
  };
  const bench0 = benchP(0), bench1 = benchP(1), bench2 = benchP(2), bench3 = benchP(3);
  const front = (b: { p: P2; h: number }, k = 0.55): P2 => [b.p[0] + Math.sin(b.h) * k, b.p[1] + Math.cos(b.h) * k];
  const xing = (id: string, t0: number) => PED_CROSS.find((c) => c.id === id && Math.abs(c.t0 - t0) < 0.01)!;
  const apt = door("apt");
  const westLane = mkN - 0.28, eastLane = mkN + 0.28;

  // ---- A. coffee ($4.50): resident steps out of the lobby, buys a coffee, carries it home
  const cafe = SITES.cafeCounterFront;
  const coffee = add("coffee", crowdSpec(3), compile([
    { teleport: inP(apt) }, { door: "apt" }, { walk: outP(apt) },
    { walk: [[8, eastLane], [26.4, eastLane], [27, 19.6], [26.6, 17.3], [cafe[0], cafe[2]]] },
    { wait: 0.6, face: HN }, { reach: 1.6, act: "pay", event: "coffee", face: HN }, { wait: 5.4, act: "idle", face: HN }, { reach: 1.0, act: "receive" }, { hold: "cup" },
    { walk: [[26.6, 17.3], [27, 19.6], [26.4, westLane], [outP(apt)[0] + 0.3, westLane], outP(apt), inP(apt)] }, { door: "apt" }, { hide: 0 },
  ], { start: inP(apt), startHidden: true, phase: 75 }));
  const T_A = ev(coffee, "coffee");
  add("barista", BARISTA_D, compile([
    { until: T_A - 1.2, act: "idle", face: HS }, { reach: 1.4, act: "scan", face: HS }, { walk: [22.7, 13.5] }, { reach: 2.2, act: "reach", face: HS },
    { walk: [cafe[0] - 0.2, 13.5] }, { reach: 1.2, act: "handover", face: HS }, { wait: 0.3, act: "idle", face: HS },
  ], { start: [cafe[0] - 0.2, 13.5], heading: HS, endStand: true }));
  add("barista2", { ...BARISTA_D, top: { ...BARISTA_D.top, color: C.sageDeep }, hairStyle: "bun", skin: "#A8714F" }, compile([
    { wait: 20, act: "idle", face: HN }, { walk: [21.5, 12.3] }, { reach: 3, act: "reach", face: HN }, { walk: [20.0, 12.3] }, { wait: 25, act: "look", face: HS }, { walk: [21.5, 12.3] }, { reach: 3, act: "reach", face: HN }, { walk: [20.0, 12.3] },
  ], { start: [20.0, 12.3], heading: HN, endStand: true }));

  // ---- B. grocery ($68.40): from the corner apartments to the grocery, then across at the light and home
  const groc = SITES.groceryCounterFront, apt2 = door("apt2");
  const grocery = add("grocery", crowdSpec(11), autoPhase([
    { teleport: inP(apt2) }, { door: "apt2" }, { walk: [outP(apt2), [-46.7, eastLane], [-21.4, eastLane], [-21.2, 19.6], [-21.6, 17.4], [-23.6, 12.3]] }, { reach: 2.2, act: "reach", face: HN },
    { walk: [-25.8, 12.3] }, { reach: 1.8, act: "reach", face: HN }, { walk: [groc[0], groc[2]] },
    { wait: 1.0, face: HN }, { reach: 1.6, act: "pay", event: "grocery", face: HN }, { hold: "shopbag" },
    { walk: [[-21.6, 17.4], [-21.2, 19.6], [-20.0, eastLane], [XN[4] - OFF, mkN]] },
    { until: 81.4, act: "wait", face: HE }, { cross: [XN[4] + OFF, mkN], at: [XN[4], MK], dir: "ew" },
    { walk: [[outP(apt)[0] - 0.4, eastLane], outP(apt), inP(apt)] }, { door: "apt" }, { hide: 0 },
  ], { start: inP(apt2), startHidden: true }, 1.2));
  const T_B = ev(grocery, "grocery");
  add("grocer", GROCER_D, compile([
    { until: T_B - 2.6, act: "idle", face: HS }, { reach: 1.2, act: "scan", face: HS }, { reach: 1.2, act: "scan", face: HS }, { reach: 1.0, act: "handover", face: HS }, { wait: 0.2, act: "idle", face: HS },
  ], { start: [groc[0] - 0.9, 12.9], heading: HS, endStand: true }));
  add("stocker", { ...GROCER_D, hairStyle: "crop", skin: "#6E4A38", top: { ...GROCER_D.top, color: "#E9E4DA" } }, compile([
    { reach: 3, act: "reachLow", face: HN }, { walk: [-30.5, 9.8] }, { reach: 3, act: "reachLow", face: HN }, { walk: [-33.0, 9.8] }, { reach: 3, act: "reach", face: HN }, { wait: 8, act: "look", face: HE },
    { walk: [-30.5, 9.8] }, { reach: 3, act: "reachLow", face: HN }, { walk: [-27.5, 9.8] }, { reach: 3, act: "reach", face: HN },
  ], { start: [-27.5, 9.8], heading: HN, endStand: true }));

  // ---- C. transit ($2.75): passengers gather at the shelter and board; one passenger alights
  const mixed = door("mixed");
  const elder = add("busElder", crowdSpec(21), autoPhase([
    { teleport: inP(mixed) }, { door: "mixed" }, { walk: [outP(mixed), [72, elmN + 0.28], [XN[6] - OFF, elmN + 0.28]], speed: 0.95 },
    { until: 18.4, act: "wait", face: HS }, { cross: [XN[6] - OFF, elmS], at: [XN[6], ELM], dir: "ns", speed: 0.95 },
    { walk: [[70, elmS - 0.28], [62.0, -12.55]], speed: 0.95 }, { sit: 0.1, face: HN, seat: 0.48 },
    { until: BUS_T + 0.6, act: "idle", face: HN }, { walk: [[62.6, -13.4], [frontDoor[0], frontDoor[1] - 0.2]], speed: 0.9 }, { mark: "transit" }, { hide: 0 },
  ], { start: inP(mixed), startHidden: true, speed: 0.95 }, 0.8));
  { // the elder sits on the shelter bench while waiting: stretch the token sit over the wait
    const k = elder.segs.findIndex((g) => g.kind === "sit");
    const w = elder.segs[k + 1];
    elder.segs[k] = { ...elder.segs[k], t1: w.t1 };
    elder.segs.splice(k + 1, 1);
  }
  add("busPhone", crowdSpec(22), autoPhase([
    { teleport: inP(mixed) }, { door: "mixed" }, { walk: [outP(mixed), [70, elmN - 0.28], [XN[6] - OFF, elmN - 0.28]] },
    { until: 48.4, act: "phone", face: HS }, { cross: [XN[6] - OFF, elmS], at: [XN[6], ELM], dir: "ns" }, { walk: [[68, elmS + 0.28], [64.3, -13.3]] },
    { until: BUS_T + 2.2, act: "phone", face: HN }, { walk: [frontDoor[0], frontDoor[1] - 0.2] }, { hide: 0 },
  ], { start: inP(mixed), startHidden: true }, 1.0));
  add("busAlight", crowdSpec(24), compile([
    { teleport: [rearDoor[0], rearDoor[1] - 0.3] }, { until: BUS_T + 1.8, act: "idle" }, { door: "bus" },
    { walk: [[rearDoor[0], -13.2], [XN[5] + OFF, elmS - 0.28]] }, { cross: [XN[5] - OFF, elmS], at: [XN[5], ELM], dir: "ew" },
    { walk: [[outP(door("rearCafe"))[0], elmS - 0.28], outP(door("rearCafe")), inP(door("rearCafe"))] }, { door: "rearCafe" }, { hide: 0 },
  ], { start: [rearDoor[0], rearDoor[1] - 0.3], startHidden: true, phase: BUS_T + 1.0 }));

  // ---- parent and child: cross at the light, play at the playground, catch the bus together
  const towers = door("towers");
  const parent = add("parent", crowdSpec(41), autoPhase([
    { teleport: inP(towers) }, { door: "towers" }, { walk: [outP(towers), [100, westLane], [XN[6] + OFF, westLane]], speed: 1.25 },
    { until: 4.9, act: "wait", face: HW }, { cross: [XN[6] - OFF, westLane], at: [XN[6], MK], dir: "ew", speed: 1.15 },
    { walk: [[76.2, 18.2], [69.6, 16.6]], speed: 1.2 }, { mark: "play0" }, { wait: 14, act: "look", face: HW }, { mark: "play1" },
    { walk: [[66.5, 8], [64.6, -4], [64.4, -11.6], [65.2, -13.4]], speed: 1.15 }, { until: BUS_T + 5.6, act: "idle", face: HN },
    { walk: [frontDoor[0] + 0.2, frontDoor[1] - 0.2], speed: 1.0 }, { hide: 0 },
  ], { start: inP(towers), startHidden: true, speed: 1.15 }, 2.0));
  add("child", childSpec(1), parent, { scale: 0.64, child: { of: "parent", side: -0.55, play: [ev(parent, "play0"), ev(parent, "play1"), [68.4, 13.6]] } });

  // ---- people waiting at the lights; these crossings are the ones turning drivers yield to
  const m36 = [xing("M36S", 26.2), xing("M36S", 57.4), xing("M36S", 86.4)], m12 = [xing("M12W", 7.0), xing("M12W", 37.2), xing("M12W", 67.6)];
  const sw36: P2 = [XN[5] - OFF, mkS], se36: P2 = [XN[5] + OFF, mkS], nw12: P2 = [XN[4] - OFF, mkN], sw12: P2 = [XN[4] - OFF, mkS];
  const south = (x: number): Step[] => [{ walk: [x, SOUTH] }, { hide: 0 }];
  // M36S eastbound pair at 26.2
  [0, 1].forEach((k) => add(`x36a${k}`, crowdSpec(80 + k), autoPhase([
    { teleport: [sw36[0] - 0.3 + k * 0.6, SOUTH] }, { door: "edge" }, { walk: [sw36[0] - 0.3 + k * 0.6, sw36[1] + k * 0.5] },
    { until: m36[0].t0 + k * 0.2, act: k ? "talk" : "wait", face: HE }, { walk: [se36[0] - 0.3 + k * 0.6, se36[1] + k * 0.5] }, ...south(se36[0] - 0.3 + k * 0.6),
  ], { start: [sw36[0], SOUTH], startHidden: true }, 4 + k * 0.4)));
  // M36S westbound at 57.4 (slow)
  add("x36b", crowdSpec(58), autoPhase([
    { teleport: [se36[0] + 0.3, SOUTH] }, { door: "edge" }, { walk: [se36[0] + 0.3, se36[1]], speed: 1.0 }, { until: m36[1].t0, act: "wait", face: HW },
    { walk: [sw36[0], sw36[1] + 0.3], speed: 1.25 }, ...south(sw36[0] + 0.3),
  ], { start: [se36[0], SOUTH], startHidden: true, speed: 1.0 }, 5));
  // M36S eastbound at 86.4
  add("x36c", crowdSpec(59), autoPhase([
    { teleport: [sw36[0] - 0.4, SOUTH] }, { door: "edge" }, { walk: [sw36[0] - 0.4, sw36[1] - 0.3] }, { until: m36[2].t0 + 0.3, act: "phone", face: HE },
    { walk: [se36[0] - 0.4, se36[1] - 0.3] }, ...south(se36[0] - 0.4),
  ], { start: [sw36[0], SOUTH], startHidden: true }, 7));
  // M12W southbound group at 37.2 (from the corner apartments)
  [0, 1, 2].forEach((k) => {
    const dz = [0, 0.6, -0.5][k], dx = [0, 0.5, 0.9][k], v = k === 2 ? 1.05 : 1.3;
    add(`x12a${k}`, crowdSpec(50 + k), autoPhase([
      { teleport: inP(apt2) }, { door: "apt2" }, { walk: [outP(apt2), [-30, westLane + 0.56 + dz * 0.4], [nw12[0] - 0.4 + dx, nw12[1] + dz]], speed: v },
      { until: m12[1].t0 + k * 0.4, act: k === 1 ? "phone" : "wait", face: HS }, { walk: [sw12[0] - 0.4 + dx, sw12[1] + dz + 0.3], speed: v }, ...south(sw12[0] - 0.4 + dx),
    ], { start: inP(apt2), startHidden: true }, 3 + k * 1.2));
  });
  // M12W northbound pair at 7.0 → home through the rear lobby on Elm St
  const rearG = door("rearGrocery");
  [0, 1].forEach((k) => add(`x12b${k}`, crowdSpec(55 + k), autoPhase([
    { teleport: [sw12[0] + k * 0.6, SOUTH] }, { door: "edge" }, { walk: [sw12[0] + k * 0.6, sw12[1] + 0.2] }, { until: m12[0].t0 + k * 0.3, act: k ? "talk" : "wait", face: HN },
    { walk: [nw12[0] + k * 0.6, nw12[1] - 0.2] }, { walk: [[XN[4] - OFF + k * 0.6, elmS + 0.3], [rearG.x, elmS - 0.28 + k * 0.5], outP(rearG), inP(rearG)] }, { door: "rearGrocery" }, { hide: 0 },
  ], { start: [sw12[0], SOUTH], startHidden: true }, 4)));
  // M12W northbound at 67.6, reading a phone
  add("x12c", crowdSpec(57), autoPhase([
    { teleport: [sw12[0], SOUTH] }, { door: "edge" }, { walk: [sw12[0], sw12[1] + 0.2] }, { until: m12[2].t0, act: "phone", face: HN }, { walk: [nw12[0], nw12[1] - 0.2] },
    { walk: [[-30, westLane], [outP(apt2)[0], westLane], outP(apt2), inP(apt2)] }, { door: "apt2" }, { hide: 0 },
  ], { start: [sw12[0], SOUTH], startHidden: true }, 6));

  // ---- D. retail purchase, a conversation outside with a friend, then dinner plans
  const ret = SITES.retailCounterFront, rest = door("restaurant");
  const shopper = add("retail", crowdSpec(31), autoPhase([
    { teleport: inP(apt) }, { door: "apt" }, { walk: [outP(apt), [12, eastLane], [16.0, eastLane], [16.4, 19.6], [16.0, 17.2], [15.4, 14.3]] }, { reach: 1.8, act: "reach", face: HN },
    { walk: [12.6, 14.3] }, { reach: 1.2, act: "reach", face: HN }, { walk: [ret[0], 12.6] }, { wait: 0.4, face: HN }, { reach: 1.6, act: "pay", event: "retail", face: HN }, { hold: "shopbag" },
    { walk: [[16.0, 17.2], [16.4, 19.6], [10.2, 19.85]] }, { mark: "meet" }, { wait: 10.4, act: "talk", face: HW, seed: 1 }, { mark: "leave" },
    { walk: [[9.2, westLane], [XN[4] + OFF, westLane]] }, { until: 81.4, act: "talk", face: HW }, { cross: [XN[4] - OFF, westLane], at: [XN[4], MK], dir: "ew" },
    { walk: [[rest.x + 0.6, westLane], outP(rest), inP(rest)] }, { hide: 0 },
  ], { start: inP(apt), startHidden: true }, 0.5));
  const T_meet = ev(shopper, "meet"), T_leave = ev(shopper, "leave");
  add("friend", crowdSpec(32), compile([
    { teleport: inP(apt) }, { door: "apt" }, { walk: [outP(apt), [8.9, 19.75]] },
    { until: T_meet + 0.6, act: "phone", face: HE }, { until: T_leave, act: "talk", face: HE },
    { walk: [[8.6, westLane - 0.6], [XN[4] + OFF, westLane - 0.6]] }, { cross: [XN[4] - OFF, westLane - 0.6], at: [XN[4], MK], dir: "ew" },
    { walk: [[rest.x - 0.5, westLane - 0.6], outP(rest), inP(rest)] }, { hide: 0 },
  ], { start: inP(apt), startHidden: true, phase: T_meet - 9 }));
  add("clerk", { ...crowdSpec(33), top: { kind: "shirt", color: C.navy } }, compile([
    { until: ev(shopper, "retail") - 1.0, act: "idle", face: HS }, { reach: 1.2, act: "scan", face: HS }, { reach: 1.0, act: "handover", face: HS }, { wait: 6, act: "idle", face: HS }, { walk: [12.4, 12.0] }, { wait: 10, act: "look", face: HW }, { walk: [ret[0], 10.6] },
  ], { start: [ret[0], 10.6], heading: HS, endStand: true, phase: ev(shopper, "retail") - 4 }));

  // ---- Alex: an ordinary walk (not a focal character) — out of the lobby, past the café, across Market St
  add("alex", ALEX, autoPhase([
    { teleport: inP(apt) }, { door: "apt" }, { walk: [outP(apt), [9, eastLane], [XN[5] - OFF - 0.3, eastLane]] },
    { until: 71.4, act: "watch", face: HS }, { cross: [XN[5] - OFF - 0.3, mkS], at: [XN[5], MK], dir: "ns" }, ...south(XN[5] - OFF - 0.3),
  ], { start: inP(apt), startHidden: true }, 2.5));

  // ---- delivery worker: unloads at the grocery while the van double-parks
  const vanFront = SHOPS.grocery.x - 2.2, vanRear = vanFront + 5.2;
  add("courier", COURIER_D, compile([
    { teleport: [vanFront + 1.2, MK - 2 - 1.15] }, { until: VAN_T + 1.2, act: "idle" }, { door: "van" },
    { walk: [[vanRear + 0.2, MK - 2 - 1.3], [vanRear + 0.65, MK - 2 - 0.2]] }, { reach: 1.4, act: "reach", face: HW }, { hold: "box" },
    { walk: [[-21.0, mkN], [-21.0, 19.6], [-21.6, 17.6]], speed: 1.15 }, { reach: 1.2, act: "reachLow", face: HN }, { hold: "none" },
    { walk: [[-21.0, 19.6], [-22.2, MK - 2 - 1.4], [vanFront + 1.2, MK - 2 - 1.15]] }, { hide: 0 },
  ], { start: [vanFront + 1.2, MK - 2 - 1.15], startHidden: true, phase: VAN_T }));

  // ---- office worker heading out of the HQ, laptop bag on the shoulder
  const office = door("office"), complex = door("complex");
  add("officeOut", { ...OFFICE_SPECS[0], acc: { bag: { kind: "messenger", color: "#5A3A28" }, watch: "#C9A15E" } }, autoPhase([
    { teleport: inP(office, 2) }, { door: "office" }, { walk: [outP(office), [16.8, elmN - 0.28], [XN[4] + OFF, elmN - 0.28]] },
    { until: 53.9, act: "wait", face: HW }, { cross: [XN[4] - OFF, elmN - 0.28], at: [XN[4], ELM], dir: "ew" },
    { walk: [[complex.x + 0.5, elmN - 0.28], outP(complex), inP(complex)] }, { door: "complex" }, { hide: 0 },
  ], { start: inP(office, 2), startHidden: true }, 1.0));
  [[1, 0], [3, 0], [6, 0], [2, 1], [5, 1], [7, 1]].forEach(([i, f], k) => add(`desk${k}`, OFFICE_SPECS[k % OFFICE_SPECS.length], compile([
    { sit: 90, act: "type", face: HN, seat: 0.66 },
  ], { start: [15 - 12 + 1.6 + i * 2.4, -35 + 9 - 2.2 + 0.62] }), { floor: f * 3.5 + 0.16, lite: true }));

  // ---- terraces, park, rooftop
  const seat = (id: string, spec: Spec, p: P2, h: number, act: Sample["act"], floor = 0, s = 0.46, hold: Hold = "none") =>
    add(id, spec, compile([{ hold }, { sit: 90, act, face: h, seat: s }], { start: p }), { floor });
  const fix = (r: Compiled) => { for (const g of r.segs) if (g.kind === "sit") { g.sitIn = false; g.sitOut = false; } return r; };
  const cafeT = SHOPS.cafe.x - 3.8, restT = SHOPS.restaurant.x - 3.2, bistT = SHOPS.bistro.x - 3;
  [
    seat("cafeReader", crowdSpec(61), [cafeT - 0.62, 19.6], HE, "read"),
    seat("cafeCoupleA", crowdSpec(62), [cafeT + 2 * 2.6 - 0.62, 19.6], HE, "talk"),
    seat("cafeCoupleB", crowdSpec(63), [cafeT + 2 * 2.6 + 0.62, 19.6], HW, "sip"),
    seat("restA", crowdSpec(64), [restT - 0.62, 19.6], HE, "talk"),
    seat("restB", crowdSpec(65), [restT + 0.62, 19.6], HW, "talk"),
    seat("restC", crowdSpec(66), [restT + 2 * 2.6 + 0.62, 19.6], HW, "read"),
    seat("bistroA", crowdSpec(67), [bistT - 0.62, -25 + 0.6], HE, "sip"),
    seat("parkReader", crowdSpec(68), bench1.p, bench1.h, "read", 0.12, 0.58),
    seat("parkSip", crowdSpec(5), bench0.p, bench0.h, "sip", 0.12, 0.58, "cup"),
    seat("roofSit", crowdSpec(74), [0.44, 14.06 - 0.25], HS, "read", 6 * 3.2 + 0.43, 0.55),
    ...ACTORS.filter((a) => a.key.startsWith("desk")).map((a) => a.route),
  ].forEach(fix);
  // sits down at the café terrace, then stands up and leaves across Market St
  add("cafeSit", crowdSpec(69), autoPhase([
    { teleport: [16.0, 17.2] }, { door: "retail" }, { walk: [[16.4, 19.6], [cafeT + 2.6 - 1.1, eastLane - 0.1], [cafeT + 2.6 - 0.62, 20.25]] }, { sit: 24, act: "sip", face: HE },
    { walk: [[cafeT + 2.6 - 0.2, eastLane], [XN[5] - OFF + 0.3, eastLane]] }, { until: 41.6, act: "wait", face: HS }, { cross: [XN[5] - OFF + 0.3, mkS], at: [XN[5], MK], dir: "ns" }, ...south(XN[5] - OFF + 0.3),
  ], { start: [16.0, 17.2], startHidden: true }, 1.5));
  add("waiter", { ...crowdSpec(70), top: { kind: "shirt", color: "#F4F1EA", apron: C.charcoal }, bottom: { kind: "trousers", color: C.charcoal } }, compile([
    { wait: 12, act: "idle", face: HS }, { walk: [[-35.4, 19.6], [restT + 0.2, 20.35]] }, { reach: 1.6, act: "serve", face: HN }, { walk: [restT + 2.6 + 0.2, 20.35] }, { reach: 1.4, act: "serve", face: HN },
    { walk: [[-35.4, 19.6], [-35.4, 17.0]] }, { wait: 30, act: "idle", face: HS }, { walk: [[-35.4, 19.6], [restT + 2.6 + 0.2, 20.35]] }, { reach: 1.4, act: "serve", face: HN }, { walk: [[-35.4, 19.6], [-35.4, 17.0]] },
  ], { start: [-35.4, 17.0], heading: HS, endStand: true }));
  { // jogger: two laps of the park's inner edge per loop, constant pace
    const loop: P2[] = [[44.6, 17.6], [75.4, 17.6], [75.4, -10.4], [44.6, -10.4], [44.6, 17.6]];
    let L = 0; for (let k = 1; k < loop.length; k++) L += Math.hypot(loop[k][0] - loop[k - 1][0], loop[k][1] - loop[k - 1][1]);
    add("jogger", { ...crowdSpec(71), top: { kind: "tee", color: "#E3889A" }, bottom: { kind: "shorts", color: C.charcoal } }, compile([{ wait: 90 }], { start: loop[0] }), { floor: 0.14 });
    (ACTORS[ACTORS.length - 1] as ActorDef & { loopPath?: { pts: P2[]; L: number } }).loopPath = { pts: loop, L };
  }
  // plaza across Market St: people on the benches facing the street, a flower-kiosk vendor and a customer
  fix(seat("plazaA", crowdSpec(90), [-5 + 8 - 0.5, 33 + 2.2], HN, "phone"));
  fix(seat("plazaB", crowdSpec(91), [-5 + 8 + 0.5, 33 + 2.2], HN, "talk"));
  fix(seat("plazaC", crowdSpec(92), [43 + 25, 33 + 2.2], HN, "read"));
  fix(seat("plazaD", crowdSpec(93), [-53 + 8, 33 + 2.2], HN, "sip", 0, 0.46, "cup"));
  add("vendor", { ...crowdSpec(94), top: { kind: "shirt", color: C.cream, apron: C.sageDeep } }, compile([
    { wait: 14, act: "idle", face: HW }, { reach: 1.6, act: "handover", face: HW }, { wait: 30, act: "look", face: HW }, { reach: 1.6, act: "reach", face: HW },
  ], { start: [7.75, 38.5], heading: HW, endStand: true }));
  add("kioskBuyer", crowdSpec(95), compile([
    { teleport: [XN[4] + OFF - 0.6, SOUTH] }, { door: "edge" }, { walk: [[XN[4] + OFF - 0.6, 38.6], [6.2, 38.6]] }, { wait: 3, act: "look", face: HN }, { reach: 1.6, act: "receive", face: HN },
    { hold: "shopbag" }, { walk: [[14, 38.8], [24, 38.8], [XN[5] - OFF + 0.6, 40], [XN[5] - OFF + 0.6, SOUTH]] }, { hide: 0 },
  ], { start: [XN[4] + OFF, SOUTH], startHidden: true, phase: 0 }));
  fix(seat("parkElder", crowdSpec(72), bench3.p, bench3.h, "idle", 0.12, 0.58));
  const roofY = 6 * 3.2 + 0.35 + 0.08;
  add("gardener", crowdSpec(73), compile([
    { hold: "can" }, { wait: 3, act: "water", face: HS }, { walk: [1.8, 16.0], speed: 0.6 }, { wait: 6, act: "water", face: HS }, { walk: [3.0, 16.0], speed: 0.6 }, { wait: 6, act: "water", face: HS },
    { walk: [1.0, 13.0], speed: 0.6 }, { wait: 9, act: "look", face: HW }, { walk: [-1.2, 16.0], speed: 0.6 }, { wait: 6, act: "water", face: HS },
  ], { start: [-1.2, 16.0], heading: HS, endStand: true }), { floor: roofY, lite: true });
  void bench2; void front;
};

// ----------------------------------------------------------------------------- ambient residents
const AMBIENT = 46;
const buildAmbient = () => {
  const r = mulberry32(77);
  const leafDoors = DOORS;
  let made = 0, guard = 0;
  while (made < AMBIENT && guard++ < 2000) {
    const A = leafDoors[Math.floor(r() * leafDoors.length)], B = leafDoors[Math.floor(r() * leafDoors.length)];
    if (A === B) continue;
    const pair = made % 9 === 4;
    const steps = doorToDoor(A, B);
    if (!steps) continue;
    const speed = 1.2 + r() * 0.3;
    const props: Hold[] = ["none", "none", "none", "phone", "cup", "shopbag", "bag", "none"];
    const hold = props[Math.floor(r() * props.length)];
    const all: Step[] = hold !== "none" ? [{ hold }, ...steps] : steps;
    const phase = r() * LOOP;
    let route: Compiled;
    try { route = compile(all, { start: inP(A), startHidden: true, phase, speed }); } catch { continue; }
    if (route.length > 86) continue;
    add(`amb${made}`, crowdSpec(200 + made), route, { lite: true });
    if (pair) {
      const s2 = doorToDoor(A, B, 0.85)!;
      try { add(`amb${made}p`, crowdSpec(400 + made), compile(s2, { start: inP(A), startHidden: true, phase: phase + 0.15, speed }), { lite: true }); } catch { /* skip */ }
    }
    made++;
  }
};

let BUILT = false;
const ensure = () => { if (!BUILT) { BUILT = true; build(); buildAmbient(); } };
export const peopleEvents = () => { ensure(); return PEOPLE_EVENTS; };
export const actorsCount = () => { ensure(); return ACTORS.length; };

// ----------------------------------------------------------------------------- CharacterAnimationSystem: sample → rig
const strideOf = (spec: Spec, scale = 1, run = 0) => (1.42 + 1.1 * run) * spec.build.legs * scale;
const sitY = (spec: Spec, seat: number, scale = 1) => seat - (hipHeight(spec) - 0.436) * scale;
const cupArm = (r: Rig, t: number, lift = 0): Rig => ({ ...r, shR: -0.5 - 0.6 * lift, elR: -1.3 - 0.45 * lift, inR: 0.2, wristR: 0.1, headPitch: (r.headPitch ?? 0) - 0.1 * lift });
const phoneArm = (r: Rig): Rig => ({ ...r, shL: -0.55, elL: -1.45, inL: 0.45, wristL: -0.2, headPitch: 0.32 });
const sipping = (t: number, seed: number) => Math.max(0, Math.sin(t * 0.55 + seed)) ** 6;

const rigFor = (spec: Spec, s: Sample, t: number, seed: number, scale = 1): { pose: Rig; y: number } => {
  let pose: Rig;
  let y = 0;
  const still = (): Rig => {
    switch (s.act) {
      case "phone": return phoneR(t, 0.5 + 0.5 * Math.sin(t * 3 + seed));
      case "talk": return talk(t, seed + s.seed, 1);
      case "wait": return { ...stand(t, 0.25 * Math.sin(t * 0.37 + seed)), sway: 0.02 * Math.sin(t * 0.5 + seed), roll: 0.02 * Math.sin(t * 0.5 + seed) };
      case "watch": return { ...stand(t), shL: -1.05, inL: 0.75, elL: -1.75, wristL: 0.3, headPitch: 0.38, headYaw: 0.15 };
      case "look": return lookAround(t + seed);
      case "jump": return jump(t + seed, 1.3);
      case "water": return { ...stand(t), pitch: 0.1, shR: -0.9, elR: -0.35, inR: 0.1, wristR: -0.5 - 0.15 * Math.sin(t * 2), headPitch: 0.35 };
      default: return stand(t, 0.12 * Math.sin(t * 0.21 + seed));
    }
  };
  if (s.kind === "walk") {
    const run = s.vmax > 2.1 ? 1 : 0;
    const ph = (s.dist / strideOf(spec, scale, run)) * TAU;
    const moving = run ? runR(ph) : walkR(ph);
    const k = Math.min(1, s.v / Math.max(0.3, s.vmax));
    pose = lerpRig(stand(t), moving, k);
  } else if (s.kind === "reach") {
    const k = s.k;
    const base = stand(t);
    switch (s.act) {
      case "pay": pose = payTap(t, k); break;
      case "reachLow": pose = lerpRig(base, { ...base, pitch: 0.55, bob: -0.14, hipL: -0.55, hipR: -0.55, kneeL: 0.7, kneeR: 0.7, footL: -0.15, footR: -0.15, shL: -1.1, shR: -1.1, elL: -0.25, elR: -0.25, headPitch: 0.2 }, k); break;
      case "receive": pose = lerpRig(base, { ...base, shR: -0.9, elR: -0.6, inR: 0.25, headPitch: 0.15 }, k); break;
      case "handover": pose = lerpRig(base, { ...base, pitch: 0.1, shR: -1.2, elR: -0.35, inR: 0.2, headPitch: 0.1 }, k); break;
      case "serve": pose = lerpRig(base, { ...base, pitch: 0.18, shR: -1.0, elR: -0.5, shL: -0.6, elL: -1.2, headPitch: 0.3 }, k); break;
      case "scan": pose = lerpRig(base, { ...base, pitch: 0.12, shR: -0.8, elR: -0.9, inR: 0.3, headPitch: 0.4 }, k); break;
      default: pose = lerpRig(base, { ...base, shR: -1.45, elR: -0.3, shOutR: 0.12, pitch: 0.04, headPitch: -0.2 }, k);
    }
  } else if (s.kind === "sit") {
    let seated: Rig;
    switch (s.act) {
      case "read": seated = readSeated(t + seed); break;
      case "talk": seated = seatedLean(t + seed, 0.3); break;
      case "sip": seated = cupArm(benchSit(t), t, sipping(t, seed)); break;
      case "type": seated = deskType(t + seed); break;
      default: seated = benchSit(t);
    }
    pose = s.sitK >= 1 ? seated : lerpRig(stand(t), { ...seated, pitch: (seated.pitch ?? 0) + 0.3 * Math.sin(s.sitK * Math.PI) }, s.sitK);
    y = sitY(spec, s.seat, scale) * s.sitK;
  } else pose = still();
  // what the hands carry
  if (s.hold === "cup" && s.kind !== "sit") pose = cupArm(pose, t, s.kind === "stand" ? sipping(t, seed) : 0);
  if ((s.hold === "bag" || s.hold === "shopbag") && s.kind !== "reach") pose = bagArm(pose);
  if (s.hold === "box") pose = carryR(s.kind === "walk" ? (s.dist / strideOf(spec, scale)) * TAU : null, 1, t);
  if (s.hold === "phone" && s.kind === "walk") pose = phoneArm(pose);
  return { pose, y };
};
/** Seam: idle micro-motion uses raw time, so blend the last 3 s of the loop into the first. */
const rigSeam = (spec: Spec, s: Sample, t: number, seed: number, scale: number) => {
  const a = rigFor(spec, s, t, seed, scale);
  const k = Math.max(0, (t - (LOOP - 3)) / 3);
  if (k <= 0) return a;
  const b = rigFor(spec, s, t - LOOP, seed, scale);
  const q = k * k * (3 - 2 * k);
  return { pose: lerpRig(a.pose, b.pose, q), y: a.y + (b.y - a.y) * q };
};

// ----------------------------------------------------------------------------- PedestrianRig (LOD 1): same joints, fewer pieces
const box = new THREE.BoxGeometry(1, 1, 1);
const MB = ({ s, p, c, shadow = true }: { s: V3; p?: V3; c: string; shadow?: boolean }) => <mesh geometry={box} material={std(c, 0.85)} scale={s} position={p} castShadow={shadow} />;
export const PedestrianRig: React.FC<{ spec: Spec; pose: Rig; position: V3; heading: number; scale?: number; holdR?: React.ReactNode }> = ({ spec, pose: P, position, heading, scale = 1, holdR }) => {
  const b = spec.build, L = b.legs, T = b.torso, W = b.width;
  const tw = 0.5 * W, th = 0.5 * T, td = 0.28 + 0.05 * (b.belly ?? 0);
  const top = spec.top.layer?.color ?? spec.top.color, sleeve = top;
  const skirt = spec.bottom.kind === "skirt", shorts = spec.bottom.kind === "shorts";
  const hs = 0.25 * b.head * 1.3;
  const leg = (side: 1 | -1, hip: number, knee: number, foot: number) => (
    <group position={[0.105 * side * W, -0.04, 0]} rotation={[hip, 0, 0]}>
      <MB s={[0.17 * W, 0.46 * L, 0.18]} p={[0, -0.21 * L, 0]} c={skirt ? spec.skin : spec.bottom.color} />
      <group position={[0, -0.44 * L, 0]} rotation={[knee, 0, 0]}>
        <MB s={[0.15 * W, 0.42 * L, 0.16]} p={[0, -0.19 * L, 0]} c={skirt || shorts ? spec.skin : spec.bottom.color} />
        <group position={[0, -0.4 * L, 0]} rotation={[foot, 0, 0]}><MB s={[0.14, 0.1, 0.28]} p={[0, -0.03, 0.05]} c={spec.shoes.color} /></group>
      </group>
    </group>
  );
  const arm = (side: 1 | -1, sh: number, out: number, el: number, inn = 0, hold?: React.ReactNode) => (
    <group position={[(tw / 2 + 0.05) * side, th * 0.88, 0]} rotation={[sh, -inn * side, out * side]}>
      <MB s={[0.13, 0.31 * T, 0.14]} p={[0, -0.14 * T, 0]} c={sleeve} />
      <group position={[0, -0.29 * T, 0]} rotation={[el, 0, 0]}>
        <MB s={[0.115, 0.27 * T, 0.12]} p={[0, -0.12 * T, 0]} c={spec.top.kind === "tee" && !spec.top.layer ? spec.skin : sleeve} shadow={false} />
        <MB s={[0.095, 0.1, 0.09]} p={[0, -0.3 * T, 0]} c={spec.skin} shadow={false} />
        {hold ? <group position={[0, -0.35 * T, 0.04]}>{hold}</group> : null}
      </group>
    </group>
  );
  return (
    <group position={position} rotation={[0, heading, 0]} scale={scale}>
      <group position={[P.sway, hipHeight(spec) + P.bob, 0]}>
        <MB s={[0.37 * W, 0.2, 0.25]} c={spec.bottom.color} />
        {skirt ? <MB s={[0.44 * W, 0.4, 0.3]} p={[0, -0.18, 0]} c={spec.bottom.color} /> : null}
        {leg(1, P.hipL, P.kneeL, P.footL)}
        {leg(-1, P.hipR, P.kneeR, P.footR)}
        <group position={[0, 0.06, 0]} rotation={[P.pitch, P.twist, P.roll]}>
          <MB s={[tw, th, td]} p={[0, th / 2, 0]} c={top} />
          {spec.top.layer ? <MB s={[tw * 0.36, th * 0.9, 0.02]} p={[0, th * 0.5, td / 2 + 0.006]} c={spec.top.color} shadow={false} /> : null}
          {spec.acc?.bag?.kind === "backpack" ? <MB s={[tw * 0.8, th * 0.75, 0.16]} p={[0, th * 0.5, -td / 2 - 0.08]} c={spec.acc.bag.color} /> : null}
          <group position={[0, th + 0.07, 0]} rotation={[P.headPitch, P.headYaw, 0]}>
            <MB s={[hs * 0.92, hs, hs * 0.95]} p={[0, hs / 2 + 0.02, 0]} c={spec.skin} />
            {spec.hairStyle !== "bald" ? <MB s={[hs * 0.98, hs * (spec.hairStyle === "long" || spec.hairStyle === "bob" ? 0.75 : 0.4), hs * 1.0]} p={[0, hs * (spec.hairStyle === "long" || spec.hairStyle === "bob" ? 0.72 : 0.92), -0.01]} c={spec.hair} shadow={false} /> : null}
            {spec.acc?.cap ? <MB s={[hs * 1.02, hs * 0.25, hs * 1.25]} p={[0, hs * 1.08, 0.03]} c={spec.acc.cap} shadow={false} /> : null}
          </group>
          {arm(1, P.shL, P.shOutL, P.elL, P.inL ?? 0)}
          {arm(-1, P.shR, P.shOutR, P.elR, P.inR ?? 0, holdR)}
        </group>
      </group>
    </group>
  );
};

// ----------------------------------------------------------------------------- props + doors
const PaperBag: React.FC<{ c?: string }> = ({ c = "#D9C3A3" }) => (
  <group position={[0, -0.18, 0]}>
    <mesh geometry={rbox(0.3, 0.34, 0.16, 0.02)} material={std(c, 0.9)} castShadow />
    <mesh geometry={rbox(0.2, 0.08, 0.12, 0.02)} material={std("#7FA27A", 0.8)} position={[0, 0.2, 0]} />
  </group>
);
const holdNode = (h: Hold, seed: number): React.ReactNode => {
  switch (h) {
    case "cup": return <Cup />;
    case "shopbag": return <PaperBag c={seed % 2 ? "#D9C3A3" : "#F4F1EA"} />;
    case "bag": return <group position={[0, -0.16, 0]}><mesh geometry={rbox(0.34, 0.28, 0.1, 0.03)} material={std(seed % 3 ? C.navy : C.terracotta, 0.8)} castShadow /></group>;
    case "phone": return <PhoneMesh lit={1} position={[0, 0.02, 0.03]} rotationY={0} />;
    case "can": return <group position={[0, -0.1, 0.06]}><mesh geometry={cyl(0.08, 0.09, 0.2, 10)} material={std(C.sage, 0.6)} /></group>;
    default: return null;
  }
};
const DoorLeaves: React.FC<{ t: number }> = ({ t }) => (
  <>
    {DOORS.filter((d) => d.leaf).map((d) => {
      const open = DOOR_EVENTS.filter((e) => e.id === d.id).reduce((m, e) => {
        const dt = mod(t - e.t + 1.0, LOOP);
        return Math.max(m, dt < 0.6 ? dt / 0.6 : dt < 2.4 ? 1 : dt < 3.2 ? 1 - (dt - 2.4) / 0.8 : 0);
      }, 0);
      return (
        <group key={d.id} position={[d.x, 0, d.z]} rotation={[0, d.ry, 0]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 1.0, 0, 0.14]} rotation={[0, s * -open * 1.3, 0]}>
              <mesh geometry={rbox(0.98, 2.5, 0.06, 0.02)} material={std(C.woodDark, 0.6)} position={[-s * 0.49, 1.25, 0]} castShadow />
              <mesh geometry={rbox(0.6, 1.6, 0.07, 0.01)} material={std("#9FB0C2", 0.2, 0.3)} position={[-s * 0.49, 1.45, 0]} />
            </group>
          ))}
        </group>
      );
    })}
  </>
);

// ----------------------------------------------------------------------------- CityLevelOfDetail for people + controller
const camP = new THREE.Vector3(...DRONE.pos);
const floorAt = (x: number, z: number) => {
  const pk = SITES.park;
  if (x > pk.x0 && x < pk.x1 && z > pk.z0 && z < pk.z1) return 0.14;
  for (const s of Object.values(SHOPS)) if (Math.abs(x - s.x) < s.w / 2 && z < s.z && z > s.z - s.d) return 0.08;
  return 0;
};
const inView = (x: number, z: number) => z < 66 && z > -150 && x > -150 && x < 170;

export const PedestrianController: React.FC<{ t: number }> = ({ t }) => {
  ensure();
  const all = useMemo(() => ACTORS, []);
  return (
    <group>
      <DoorLeaves t={t} />
      {all.map((a) => {
        let s = sample(a.route, t);
        if (s.kind === "hidden") return null;
        // jogger: constant speed around the loop (no ramps at corners)
        const lp = (a as ActorDef & { loopPath?: { pts: P2[]; L: number } }).loopPath;
        if (lp) {
          const d = mod(t / LOOP, 0.5) * 2 * lp.L;
          let acc = 0, x = lp.pts[0][0], z = lp.pts[0][1], h = 0;
          for (let k = 1; k < lp.pts.length; k++) {
            const [ax, az] = lp.pts[k - 1], [bx, bz] = lp.pts[k], L = Math.hypot(bx - ax, bz - az);
            if (d <= acc + L) { const u = (d - acc) / L; x = ax + (bx - ax) * u; z = az + (bz - az) * u; h = Math.atan2(bx - ax, bz - az); const rem = acc + L - d; if (rem < 1.2 && k < lp.pts.length - 1) { const [cx, cz] = lp.pts[k + 1]; h = lerpAngle(h, Math.atan2(cx - bx, cz - bz), (1.2 - rem) / 2.4); } else if (d - acc < 1.2 && k > 1) { const [px, pz] = lp.pts[k - 2]; h = lerpAngle(Math.atan2(ax - px, az - pz), h, 0.5 + (d - acc) / 2.4); } break; }
            acc += L;
          }
          s = { ...s, x, z, h, kind: "walk", v: (2 * lp.L) / LOOP, vmax: (2 * lp.L) / LOOP, dist: (t / LOOP) * 2 * lp.L };
        }
        let x = s.x, z = s.z, h = s.h;
        let spec = a.spec, scale = a.scale ?? 1;
        let pose: Rig, y: number;
        if (a.child) {
          // the child walks hand in hand on the parent's left; at the playground it runs off to play
          const off = -a.child.side; // to the parent's left
          x += Math.cos(h) * off; z += -Math.sin(h) * off;
          const [p0, p1, spot] = a.child.play!;
          const lt = mod(t - p0, LOOP), dur = mod(p1 - p0, LOOP);
          if (lt < dur) {
            const k = Math.min(1, lt / 1.6, (dur - lt) / 1.6);
            x = x + (spot[0] - x) * k; z = z + (spot[1] - z) * k;
            const playing = k >= 1;
            const r = rigSeam(spec, { ...s, kind: playing ? "stand" : "walk", act: "jump", v: playing ? 0 : 1.2, vmax: 1.2, dist: lt * 1.2 }, t, a.seed, scale);
            pose = r.pose; y = 0;
            h = playing ? lerpAngle(h, Math.PI * 0.75, 1) : Math.atan2(spot[0] - x, spot[1] - z) || h;
          } else {
            const r = rigSeam(spec, s, t, a.seed, scale);
            pose = s.kind === "walk" ? holdHandChild(r.pose, 1) : r.pose; y = r.y;
          }
        } else {
          const r = rigSeam(spec, s, t, a.seed, scale);
          pose = r.pose; y = r.y;
          if (a.key === "parent" && s.kind === "walk") pose = holdHandAdult(pose, 1);
        }
        if (!inView(x, z)) return null;
        const base = a.floor ?? floorAt(x, z);
        const pos: V3 = [x, base + y, z];
        const d = camP.distanceTo(new THREE.Vector3(x, base, z));
        const holdR = holdNode(s.hold, a.seed);
        const chest = s.hold === "box" ? <mesh geometry={rbox(0.46, 0.34, 0.36, 0.02)} material={std("#C9A374", 0.85)} position={[0, -0.05, 0.24]} castShadow /> : undefined;
        if (!a.lite && d < 84) return <Figure key={a.key} spec={spec} pose={pose} position={pos} heading={h} scale={scale} t={t} holdR={s.hold === "box" ? undefined : holdR} chest={chest} />;
        return <PedestrianRig key={a.key} spec={spec} pose={pose} position={pos} heading={h} scale={scale} holdR={s.hold === "box" ? chest : holdR} />;
      })}
    </group>
  );
};
export const CharacterAnimationSystem = { rigFor, rigSeam };
void OAK;
export const DEBUG_ROUTES = () => { ensure(); return ACTORS.filter((a) => !a.key.startsWith("amb")).map((a) => [a.key, +a.route.length.toFixed(1), +a.route.phase.toFixed(1), ...a.route.anchors.map((x) => +x.wait.toFixed(1))]); };
