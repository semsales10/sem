/**
 * PedestrianRoute: every character's spec and choreography. Routes are compiled once into periodic timelines
 * (see routes.ts), so sampling any frame is a pure function of loop time.
 *
 * Choreography (absolute loop seconds):
 *   0–10  café: customer pays at the terminal (≈4.4 s), barista makes and hands over a cup (≈8.4 s)
 *  10–20  bus arrives at the stop (≈12 s): riders board, two alight; grocery checkout (≈15 s); zebra crossings
 *  20–30  office workers leave (≈21–25 s); delivery van parks, worker carries a box into the grocery
 *  30–40  cyclists; restaurant terrace payment (≈34 s); cross-street walk phase
 *  40–50  recurring obligation at the residential entrance (finance layer); parent and child cross on the walk phase
 *  50–60  street settles back into the opening state
 */
import { LOOP, mod } from "./core";
import { autoPhase, compile, sample, type Compiled, type P2, type Sample, type Step } from "./routes";
import type { Spec } from "./rig";

const PI = Math.PI, E = PI / 2, W = -PI / 2, N = 0, S = PI;
export type Member = { id: string; sp: Spec; c: Compiled; y?: number; follow?: { id: string; side: number }; place?: string; speed?: number };

let seedN = 1;
const sp = (o: Partial<Spec>): Spec => ({ s: 1, build: 1, top: "jacket", bottom: "trousers", hair: "short", bag: "none", seed: seedN++, ...o });
/** Stationary/periodic route that starts at `start` at loop time 0 and returns to it by the end. */
const loop = (start: P2, steps: Step[], heading = 0, y?: number) => compile([...steps, { walk: start }, { until: 0 - 1e-4 }], { start, phase: 0, heading, endStand: true });
const auto = (start: P2, steps: Step[], speed = 1.3, hidden = false) => autoPhase(steps, { start, speed, startHidden: hidden });

export const CAST: Member[] = [];
const add = (id: string, s: Spec, c: Compiled, extra: Partial<Member> = {}) => CAST.push({ id, sp: s, c, ...extra });

// ------------------------------------------------------------------ café (right, z 0–10.5; street door z 8.4, corner door x 17 z 0)
add("coffee", sp({ top: "coat", hair: "bun", bag: "shoulder", glasses: true }), auto([9.0, -13], [
  { walk: [[9.0, -13], [8.2, -2], [8.3, 6.8], [9.6, 8.4]] }, { door: "cafe" }, { walk: [[11.6, 8.4], [12.9, 6.4], [13.35, 5.45]] },
  { until: 1.4, act: "wait", face: E },
  { reach: 1.8, act: "pay", face: E, event: "coffee" },
  { wait: 6.4, act: "watch", face: E + 0.2 },
  { reach: 0.9, act: "receive", face: E },
  { hold: "cup" },
  { walk: [[13.4, 3.4], [15.4, 1.6], [17.0, 0.7]] }, { door: "cafe:front" }, { walk: [[17.0, -0.8], [16.4, -5], [15.2, -14]] },
], 1.25));
add("barista", sp({ top: "apron", hair: "pony", bottom: "trousers" }), loop([15.5, 5.9], [
  { until: 1.6, act: "look", face: W },
  { reach: 1.4, act: "reach", face: W },
  { walk: [17.0, 7.4] }, { reach: 1.8, act: "stock", face: E }, { hold: "cup" },
  { walk: [15.5, 6.0] }, { until: 9.6, face: W }, { reach: 0.9, act: "handover", face: W }, { hold: "none" },
  { wait: 5, act: "idle", face: W },
  { walk: [16.8, 8.8] }, { wait: 8, act: "stock", face: E },
  { walk: [15.6, 8.0] }, { wait: 9, act: "talk", face: W },
  { walk: [17.0, 7.0] }, { wait: 7, act: "stock", face: E },
  { walk: [15.5, 5.9] },
], W));
add("cafeSit1", sp({ top: "shirt", hair: "curly", build: 1.05 }), loop([11.8, 3.75], [{ sit: 59.9, act: "sip", face: S, still: true }], S));
add("cafeSit2", sp({ top: "dress", bottom: "skirt", hair: "long" }), loop([13.5, 1.05], [{ sit: 59.9, act: "read", face: N, still: true }], N));
// café terrace on the pavement
add("terrace1", sp({ top: "jacket", hair: "short", glasses: true }), loop([9.65, 1.55], [{ sit: 59.9, act: "talk", face: N, still: true }], N));
add("terrace2", sp({ top: "tee", hair: "pony", bottom: "skirt" }), loop([9.65, 2.95], [{ sit: 59.9, act: "sip", face: S, still: true }], S));

