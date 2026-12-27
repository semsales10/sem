import * as THREE from "three";

export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** A keyframe track sampled with centripetal Catmull-Rom between keys and eased time between them. */
export type Key<T> = { t: number; v: T };
const cr = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
export const track3 = (keys: Key<V3>[], t: number): V3 => {
  if (t <= keys[0].t) return keys[0].v;
  const last = keys[keys.length - 1];
  if (t >= last.t) return last.v;
  let i = 0;
  while (keys[i + 1].t < t) i++;
  const k0 = keys[Math.max(0, i - 1)].v;
  const k1 = keys[i].v;
  const k2 = keys[i + 1].v;
  const k3 = keys[Math.min(keys.length - 1, i + 2)].v;
  const u = (t - keys[i].t) / (keys[i + 1].t - keys[i].t);
  return [0, 1, 2].map((j) => cr(k0[j], k1[j], k2[j], k3[j], u)) as V3;
};
export const track1 = (keys: Key<number>[], t: number): number => track3(keys.map((k) => ({ t: k.t, v: [k.v, 0, 0] as V3 })), t)[0];

/** Matrix scratch helpers for instanced meshes. */
const _o = new THREE.Object3D();
export const composeMatrix = (pos: V3, rotY = 0, scale: V3 = [1, 1, 1], rotX = 0, rotZ = 0) => {
  _o.position.set(pos[0], pos[1], pos[2]);
  _o.rotation.set(rotX, rotY, rotZ);
  _o.scale.set(scale[0], scale[1], scale[2]);
  _o.updateMatrix();
  return _o.matrix;
};
