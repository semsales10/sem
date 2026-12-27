/** Street, Sidewalk, PedestrianCrossing: the ground plane drafted as kerbs, lane markings, paving joints and crossings. */
import type { Cam } from "./camera";
import { BAY, CROSS, CROSS2, CROSS_ROAD, FACADE, ROAD, type V3 } from "./core";
import { CROSS3, PLAZA0, PLAZA1 } from "./world";
import { Pen, type Layer } from "./pen";

const ZMIN = -20, ZMAX = PLAZA0;
export const NEAR_GAP: [number, number] = [-16, 0];
const GAPS: [number, number][] = [NEAR_GAP, [CROSS - CROSS_ROAD - 4, CROSS + CROSS_ROAD + 4], [CROSS2 - 8, CROSS2 + 8], [CROSS3 - 7, CROSS3 + 7]];
const inGap = (z: number) => GAPS.some(([a, b]) => z > a && z < b);
/** Segments of [a, b] outside the cross-street gaps (pad extends each gap). */
const runs = (a: number, b: number, pad = 0): [number, number][] => {
  const out: [number, number][] = [];
  let s = a;
  for (const [g0, g1] of GAPS) { if (g1 + pad < a || g0 - pad > b) continue; if (g0 - pad > s) out.push([s, g0 - pad]); s = Math.max(s, g1 + pad); }
  if (s < b) out.push([s, b]);
  return out;
};

export const ZEBRA = { z0: 12.2, z1: 15.6 };           // mid-block crossing in the foreground
export const XWALK_NEAR = { z0: CROSS - CROSS_ROAD - 3.6, z1: CROSS - CROSS_ROAD - 0.8 }; // signalised, crosses the avenue
export const XWALK_FAR = { z0: CROSS + CROSS_ROAD + 0.8, z1: CROSS + CROSS_ROAD + 3.6 };
export const STOP_AWAY = XWALK_NEAR.z0 - 1.2;  // stop line for traffic moving away (+z)
export const STOP_TOWARD = XWALK_FAR.z1 + 1.2; // stop line for traffic moving toward the camera (-z)

