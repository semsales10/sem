import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** Shared, cached geometries. Softened edges are what separate "cinematic low-poly" from raw voxels. */
const cache = new Map<string, THREE.BufferGeometry>();
const memo = (key: string, make: () => THREE.BufferGeometry) => {
  let g = cache.get(key);
  if (!g) {
    g = make();
    cache.set(key, g);
  }
  return g;
};
/** Quantise to 1 mm so continuously animated sizes cannot grow the cache without bound. */
const q = (x: number) => Math.round(x * 1000) / 1000;
/** Rounded box, w×h×d, radius r. Origin at center. */
export const rbox = (w0: number, h0: number, d0: number, r0 = 0.04, seg = 2) => {
  const w = Math.max(0.001, q(w0));
  const h = Math.max(0.001, q(h0));
  const d = Math.max(0.001, q(d0));
  const r = q(r0);
  return memo(`rbox:${w}:${h}:${d}:${r}:${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2)));
};
/** Unit box whose origin is at the bottom center: scale y = height. */
export const unitBoxBase = () =>
  memo("box:base", () => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);
    return g;
  });
export const unitRBoxBase = (r = 0.03) =>
  memo(`rbox:base:${r}`, () => {
    const g = new RoundedBoxGeometry(1, 1, 1, 2, r);
    g.translate(0, 0.5, 0);
    return g;
  });
/** Faceted low-poly blob (trees, rocks, clouds). */
export const facet = (detail = 0, seed = 1) =>
  memo(`facet:${detail}:${seed}`, () => {
    const g = new THREE.IcosahedronGeometry(1, detail);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // displacement from position (not index) so shared corners move together: no cracks
      const k = 1 + 0.12 * Math.sin(seed * 3.7 + p.getX(i) * 7.1 + p.getY(i) * 3.3 + p.getZ(i) * 5.7);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g.index ? g.toNonIndexed() : g;
  });
export const cyl = (rt0: number, rb0: number, h0: number, seg = 8) => {
  const rt = q(rt0);
  const rb = q(rb0);
  const h = q(h0);
  return memo(`cyl:${rt}:${rb}:${h}:${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg));
};