// ------------------------------------------------------------------ grocery (right, z 10.5–25.5; door z 12.9; checkout x 12.3–13 z 11.5–14.5)
add("shopper", sp({ top: "hoodie", hair: "short", bag: "backpack", build: 1.08 }), auto([8.0, -13], [
  { walk: [[8.0, -13], [8.2, 11.6], [9.9, 12.9]] }, { door: "grocery" }, { walk: [[10.6, 12.9], [13.0, 15.6]] },
  { reach: 2.2, act: "stock", face: N }, { hold: "basket" },
  { walk: [[11.65, 12.35]] },
  { until: 14.2, act: "wait", face: E },
  { hold: "none" },
  { reach: 1.6, act: "pay", face: E, event: "grocery" },
  { wait: 0.6, act: "idle", face: E },
  { reach: 0.8, act: "receive", face: E }, { hold: "shopbag" },
  { walk: [[11.3, 12.9]] }, { door: "grocery" }, { walk: [[10.4, 12.9], [8.6, 13.6], [6.9, 13.9]] },
  { walk: [[-6.9, 13.9]] },
  { walk: [[-8.6, 11.8], [-10.9, 10.5]] }, { door: "restaurant" }, { hide: 0 },
], 1.35));
add("cashier", sp({ top: "apron", hair: "short", build: 1.1, glasses: true }), loop([13.55, 13.0], [
  { until: 14.2, act: "idle", face: W }, { reach: 1.8, act: "scan", face: W }, { wait: 1.6, act: "talk", face: W },
  { wait: 14, act: "idle", face: W }, { reach: 2.2, act: "scan", face: W }, { wait: 10, act: "look", face: W + 0.4 },
], W));
add("stocker", sp({ top: "vest", hair: "cap" }), loop([16.2, 20.1], [
  { wait: 9, act: "stock", face: N }, { walk: [18.6, 20.1] }, { wait: 9, act: "stock", face: S }, { walk: [17.2, 20.1] }, { wait: 14, act: "stock", face: N }, { walk: [20.5, 20.1] }, { wait: 8, act: "stock", face: S },
], N));

// ------------------------------------------------------------------ bus stop (left pavement, shelter z 22–26; bus front door ≈ (-6.3, 17))
export const BUS = { z: 27, door: [-6.6, 21.8] as P2, arrive: 15.5, open: 16.2, close: 23.6, depart: 24.2 };
add("rider1", sp({ top: "coat", hair: "long", bag: "tote" }), auto([-8.6, -13], [
  { walk: [[-8.6, -13], [-8.3, 22], [-9.45, 25.0]] },
  { sitUntil: 17.4, act: "phone", face: E, seat: 0.45 },
  { walk: [[-7.6, 23.6], BUS.door] }, { mark: "board" }, { hide: 0 },
], 1.25));
add("rider2", sp({ top: "jacket", hair: "cap", bag: "backpack" }), auto([-10.9, 20.5], [
  { door: "flats" }, { walk: [[-9.6, 20.6], [-8.1, 26.8]] },
  { until: 17.6, act: "look", face: N + 0.3 },
  { walk: [[-7.4, 24.0], BUS.door] }, { mark: "board" }, { hide: 0 },
], 1.2, true));
add("alight1", sp({ top: "shirt", hair: "bald", build: 1.15 }), compile([
  { hide: 0 }, { until: 16.6 }, { door: "bus" }, { walk: [[-8.4, 21.2], [-10.9, 20.5]] }, { door: "flats" }, { hide: 0 },
], { start: [-6.4, 21.6], startHidden: true, speed: 1.3, phase: 0 }));
add("alight2", sp({ top: "dress", bottom: "skirt", hair: "bun", bag: "shoulder" }), compile([
  { hide: 0 }, { until: 17.6 }, { door: "bus" }, { walk: [[-7.6, 20.0], [-8.0, 8], [-8.2, -14]] }, { hide: 0 },
], { start: [-6.4, 21.6], startHidden: true, speed: 1.35, phase: 0 }));

// ------------------------------------------------------------------ office workers leave (left office door z 34.5)
const officeOut = (id: string, s: Spec, t: number, path: Step[]) => add(id, s, compile([{ hide: 0 }, { until: t }, { door: "office" }, ...path], { start: [-10.9, 34.5], startHidden: true, speed: 1.45, phase: 0 }));
officeOut("office1", sp({ top: "jacket", hair: "short", bag: "briefcase" }), 20.8, [{ walk: [[-9.4, 34.0], [-9.4, 10], [-9.6, -12]] }, { hide: 0 }]);
officeOut("office2", sp({ top: "coat", hair: "long", bottom: "skirt", bag: "shoulder" }), 21.4, [{ walk: [[-8.5, 33.6], [-8.4, 10], [-8.5, -12]] }, { hide: 0 }]);
officeOut("office3", sp({ top: "shirt", hair: "curly", glasses: true }), 23.0, [{ walk: [[-9.2, 36], [-8.7, 45.4]] }, { cross: [-8.7, 54.8], dir: "z" }, { walk: [[-14.5, 56.0], [-24, 56.2]] }, { hide: 0 }]);
officeOut("office4", sp({ top: "jacket", hair: "pony", bottom: "trousers", bag: "tote" }), 24.6, [{ walk: [[-9.2, 37], [-9.6, 44.0], [-16, 44.2], [-24, 44.2]] }, { hide: 0 }]);

