import React, { useMemo } from "react";
import * as THREE from "three";
import type { Cam } from "../engine/project";
import type { V3 } from "../engine/math";
import { Figure, hipHeight, type Spec } from "../figure/Figure";
import { CHILD_SCALE } from "../figure/cast";
import { EXPR, mixFace, type Face } from "../figure/face";
import type { Rig } from "../figure/rig";
import { benchSit, carryR, childHug, kneelHug, lerpRig, lookAround, sit, stand, waveR, walkR, runR } from "../figure/moves";
import { Box } from "../assets/props";
import { Car } from "../assets/Vehicles";
import { Bike, Cup, PhoneMesh } from "../things/env";
import { CAFE, CAST, COUPLE_A, COUPLE_B, COURIER2, CYCLIST, ELDER, GROCER, KID, KID2, PARENT, PRO, READER, RUNNER, SHOPPER, STUDY, WORKER } from "./cast";
import { LOCKER, L, POND_R, shopPt } from "./world";
import { LOOP, lerpAngle, lineWalk, loopWalk, mod, route, span, win, type RouteKey } from "./loop";
import {
  alive, bagArm, breathT, closeLid, deskCalc, deskPhone, deskType, dig, foreheadRub, glanceBack, headInHands, holdHandAdult, holdHandChild, jump, payTap, readSeated, seatedLean, standStretch, standUp, talk, walletCheck, withArms,
} from "./moves2";

const TAU = Math.PI * 2;
const H = { N: Math.PI, S: 0, E: Math.PI / 2, W: -Math.PI / 2 };
/** Feet-on-seat height for a seated figure. */
export const sitY = (spec: Spec, seat: number, scale = 1) => seat - (hipHeight(spec) - 0.436) * scale;
const strideOf = (spec: Spec, scale = 1, run = 0) => (1.42 + 1.1 * run) * spec.build.legs * scale;
/** Recoloured variant of a cast member, for extras. */
const variant = (s: Spec, name: string, top: string, bottom?: string, hair?: string): Spec => ({ ...s, name, top: { ...s.top, color: top, layer: s.top.layer ? { ...s.top.layer, color: bottom ?? s.top.layer.color } : undefined }, bottom: bottom ? { ...s.bottom, color: bottom } : s.bottom, hair: hair ?? s.hair });
const EX = {
  A: variant(PRO, "Office worker A", "#B9AEDA", "#3E4450"),
  B: variant(STUDY, "Office worker B", "#E9E4DA", "#4E5568", "#5A3A2A"),
  C: variant(COUPLE_B, "Office worker C", "#8DB7A2", "#2E3350"),
  D: variant(READER, "Office worker D", "#E3C9A0", "#6E6258", "#1A1416"),
  E: variant(SHOPPER, "Pedestrian E", "#C48D72", "#3A4458"),
  F: variant(ELDER, "Pedestrian F", "#9DB4C8", "#5E5850", "#D9D2C6"),
  G: variant(RUNNER, "Pedestrian G", "#E9E1D3", "#7A8C9E"),
  H: variant(COUPLE_A, "Pedestrian H", "#8E9CD8", "#E9E1D3"),
  I: variant(PRO, "Pedestrian I", "#6E9A7A", "#2B2522", "#3A2A22"),
  J: variant(CYCLIST, "Cyclist 2", "#E8C25A", "#3E4450"),
  K: variant(STUDY, "Friend K", "#C9A3B8", "#3A4458"),
  M: variant(SHOPPER, "Friend M", "#9AA6C8", "#6E6258", "#C9A15E"),
};

// ----------------------------------------------------------------------------- visibility
const _c = new THREE.PerspectiveCamera();
const _v = new THREE.Vector3();
const makeView = (cam: Cam, aspect: number) => {
  _c.fov = cam.fov;
  _c.aspect = aspect;
  _c.near = 0.1;
  _c.far = 400;
  _c.updateProjectionMatrix();
  _c.position.set(...cam.pos);
  _c.lookAt(...cam.look);
  _c.updateMatrixWorld();
  const m = _c.projectionMatrix.clone().multiply(_c.matrixWorldInverse);
  return (p: V3) => {
    const d = Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
    if (d > 130) return false;
    _v.set(p[0], p[1] + 1, p[2]).applyMatrix4(m);
    const margin = 1.25 + 2.5 / Math.max(1, d);
    return _v.z < 1 && Math.abs(_v.x) < margin && Math.abs(_v.y) < margin + 0.3;
  };
};

type Actor = { key: string; spec: Spec; pose: Rig; face: Face; pos: V3; heading: number; scale?: number; holdR?: React.ReactNode; holdL?: React.ReactNode; chest?: React.ReactNode; seed: number };
const F = (e: keyof typeof EXPR, t: number, seed: number, look?: [number, number]): Face => {
  const f = alive(EXPR[e], t, seed);
  return look ? { ...f, lookX: f.lookX + look[0], lookY: f.lookY + look[1] } : f;
};
/** Gait from a route sample: walking or running legs blended with a standing pose. */
const gait = (r: { moving: number; dist: number; speed: number }, spec: Spec, scale: number, t: number, still: Rig) => {
  const run = r.speed > 2.0 ? 1 : 0;
  const ph = (r.dist / strideOf(spec, scale, run)) * TAU;
  const moving = run ? runR(ph) : walkR(ph);
  return r.moving > 0.001 ? lerpRig(still, moving, r.moving) : still;
};
const offsetPath = (pts: V3[], off: number): V3[] =>
  pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0];
    const dz = b[2] - a[2];
    const n = Math.hypot(dx, dz) || 1;
    return [p[0] - (dz / n) * off, p[1], p[2] + (dx / n) * off];
  });

// ----------------------------------------------------------------------------- the story family
const IN: V3[] = [[0.7, 0.12, 17.0], [2.6, 0.14, 17.0], [8, 0.14, 17.9], [12.2, 0.245, 21.9]];
const OFF = { alex: -0.8, kid: 0, parent: 0.65 };
const inA = offsetPath(IN, OFF.alex);
const inK = offsetPath(IN, OFF.kid);
const inP = offsetPath(IN, OFF.parent);
const H_IN = Math.atan2(IN[3][0] - IN[2][0], IN[3][2] - IN[2][2]);
const H_OUT = H_IN + Math.PI;
const outOf = (end: V3, off: number): V3 => {
  // leave the pavilion back toward the junction, keeping the same side-by-side spacing
  const j = offsetPath([IN[3], IN[2]], -off)[1];
  return [j[0], 0.14, j[2]];
};
const JUNC = { alex: outOf(inA[3], OFF.alex), kid: outOf(inK[3], OFF.kid), parent: outOf(inP[3], OFF.parent) };
const CHAIR_STAND: V3 = [-5.4, 0.06, 12.1];
export const ALEX_SEAT: V3 = [-5.7, sitY(WORKER, 0.54), 12.1];
const MEET: V3 = [0.6, 0.11, 16.4];
const KID_MEET: V3 = [1.25, 0.11, 16.45];
const PAR_MEET: V3 = [1.75, 0.11, 15.8];
const PAR_HUG: V3 = [1.02, 0.11, 15.98];
const BENCH_P: V3 = [6.5, sitY(PARENT, 0.575), 11.2];

