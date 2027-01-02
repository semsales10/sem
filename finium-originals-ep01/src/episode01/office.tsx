import React from "react";
import { INK, INK2, PAPER, strokeD } from "./ink";
import { Sketch, V3, P2, depth } from "./persp";
import { CLERKS, Pose } from "./figures";
import { FONT_DOC, OrgChartArt, cabinet, computer, papers, person, phone, printer, table, wallDoc, lamp } from "./room";
import { B, LEN } from "./timeline";
import { blinkAt, onTwos, seg, walkPose } from "./anim";
import { PaperTower } from "./StyleFrames";

/**
 * OfficeReception / OfficeEmployeeActivity: the Department's furniture and staff, driven by the master frame.
 * Every piece arrives physically (rolls, slides out, drops, unrolls) and S8 retracts it in reverse order.
 */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
/** S8: the bureaucracy retracts one piece at a time (k = order, 0 first). */
export const retractT = (f: number, k: number) => 1 - seg(f, B.retract + k * 4, B.retract + k * 4 + 14);

export type OfficeOpts = { f: number; staff?: boolean; chart?: boolean; exodus?: boolean };
export const office = (S: Sketch, o: OfficeOpts) => {
  const f = o.f;
  if (f < 180) return;
  const R = (k: number) => retractT(f, k);
  // ---- always there from S2: reception desk where the coffee table was
  const rc = R(9);
  if (rc > 0.02) {
    const sink = (1 - rc) * 0.95; // folds down into the floor line like a stage trap
    S.box([1.55, 0, 2.05], [3.05, 0.95 - sink, 2.55], { s: 500, tone: { right: 1 }, extra: (K) => (rc > 0.5 ? [K.line([[1.6, 0.8 - sink, 2.048], [3.0, 0.8 - sink, 2.048]], 1.2, 501)] : []) });
    S.box([2.75, 0, 2.55], [3.05, 0.95 - sink, 3.35], { s: 502, tone: { right: 1 } });
    S.box([1.5, 0.95 - sink, 2.0], [3.1, 1.0 - sink, 2.6], { s: 503, w: 1.8 });
    if (rc > 0.6) {
      wallDoc(S, [1.85, 0.72, 2.045], [0.9, 0, 0], [0, -0.3, 0], 300, 100, <><text x={150} y={62} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={44} fill={INK}>RECEPTION</text><text x={150} y={90} textAnchor="middle" fontFamily={FONT_DOC} fontSize={19} fill={INK2}>please take a number</text></>, 504, { d: depth(S.cam, [2.3, 0.5, 2.0]) - 0.2 });
      computer(S, 1.75, 1.0, 2.2, 505, true);
      // the laptop (closed by its clerk in the exodus)
      papers(S, 2.45, 1.0, 2.15, 18 + Math.floor(clamp((f - 1000) / 400) * 30), 506);
      S.box([2.85, 1.0, 2.2], [2.97, 1.12, 2.32], { s: 507, w: 1.4 });
    }
  }
  // cabinets round the sofa (present on arrival)
  const rcab = R(7);
  if (rcab > 0.02) {
    const h = 1.32 * rcab;
    cabinet(S, 4.6, 0.3, 0.48, 0.55, h, 530, { drawers: 4, label: rcab > 0.9 ? ["ELECTRIC", "WATER", "GAS", "OTHER"] : undefined });
    cabinet(S, 4.6, 1.0, 0.48, 0.55, h, 531, { drawers: 4, label: rcab > 0.9 ? ["RENT", "PHONE", "COUNCIL", "MISC."] : undefined });
  }
  // printer beside the TV (S2) — receipt strip grows from "subscriptions"
  const rp = R(6);
  if (rp > 0.02) {
    table(S, 0.55, 4.7, 1.0, 5.1, 0.6 * rp, 550);
    const strip = f < B.strip ? 0.05 : Math.min(2.2, 0.05 + (f - B.strip) / 30) * rp;
    printer(S, 0.57, 0.6 * rp, 4.72, 551, strip, f);
  }
  // phone on the dining table, ringing on and off
  if (R(3) > 0.5) phone(S, 3.15, 0.75, 6.85, 580, f < 1000 && Math.floor(f / 45) % 2 === 0, f);
  // paperwork on the sofa and floor, growing through the evening
  const pileK = clamp((f - 180) / 1100) * R(1);
  if (pileK > 0.02) {
    papers(S, 3.7, 0.44, 2.2, Math.round(8 + 18 * pileK), 610); papers(S, 3.75, 0.44, 3.1, Math.round(12 + 26 * pileK), 611);
    if (f > B.s5) { papers(S, 1.2, 0, 4.2, Math.round(40 * pileK), 613); papers(S, 4.0, 0, 5.2, Math.round(30 * pileK), 615); papers(S, 2.0, 0, 8.4, Math.round(50 * pileK), 616); }
  }
  // ---- S3: BILLS — a cabinet rolls out from behind the sofa, drawer opens
  if (f >= B.billsRoll) {
    const t = seg(f, B.billsRoll, B.billsRoll + 16), r = R(8); const z = lerp(3.0, 4.2, t);
    if (r > 0.02) cabinet(S, 4.62, z, 0.48, 0.55, 1.32 * r, 520, { drawers: 4, label: r > 0.9 ? ["BILLS A–F", "BILLS G–M", "BILLS N–S", "BILLS T–Z"] : undefined, open: 0.42 * seg(f, B.billsRoll + 16, B.billsRoll + 24) * r });
    // castor squeak marks while it rolls
    if (t > 0 && t < 1) S.push(depth(S.cam, [4.86, 0, z]) - 0.6, <g key={S.key()}>{[0, 1].map((i) => { const p = P2(S.cam, [4.62 + i * 0.48, 0.01, z - 0.02]); return <path key={i} d={strokeD([[p[0] - 8, p[1] + 3], [p[0] - 22, p[1] + 6]], { w: 1.2, seed: i + f })} fill={INK} />; })}</g>);
  }
  // ---- SAVINGS — a small planning desk slides out from beside the bookshelf; the NEXT MONTH drawer opens
  if (f >= B.savings) {
    const t = seg(f, B.savings, B.savings + 14), r = R(5); const x0 = lerp(0.02, 0.45, t);
    if (r > 0.02) cabinet(S, x0, 5.35, 0.6, 0.5, 0.78 * r, 560, { drawers: 2, label: r > 0.9 ? ["SAVINGS", "NEXT MONTH"] : undefined, open: 0.32 * seg(f, B.savings + 14, B.savings + 22) * r });
  }
  // ---- DEBT & INSURANCE — a conference table extends from under the dining table
  if (f >= B.conference) {
    const t = seg(f, B.conference, B.conference + 16), r = R(4);
    if (r > 0.02) {
      const z0 = lerp(6.6, 5.85, t), h = 0.68 * r;
      table(S, 1.3, z0, 4.3, z0 + 0.65, h, 570);
      if (t > 0.9 && r > 0.6) {
        papers(S, 1.5, h, z0 + 0.1, 30, 571, { w: 0.5, dpt: 0.35 }); papers(S, 3.5, h, z0 + 0.15, 12, 572);
        const un = seg(f, B.conference + 14, B.conference + 26); // repayment schedule unfolds over the edge
        if (un > 0.02) wallDoc(S, [2.3, h, z0 - 0.02], [0.8, 0, 0], [0, -0.55 * un, -0.02], 200, 140 * un, <svg width={200} height={140 * un} overflow="hidden"><text x={100} y={22} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={15} fill={INK}>REPAYMENT SCHEDULE</text>{Array.from({ length: 9 }, (_, i) => <line key={i} x1={14} x2={186} y1={38 + i * 11} y2={38 + i * 11} stroke={INK2} strokeWidth={1.4} />)}</svg>, 573, { d: depth(S.cam, [2.7, 0.4, z0 - 0.05]) - 0.3 });
      }
    }
  }
  // ---- RETIREMENT — a calendar drops in front of the TV, floor to ceiling and then across the floor
  if (f >= B.calendar) {
    const r = R(2); const dropT = seg(f, B.calendar, B.calendar + 10); const bounce = Math.sin(clamp((f - B.calendar - 10) / 8) * Math.PI) * 0.06 * (f < B.calendar + 18 ? 1 : 0);
    const top = 2.7 + (1 - dropT) * 2.2 - bounce; const hgt = Math.min(2.6, top) * r;
    const yrs = ["2027", "2031", "2036", "2041", "2046", "2051", "2056", "2061"];
    if (r > 0.02) {
      wallDoc(S, [0.62, top, 3.35], [0, 0, 0.6], [0, -hgt, 0], 110, 480 * (hgt / 2.6), <svg width={110} height={480 * (hgt / 2.6)} overflow="hidden">{yrs.map((y, i) => <g key={y}><text x={55} y={30 + i * 58} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={22} fill={INK}>{y}</text>{[0, 1, 2].map((k) => <line key={k} x1={12} x2={98} y1={40 + i * 58 + k * 6} y2={40 + i * 58 + k * 6} stroke={INK2} strokeWidth={1} />)}</g>)}</svg>, 591, { d: depth(S.cam, [0.62, 1.2, 3.6]) - 0.05 });
      const run = seg(f, B.calendar + 12, B.calendar + 26) * r;
      if (run > 0.02) wallDoc(S, [0.62, 0.004, 3.35], [0.0, 0, 0.6], [1.1 * run, 0, 0], 110, 200 * run, <svg width={110} height={200 * run} overflow="hidden">{["2066", "2071", "2076", "2081"].map((y, i) => <text key={y} x={55} y={40 + i * 48} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={24} fill={INK}>{y}</text>)}</svg>, 592, { d: depth(S.cam, [1.1, 0, 3.6]) + 0.2 });
    }
  }
  // ---- UNEXPECTED EXPENSE — envelope through the letterbox (door closed), onto the floor
  if (f >= B.envelope && f < B.pickUp) {
    const t = seg(f, B.envelope, B.envelope + 8), fall = seg(f, B.envelope + 8, B.envelopeLand);
    const x = lerp(0.0, 0.3, t), y = lerp(1.02, 0.004, fall * fall); const tilt = fall;
    const o2: V3 = [x, y, 1.18], u: V3 = [0, 0, 0.34], v: V3 = [0.22 * (1 - tilt) * 0 + 0.24 * tilt, -0.001 - 0.2 * (1 - tilt), 0];
    wallDoc(S, o2, u, v, 170, 110, <><text x={85} y={50} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={17} fill={INK}>UNEXPECTED</text><text x={85} y={72} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={17} fill={INK}>EXPENSE</text></>, 595, { d: depth(S.cam, [x, y, 1.35]) - 0.3 });
  }
  // ---- S4: the organisational chart, unrolled down the wall (over the family photos) and across the floor
  if (o.chart !== false && f >= B.chartUnroll) {
    const r = R(0); const u = seg(f, B.chartUnroll, B.chartUnroll + 30) * r; const fl = seg(f, B.chartUnroll + 26, B.chartUnroll + 46) * r;
    const wh = 2.5 * u;
    if (u > 0.01) wallDoc(S, [0.008, 2.55, 1.95], [0, 0, 1.2], [0, -wh, 0], 500, 1040 * u, <svg width={500} height={1040 * u} overflow="hidden"><OrgChartArt w={500} h={1040} reveal={1} names={f >= B.chartNames ? 1 : 0} /></svg>, 600, { d: 9000 });
    if (fl > 0.01) wallDoc(S, [0.01, 0.004, 1.95], [0, 0, 1.2], [1.5 * fl, 0, 0], 500, 620 * fl, <svg width={500} height={620 * fl} overflow="hidden">{[0, 1, 2].map((i) => <g key={i}><path d={strokeD([[250, 0], [250, 60 + i * 190]], { w: 3, seed: 70 + i })} fill={INK} /><path d={strokeD([[120, 60 + i * 190], [380, 60 + i * 190], [380, 150 + i * 190], [120, 150 + i * 190], [120, 60 + i * 190]], { w: 3, seed: 80 + i })} fill={INK} /><text x={250} y={96 + i * 190} textAnchor="middle" fontFamily={FONT_DOC} fontWeight={700} fontSize={22} fill={INK}>{["SUB-COMMITTEE", "WORKING GROUP", "OVERSIGHT PANEL"][i]}</text><text x={250} y={132 + i * 190} textAnchor="middle" fontFamily={FONT_DOC} fontSize={24} fill={INK}>Staff: ALEX</text></g>)}</svg>, 601, { d: 9000 - 1 });
    // the rolled tube at the far end of the floor sheet
    if (fl > 0.05 && fl < 0.999) { const p = P2(S.cam, [0.01 + 1.5 * fl, 0.05, 2.55]); const p2 = P2(S.cam, [0.01 + 1.5 * fl, 0.05, 1.95]); const p3 = P2(S.cam, [0.01 + 1.5 * fl, 0.05, 3.15]); S.push(8999, <g key={S.key()}><path d={strokeD([p2, p3], { w: 9, seed: 91 })} fill={INK} /><path d={strokeD([p2, p3], { w: 6, seed: 92 })} fill={PAPER} />{void p}</g>); }
  }
  // floor lamp beside the reception desk (the clerk types next to it)
  lamp(S, 1.32, 3.15, 1.7, 321, f >= B.s6);
  if (o.staff !== false) staff(S, f);
};