// ------------------------------------------------------------------ delivery (van in the right bay, rear ≈ z 16.2)
add("courier", sp({ top: "vest", hair: "cap", build: 1.12 }), compile([
  { hide: 0 }, { until: 21.4 }, { door: "van" }, { hold: "box" },
  { walk: [[6.8, 15.6], [9.2, 13.4], [10.8, 12.9]] }, { door: "grocery" }, { hide: 3.8 }, { door: "grocery" }, { hold: "none" },
  { walk: [[9.2, 13.6], [6.8, 15.6], [5.0, 16.0]] }, { door: "van" }, { hide: 0 },
], { start: [5.0, 16.0], startHidden: true, speed: 1.3, phase: 0 }));

// ------------------------------------------------------------------ parent and child cross on the walk phase, go home to the flats
add("parent", sp({ top: "jacket", hair: "long", bottom: "trousers", bag: "tote" }), auto([15, 44.2], [
  { walk: [[15, 44.2], [8.9, 43.9]] },
  { until: 48.0, act: "lead", face: W },
  { walk: [[-8.9, 43.8], [-9.0, 30], [-9.4, 21.4], [-10.9, 20.5]] }, { door: "flats" }, { hide: 0 },
], 1.0), { speed: 1.0 });
CAST[CAST.length - 1].c.segs.forEach((g) => { if (g.kind === "walk" || g.kind === "stand") g.act = "lead"; });
add("child", sp({ child: true, s: 0.64, top: "tee", hair: "pony", bottom: "shorts", bag: "backpack" }), CAST[CAST.length - 1].c, { follow: { id: "parent", side: -0.5 } });

// ------------------------------------------------------------------ restaurant terrace (left pavement x -9.5, tables z 4.0 / 7.0; door z 10.5)
add("diner1", sp({ top: "shirt", hair: "short", glasses: true }), loop([-9.5, 3.35], [
  { sit: 33.9, act: "eat", face: N, still: true }, { sit: 0.6, act: "pay", face: N, still: true }, { mark: "restaurant" }, { sit: 1.2, act: "pay", face: N, still: true }, { sit: 24.2, act: "talk", face: N, still: true },
], N));
add("diner2", sp({ top: "dress", bottom: "skirt", hair: "long" }), loop([-9.5, 4.65], [{ sit: 59.9, act: "talk", face: S, still: true }], S));
add("diner3", sp({ top: "coat", hair: "bun" }), loop([-9.5, 7.65], [{ sit: 59.9, act: "sip", face: S, still: true }], S));
add("waiter", sp({ top: "vest", hair: "short", bottom: "trousers" }), loop([-13.4, 9.2], [
  { wait: 8, act: "idle", face: W }, { walk: [-16.5, 6.0] }, { wait: 5, act: "serve", face: W }, { walk: [-13.4, 9.2] },
  { until: 22.6, act: "idle", face: W },
  { hold: "phone" }, { walk: [[-11.6, 10.5]] }, { door: "restaurant" }, { walk: [[-10.0, 10.4], [-8.5, 6.0], [-8.55, 4.0]] },
  { until: 33.2, face: W }, { reach: 1.6, act: "handover", face: W }, { wait: 1.6, act: "talk", face: W }, { hold: "none" },
  { walk: [[-8.6, 9.6], [-9.9, 10.5]] }, { door: "restaurant" }, { walk: [[-12.0, 10.4], [-13.4, 9.2]] },
  { hold: "tray" }, { walk: [-15.0, 6.5] }, { reach: 1.4, act: "serve", face: W }, { hold: "none" },
], W));
add("diner4", sp({ top: "jacket", hair: "curly" }), loop([-9.5, 6.35], [{ sit: 59.8, act: "idle", face: N, still: true }], N));