const ALEX_KEYS: RouteKey[] = [
  { t: 0, p: inA[3], h: H_OUT },
  { t: 1.2, p: inA[3], h: H_OUT },
  { t: 5.8, p: JUNC.alex, h: Math.PI / 2 + 0.6 },
  { t: 7.6, p: JUNC.alex, h: Math.PI / 2 + 0.6 },
  { t: 11.7, p: [2.4, 0.14, 16.3] },
  { t: 15.3, p: [-2.6, 0.09, 16.2] },
  { t: 16.1, p: [-3.7, 0.07, 16.0] },
  { t: 17.2, p: [-5.0, 0.06, 15.3] },
  { t: 18.9, p: [-5.6, 0.06, 13.4] },
  { t: 19.8, p: CHAIR_STAND, h: H.E },
  { t: 38.2, p: CHAIR_STAND, h: H.E },
  { t: 39.2, p: [-5.6, 0.06, 13.4] },
  { t: 40.8, p: [-5.0, 0.06, 15.3] },
  { t: 41.9, p: [-3.7, 0.07, 16.0] },
  { t: 42.7, p: [-2.6, 0.09, 16.2] },
  { t: 44.6, p: MEET, h: H.E },
  { t: 46.6, p: MEET, h: H.E },
  { t: 47.0, p: MEET, h: 2.36 },
  { t: 48.1, p: MEET, h: 2.36 },
  { t: 48.6, p: inA[0], h: H.E },
  { t: 50.0, p: inA[1] },
  { t: 54.0, p: inA[2] },
  { t: 58.2, p: inA[3], h: H_IN },
  { t: 58.6, p: inA[3], h: H_IN },
  { t: 59.8, p: inA[3], h: H_OUT },
  { t: 60, p: inA[3], h: H_OUT },
];
const KID_PLAY: V3[] = [[9.6, 0.16, 14.4], [11.2, 0.16, 12.9], [12.6, 0.16, 14.5], [11.2, 0.16, 15.9]];
const SAND: V3 = [10.0, 0.31, 15.5];
const KID_KEYS: RouteKey[] = [
  { t: 0, p: inK[3], h: H_OUT },
  { t: 1.2, p: inK[3], h: H_OUT },
  { t: 5.8, p: JUNC.kid, h: -Math.PI / 2 },
  { t: 7.6, p: JUNC.kid, h: -Math.PI / 2 },
  { t: 9.0, p: KID_PLAY[0], h: Math.PI },
  { t: 11.5, p: KID_PLAY[0] },
  { t: 12.5, p: KID_PLAY[1] },
  { t: 13.6, p: KID_PLAY[2] },
  { t: 14.5, p: KID_PLAY[3], h: 0.5 },
  { t: 16.5, p: KID_PLAY[3], h: 0.5 },
  { t: 17.5, p: KID_PLAY[0] },
  { t: 18.6, p: KID_PLAY[1] },
  { t: 19.7, p: KID_PLAY[2] },
  { t: 21.0, p: [SAND[0] + 0.7, SAND[1], SAND[2] + 0.1], h: -Math.PI / 2 },
  { t: 32.0, p: [SAND[0] + 0.7, SAND[1], SAND[2] + 0.1], h: -Math.PI / 2 },
  { t: 33.2, p: KID_PLAY[2] },
  { t: 34.3, p: KID_PLAY[1] },
  { t: 35.4, p: KID_PLAY[0], h: Math.PI },
  { t: 37.5, p: KID_PLAY[0] },
  { t: 38.6, p: KID_PLAY[1] },
  { t: 39.8, p: KID_PLAY[2] },
  { t: 41.0, p: KID_PLAY[3], h: -1.6 },
  { t: 41.5, p: KID_PLAY[3], h: -1.6 },
  { t: 43.0, p: [4.0, 0.14, 15.8] },
  { t: 44.4, p: KID_MEET, h: H.W },
  { t: 46.6, p: KID_MEET, h: H.W },
  { t: 48.4, p: inK[0], h: H.E },
  { t: 48.6, p: inK[0], h: H.E },
  { t: 50.0, p: inK[1] },
  { t: 54.0, p: inK[2] },
  { t: 58.2, p: inK[3], h: H_IN },
  { t: 58.6, p: inK[3], h: H_IN },
  { t: 59.8, p: inK[3], h: H_OUT },
  { t: 60, p: inK[3], h: H_OUT },
];
const PARENT_KEYS: RouteKey[] = [
  { t: 0, p: inP[3], h: H_OUT },
  { t: 1.2, p: inP[3], h: H_OUT },
  { t: 5.8, p: JUNC.parent, h: -Math.PI / 2 - 0.3 },
  { t: 7.6, p: JUNC.parent, h: -Math.PI / 2 - 0.3 },
  { t: 12.0, p: [6.5, 0.14, 12.0], h: Math.PI },
  { t: 12.6, p: [6.5, 0.14, 12.0], h: 0 },
  { t: 41.2, p: [6.5, 0.14, 12.0], h: 0 },
  { t: 41.6, p: [6.5, 0.14, 12.0], h: -1.0 },
  { t: 43.6, p: [3.6, 0.14, 14.2] },
  { t: 46.2, p: PAR_MEET, h: -0.785 },
  { t: 46.8, p: PAR_MEET, h: -0.785 },
  { t: 47.1, p: PAR_HUG, h: -0.785 },
  { t: 48.0, p: PAR_HUG, h: -0.785 },
  { t: 48.6, p: inP[0], h: H.E },
  { t: 50.0, p: inP[1] },
  { t: 54.0, p: inP[2] },
  { t: 58.2, p: inP[3], h: H_IN },
  { t: 58.6, p: inP[3], h: H_IN },
  { t: 59.8, p: inP[3], h: H_OUT },
  { t: 60, p: inP[3], h: H_OUT },
];

