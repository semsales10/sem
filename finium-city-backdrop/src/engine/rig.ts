/**
 * PedestrianRig — articulated geometric character (Finium film language), built once as SVG and posed imperatively.
 * Origin = ground point under the hips. Body units: adult ≈ 330 tall. Angles in degrees, 0 = hanging down,
 * positive = toward the facing direction. Nested joint groups: shoulder → elbow → hand, hip → knee → ankle.
 */
import { C, el, f1, rng, setA, shade } from "./util";

export type Limb = [number, number];
export type Pose = { lean: number; head: number; armN: Limb; armF: Limb; legN: Limb; legF: Limb; footN: number; footF: number; seat?: number };
export type Hold = "none" | "bags" | "cup" | "parcel" | "phone" | "briefcase" | "tote";
export type Spec = {
  skin: string; hair: string; hairStyle: "short" | "bun" | "curly" | "long" | "bald" | "ponytail" | "cap" | "crop";
  top: string; pants: string; shoes: string; skirt?: boolean; jacket?: string; apron?: string; build: number; height: number; child?: boolean; glasses?: boolean;
};

const L = { thigh: 80, shin: 76, foot: 30, torso: 96, neck: 9, head: 56, uarm: 62, farm: 56, hand: 14 };
const rad = (d: number) => (d * Math.PI) / 180;
const dir = (a: number): [number, number] => [Math.sin(rad(a)), Math.cos(rad(a))];

/** Rounded tapered limb segment pointing down from its joint. */
const segD = (len: number, w0: number, w1: number) => {
  const r0 = w0 / 2, r1 = w1 / 2;
  return `M${-r0} 0 Q${-r0} ${-r0} 0 ${-r0} Q${r0} ${-r0} ${r0} 0 L${r1} ${len} Q${r1} ${len + r1} 0 ${len + r1} Q${-r1} ${len + r1} ${-r1} ${len} Z`;
};

// ---------------------------------------------------------------- appearance
const SKIN = ["#F1CFB4", "#E3B48F", "#C98F67", "#A86F4C", "#7E4E35", "#5E3A28", "#EBC3A0"];
const HAIR = ["#2B2220", "#4A3426", "#6B4A32", "#1F1B1A", "#9A7350", "#C9B79C", "#3A2E2A"];
const TOPS = ["#46506B", "#C98B6B", "#A9BBA0", "#E8DCC6", "#7E9877", "#9179CB", "#D9C3A3", "#5E6A80", "#B96F58", "#F1EEE8", "#8FA7BF", "#6F58AE", "#CFB58E"];
const PANTS = ["#3A3F52", "#5B5E6B", "#2E3242", "#8C7A63", "#4E5A50", "#6B6E7C", "#C9BBA5"];
const SHOES = ["#2A2626", "#F2F0EC", "#5A4636", "#3E4152"];
const STYLES: Spec["hairStyle"][] = ["short", "bun", "curly", "long", "bald", "ponytail", "crop", "short", "curly"];

export const makeSpec = (seed: number, over: Partial<Spec> = {}): Spec => {
  const r = rng(seed * 7919 + 13);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const style = pick(STYLES);
  return {
    skin: pick(SKIN), hair: pick(HAIR), hairStyle: style, top: pick(TOPS), pants: pick(PANTS), shoes: pick(SHOES),
    skirt: (style === "long" || style === "bun" || style === "ponytail") && r() < 0.35, jacket: r() < 0.3 ? pick(TOPS) : undefined,
    build: 0.86 + r() * 0.34, height: 0.92 + r() * 0.16, glasses: r() < 0.22, ...over,
  };
};

// ---------------------------------------------------------------- poses
const wrap = (x: number) => x - Math.floor(x);
const bump = (ph: number, c: number, w: number) => { let d = Math.abs(wrap(ph) - c); d = Math.min(d, 1 - d); return Math.exp(-(d * d) / (2 * w * w)); };