export const drawGround = (cam: Cam): Layer[] => {
  const pen = new Pen(cam);
  const L = (a: V3, b: V3, c: "main" | "feat" | "win" | "fine" | "guide" = "feat") => pen.seg(a, b, c);
  // ---------- avenue kerbs (face + top edge) and building lines
  for (const s of [1, -1]) {
    for (const [a, b] of runs(ZMIN, ZMAX, 0)) {
      L([s * ROAD, 0, a], [s * ROAD, 0, b], "feat");
      L([s * (ROAD + 0.0), 0.15, a], [s * (ROAD + 0.0), 0.15, b], "fine");
      L([s * (ROAD + 0.3), 0.15, a], [s * (ROAD + 0.3), 0.15, b], "guide");
      L([s * FACADE, 0.15, a], [s * FACADE, 0.15, b], "fine");
    }
    // paving joints across the sidewalk, longitudinal joint, tree pits
    for (const [a, b] of runs(ZMIN, 420, 0)) {
      L([s * 8.4, 0.15, a], [s * 8.4, 0.15, b], "guide");
      for (let z = a + 1.8; z < b; z += 1.8) if (!inGap(z)) L([s * (ROAD + 0.3), 0.15, z], [s * FACADE, 0.15, z], "guide");
    }
    // kerb returns into the cross streets
    for (const [g0, g1] of GAPS) {
      for (const z of [g0, g1]) {
        L([s * ROAD, 0, z], [s * 260, 0, z], "feat");
        L([s * ROAD, 0.15, z + (z === g0 ? -0.3 : 0.3)], [s * 260, 0.15, z + (z === g0 ? -0.3 : 0.3)], "guide");
      }
      const zr0 = (g0 + g1) / 2 - (g1 - g0) / 2 + 4, zr1 = (g0 + g1) / 2 + (g1 - g0) / 2 - 4;
      for (const z of [zr0, zr1]) L([s * ROAD, 0, z], [s * 260, 0, z], "feat"); // kerb lines of the cross street carriageway
      L([s * ROAD, 0, (zr0 + zr1) / 2], [s * 260, 0, (zr0 + zr1) / 2], "guide");
    }
  }
  // ---------- lane markings
  for (const [a, b] of runs(ZMIN, ZMAX, 0.5)) for (let z = a; z < b - 3; z += 9) L([0, 0, z], [0, 0, Math.min(b, z + 3.5)], "win");
  for (const s of [1, -1]) {
    for (const [a, b] of runs(ZMIN, ZMAX, 0.5)) {
      L([s * 2.6, 0, a], [s * 2.6, 0, b], "fine"); // cycle lane line
      L([s * (BAY - 1.5), 0, a], [s * (BAY - 1.5), 0, b], "guide"); // bay line
      for (let z = a + 3; z < b; z += 6.2) L([s * (BAY - 1.5), 0, z], [s * ROAD, 0, z], "guide");
    }
    // cycle symbols (simple wheel pair) every 40 m
    for (let z = 4; z < 240; z += 40) { if (inGap(z)) continue; const x = s * 3.35; L([x - 0.25, 0, z], [x + 0.25, 0, z + 0.6], "guide"); L([x - 0.25, 0, z + 1.2], [x + 0.25, 0, z + 0.6], "guide"); }
  }
  // ---------- crossings: outlined stripes with fine hatch
  const stripes = (z0: number, z1: number, x0: number, x1: number, alongX: boolean) => {
    if (alongX) {
      for (let x = x0 + 0.25; x < x1 - 0.4; x += 1.0) {
        const r: V3[] = [[x, 0, z0], [x + 0.55, 0, z0], [x + 0.55, 0, z1], [x, 0, z1]];
        pen.poly(r, "win", true);
        for (let z = z0 + 0.5; z < z1; z += 0.5) L([x, 0, z], [x + 0.55, 0, z - 0.25], "guide");
      }
    } else {
      for (let z = z0 + 0.25; z < z1 - 0.4; z += 1.0) pen.poly([[x0, 0, z], [x1, 0, z], [x1, 0, z + 0.55], [x0, 0, z + 0.55]], "win", true);
    }
  };
  stripes(ZEBRA.z0, ZEBRA.z1, -ROAD, ROAD, true);
  stripes(XWALK_NEAR.z0, XWALK_NEAR.z1, -ROAD, ROAD, true);
  stripes(XWALK_FAR.z0, XWALK_FAR.z1, -ROAD, ROAD, true);
  for (const s of [1, -1]) stripes(CROSS - CROSS_ROAD, CROSS + CROSS_ROAD, s * 7.2, s * 10.0, false);
  for (const s of [1, -1]) stripes(NEAR_GAP[0] + 4, NEAR_GAP[1] - 4, s * 7.2, s * 10.0, false);
  stripes(NEAR_GAP[1] - 3.4, NEAR_GAP[1] - 0.6, -ROAD, ROAD, true); // avenue crossing at the near corner
  for (let x = -40; x < 40; x += 7) if (Math.abs(x) > 6.5) L([x, 0, (NEAR_GAP[0] + NEAR_GAP[1]) / 2], [x + 3.2, 0, (NEAR_GAP[0] + NEAR_GAP[1]) / 2], "win");
  L([0.1, 0, NEAR_GAP[0] + 2.6], [ROAD - 0.1, 0, NEAR_GAP[0] + 2.6], "feat");
  // zebra beacons' kerb build-outs and give-way triangles
  for (const s of [1, -1]) for (const z of [ZEBRA.z0 - 1.5, ZEBRA.z1 + 1.5]) for (let x = 0.4; x < ROAD - 0.3; x += 0.9) pen.poly([[s * x, 0, z], [s * (x + 0.5), 0, z], [s * (x + 0.25), 0, z + (z < ZEBRA.z0 ? -0.6 : 0.6)]], "guide", true);
  // stop lines
  L([0.1, 0, STOP_AWAY], [ROAD - 0.1, 0, STOP_AWAY], "feat");
  L([-ROAD + 0.1, 0, STOP_TOWARD], [-0.1, 0, STOP_TOWARD], "feat");
  for (const s of [1, -1]) L([s * (ROAD + 4.8), 0, CROSS - s * 0.1], [s * (ROAD + 4.8), 0, CROSS - s * CROSS_ROAD], "feat");
  // manholes and drains
  for (const [x, z] of [[0.9, 8], [-1.2, 27], [1.4, 66], [-0.6, 98]] as [number, number][]) {
    const pts: V3[] = Array.from({ length: 16 }, (_, i) => [x + 0.35 * Math.cos((i / 16) * Math.PI * 2), 0, z + 0.35 * Math.sin((i / 16) * Math.PI * 2)]);
    pen.poly(pts, "fine", true);
  }
  for (const s of [1, -1]) for (let z = 3; z < 130; z += 22) { if (inGap(z)) continue; pen.poly([[s * (ROAD - 0.15), 0, z], [s * (ROAD - 0.6), 0, z], [s * (ROAD - 0.6), 0, z + 0.9], [s * (ROAD - 0.15), 0, z + 0.9]], "guide", true); }
  // plaza: edge, radial paving, monument basin
  L([-120, 0.15, PLAZA0], [120, 0.15, PLAZA0], "feat");
  for (let x = -60; x <= 60; x += 6) L([x, 0.15, PLAZA0], [x, 0.15, PLAZA1 - 6], "guide");
  for (let z = PLAZA0 + 6; z < PLAZA1 - 4; z += 6) L([-60, 0.15, z], [60, 0.15, z], "guide");
  const ring = (r: number, y: number, c: "feat" | "fine" | "guide") => pen.poly(Array.from({ length: 40 }, (_, i) => [r * Math.cos((i / 40) * Math.PI * 2), y, 266 + r * Math.sin((i / 40) * Math.PI * 2)] as V3), c, true);
  ring(16, 0.15, "fine"); ring(9, 0.6, "feat"); ring(8.4, 0.6, "fine");
  return pen.out();
};