/** Alex's desk choreography (pose only; seated 20.6–37.2). */
const alexDesk = (t: number): { pose: Rig; face: Face; phone: boolean } => {
  const seg = (a: number, b: number) => t >= a && t < b;
  let pose: Rig = deskType(t);
  let face = F("neutral", t, 1, [0, -0.45]);
  let phone = false;
  if (seg(20.6, 21.4)) pose = closeLid(t, 1 - win(t, 20.6, 21.3));
  else if (seg(21.4, 23.4)) { pose = deskType(t); face = F("neutral", t, 1, [0, -0.5]); }
  else if (seg(23.4, 25.6)) { pose = deskPhone(t, 0.5); phone = true; face = mixFace(F("neutral", t, 1, [0, -0.6]), F("inconvenienced", t, 1, [0, -0.6]), win(t, 23.6, 24.6)); }
  else if (seg(25.6, 27.0)) { pose = deskCalc(t); face = F("inconvenienced", t, 1, [-0.2, -0.6]); }
  else if (seg(27.0, 28.6)) { pose = foreheadRub(t); face = F("strained", t, 1, [0, -0.5]); }
  else if (seg(28.6, 29.6)) { pose = glanceBack(t, span(t, 28.6, 29.6, 0.35, 0.35)); face = F("tired", t, 1, [0.4, 0.3]); }
  else if (seg(29.6, 30.6)) { pose = lerpRig(headInHands(t), sit(t), win(t, 30.1, 30.6)); face = F("tired", t, 1, [0, -0.3]); }
  else if (seg(30.6, 32.0)) { pose = { ...sit(t), headYaw: 0.35 * Math.sin((t - 30.6) * 1.6), headPitch: -0.12, pitch: 0.02 }; face = mixFace(F("tired", t, 1), F("curious", t, 1, [0.2, 0.2]), win(t, 30.6, 31.4)); }
  else if (seg(32.0, 33.8)) { pose = deskType(t); face = F("curious", t, 1, [0, -0.5]); }
  else if (seg(33.8, 35.2)) { pose = deskPhone(t, t > 34.2 && t < 34.7 ? 1 : 0.2); phone = true; face = mixFace(F("curious", t, 1, [0, -0.6]), F("relieved", t, 1, [0, -0.5]), win(t, 34.5, 35.1)); }
  else if (seg(35.2, 36.4)) { pose = closeLid(t, win(t, 35.5, 36.2)); face = F("relieved", t, 1, [0, -0.4]); }
  else if (seg(36.4, 37.2)) { pose = { ...sit(t), pitch: -0.08, headPitch: -0.12 * span(t, 36.4, 37.2) }; face = F("relieved", t, 1); }
  return { pose, face, phone };
};
const familyActors = (t: number): Actor[] => {
  const out: Actor[] = [];
  // Alex
  {
    const r = route(ALEX_KEYS, t);
    let pose = gait(r, WORKER, 1, t, stand(t));
    let face = F("smile", t, 1);
    let pos = r.pos;
    let heading = r.heading;
    let holdR: React.ReactNode;
    if (t >= 5.8 && t < 7.6) pose = waveR(t, span(t, 5.9, 7.5));
    if (t >= 19.8 && t < 38.2) {
      heading = H.E;
      const k = t < 20.6 ? win(t, 19.8, 20.6) : t > 37.2 ? 1 - win(t, 37.2, 38.2) : 1;
      pos = [CHAIR_STAND[0] + (ALEX_SEAT[0] - CHAIR_STAND[0]) * k, CHAIR_STAND[1] + (ALEX_SEAT[1] - CHAIR_STAND[1]) * k, ALEX_SEAT[2]];
      const d = alexDesk(t);
      pose = t < 20.6 ? standUp(t, 1 - k) : t > 37.2 ? standUp(t, 1 - k) : d.pose;
      face = t < 20.6 ? F("neutral", t, 1) : t > 37.2 ? F("relieved", t, 1) : d.face;
      if (d.phone && t >= 20.6 && t <= 37.2) holdR = <PhoneMesh position={[0, -0.08, 0.05]} lit={1} />;
    }
    if (t >= 44.6 && t < 46.6) {
      const k = win(t, 44.6, 45.0) * (1 - win(t, 46.2, 46.6));
      pose = lerpRig(stand(t), kneelHug(t, win(t, 44.9, 45.3), Math.sin(t * 3)), k);
      face = F("joy", t, 1);
    }
    if (t >= 47.0 && t < 48.1) {
      const k = span(t, 47.0, 48.1, 0.3, 0.35);
      pose = lerpRig(stand(t), { ...stand(t), shL: -1.25, shR: -1.25, inL: 0.95, inR: 0.95, elL: -0.95, elR: -0.95, shOutL: 0.3, shOutR: 0.3, headRoll: 0.15 }, k);
      face = F("relieved", t, 1);
    }
    if (t >= 38.2 && t < 44.6) face = F("smile", t, 1);
    out.push({ key: "alex", spec: WORKER, pose, face, pos, heading, holdR, seed: 1 });
  }
  // child
  {
    const s = CHILD_SCALE;
    const r = route(KID_KEYS, t, strideOf(KID, s));
    let pose = gait(r, KID, s, t, stand(t));
    let face = F("joy", t, 2);
    if (t >= 5.8 && t < 7.6) pose = waveR(t, span(t, 5.9, 7.5));
    if ((t >= 9.0 && t < 11.5) || (t >= 14.5 && t < 16.5) || (t >= 35.4 && t < 37.5)) pose = jump(t, 1.3);
    if (t >= 21.0 && t < 32.0) { pose = dig(t); face = F("curious", t, 2, [0, -0.6]); }
    if (t >= 44.4 && t < 46.6) pose = lerpRig(stand(t), childHug(t, win(t, 44.6, 45.1)), span(t, 44.4, 46.6, 0.3, 0.3));
    if (t >= 48.6 && t < 58.2) pose = holdHandChild(pose, span(t, 48.6, 58.2, 0.5, 0.5));
    out.push({ key: "kid", spec: KID, pose, face, pos: r.pos, heading: r.heading, scale: s, seed: 2 });
  }
  // parent
  {
    const r = route(PARENT_KEYS, t);
    let pose = gait(r, PARENT, 1, t, stand(t));
    let face = F("smile", t, 3);
    let pos = r.pos;
    let heading = r.heading;
    let holdR: React.ReactNode;
    if (t >= 5.8 && t < 7.6) pose = waveR(t, span(t, 5.9, 7.5));
    if (t >= 12.6 && t < 41.6) {
      const k = t < 13.4 ? win(t, 12.6, 13.4) : t > 40.8 ? 1 - win(t, 40.8, 41.6) : 1;
      pos = [BENCH_P[0], 0.14 + (BENCH_P[1] - 0.14) * k, 12.0 + (BENCH_P[2] - 12.0) * k];
      heading = 0;
      const phoneK = span(t, 17, 27, 0.6, 0.6);
      const seated = lerpRig(benchSit(t, 0), { ...sit(t), headYaw: 0.5 + 0.25 * Math.sin(t * 0.5), shL: -0.3, shR: -0.3, elL: -0.9, elR: -0.9 }, 1 - phoneK);
      const withPhone = withArms(seated, deskPhone(t, 0.3), phoneK);
      pose = lerpRig(stand(t), t > 30 && t < 31.6 ? waveR(t, span(t, 30, 31.6)) : withPhone, k);
      if (t > 30 && t < 31.6) pose = { ...withPhone, shR: -0.25, shOutR: 2.4, elR: -0.6 - 0.3 * Math.abs(Math.sin(t * 9)) };
      if (phoneK > 0.3) holdR = <PhoneMesh position={[0, -0.08, 0.05]} lit={1} />;
      face = phoneK > 0.5 ? F("neutral", t, 3, [0, -0.6]) : F("smile", t, 3, [0.3, 0]);
    }
    if (t >= 46.8 && t < 48.0) {
      pose = lerpRig(stand(t), { ...stand(t), shL: -1.25, shR: -1.25, inL: 0.95, inR: 0.95, elL: -0.95, elR: -0.95, shOutL: 0.3, shOutR: 0.3, headRoll: -0.15 }, span(t, 46.9, 48.0, 0.3, 0.35));
      face = F("joy", t, 3);
    }
    if (t >= 48.6 && t < 58.2) pose = holdHandAdult(pose, span(t, 48.6, 58.2, 0.5, 0.5));
    out.push({ key: "parent", spec: PARENT, pose, face, pos, heading, holdR, seed: 3 });
  }
  return out;
};

