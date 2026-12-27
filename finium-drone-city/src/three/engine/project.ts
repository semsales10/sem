import * as THREE from "three";
import type { V3 } from "./math";

export type Cam = { pos: V3; look: V3; fov: number };
const _c = new THREE.PerspectiveCamera();
const _v = new THREE.Vector3();
/** World → screen pixels for a frame-driven camera (same maths as <CameraRig>). */
export const project = (p: V3, cam: Cam, w: number, h: number) => {
  _c.fov = cam.fov;
  _c.aspect = w / h;
  _c.near = 0.1;
  _c.far = 2000;
  _c.updateProjectionMatrix();
  _c.position.set(...cam.pos);
  _c.up.set(0, 1, 0);
  _c.lookAt(...cam.look);
  _c.updateMatrixWorld();
  _v.set(...p).project(_c);
  return { x: ((_v.x + 1) / 2) * w, y: ((1 - _v.y) / 2) * h, visible: _v.z < 1 && Math.abs(_v.x) < 1.1 && Math.abs(_v.y) < 1.1 };
};

/**
 * Vertical framing: same subject, wider vertical field of view and a step back, so a shot composed
 * for 16:9 still holds its subject in 9:16. Shots can pass their own portrait camera instead.
 */
export const portraitize = (c: Cam, k = 1.9, back = 1.15): Cam => {
  const dir: V3 = [c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]];
  const fov = (2 * Math.atan(Math.tan((c.fov * Math.PI) / 360) * k) * 180) / Math.PI;
  return { pos: [c.look[0] + dir[0] * back, c.look[1] + dir[1] * back, c.look[2] + dir[2] * back], look: c.look, fov: Math.min(fov, 78) };
};
