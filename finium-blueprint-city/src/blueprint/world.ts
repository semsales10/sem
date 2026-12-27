/** City layout: building specifications for both sides of the avenue, sites used by people, traffic and finance. */
import { CROSS, CROSS2, FACADE, FAR_START, NEAR_END } from "./core";

export type Ground = "cafe" | "grocery" | "restaurant" | "retail" | "lobby" | "resEntry" | "bank" | "plain" | "service";
export type Style = "classic" | "balcony" | "brick" | "office" | "modern";
export type BSpec = {
  id: string; side: 1 | -1; z0: number; z1: number; depth: number; floors: number; style: Style; ground: Ground;
  fh?: number; gfh?: number; seed: number; xo?: number; back?: boolean; corner?: number; roof?: ("tank" | "pergola" | "ac" | "antenna" | "garden")[]; door?: number; openWins?: number;
};
const B = (o: Omit<BSpec, "depth"> & { depth?: number }): BSpec => ({ depth: 28, ...o });

export const BUILDINGS: BSpec[] = [
  // ------------------------------------------------ right side, near block
  B({ id: "cafe", side: 1, z0: 0, z1: 10.5, floors: 2, style: "classic", ground: "cafe", seed: 7, door: 8.4, roof: ["pergola", "tank"], openWins: 2, corner: 6.5 }),
  B({ id: "grocery", side: 1, z0: 10.5, z1: 25.5, floors: 3, style: "balcony", ground: "grocery", seed: 11, door: 2.4, roof: ["pergola", "ac"], openWins: 1 }),
  B({ id: "home", side: 1, z0: 25.5, z1: 33, floors: 5, style: "brick", ground: "resEntry", seed: 5, door: 3.75, roof: ["garden"], openWins: 2 }),
  B({ id: "R4", side: 1, z0: 33, z1: NEAR_END, floors: 6, style: "modern", ground: "retail", seed: 13, door: 4.6, roof: ["garden", "ac"] }),
  // ------------------------------------------------ left side, near block
  B({ id: "restaurant", side: -1, z0: 0, z1: 14, floors: 2, style: "classic", ground: "restaurant", seed: 17, door: 10.5, roof: ["garden", "ac"], openWins: 2, corner: 5.2 }),
  B({ id: "flats", side: -1, z0: 14, z1: 27, floors: 6, style: "balcony", ground: "resEntry", seed: 19, door: 6.5, roof: ["pergola"], openWins: 2 }),
  B({ id: "office", side: -1, z0: 27, z1: NEAR_END, floors: 12, fh: 3.6, gfh: 5, style: "office", ground: "lobby", seed: 23, door: 7.5, roof: ["antenna", "ac"] }),
  // ------------------------------------------------ far block (beyond the cross street)
  B({ id: "R5", side: 1, z0: FAR_START, z1: 72, floors: 6, style: "classic", ground: "restaurant", seed: 29, door: 6 }),
  B({ id: "R6", side: 1, z0: 72, z1: 94, floors: 10, fh: 3.5, style: "office", ground: "lobby", seed: 31, door: 11 }),
  B({ id: "R7", side: 1, z0: 94, z1: 112, floors: 7, style: "balcony", ground: "retail", seed: 37, door: 4 }),
  B({ id: "R8", side: 1, z0: 112, z1: CROSS2 - 8, floors: 5, style: "brick", ground: "plain", seed: 41, door: 6 }),
  B({ id: "L4", side: -1, z0: FAR_START, z1: 76, floors: 5, style: "brick", ground: "retail", seed: 43, door: 9 }),
  B({ id: "L5", side: -1, z0: 76, z1: 100, floors: 8, style: "balcony", ground: "plain", seed: 47, door: 6 }),
  B({ id: "service", side: -1, z0: 100, z1: 116, floors: 6, style: "classic", ground: "service", seed: 53, door: 8 }),
  B({ id: "L7", side: -1, z0: 116, z1: CROSS2 - 8, floors: 9, style: "modern", ground: "plain", seed: 59, door: 6 }),
];
// distant blocks up to the plaza, with a third cross street
export const CROSS3 = 187, PLAZA0 = 236, PLAZA1 = 300;
{
  let s = 101;
  for (const side of [1, -1] as const) {
    for (const [a, b] of [[CROSS2 + 8, CROSS3 - 7], [CROSS3 + 7, PLAZA0]] as [number, number][]) {
      let z = a;
      while (z < b - 5) {
        const len = Math.min(b - z, 11 + ((s * 7) % 12));
        const styles: Style[] = ["classic", "balcony", "brick", "office", "modern"];
        BUILDINGS.push(B({ id: `D${s}`, side, z0: z, z1: z + len, floors: 2 + ((s * 5) % 8), style: styles[s % 5], ground: "plain", seed: s }));
        z += len; s += 3;
      }
    }
  }
}
// back rows: buildings behind the street frontage, seen over the roofs of the front row
{
  let s = 211;
  const blocks: [number, number][] = [[0, 42], [58, 130], [146, 180], [194, 236]];
  for (const side of [1, -1] as const) for (const [a, b] of blocks) {
    let z = a;
    while (z < b - 6) {
      const len = Math.min(b - z, 12 + ((s * 11) % 14));
      const styles: Style[] = ["classic", "balcony", "brick", "office", "modern"];
      const tall = s % 6 === 0 && a > 100;
      BUILDINGS.push(B({ id: `K${s}`, side, z0: z, z1: z + len, floors: tall ? 11 + (s % 7) : 2 + ((s * 3) % 5), style: styles[(s * 3) % 5], ground: "plain", seed: s, xo: 28 + (s % 3) * 2, depth: 22, back: true }));
      z += len; s += 5;
    }
  }
}
export const byId = (id: string) => BUILDINGS.find((b) => b.id === id)!;
export const gfH = (b: BSpec) => b.gfh ?? 4.4;
export const flH = (b: BSpec) => b.fh ?? 3.2;
export const heightOf = (b: BSpec) => gfH(b) + b.floors * flH(b);
/** Facade x of a building side. */
export const fx = (side: 1 | -1) => side * FACADE;
/** World point on the pavement in front of a building at facade-distance u from z0, `off` metres from the facade. */
export const front = (id: string, u: number, off = 1.0): [number, number] => { const b = byId(id); return [b.side * (FACADE - off), b.z0 + u]; };
/** World point inside a building: `inside` metres behind the facade. */
export const inside = (id: string, u: number, d: number): [number, number] => { const b = byId(id); return [b.side * (FACADE + d), b.z0 + u]; };
export const CROSS_Z = CROSS;