// ----------------------------------------------------------------------------- commerce
/** The coffee story runs this many seconds earlier than its keys say (payment ≈ 12.55 s). */
export const COFFEE_SHIFT = 1.8;
const TABLE_CUP: V3 = [-6.72, 0.15 + 0.76, -6.95];
const SHOP_SEAT: V3 = [-7.08, sitY(SHOPPER, 0.635), -6.95];
const SHOP_STAND: V3 = [-7.1, 0.15, -7.55];
const COUNTER_SPOT = shopPt(0, 2.15, 2.1, 0.08);
const SHOPPER_KEYS: RouteKey[] = [
  { t: 0, p: SHOP_STAND, h: H.E },
  { t: 9.2, p: SHOP_STAND, h: H.E },
  { t: 9.9, p: [-6.5, 0.15, -7.75] },
  { t: 10.6, p: [-6.5, 0.2, -8.6] },
  { t: 11.3, p: [-6.65, 0.23, -9.6] },
  { t: 12.5, p: COUNTER_SPOT, h: H.N },
  { t: 16.8, p: COUNTER_SPOT, h: H.N },
  { t: 17.9, p: [-6.65, 0.23, -9.6] },
  { t: 18.6, p: [-6.5, 0.2, -8.6] },
  { t: 19.3, p: [-6.5, 0.15, -7.75] },
  { t: 20.0, p: SHOP_STAND, h: H.E },
  { t: 60, p: SHOP_STAND, h: H.E },
];
const BARISTA_REG = shopPt(0, 1.4, 0.35, 0.08);
const BARISTA_MAC = shopPt(0, -1.0, 0.5, 0.08);
const BARISTA_KEYS: RouteKey[] = [
  { t: 0, p: BARISTA_MAC, h: 0 },
  { t: 11.0, p: BARISTA_MAC, h: 0 },
  { t: 11.9, p: BARISTA_REG, h: 0 },
  { t: 14.7, p: BARISTA_REG, h: 0 },
  { t: 15.3, p: BARISTA_MAC, h: 0 },
  { t: 15.5, p: BARISTA_MAC, h: 0 },
  { t: 16.05, p: BARISTA_REG, h: 0 },
  { t: 17.4, p: BARISTA_REG, h: 0 },
  { t: 18.4, p: BARISTA_MAC, h: 0 },
  { t: 60, p: BARISTA_MAC, h: 0 },
];
const g = (lx: number, lz: number, y = 0.08) => shopPt(1, lx, lz, y);
const ELDER_KEYS: RouteKey[] = [
  { t: 0, p: g(-4.7, -4.95), h: 0 },
  { t: 0.6, p: g(-4.7, -4.95), h: 0 },
  { t: 2.4, p: g(-5.2, -2.75) },
  { t: 5.0, p: g(-1.5, -2.75), h: H.N },
  { t: 7.5, p: g(-1.5, -2.75), h: H.N },
  { t: 9.6, p: g(1.0, -2.75) },
  { t: 10.6, p: g(5.1, -2.2) },
  { t: 12.4, p: g(5.1, 1.0) },
  { t: 14.0, p: g(0.2, 2.75) },
  { t: 15.0, p: g(-1.3, 2.75), h: H.N },
  { t: 18.9, p: g(-1.3, 2.75), h: H.N },
  { t: 20.2, p: g(0.2, 2.75) },
  { t: 24.0, p: g(4.5, 4.0) },
  { t: 25.2, p: g(4.5, 5.4, 0.05) },
  { t: 26.4, p: [-16.5, 0.15, -6.3] },
  { t: 44.6, p: [-36.5, 0.15, -6.3] },
  { t: 45.3, p: [-36.5, 0.2, -8.6] },
  { t: 46.0, p: [-36.5, 0.23, -9.4] },
  { t: 48.1, p: [-37.25, 0.23, -11.85], h: H.N },
  { t: 52.6, p: [-37.25, 0.23, -11.85], h: H.N },
  { t: 53.6, p: [-36.3, 0.23, -12.2] },
  { t: 59.4, p: [-36.3, 0.23, -17.55], h: H.N },
  { t: 60, p: [-36.3, 0.23, -17.55], h: H.N },
];
const ELDER_SEAT: V3 = [-37.25, sitY(ELDER, 0.625), -12.33];
const GROCER_POS = g(-2.0, 0.95);
const GROCER_KEYS: RouteKey[] = [
  { t: 0, p: GROCER_POS, h: 0 },
  { t: 24.0, p: GROCER_POS, h: 0 },
  { t: 25.5, p: g(0.4, 0.75), h: H.N },
  { t: 33.0, p: g(0.4, 0.75), h: H.N },
  { t: 35.0, p: g(3.4, 0.75), h: H.N },
  { t: 44.0, p: g(3.4, 0.75), h: H.N },
  { t: 47.0, p: GROCER_POS, h: 0 },
  { t: 60, p: GROCER_POS, h: 0 },
];
const commerceActors = (t: number): Actor[] => {
  const out: Actor[] = [];
  // coffee customer
  {
    const r = route(SHOPPER_KEYS, t);
    let pose = gait(r, SHOPPER, 1, t, stand(t));
    let pos = r.pos;
    let face = F("smile", t, 4);
    let holdR: React.ReactNode;
    const heldOld = t >= 8.9 && t < 12.9;
    const heldNew = t >= 16.5 && t < 55.5;
    if (heldOld || heldNew) holdR = <Cup position={[0, -0.12, 0.02]} />;
    const seatK = t < 9.2 ? 1 - win(t, 8.4, 9.2) : t >= 20.0 ? win(t, 20.0, 20.8) : 0;
    if (seatK > 0) {
      pos = [SHOP_STAND[0] + (SHOP_SEAT[0] - SHOP_STAND[0]) * seatK, SHOP_STAND[1] + (SHOP_SEAT[1] - SHOP_STAND[1]) * seatK, SHOP_STAND[2] + (SHOP_SEAT[2] - SHOP_STAND[2]) * seatK];
      const sip = [24, 31, 39, 47, 53.5].reduce((m, s0) => Math.max(m, span(t, s0, s0 + 1.6, 0.45, 0.45)), 0);
      const seatedRest: Rig = { ...sit(t), shR: -0.55, elR: -0.95, inR: 0.15, shL: -0.4, elL: -1.0, inL: 0.3 };
      let seated = t < 9.2 ? withArms(sit(t), deskPhone(t, 0.4)) : lerpRig(seatedRest, { ...seatedRest, shR: -0.55, elR: -2.1, inR: 0.55, headPitch: -0.1 }, sip);
      if (t > 54.8 && t < 56.0) seated = lerpRig(seatedRest, { ...seatedRest, shR: -0.95, elR: -0.5 }, span(t, 54.8, 56.0));
      pose = lerpRig(standUp(t, 0), seated, 1) as Rig;
      pose = lerpRig(stand(t), seated, seatK);
      if (t < 8.4) holdR = <PhoneMesh position={[0, -0.08, 0.05]} lit={1} />;
      face = t < 9.2 ? F("neutral", t, 4, [0, -0.6]) : F("smile", t, 4, [0.4, 0]);
    }
    if (t >= 12.5 && t < 14.0) { pose = talk(t, 4); face = F("smile", t, 4); }
    if (t >= 13.6 && t < 14.9) holdR = <PhoneMesh position={[0, -0.08, 0.05]} lit={1} />;
    if (t >= 14.0 && t < 14.9) { pose = payTap(t, span(t, 14.0, 14.9, 0.3, 0.3)); face = F("smile", t, 4, [0, -0.5]); }
    if (t >= 16.1 && t < 16.8) pose = payTap(t, span(t, 16.1, 16.8, 0.25, 0.3) * 0.7);
    out.push({ key: "shopper", spec: SHOPPER, pose, face, pos, heading: r.heading, holdR, seed: 4 });
  }
  // barista
  {
    const r = route(BARISTA_KEYS, t);
    let pose = gait(r, CAFE, 1, t, stand(t));
    if (r.moving < 0.1 && (t < 11 || t > 18.4)) pose = { ...stand(t), pitch: 0.1, headPitch: 0.35, shL: -0.7 - 0.1 * Math.sin(t * 2.1), shR: -0.75 + 0.1 * Math.sin(t * 1.7), elL: -0.9, elR: -0.9, inL: 0.2, inR: 0.2 };
    if (t >= 12.5 && t < 14.0) pose = talk(t, 5);
    if (t >= 16.05 && t < 16.6) pose = payTap(t, span(t, 16.05, 16.6, 0.2, 0.2) * 0.7);
    const holdR = t >= 15.4 && t < 16.5 ? <Cup position={[0, -0.12, 0.02]} /> : undefined;
    out.push({ key: "barista", spec: CAFE, pose, face: F("smile", t, 5), pos: r.pos, heading: r.heading, holdR, seed: 5 });
  }
  // grocery customer (older adult)
  {
    const r = route(ELDER_KEYS, t, strideOf(ELDER) * 0.9);
    let pose = gait(r, ELDER, 1, t, stand(t));
    let pos = r.pos;
    let face = F("neutral", t, 6);
    let holdR: React.ReactNode;
    const bag = t >= 18.9 && t < 48.1;
    if (bag) { pose = bagArm(pose); holdR = <group position={[0, -0.2, 0]}><Box s={[0.3, 0.32, 0.16]} p={[0, -0.12, 0]} c="#D9C3A0" r={0.02} /><Box s={[0.12, 0.06, 0.1]} p={[0.05, 0.07, 0]} c="#7FA27A" /></group>; }
    if (t >= 5.0 && t < 7.5) { pose = lookAround(t); face = F("curious", t, 6, [0, 0.2]); }
    if (t >= 15.0 && t < 16.6) { pose = talk(t, 6, 0.8); face = F("smile", t, 6); }
    if (t >= 16.6 && t < 17.3) { pose = walletCheck(t, span(t, 16.6, 17.4, 0.25, 0.1)); face = F("curious", t, 6, [0, -0.6]); }
    if (t >= 17.3 && t < 17.95) { pose = payTap(t, span(t, 17.3, 17.95, 0.25, 0.25)); holdR = <Box s={[0.085, 0.055, 0.006]} p={[0, -0.09, 0.04]} c="#8E9CD8" r={0.004} />; }
    if (t >= 17.95 && t < 18.9) { pose = payTap(t, span(t, 17.95, 18.9, 0.3, 0.3) * 0.6); face = F("smile", t, 6); }
    if (t >= 48.1 && t < 53.6) {
      const k = t < 48.9 ? win(t, 48.1, 48.9) : 1 - win(t, 52.6, 53.4);
      pos = [r.pos[0], r.pos[1] + (ELDER_SEAT[1] - r.pos[1]) * k, r.pos[2] + (ELDER_SEAT[2] - r.pos[2]) * k];
      pose = lerpRig(stand(t), { ...sit(t), pitch: 0.15, headPitch: 0.3, shL: -0.6, shR: -0.7 - 0.12 * Math.max(0, Math.sin(t * 2.5)), elL: -1.0, elR: -1.2, inL: 0.25, inR: 0.25 }, k);
      face = F("smile", t, 6, [0, -0.4]);
    }
    out.push({ key: "elder", spec: ELDER, pose, face, pos, heading: r.heading, holdR, seed: 6 });
  }
  // grocer
  {
    const r = route(GROCER_KEYS, t);
    let pose = gait(r, GROCER, 1, t, stand(t));
    if (t >= 15.0 && t < 16.6) pose = payTap(t, 0.5 + 0.3 * Math.sin(t * 6));
    if (t >= 16.6 && t < 18.9) pose = talk(t, 7);
    if ((t >= 25.5 && t < 33) || (t >= 35 && t < 44)) pose = { ...stand(t), shR: -1.5 - 0.3 * Math.sin(t * 1.3), elR: -0.4, shL: -0.6, elL: -0.8, headPitch: -0.1 };
    out.push({ key: "grocer", spec: GROCER, pose, face: F("smile", t, 7), pos: r.pos, heading: r.heading, seed: 7 });
  }
  // café friends at the terrace
  const tsit = (spec: Spec, p: V3, h: number, seed: number, speaking: number) => {
    const base = sit(t);
    const pose = speaking > 0.5 ? withArms(base, talk(t, seed)) : { ...base, shL: -0.45, elL: -1.0, shR: -0.5, elR: -1.1, inL: 0.3, inR: 0.3, headPitch: 0.05 };
    out.push({ key: `t${seed}`, spec, pose: { ...pose, headYaw: 0.08 * Math.sin(t * 0.7 + seed) }, face: F(speaking > 0.5 ? "smile" : "grin", t, seed), pos: [p[0], sitY(spec, 0.635), p[2]], heading: h, seed });
  };
  const turn = Math.sin((t / LOOP) * TAU * 7) > 0 ? 1 : 0;
  tsit(EX.K, [-13.08, 0, -6.95], H.E, 20, turn);
  tsit(EX.M, [-11.92, 0, -6.95], H.W, 21, 1 - turn);
  return out;
};