export const walkPose = (ph: number, amp: number, carry = false, hurry = 0): Pose => {
  const leg = (p: number): [Limb, number] => {
    const s = Math.sin(p * Math.PI * 2), c = Math.cos(p * Math.PI * 2);
    const hipA = (24 + 6 * hurry) * amp * s;
    const knee = -(4 + (36 + 10 * hurry) * Math.max(0, c)) * amp - 2;
    const foot = amp * (-14 * bump(p, 0.25, 0.08) + 24 * bump(p, 0.78, 0.07));
    return [[hipA, knee], foot];
  };
  const [legN, footN] = leg(ph), [legF, footF] = leg(ph + 0.5);
  const s = Math.sin(ph * Math.PI * 2);
  const sw = carry ? 0.35 : 1;
  return {
    lean: (3 + 4 * hurry) * amp, head: -1.5 * amp,
    armN: [-20 * amp * s * sw - (carry ? 2 : 0), 10 + 12 * amp * Math.max(0, -s) * sw], armF: [20 * amp * s * sw, 10 + 12 * amp * Math.max(0, s) * sw],
    legN, legF, footN, footF,
  };
};
export const idlePose = (t: number, seed: number): Pose => {
  const w = Math.sin(t * 0.9 + seed * 3), b = Math.sin(t * 0.37 + seed);
  return { lean: 0.8 * w, head: 3 * b, armN: [-3 + w, 9], armF: [2 - w, 8], legN: [3 + 2 * w, -3], legF: [-4 + 2 * w, -1 - Math.max(0, w) * 3], footN: 0, footF: 0 };
};
export const sitPose = (t: number, seed: number, sip = 0): Pose => ({
  lean: -5 + Math.sin(t * 0.6 + seed) * 1.2, head: 4 * Math.sin(t * 0.3 + seed) - 6 * sip,
  armN: [30 + 85 * sip, 70 + 50 * sip], armF: [22, 62], legN: [82, -86], legF: [78, -80], footN: 0, footF: 0, seat: 98,
});
export const reachPose = (base: Pose, k: number): Pose => ({ ...base, lean: base.lean + 4 * k, armN: [base.armN[0] + (68 - base.armN[0]) * k, base.armN[1] + (18 - base.armN[1]) * k] });
export const phonePose = (base: Pose): Pose => ({ ...base, head: base.head - 9, armN: [14, 118] });
export const pedalPose = (th: number): Pose => {
  const s = Math.sin(th), c = Math.cos(th);
  return { lean: 20, head: -16, armN: [70, -26], armF: [66, -22], legN: [62 + 20 * s, -(78 + 24 * c)], legF: [62 - 20 * s, -(78 - 24 * c)], footN: 8 * c, footF: -8 * c, seat: 150 };
};

// ---------------------------------------------------------------- rig
export type Rig = { g: SVGGElement; pose: (p: Pose) => void; place: (x: number, y: number, s: number, face: number, opacity: number) => void; hold: (h: Hold) => void; bike?: (th: number) => void };

