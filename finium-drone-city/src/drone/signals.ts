/**
 * Signal timing shared by TrafficController (vehicles) and PedestrianController (crossings).
 * 30 s cycle (three cycles per 90 s loop, so signals are seamless). Each intersection has an offset
 * so the lights along Market Street step like a coordinated corridor instead of switching in unison.
 */
import { mod, ROAD_HALF, XN, ZE } from "./core";

export const CYCLE = 30;
export type Lamp = "g" | "y" | "r";
/** Signalised intersections: avenue index i (XN), street index j (ZE). */
export const SIGNALS: { i: number; j: number; x: number; z: number; off: number }[] = [];
for (let j = 0; j <= 3; j++) for (let i = 2; i <= 7; i++) SIGNALS.push({ i, j, x: XN[i], z: ZE[j], off: mod(i * 4.5 + j * 2.5, CYCLE) });
export const signalAt = (x: number, z: number) => SIGNALS.find((s) => Math.abs(s.x - x) < 0.5 && Math.abs(s.z - z) < 0.5);

/** Phase of one intersection. ew = traffic on the east–west street, ns = on the avenue. */
export const phase = (t: number, off: number) => {
  const c = mod(t - off, CYCLE);
  const ew: Lamp = c < 12.5 ? "g" : c < 15 ? "y" : "r";
  const ns: Lamp = c >= 15.5 && c < 27.5 ? "g" : c >= 27.5 && c < 29.5 ? "y" : "r";
  return {
    c, ew, ns,
    /** pedestrians walking east–west (crossing the avenue) */
    walkEW: c >= 0.6 && c < 9.5, flashEW: c >= 9.5 && c < 12.5,
    /** pedestrians walking north–south (crossing the street) */
    walkNS: c >= 16.1 && c < 24.5, flashNS: c >= 24.5 && c < 27.5,
  };
};
/** Next loop-time >= t when an intersection's walk phase begins. */
export const nextWalk = (t: number, off: number, dir: "ew" | "ns") => {
  const start = dir === "ew" ? 0.6 : 16.1;
  const c = mod(t - off, CYCLE);
  return t + mod(start - c, CYCLE);
};

/** Crosswalk rectangles (x0, x1, z0, z1) at an intersection. N/S cross the street at the avenue's... */
export const crosswalk = (x: number, z: number, side: "N" | "S" | "E" | "W") => {
  const o = ROAD_HALF + 1.6, h = 1.3, L = ROAD_HALF + 0.2;
  if (side === "S") return { x0: x - L, x1: x + L, z0: z + o - h, z1: z + o + h };
  if (side === "N") return { x0: x - L, x1: x + L, z0: z - o - h, z1: z - o + h };
  if (side === "E") return { x0: x + o - h, x1: x + o + h, z0: z - L, z1: z + L };
  return { x0: x - o - h, x1: x - o + h, z0: z - L, z1: z + L };
};

/**
 * Scheduled pedestrian crossings that turning vehicles must yield to. PedestrianController walks people
 * across these crosswalks at exactly these times (start inside the walk phase; ~1.3 m/s).
 *  M36S  : Market St × 36th Ave, south crosswalk (peds walk east–west).  walkEW starts t = 25.6, 55.6, 85.6
 *  M12W  : Market St × 12th Ave (x = -12), west crosswalk (peds walk north–south). walkNS starts t = 6.6, 36.6, 66.6
 */
export const PED_CROSS = [
  { id: "M36S", x: XN[5], z: ZE[1], side: "S" as const, dir: 1, t0: 26.2, dur: 7.2 },
  { id: "M36S", x: XN[5], z: ZE[1], side: "S" as const, dir: -1, t0: 57.4, dur: 7.0 },
  { id: "M36S", x: XN[5], z: ZE[1], side: "S" as const, dir: 1, t0: 86.4, dur: 7.4 },
  { id: "M12W", x: XN[4], z: ZE[1], side: "W" as const, dir: -1, t0: 7.0, dur: 7.0 },
  { id: "M12W", x: XN[4], z: ZE[1], side: "W" as const, dir: 1, t0: 37.2, dur: 7.2 },
  { id: "M12W", x: XN[4], z: ZE[1], side: "W" as const, dir: -1, t0: 67.6, dur: 6.8 },
];
export const crossingRect = (id: string) => { const c = PED_CROSS.find((p) => p.id === id)!; return crosswalk(c.x, c.z, c.side); };
export const crossingBusy = (id: string, t: number) => {
  const tt = mod(t, 90);
  return PED_CROSS.some((c) => c.id === id && mod(tt - c.t0 + 0.4, 90) < c.dur + 0.8);
};