// ----------------------------------------------------------------------------- work + city life
const COURIER_KEYS: RouteKey[] = [
  { t: 0, p: [2.4, 0.05, -18.7], h: 0 },
  { t: 1.5, p: [2.4, 0.05, -18.7], h: 0 },
  { t: 2.6, p: [3.6, 0.05, -17.5] },
  { t: 6.5, p: [4.8, 0.15, -12.0] },
  { t: 11.2, p: [LOCKER[0], 0.15, LOCKER[2] + 0.85], h: H.N },
  { t: 13.0, p: [LOCKER[0], 0.15, LOCKER[2] + 0.85], h: H.N },
  { t: 17.6, p: [4.8, 0.15, -12.0] },
  { t: 21.4, p: [3.6, 0.05, -17.5] },
  { t: 22.4, p: [2.4, 0.05, -18.7], h: 0 },
  { t: 30, p: [2.4, 0.05, -18.7], h: 0 },
];
type Trip = { spec: Spec; path: V3[]; start: number; speed: number; seed: number; bag?: boolean; phone?: boolean };
const TRIPS: Trip[] = [
  { spec: EX.E, path: [[-66, 0.15, -5.3], [-36.5, 0.15, -5.3], [-36.5, 0.2, -8.6], [-35.9, 0.23, -10.5], [-36.0, 0.23, -17.6]], start: 4, speed: 1.35, seed: 30 },
  { spec: EX.F, path: [shopPt(1, -4.7, -4.95, 0.08), shopPt(1, -5.2, 0.6, 0.08), shopPt(1, -4.6, 3.3, 0.08), shopPt(1, 4.5, 3.6, 0.08), shopPt(1, 4.5, 5.4, 0.05), [-16.5, 0.15, -6.0], [-66, 0.15, -5.95]], start: 30, speed: 1.3, seed: 31, bag: true },
  { spec: EX.I, path: [[9.2, 0.31, -10.8], [9.2, 0.15, -9.4], [9.6, 0.15, -5.3], [66, 0.15, -5.3]], start: 25, speed: 1.4, seed: 32, phone: true },
  { spec: EX.G, path: [[66, 0.15, -5.95], [39, 0.15, -5.95], [37.6, 0.125, -12], [37.6, 0.125, -23.3], [37.6, 0.31, -25.0]], start: 40, speed: 1.35, seed: 33 },
  { spec: EX.H, path: [[-22.5, 0.66, 11.3], [-22.5, 0.15, 10.0], [-22.5, 0.15, 7.15], [-66, 0.15, 7.15]], start: 2, speed: 1.3, seed: 34 },
  { spec: EX.A, path: [[66, 0.15, -5.95], [9.6, 0.15, -5.95], [9.2, 0.15, -9.4], [9.2, 0.31, -10.8]], start: 12, speed: 1.4, seed: 35 },
  { spec: EX.B, path: [[-66, 0.15, 4.95], [-37.5, 0.15, 4.95], [-37.5, 0.15, 10.0], [-37.5, 0.66, 11.3]], start: 30, speed: 1.3, seed: 36, bag: true },
];
const tripActor = (tr: Trip, t: number): Actor | null => {
  const len = tr.path.slice(1).reduce((s, b, i) => s + Math.hypot(b[0] - tr.path[i][0], b[2] - tr.path[i][2]), 0);
  const dur = len / tr.speed;
  const u = mod(t - tr.start, LOOP);
  if (u > dur) return null;
  let d = u * tr.speed;
  let pos = tr.path[0];
  let heading = 0;
  for (let i = 0; i < tr.path.length - 1; i++) {
    const a = tr.path[i];
    const b = tr.path[i + 1];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (d <= l || i === tr.path.length - 2) {
      const k = Math.min(1, d / l);
      pos = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
      heading = Math.atan2(b[0] - a[0], b[2] - a[2]);
      break;
    }
    d -= l;
  }
  let pose = walkR(((u * tr.speed) / strideOf(tr.spec)) * TAU);
  let holdR: React.ReactNode;
  if (tr.bag) { pose = bagArm(pose); holdR = <Box s={[0.3, 0.34, 0.16]} p={[0, -0.32, 0]} c={tr.seed % 2 ? "#D9C3A0" : "#B9D6C6"} r={0.02} />; }
  if (tr.phone) { pose = withArms(pose, { ...pose, shR: -0.55, inR: 0.35, elR: -1.5, wristR: -0.25 }, 1); pose.headPitch = 0.35; holdR = <PhoneMesh position={[0, -0.08, 0.05]} lit={1} />; }
  return { key: `trip${tr.seed}`, spec: tr.spec, pose, face: F(tr.phone ? "neutral" : "smile", t, tr.seed, tr.phone ? [0, -0.6] : undefined), pos, heading, holdR, seed: tr.seed };
};
const RUN_LOOP: V3[] = [[4.5, 0.14, 10], [13, 0.14, 10], [24, 0.14, 10.5], [34, 0.14, 12], [40, 0.14, 20], [39, 0.14, 26], [33, 0.14, 31.5], [26, 0.14, 33], [18, 0.14, 31.5], [10, 0.14, 25], [5.5, 0.14, 18]];
const POND_LOOP: V3[] = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * TAU;
  return [L.pond[0] + Math.cos(a) * POND_R, 0.14, L.pond[2] + Math.sin(a) * POND_R] as V3;
});
const cityActors = (t: number): Actor[] => {
  const out: Actor[] = [];
  // office workers at their desks (sitting, facing the screens)
  const desks: [number, number, Spec, number][] = [[6.6, 0, EX.A, 40], [9.0, 0, EX.B, 41], [13.8, 0, EX.C, 42], [16.2, 0, EX.D, 43], [9.0, 3.5, PRO, 44], [13.8, 3.5, EX.K, 45]];
  for (const [x, fy, spec, seed] of desks) {
    const pose = seed % 3 === 0 ? withArms(deskType(t + seed), { ...sit(t), shR: -0.6, inR: 0.35, elR: -1.5, shL: -0.5, elL: -1.0 }, span(mod(t + seed * 3, 20), 4, 9)) : deskType(t + seed);
    out.push({ key: `o${seed}`, spec, pose, face: F("neutral", t, seed, [0, -0.3]), pos: [x, sitY(spec, 0.79 + fy), -17 + 5.42], heading: Math.PI, seed });
  }
  // plaza conversation
  const turn = Math.sin((t / LOOP) * TAU * 6) > 0 ? 1 : 0;
  out.push({ key: "pro", spec: PRO, pose: turn ? talk(t, 50) : stand(t, 0.05), face: F(turn ? "smile" : "curious", t, 50), pos: [26.5, 0.125, -12.5], heading: H.E, seed: 50 });
  out.push({ key: "mate", spec: EX.D, pose: turn ? stand(t, -0.05) : talk(t, 51), face: F(turn ? "curious" : "grin", t, 51), pos: [27.55, 0.125, -12.55], heading: H.W, seed: 51 });
  // courier: two delivery runs per loop
  {
    const tt = mod(t, 30);
    const r = route(COURIER_KEYS, tt);
    const has = tt >= 1.2 && tt < 12.3;
    let pose = has ? carryR(r.moving > 0.1 ? (r.dist / strideOf(COURIER2)) * TAU : null, 1, t) : gait(r, COURIER2, 1, t, stand(t));
    if (tt < 1.2 || tt >= 22.4) pose = { ...stand(t), pitch: 0.35, headPitch: 0.2, shL: -1.0 - 0.2 * Math.sin(t * 2), shR: -1.1 + 0.2 * Math.sin(t * 1.7), elL: -0.4, elR: -0.4 };
    if (tt >= 11.2 && tt < 12.3) pose = { ...carryR(null, 1, t), shL: -1.3, shR: -1.3, elL: -0.2, elR: -0.2 };
    const box = has ? <Box s={[0.42, 0.3, 0.34]} p={[0, -0.05, 0.22 + (tt > 11.2 ? 0.25 * win(tt, 11.2, 12.2) : 0)]} c="#C9A27A" r={0.02} /> : undefined;
    out.push({ key: "courier", spec: COURIER2, pose, face: F("smile", t, 52), pos: r.pos, heading: r.heading, chest: box, seed: 52 });
  }
  // student at the bus stop
  out.push({ key: "student", spec: STUDY, pose: withArms({ ...sit(t), headYaw: 0.4 * Math.max(0, Math.sin(t * 0.4)) }, deskPhone(t, 0.6), 1 - span(mod(t, 15), 9, 12)), face: F("neutral", t, 53, [0, -0.5]), pos: [26.6, sitY(STUDY, 0.69), 6.3], heading: Math.PI, holdR: <PhoneMesh position={[0, -0.08, 0.05]} lit={1} />, seed: 53 });
  // park: runner, pond walkers, reader, couple, stretcher, second child
  {
    const r = loopWalk(RUN_LOOP, 2, t, 0, strideOf(RUNNER, 1, 1));
    out.push({ key: "runner", spec: RUNNER, pose: runR(r.phase), face: F("smile", t, 54), pos: r.pos, heading: r.heading, seed: 54 });
  }
  [EX.F, COUPLE_B].forEach((spec, i) => {
    const r = loopWalk(POND_LOOP, 2, t, i * 0.06, strideOf(spec));
    out.push({ key: `pond${i}`, spec, pose: i === 1 ? withArms(walkR(r.phase), talk(t, 55), 0.6) : walkR(r.phase), face: F("smile", t, 55 + i), pos: [r.pos[0] + (i ? 0.45 : 0) * Math.cos(r.heading), r.pos[1], r.pos[2] - (i ? 0.45 : 0) * Math.sin(r.heading)], heading: r.heading, seed: 55 + i });
  });
  out.push({ key: "reader", spec: READER, pose: readSeated(t), face: F("neutral", t, 57, [0, -0.7]), pos: [30.5, sitY(READER, 0.575), 34.2], heading: 0.3, holdR: <Box s={[0.2, 0.26, 0.04]} p={[0.06, -0.1, 0.05]} c="#8E9CD8" r={0.01} />, seed: 57 });
  {
    const laugh = Math.max(0, Math.sin((t / LOOP) * TAU * 4));
    const a = 0.6;
    const sA: V3 = [8 + 0.4 * Math.cos(a), sitY(COUPLE_A, 0.575), 29 - 0.4 * Math.sin(a)];
    const sB: V3 = [8 - 0.4 * Math.cos(a), sitY(COUPLE_B, 0.575), 29 + 0.4 * Math.sin(a)];
    out.push({ key: "coupleA", spec: COUPLE_A, pose: { ...seatedLean(t, laugh), headYaw: -0.4 }, face: F(laugh > 0.6 ? "grin" : "smile", t, 58), pos: sA, heading: a, seed: 58 });
    out.push({ key: "coupleB", spec: COUPLE_B, pose: { ...seatedLean(t, laugh * 0.5), headYaw: 0.4 }, face: F("smile", t, 59), pos: sB, heading: a, seed: 59 });
  }
  out.push({ key: "stretch", spec: EX.G, pose: standStretch(t, 0.5 + 0.5 * Math.sin((t / LOOP) * TAU * 10)), face: F("smile", t, 60), pos: [22, 0.1, 17.5], heading: -0.4, seed: 60 });
  out.push({ key: "kid2", spec: KID2, pose: t > 21 && t < 32 ? dig(t + 1) : dig(t), face: F("joy", t, 61, [0, -0.5]), pos: [SAND[0] - 0.6, SAND[1], SAND[2] - 0.2], heading: H.E, scale: CHILD_SCALE, seed: 61 });
  return out;
};

