/**
 * FixedDroneCamera's 2D cousin: a stationary architectural perspective camera.
 * Shift-lens model (verticals stay vertical, as in a drafted perspective), yawed so the avenue has two
 * vanishing points. Every object in the city is placed in world metres and projected through this one camera.
 */
import type { V3 } from "./core";

export type Cam = { id: string; W: number; H: number; pos: V3; yaw: number; f: number; hy: number; cx: number };
export const CAM_WIDE: Cam = { id: "wide", W: 1920, H: 1080, pos: [-1.2, 12.5, -38], yaw: 0.06, f: 1900, hy: 370, cx: 960 };
export const CAM_TALL: Cam = { id: "tall", W: 1080, H: 1920, pos: [-0.8, 10.5, -27], yaw: 0.05, f: 1300, hy: 1010, cx: 540 };

export const NEAR = 0.6;
/** Camera-space coordinates: X right, Y up (relative to eye height), Z depth. */
export const toCam = (c: Cam, p: V3): V3 => {
  const dx = p[0] - c.pos[0], dz = p[2] - c.pos[2];
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw);
  return [dx * k - dz * s, p[1] - c.pos[1], dx * s + dz * k];
};
export const fromCamXZ = (c: Cam, X: number, Z: number): [number, number] => {
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw);
  return [c.pos[0] + X * k + Z * s, c.pos[2] - X * s + Z * k];
};
/** Screen position of a camera-space point. */
export const scr = (c: Cam, q: V3): [number, number] => [c.cx + (c.f * q[0]) / q[2], c.hy - (c.f * q[1]) / q[2]];
export const project = (c: Cam, p: V3): [number, number, number] => { const q = toCam(c, p); return [...scr(c, q), q[2]] as [number, number, number]; };
export const depth = (c: Cam, p: V3) => toCam(c, p)[2];
/** Pixels per metre at a world point. */
export const ppm = (c: Cam, p: V3) => c.f / Math.max(NEAR, depth(c, p));
export const visibleFrom = (c: Cam, p: V3, n: V3) => (c.pos[0] - p[0]) * n[0] + (c.pos[1] - p[1]) * n[1] + (c.pos[2] - p[2]) * n[2] > 0;

/** Clip a camera-space segment to the near plane. */
export const clipSeg = (a: V3, b: V3): [V3, V3] | null => {
  if (a[2] < NEAR && b[2] < NEAR) return null;
  if (a[2] >= NEAR && b[2] >= NEAR) return [a, b];
  const t = (NEAR - a[2]) / (b[2] - a[2]);
  const m: V3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR];
  return a[2] < NEAR ? [m, b] : [a, m];
};
/** Clip a camera-space polygon to the near plane (Sutherland–Hodgman). */
export const clipPoly = (pts: V3[]): V3[] => {
  const out: V3[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ain = a[2] >= NEAR, bin = b[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) { const t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
  }
  return out;
};
