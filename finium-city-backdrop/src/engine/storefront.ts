/**
 * StorefrontActivity: small staged scenes behind shop glass (a barista, a cashier, a customer paying).
 * Each insider is a PedestrianRig clipped to its window; keyframes give walk-ins, waits and reaches.
 */
import type { Slot } from "./architecture";
import { buildRig, idlePose, reachPose, walkPose, type Pose, type Spec } from "./rig";
import { C, el, LOOP, mod, smooth } from "./util";

export const storefront = (interiors: ((t: number) => void)[]) => {
  type Key = [number, number]; // [t, x]
  const insider = (sl: Slot, spec: Spec, keys: Key[] | null, opts2: { x?: number; face?: 1 | -1; vis?: [number, number]; reach?: [number, number][]; s?: number; idle?: boolean; behind?: SVGGElement }) => {
    const parent = opts2.behind ?? sl.g;
    const rig = buildRig(parent, spec);
    const s = opts2.s ?? 0.23, floor = sl.y + sl.h * 0.97;
    interiors.push((t) => {
      let vis = 1;
      if (opts2.vis) { const d = mod(t - opts2.vis[0], LOOP), len = mod(opts2.vis[1] - opts2.vis[0], LOOP); vis = d > len ? 0 : Math.min(smooth(d / 0.4), smooth((len - d) / 0.4)); }
      let x = opts2.x ?? sl.x + sl.w / 2, v = 0, face = opts2.face ?? 1;
      if (keys) {
        const lt = mod(t, LOOP);
        for (let i = 0; i < keys.length; i++) {
          const a = keys[i], b = keys[(i + 1) % keys.length];
          const tb = i + 1 < keys.length ? b[0] : b[0] + LOOP;
          const ta = a[0], tt = lt < ta ? lt + LOOP : lt;
          if (tt >= ta && tt < tb) { const u = smooth((tt - ta) / (tb - ta)); x = a[1] + (b[1] - a[1]) * u; v = (b[1] - a[1]) / (tb - ta); if (Math.abs(v) > 1) face = v > 0 ? 1 : -1; break; }
        }
      }
      let p: Pose = Math.abs(v) > 1 ? walkPose(mod(x / (254 * s), 1), 0.8) : idlePose(t, spec.build * 10);
      for (const r of opts2.reach ?? []) { const d = mod(t - r[0], LOOP); if (d < r[1]) p = reachPose(p, Math.sin((d / r[1]) * Math.PI)); }
      rig.pose(p);
      rig.place(x, floor, s, face, vis);
    });
    return rig;
  };
  const counter = (sl: Slot, x0: number, x1: number, top: number, col: string) => {
    const g = el("g", {}, sl.g);
    el("rect", { x: x0, y: top, width: x1 - x0, height: sl.y + sl.h - top, fill: col }, g);
    el("rect", { x: x0 - 3, y: top - 4, width: x1 - x0 + 6, height: 5, fill: C.stone }, g);
    el("rect", { x: x1 - 16, y: top - 12, width: 11, height: 9, rx: 2, fill: C.charcoal }, g); // payment terminal
    el("rect", { x: x1 - 14, y: top - 10, width: 7, height: 3, fill: C.lavSoft }, g);
    return g;
  };

  return { insider, counter };
};