// ----------------------------------------------------------------------------- traffic
const CARS = [
  { z: 1.8, h: 0, laps: 4, off: 0.0, c: "#E9E4DA" },
  { z: 1.8, h: 0, laps: 4, off: 0.37, c: "#8E9CD8" },
  { z: 1.8, h: 0, laps: 4, off: 0.71, c: "#7A8C7E" },
  { z: -1.8, h: Math.PI, laps: 3, off: 0.15, c: "#C48D72" },
  { z: -1.8, h: Math.PI, laps: 3, off: 0.5, c: "#B7AEDA" },
  { z: -1.8, h: Math.PI, laps: 3, off: 0.83, c: "#4E5568" },
];
const Traffic: React.FC<{ t: number; vis: (p: V3) => boolean }> = ({ t, vis }) => (
  <>
    {CARS.map((c, i) => {
      const w = c.h === 0 ? lineWalk([-74, 0.05, c.z], [74, 0.05, c.z], c.laps, t, c.off) : lineWalk([74, 0.05, c.z], [-74, 0.05, c.z], c.laps, t, c.off);
      if (!vis(w.pos)) return null;
      return <Car key={i} position={w.pos} heading={c.h} color={c.c} dist={w.dist} lights={0} />;
    })}
    {[{ spec: CYCLIST, z: 3.35, east: true, off: 0, c: "#7E8FD0" }, { spec: EX.J, z: -3.35, east: false, off: 0.45, c: "#C9765C" }].map((b, i) => {
      const w = b.east ? lineWalk([-74, 0.06, b.z], [74, 0.06, b.z], 2, t, b.off) : lineWalk([74, 0.06, b.z], [-74, 0.06, b.z], 2, t, b.off);
      if (!vis(w.pos)) return null;
      const pedal = (w.dist / 1.8) * TAU;
      const rider: Rig = { ...sit(t), bob: 0.92 - hipHeight(b.spec), pitch: 0.35, hipL: -1.3 + 0.35 * Math.sin(pedal), hipR: -1.3 - 0.35 * Math.sin(pedal), kneeL: 1.4 + 0.35 * Math.cos(pedal), kneeR: 1.4 - 0.35 * Math.cos(pedal), shL: -1.05, shR: -1.05, elL: -0.3, elR: -0.3 };
      return (
        <Bike key={`b${i}`} position={w.pos} rotationY={b.east ? 0 : Math.PI} dist={w.dist} color={b.c}>
          <Figure spec={b.spec} pose={rider} face={F("smile", t, 70 + i)} position={[-0.15, 0, 0]} heading={Math.PI / 2} t={breathT(t)} />
        </Bike>
      );
    })}
  </>
);

