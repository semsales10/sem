/** Phone + camera motion, shared by the film (CSS screen, typography) and the Blender phone render (via tools/respond_xform.mts). */
// ------------------------------------------------------------------ smooth keyframes
export type Key = [number, number];
export const curve = (keys: Key[]) => (f: number) => {
  if (f <= keys[0][0]) return keys[0][1];
  const n = keys.length; if (f >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0; while (f > keys[i + 1][0]) i++;
  const [t0, p0] = keys[i], [t1, p1] = keys[i + 1];
  const m = (j: number) => (j <= 0 || j >= n - 1 ? 0 : (keys[j + 1][1] - keys[j - 1][1]) / (keys[j + 1][0] - keys[j - 1][0]));
  const h = t1 - t0, s = (f - t0) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * h * m(i) + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * h * m(i + 1);
};
// phone
const rotY = curve([[0, -62], [170, -16], [360, -9], [470, 4], [600, 11], [700, 2], [790, -7], [900, -5]]);
const rotX = curve([[0, 10], [170, 4], [360, 2], [600, 4], [790, 1], [900, 2]]);
const rotZ = curve([[0, 6], [170, -1.5], [360, 0], [600, -2], [790, 1], [900, 0]]);
const posX = curve([[0, 520], [170, 40], [360, 0], [600, -20], [700, 0], [900, 0]]);
const posY = curve([[0, 120], [170, 10], [360, 0], [600, 0], [790, 30], [900, 70]]);
const posZ = curve([[0, -260], [170, 0], [600, 0], [700, 160], [790, 120], [900, 0]]);
// camera
const camS = curve([[0, 0.9], [170, 0.98], [360, 1.0], [470, 1.1], [600, 1.2], [700, 1.08], [790, 1.0], [900, 0.97]]);
const camY = curve([[0, 0], [360, 0], [470, 30], [600, 60], [700, -20], [790, 0], [900, 0]]);


export const PHONE_SCALE = 1.13;
export const PERSPECTIVE = 2600;
/** Full state of the phone and camera at frame f (60 fps). */
export const xform = (f: number) => {
  const float = Math.sin(f / 95) * 7, floatR = Math.sin(f / 130) * 0.8;
  return { ry: rotY(f), rx: rotX(f) + floatR * 0.5, rz: rotZ(f), x: posX(f), y: posY(f) + float, z: posZ(f), cs: camS(f), cy: camY(f), S: PHONE_SCALE };
};

/** Projects the phone screen outline (rounded rect on the front glass) to composition pixels, with the same math as the
 *  CSS scene: container at (540, 900), perspective 2600 px, perspective origin (540, 864). Used to clip the rendered glass reflections. */
export const SCREEN = { W: 396, H: 852, R: 50, Z: 17.7 };
export const projectScreen = (f: number, seg = 10): [number, number][] => {
  const X = xform(f); const d = (a: number) => (a * Math.PI) / 180;
  const [cx, sx] = [Math.cos(d(X.rx)), Math.sin(d(X.rx))], [cy_, sy] = [Math.cos(d(X.ry)), Math.sin(d(X.ry))], [cz, sz] = [Math.cos(d(X.rz)), Math.sin(d(X.rz))];
  const out: [number, number][] = [];
  const { W, H, R, Z } = SCREEN;
  const corners: [number, number, number][] = [[W / 2 - R, H / 2 - R, 0], [-W / 2 + R, H / 2 - R, 90], [-W / 2 + R, -H / 2 + R, 180], [W / 2 - R, -H / 2 + R, 270]];
  for (const [ccx, ccy, a0] of corners) for (let i = 0; i <= seg; i++) {
    const a = d(a0 + (90 * i) / seg);
    let px = (ccx + R * Math.cos(a)) * X.S, py = (ccy + R * Math.sin(a)) * X.S, pz = Z * X.S;
    // rotateZ, then rotateY, then rotateX (CSS applies the rightmost first)
    [px, py] = [px * cz - py * sz, px * sz + py * cz];
    [px, pz] = [px * cy_ + pz * sy, -px * sy + pz * cy_];
    [py, pz] = [py * cx - pz * sx, py * sx + pz * cx];
    px += X.x; py += X.y; pz += X.z;
    px *= X.cs; py = py * X.cs + X.cy;
    const k = PERSPECTIVE / (PERSPECTIVE - pz);
    out.push([540 + px * k, 900 - 36 + (py + 36) * k]);
  }
  return out;
};