// ------------------------------------------------------------------ the five employees
const DOORWAY: V3 = [0.25, 0, 1.4], OUTSIDE: V3 = [-0.7, 0, 1.4];
/** Walk a path of waypoints with a given duration; returns position + walking flag + phase. */
const walkAlong = (f: number, f0: number, pts: V3[], frames: number) => {
  const t = clamp((f - f0) / frames); const n = pts.length - 1; const k = Math.min(n - 1, Math.floor(t * n)); const u = t * n - k;
  return { p: lv(pts[k], pts[k + 1], u), walking: t > 0 && t < 1, ph: t * frames / 8 * Math.PI };
};
const leave = (S: Sketch, f: number, i: number, from: V3, start: number, pose: Pose, seed: number, extra?: (J: any) => React.ReactNode) => {
  // exodus: walk to the doorway and out (clipped by the doorway once past the wall)
  const w = walkAlong(f, start, [from, lv(from, DOORWAY, 0.5), DOORWAY, OUTSIDE], 40);
  const wp = walkPose(w.ph, w.walking ? 0.9 : 0);
  const out = w.p[0] < 0.15;
  if (w.p[0] < -0.6) return;
  person(S, CLERKS[i], { ...pose, ...wp, armL: pose.armL ?? wp.armL, armR: pose.armR ?? wp.armR, turn: -0.7 }, [w.p[0], wp.bob, w.p[2]], seed, { clip: out ? "doorway" : undefined, dBias: out ? 10 : 0, shadow: !out, front: extra });
};
export const staff = (S: Sketch, f: number) => {
  if (f >= B.exodus + 60 || f < 180) return;
  const fr = onTwos(f); const ex = f >= B.exodus;
  const typ = Math.floor(f / 3) % 2;
  // 0 — receptionist, typing next to the floor lamp; in the exodus closes the laptop and leaves
  if (!ex) person(S, CLERKS[0], { armL: { sh: 22, el: 74 + typ * 8 }, armR: { sh: 22, el: 80 - typ * 8 }, turn: -0.15, eyes: [0, 1], blink: blinkAt(f, [30, 120, 190, 330, 470, 610, 760, 900]), mouth: "closed" }, [2.15, 0, 2.95], 3, { dBias: 0.6 });
  else leave(S, fr, 0, [2.15, 0, 2.95], B.exodus + 2, { armL: { sh: 8, el: 20, hand: "hold" } }, 3);
  // 1 — short man: paper tower (S2) → pushes a stack into the BILLS drawer (S3) → leaves his badge on the paperwork
  if (f < B.billsRoll) {
    const tx = lerp(3.8, 0.9, (f - 180) / (B.billsRoll - 180)); const tw = walkPose(((f - 180) / 8) * Math.PI, 0.8, { L: { sh: 40, el: 140, hand: "hold" }, R: { sh: 40, el: 140, hand: "hold" } });
    person(S, CLERKS[1], { ...tw, turn: -0.6, brow: 0.5, mouth: "sigh", blink: blinkAt(f, [260, 380]) }, [tx, tw.bob, 4.55], 4, { front: (J) => <PaperTower x={(J.armL.w[0] + J.armR.w[0]) / 2} y={J.armL.w[1] + 2} h={95} seed={f} /> });
  } else if (!ex) {
    const push = Math.max(0, Math.sin(((f - B.billsRoll - 24) / 14) * Math.PI));
    person(S, CLERKS[1], { armL: { sh: 30 + push * 30, el: 100 - push * 70 }, armR: { sh: 30 + push * 30, el: 100 - push * 70 }, turn: 0.5, eyes: [1, 0.4], mouth: "closed", blink: blinkAt(f, [500, 700, 850]) }, [4.35, 0, 4.0], 4, { dBias: 0.2 });
  } else leave(S, fr, 1, [4.35, 0, 4.0], B.exodus + 10, {}, 4);
  // 2 — elderly clerk: stamps (S2), then measures an insurance document with a ruler at the conference table
  if (f < B.insurance) {
    const up = Math.floor(f / 14) % 2 === 0;
    person(S, CLERKS[2], { armR: { sh: up ? 85 : 55, el: up ? 150 : 100, hand: "fist" }, armL: { sh: 26, el: 62 }, turn: 0.35, eyes: [0.4, 1], blink: blinkAt(f, [250, 400]), mouth: "flat" }, [3.45, 0, 3.75], 5, { dBias: 0.3 });
  } else if (!ex) {
    const slide = Math.sin(f / 9) * 6;
    person(S, CLERKS[2], { armR: { sh: 38 + slide, el: 100 }, armL: { sh: 30, el: 90 }, turn: 0.1, eyes: [0, 1.6], headTilt: 8, mouth: "flat", blink: blinkAt(f, [700, 880]) }, [3.0, 0, 6.75], 5, { dBias: 0.5, front: (J) => <path d={strokeD([[J.armR.w[0] - 22, J.armR.w[1] + 2], [J.armR.w[0] + 6, J.armR.w[1] - 1]], { w: 2.5, seed: 7 })} fill={INK} /> });
  } else leave(S, fr, 2, [3.0, 0, 6.75], B.exodus + 18, { armR: { sh: 20, el: 40 } }, 5);
  // 3 — young clerk: answers and transfers the phone (S2), then inspects the receipt strip with a magnifying glass (S3)
  if (f < B.strip + 10) {
    person(S, CLERKS[3], { armL: { sh: 20, el: 150, hand: "hold" }, armR: { sh: 12, el: 20 }, turn: -0.4, mouth: Math.floor(f / 6) % 3 ? "E" : "closed", eyes: [0.5, 0], headTilt: -8, blink: blinkAt(f, [300]) }, [3.5, 0, 7.15], 6, { dBias: 0.5 });
  } else if (!ex) {
    const bob = Math.sin(f / 16) * 4;
    person(S, CLERKS[3], { armR: { sh: 35 + bob, el: 60, hand: "hold" }, armL: { sh: 10, el: 20 }, lean: -14, turn: -0.3, eyes: [-0.6, 1.6], headTilt: -10, mouth: "U", blink: blinkAt(f, [640, 820]) }, [1.35, 0, 4.2], 6, { dBias: 0.2, front: (J) => <g><circle cx={J.armR.w[0] - 6} cy={J.armR.w[1] + 10} r={11} fill="#FFFFFF" opacity={0.5} /><path d={strokeD(Array.from({ length: 17 }, (_, i) => [J.armR.w[0] - 6 + Math.cos(i / 16 * 6.283) * 11, J.armR.w[1] + 10 + Math.sin(i / 16 * 6.283) * 11]), { w: 2.2, seed: 5, closed: true })} fill={INK} /><path d={strokeD([[J.armR.w[0], J.armR.w[1]], [J.armR.w[0] - 2, J.armR.w[1] + 1]], { w: 2, seed: 6 })} fill={INK} /></g> });
  } else leave(S, fr, 3, [1.35, 0, 4.2], B.exodus + 6, { armR: { sh: 30, el: 150, hand: "open" } }, 6);
  // 4 — exhausted employee: pushes the filing cart (S2), unfolds the repayment schedule (S3), takes her jacket and waves at the door
  if (f < B.conference) {
    const t = clamp((f - 180) / 200); const x = lerp(4.9, 3.1, t); const tw = walkPose(((f - 180) / 10) * Math.PI, t < 1 ? 0.6 : 0, { L: { sh: 35, el: 70 }, R: { sh: 35, el: 70 } });
    person(S, CLERKS[4], { ...tw, lean: 8, turn: -0.3, mouth: "closed", brow: -0.4, blink: blinkAt(f, [240, 360]) }, [x, tw.bob, 0.75], 7, { dBias: 0.3 });
    cart(S, x - 0.55, 0.55);
  } else if (!ex) {
    person(S, CLERKS[4], { armL: { sh: 60, el: 90, hand: "hold" }, armR: { sh: 60, el: 90, hand: "hold" }, turn: 0.1, eyes: [0, 1.2], mouth: "sigh", blink: blinkAt(f, [600, 760, 900]) }, [2.55, 0, 5.6], 7, { dBias: 0.4 });
    cart(S, 3.1 - 0.55, 0.55);
  } else {
    cart(S, 2.55, 0.55);
    leave(S, fr, 4, [2.55, 0, 5.6], B.exodus + 24, { armR: { sh: 150 + Math.sin(f / 3) * 12, el: 20, hand: "open" } }, 7);
  }
};
const cart = (S: Sketch, x: number, z: number) => {
  S.box([x - 0.35, 0.12, z], [x + 0.35, 0.62, z + 0.5], { s: 8, tone: { front: 1, right: 2 } });
  for (let i = 0; i < 7; i++) papers(S, x - 0.32 + i * 0.09, 0.62, z + 0.08, 8, 18 + i, { w: 0.07, dpt: 0.34, rot: 0 });
  for (const [wx, wz] of [[x - 0.3, z + 0.02], [x + 0.26, z + 0.02], [x - 0.3, z + 0.45], [x + 0.26, z + 0.45]]) S.box([wx, 0, wz], [wx + 0.05, 0.12, wz + 0.04], { s: 30 + wx * 3 + wz, w: 1.2 });
};
export { LEN };