/** Props whose state belongs to the people (cups on tables etc.). */
const SceneProps: React.FC<{ t: number }> = ({ t }) => (
  <>
    {t >= 55.5 || t < 8.9 ? <Cup position={TABLE_CUP} /> : null}
    {t >= 12.9 && t < 15.4 ? <Cup position={shopPt(0, 1.2, 1.3, 1.12)} /> : null}
    {/* elder's plate at the restaurant table */}
    {t >= 48.5 && t < 53.4 ? <mesh position={[-37.25, 0.15 + 0.79, -12.75]}><cylinderGeometry args={[0.13, 0.11, 0.02, 16]} /><meshStandardMaterial color="#F4F1EA" roughness={0.4} /></mesh> : null}
  </>
);

export const People: React.FC<{ t: number; cam: Cam; aspect: number }> = ({ t, cam, aspect }) => {
  const vis = useMemo(() => makeView(cam, aspect), [cam, aspect]);
  const all = useMemo(() => {
    const gen = (tt: number) => [...familyActors(mod(tt, LOOP)), ...commerceActors(mod(tt, LOOP)).map((a) => (a.key === "shopper" || a.key === "barista" ? null : a)).filter((a): a is Actor => !!a), ...commerceActors(mod(tt + COFFEE_SHIFT, LOOP)).filter((a) => a.key === "shopper" || a.key === "barista"), ...cityActors(mod(tt, LOOP)), ...TRIPS.map((tr) => tripActor(tr, mod(tt, LOOP))).filter((a): a is Actor => !!a)];
    const now = gen(t);
    // crossfade idle micro-motion across the loop seam so every pose is exactly periodic
    const k = win(t, LOOP - 4, LOOP);
    if (k <= 0) return now;
    const prev = new Map(gen(t - LOOP).map((a) => [a.key, a]));
    return now.map((a) => {
      const b = prev.get(a.key);
      return b ? { ...a, pose: lerpRig(a.pose, b.pose, k), heading: lerpAngle(a.heading, b.heading, k) } : a;
    });
  }, [t]);
  return (
    <>
      {all.map((a) =>
        vis(a.pos) ? <Figure key={a.key} spec={a.spec} pose={a.pose} face={a.face} position={a.pos} heading={a.heading} scale={a.scale ?? 1} t={breathT(t) + a.seed} holdR={a.holdR} holdL={a.holdL} chest={a.chest} /> : null,
      )}
      <Traffic t={t} vis={vis} />
      <SceneProps t={mod(t + COFFEE_SHIFT, LOOP)} />
    </>
  );
};
export const ACTOR_COUNT = () => familyActors(0).length + commerceActors(0).length + cityActors(0).length + TRIPS.length + 2;
/** Door + laptop + lamp state for the home. */
export const homeState = (t: number) => ({
  laptop: win(t, 20.6, 21.3) * (1 - win(t, 35.5, 36.2)),
  lamp: span(t, 19.6, 39.0, 0.8, 0.8),
  door: span(t, 15.2, 17.0, 0.5, 0.5) + span(t, 40.8, 42.8, 0.5, 0.5),
});
export { CAST };