// ------------------------------------------------------------------ ambient street life
add("bench", sp({ top: "coat", hair: "bald", build: 1.1, glasses: true }), loop([9.75, 37.5], [{ sit: 59.9, act: "read", face: W, still: true }], W));
add("talkA", sp({ top: "jacket", hair: "short" }), loop([-9.4, 39.4], [{ wait: 59.9, act: "talk", face: N + 0.5 }], N + 0.5));
add("talkB", sp({ top: "coat", hair: "bun", bottom: "skirt", bag: "shoulder" }), loop([-8.7, 40.4], [{ wait: 59.9, act: "phone", face: S + 0.6 }], S + 0.6));
add("farCross", sp({ top: "hoodie", hair: "short" }), auto([-15, 55.9], [
  { walk: [[-15, 55.9], [-8.4, 56.2]] }, { until: 18.2, act: "phone", face: E },
  { walk: [[8.4, 56.2], [8.7, 62], [8.8, 92]] }, { hide: 0 },
], 1.3));
add("sunshade", sp({ top: "dress", bottom: "skirt", hair: "long" }), compile([
  { walk: [[14.5, 44.0], [9.6, 43.6], [9.6, 30], [8.0, 18], [8.0, -1], [8.4, -14]] }, { hide: 0 },
], { start: [14.5, 44.0], phase: 36, speed: 1.2 }));
CAST[CAST.length - 1].c.segs.forEach((g) => { g.hold = "umbrella"; });
add("jogA", sp({ top: "tee", bottom: "shorts", hair: "cap" }), compile([
  { walk: [[-8.0, -14], [-7.6, 30], [-8.6, 44.0], [-16, 44.2]] }, { hide: 0 },
], { start: [-8.0, -14], phase: 3, speed: 1.9 }));
add("crossZ", sp({ top: "jacket", hair: "pony", bag: "backpack" }), auto([14, 44], [
  { walk: [[14, 44.0], [8.6, 45.3]] }, { until: 0.8, act: "wait", face: N }, { walk: [[8.6, 54.8], [8.8, 70], [8.9, 108]] }, { hide: 0 },
], 1.3));
// far pavements
const far = (id: string, s: Spec, a: P2[], phase: number, speed = 1.45) => add(id, s, compile([{ walk: a }, { hide: 0 }], { start: a[0], phase, speed }));
far("far1", sp({ top: "coat", hair: "short" }), [[-14, 56.5], [-8.8, 57.5], [-8.9, 120], [-14, 136]], 10);
far("far2", sp({ top: "dress", bottom: "skirt", hair: "long" }), [[-14, 136], [-9.4, 130], [-9.2, 62], [-14, 56.6]], 25);
far("far3", sp({ top: "jacket", hair: "cap", bag: "backpack" }), [[14, 136], [9.0, 130], [9.0, 62], [14, 56.8]], 2);
far("far4", sp({ top: "shirt", hair: "bun", bag: "tote" }), [[14, 56.6], [9.6, 58], [9.5, 122], [14, 136]], 38);
far("far5", sp({ top: "hoodie", hair: "short" }), [[-14, 136.6], [-8.6, 140], [-8.6, 178], [-14, 186]], 14);
far("far6", sp({ top: "coat", hair: "long" }), [[14, 186], [9.2, 180], [9.1, 142], [14, 138]], 44);

// ------------------------------------------------------------------ interiors seen through windows
const desk = (id: string, x: number, z: number, y: number, s: Spec, act: "type" | "phone" | "talk" = "type") => add(id, s, loop([x, z], [{ sit: 59.9, act, face: W, still: true }], W), { y });
desk("desk1", -12.4, 28.9, 5.0, sp({ top: "shirt", hair: "short" }));
desk("desk2", -12.4, 35.3, 5.0, sp({ top: "jacket", hair: "long" }), "phone");
desk("desk3", -12.4, 32.1, 8.6, sp({ top: "shirt", hair: "bun", glasses: true }));
desk("desk4", -12.4, 38.5, 8.6, sp({ top: "vest", hair: "curly" }));
desk("desk5", -12.4, 28.9, 12.2, sp({ top: "jacket", hair: "pony" }), "talk");

export const byName = (id: string) => CAST.find((m) => m.id === id)!;
export type CastSample = Sample & { y: number };
/** Sample a member at loop time t, applying followers (a child holding a parent's hand). */
export const sampleMember = (m: Member, t: number): CastSample => {
  const s = sample(m.c, t);
  if (m.follow) {
    const h = s.h, side = m.follow.side;
    return { ...s, x: s.x + Math.cos(h) * side, z: s.z - Math.sin(h) * side, act: "led", y: m.y ?? 0 };
  }
  return { ...s, y: m.y ?? 0 };
};
/** All loop-time events (payments, boardings) by id. */
export const eventTime = (id: string) => { for (const m of CAST) for (const e of m.c.events) if (e.id === id) return e.t; return 0; };
export const eventTimes = (id: string) => { const r: number[] = []; for (const m of CAST) for (const e of m.c.events) if (e.id === id) r.push(e.t); return r; };
export const DOOR_EVENTS = CAST.flatMap((m) => m.c.doors);
export const LOOP_S = LOOP; void mod;