export const buildRig = (parent: Element, spec: Spec, opts: { bike?: boolean } = {}): Rig => {
  const ch = !!spec.child;
  const g = el("g", {}, parent);
  const shadow = el("ellipse", { cx: 0, cy: 0, rx: 52 * spec.build, ry: 9, fill: C.charcoal, opacity: 0.12 }, g);
  const skin = spec.skin, skinS = shade(skin, 0.86), top = spec.top, pants = spec.pants, pantsS = shade(pants, 0.8), hair = spec.hair;
  const bw = spec.build * (ch ? 1.05 : 1);

  // bike (behind the rider)
  let bikeParts: { wheels: SVGGElement[]; crank: SVGGElement } | undefined;
  if (opts.bike) {
    const bg = el("g", {}, g);
    const wheels = [-118, 118].map((x) => {
      const w = el("g", { transform: `translate(${x},-52)` }, bg);
      el("circle", { r: 52, fill: "none", stroke: C.charcoal, "stroke-width": 7 }, w);
      const sp = el("g", {}, w);
      for (let k = 0; k < 4; k++) el("line", { x1: 0, y1: -48, x2: 0, y2: 48, stroke: C.slate, "stroke-width": 2.5, transform: `rotate(${k * 45})` }, sp);
      return sp;
    });
    el("path", { d: "M-118 -52 L-30 -150 L70 -150 L118 -52 M-30 -150 L0 -52 L70 -150 M0 -52 L-118 -52 M70 -150 L82 -186 M60 -186 L100 -186 M-40 -160 L-10 -160", fill: "none", stroke: "#4E5A78", "stroke-width": 9, "stroke-linecap": "round", "stroke-linejoin": "round" }, bg);
    const crank = el("g", { transform: "translate(0,-52)" }, bg);
    el("line", { x1: 0, y1: -18, x2: 0, y2: 18, stroke: C.charcoal, "stroke-width": 6 }, crank);
    bikeParts = { wheels, crank };
  }

  const body = el("g", {}, g);
  const mkLeg = (near: boolean) => {
    const thighG = el("g", {}, body);
    el("path", { d: segD(L.thigh, spec.skirt ? 22 : 25, 21), fill: near ? pants : pantsS }, thighG);
    const shinG = el("g", { transform: `translate(0,${L.thigh})` }, thighG);
    el("path", { d: segD(L.shin, 20, 17), fill: spec.skirt ? (near ? skin : skinS) : near ? pants : pantsS }, shinG);
    const footG = el("g", { transform: `translate(0,${L.shin})` }, shinG);
    el("rect", { x: -11, y: -2, width: L.foot + 10, height: 13, rx: 5, fill: near ? spec.shoes : shade(spec.shoes, 0.85) }, footG);
    return { thighG, shinG, footG };
  };
  const mkArm = (parentG: SVGGElement, near: boolean) => {
    const sG = el("g", {}, parentG);
    const col = spec.jacket ?? top;
    el("path", { d: segD(L.uarm, 21, 18), fill: near ? col : shade(col, 0.8) }, sG);
    const eG = el("g", { transform: `translate(0,${L.uarm})` }, sG);
    el("path", { d: segD(L.farm, 17, 14), fill: near ? col : shade(col, 0.8) }, eG);
    const hG = el("g", { transform: `translate(0,${L.farm})` }, eG);
    el("rect", { x: -6.5, y: -2, width: 13, height: L.hand, rx: 5, fill: near ? skin : skinS }, hG);
    const holdG = el("g", { transform: `translate(0,${L.hand})` }, hG);
    return { sG, eG, hG, holdG };
  };

  const torsoBack = el("g", {}, body);
  const armF = mkArm(torsoBack, false);
  const legF = mkLeg(false);
  const torso = el("g", {}, body);
  const hw = 27 * bw, cw = 31 * bw;
  el("path", { d: `M${-hw} 6 L${hw} 6 L${cw} ${-L.torso + 18} Q${cw} ${-L.torso - 2} ${cw - 16} ${-L.torso - 2} L${-cw + 14} ${-L.torso - 2} Q${-cw} ${-L.torso - 2} ${-cw} ${-L.torso + 18} Z`, fill: spec.jacket ?? top }, torso);
  el("path", { d: `M${hw * 0.25} 6 L${hw} 6 L${cw} ${-L.torso + 18} Q${cw} ${-L.torso - 2} ${cw - 16} ${-L.torso - 2} L${cw * 0.3} ${-L.torso - 2} Z`, fill: shade(spec.jacket ?? top, 1.08) }, torso);
  if (spec.jacket) el("path", { d: `M-4 ${-L.torso} L10 ${-L.torso} L6 2 L0 2 Z`, fill: top }, torso);
  if (spec.apron) el("path", { d: `M${-hw + 6} -40 L${hw - 2} -40 L${hw + 2} 30 L${-hw + 2} 30 Z`, fill: spec.apron }, torso);
  if (spec.skirt) el("path", { d: `M${-hw - 2} -6 L${hw + 2} -6 L${hw + 14} 44 L${-hw - 10} 44 Z`, fill: pants }, torso);
  else el("rect", { x: -hw, y: -8, width: hw * 2, height: 18, rx: 6, fill: pantsS }, torso);

  // head
  const headG = el("g", { transform: `translate(0,${-L.torso - L.neck})` }, torso);
  const hs = ch ? 1.3 : 1;
  const hk = el("g", { transform: `scale(${hs})` }, headG);
  el("rect", { x: -7, y: -6, width: 15, height: 14, rx: 4, fill: skinS }, hk);
  const hd = el("g", { transform: "translate(0,-31)" }, hk);
  if (spec.hairStyle === "long") el("rect", { x: -30, y: -24, width: 46, height: 62, rx: 14, fill: hair }, hd);
  if (spec.hairStyle === "ponytail") el("rect", { x: -40, y: -12, width: 16, height: 34, rx: 8, fill: hair, transform: "rotate(18 -30 -8)" }, hd);
  if (spec.hairStyle === "bun") el("circle", { cx: -20, cy: -28, r: 12, fill: hair }, hd);
  el("rect", { x: -24, y: -27, width: 48, height: L.head - 2, rx: 13, fill: skin }, hd);
  el("path", { d: "M-11 -27 L-4 -27 L-4 29 L-11 29 Q-24 29 -24 16 L-24 -14 Q-24 -27 -11 -27 Z", fill: skinS, opacity: 0.55 }, hd);
  el("rect", { x: -12, y: -2, width: 8, height: 13, rx: 4, fill: skinS }, hd);
  el("path", { d: "M23 -2 Q29 6 23 10 Z", fill: skinS }, hd);
  el("rect", { x: 12, y: -3, width: 5.5, height: 7.5, rx: 2.4, fill: C.charcoal }, hd);
  el("rect", { x: 10, y: -11, width: 10, height: 2.8, rx: 1.4, fill: shade(hair, 0.9) }, hd);
  el("path", { d: "M9 15 Q14 18 19 15", stroke: shade(skin, 0.55), "stroke-width": 2.4, fill: "none", "stroke-linecap": "round" }, hd);
  if (spec.glasses) el("rect", { x: 8, y: -8, width: 14, height: 11, rx: 3, fill: "none", stroke: C.charcoal, "stroke-width": 2 }, hd);
  const hairTop: Record<Spec["hairStyle"], string> = {
    short: "M-26 -6 Q-28 -34 0 -34 Q26 -34 26 -18 L26 -14 Q10 -22 -8 -16 L-12 0 Z",
    crop: "M-25 -10 Q-26 -32 0 -32 Q25 -32 25 -20 L24 -18 Q6 -24 -10 -20 L-14 -4 Z",
    bun: "M-26 -4 Q-28 -34 0 -34 Q26 -34 26 -16 Q8 -24 -10 -18 L-14 2 Z",
    curly: "M-30 4 Q-36 -20 -20 -34 Q0 -46 18 -36 Q34 -28 30 -12 Q14 -22 -6 -16 L-12 6 Z",
    long: "M-28 0 Q-30 -34 0 -34 Q28 -34 28 -14 Q10 -24 -8 -18 L-14 6 Z",
    bald: "M-24 -6 Q-22 -16 -14 -18 L-14 -2 Z",
    ponytail: "M-26 -4 Q-28 -34 0 -34 Q26 -34 26 -16 Q8 -24 -10 -18 L-14 2 Z",
    cap: "M-26 -6 Q-26 -34 0 -34 Q24 -34 26 -16 L44 -14 Q44 -10 26 -10 L-12 -10 L-14 0 Z",
  };
  el("path", { d: hairTop[spec.hairStyle], fill: spec.hairStyle === "cap" ? C.terracotta : hair }, hd);

  const legN = mkLeg(true);
  const torsoFront = el("g", {}, body);
  const armN = mkArm(torsoFront, true);

  // held items
  let held: Hold = "none";
  const drawHold = (h: Hold) => {
    if (h === held) return; held = h;
    while (armN.holdG.firstChild) armN.holdG.removeChild(armN.holdG.firstChild);
    while (armF.holdG.firstChild) armF.holdG.removeChild(armF.holdG.firstChild);
    if (h === "bags") {
      el("path", { d: "M-10 0 Q0 -14 10 0", fill: "none", stroke: "#8C6E4E", "stroke-width": 3 }, armN.holdG);
      el("rect", { x: -24, y: 0, width: 48, height: 56, rx: 6, fill: "#E9DCC4" }, armN.holdG);
      el("rect", { x: -24, y: 0, width: 48, height: 10, fill: "#D9C8A8" }, armN.holdG);
      el("rect", { x: -18, y: 0, width: 40, height: 46, rx: 6, fill: C.sage }, armF.holdG);
    } else if (h === "tote") el("path", { d: "M-20 0 L20 0 L24 52 L-24 52 Z", fill: C.lavSoft, stroke: C.lav, "stroke-width": 2 }, armN.holdG);
    else if (h === "cup") { el("rect", { x: -7, y: -14, width: 16, height: 22, rx: 3, fill: C.white }, armN.holdG); el("rect", { x: -7, y: -6, width: 16, height: 7, fill: C.terracotta }, armN.holdG); }
    else if (h === "parcel") el("rect", { x: -30, y: -40, width: 60, height: 46, rx: 4, fill: "#D2B48C", stroke: "#B8976E", "stroke-width": 2 }, armN.holdG);
    else if (h === "phone") el("rect", { x: -6, y: -18, width: 12, height: 20, rx: 3, fill: C.charcoal }, armN.holdG);
    else if (h === "briefcase") { el("rect", { x: -26, y: 4, width: 52, height: 38, rx: 5, fill: "#5A4636" }, armN.holdG); el("path", { d: "M-8 4 L-8 -2 L8 -2 L8 4", fill: "none", stroke: "#5A4636", "stroke-width": 3 }, armN.holdG); }
  };

  const rot = (e: Element, x: number, y: number, a: number) => setA(e, "transform", `translate(${f1(x)},${f1(y)}) rotate(${f1(-a)})`);
  const pose = (p: Pose) => {
    // grounding: lowest sole touches y = 0 (unless seated)
    const sole = (lg: Limb, ft: number) => { const d1 = dir(lg[0]), d2 = dir(lg[0] + lg[1]); return d1[1] * L.thigh + d2[1] * L.shin + 9 + Math.max(0, Math.sin(rad(ft))) * L.foot * 0.6; };
    const hipH = p.seat !== undefined ? p.seat : Math.max(sole(p.legN, p.footN), sole(p.legF, p.footF));
    setA(body, "transform", `translate(0,${f1(-hipH)})`);
    const lt = `rotate(${f1(p.lean)})`;
    setA(torsoBack, "transform", lt); setA(torso, "transform", lt); setA(torsoFront, "transform", lt);
    rot(legN.thighG, 5, 0, p.legN[0]); rot(legN.shinG, 0, L.thigh, p.legN[1]); setA(legN.footG, "transform", `translate(0,${L.shin}) rotate(${f1(p.footN + p.legN[0] + p.legN[1])})`);
    rot(legF.thighG, -5, 0, p.legF[0]); rot(legF.shinG, 0, L.thigh, p.legF[1]); setA(legF.footG, "transform", `translate(0,${L.shin}) rotate(${f1(p.footF + p.legF[0] + p.legF[1])})`);
    rot(armN.sG, 2, -L.torso + 10, p.armN[0]); rot(armN.eG, 0, L.uarm, p.armN[1]);
    rot(armF.sG, -8, -L.torso + 10, p.armF[0]); rot(armF.eG, 0, L.uarm, p.armF[1]);
    // keep held items upright
    setA(armN.holdG, "transform", `translate(0,${L.hand}) rotate(${f1(p.armN[0] + p.armN[1] + p.lean)})`);
    setA(armF.holdG, "transform", `translate(0,${L.hand}) rotate(${f1(p.armF[0] + p.armF[1] + p.lean)})`);
    setA(headG, "transform", `translate(0,${-L.torso - L.neck}) rotate(${f1(p.head * 0.6)})`);
    setA(shadow, "rx", f1(52 * spec.build * (p.seat !== undefined ? 1.3 : 1)));
  };
  const k = (ch ? 0.6 : 1) * spec.height;
  const place = (x: number, y: number, s: number, face: number, opacity: number) => {
    setA(g, "transform", `translate(${f1(x)},${f1(y)}) scale(${(s * k * face).toFixed(4)},${(s * k).toFixed(4)})`);
    setA(g, "opacity", opacity.toFixed(3));
    setA(g, "display", opacity <= 0.001 ? "none" : "inline");
  };
  const bike = bikeParts ? (th: number) => { const a = f1((th * 180) / Math.PI); bikeParts!.wheels.forEach((w) => setA(w, "transform", `rotate(${a})`)); setA(bikeParts!.crank, "transform", `translate(0,-52) rotate(${a})`); } : undefined;
  return { g, pose, place, hold: drawHold, bike };
};
