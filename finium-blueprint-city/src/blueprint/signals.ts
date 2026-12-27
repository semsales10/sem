/**
 * Signal timing for the one signalised junction (avenue × cross street at z = CROSS). 30 s cycle, two per loop.
 * av = avenue traffic, cr = cross-street traffic. walkX = pedestrians crossing the avenue (moving along x),
 * walkZ = pedestrians crossing the cross street (moving along z, parallel to avenue traffic).
 */
import { mod } from "./core";
export const CYCLE = 30;
export type Lamp = "g" | "y" | "r";
export const phase = (t: number) => {
  const c = mod(t, CYCLE);
  const av: Lamp = c < 14 ? "g" : c < 16.5 ? "y" : "r";
  const cr: Lamp = c >= 17.5 && c < 27 ? "g" : c >= 27 && c < 29 ? "y" : "r";
  return { c, av, cr, walkX: c >= 17.8 && c < 24, flashX: c >= 24 && c < 27, walkZ: c >= 0.4 && c < 9.5, flashZ: c >= 9.5 && c < 13.5 };
};
/** Next loop time >= t when the given walk phase begins. */
export const nextWalk = (t: number, dir: "x" | "z") => t + mod((dir === "x" ? 17.8 : 0.4) - mod(t, CYCLE), CYCLE);
export const walkWindow = (dir: "x" | "z") => (dir === "x" ? [17.8, 24] : [0.4, 9.5]);
