/**
 * The drone city's people. Refined block-figure proportions (smaller heads than the close-up cast,
 * longer legs), a wide range of skin tones, ages, builds and clothing. Alex appears as one of the crowd.
 */
import type { Spec } from "../three/figure/Figure";
import { ALEX as ALEX_BASE, BARISTA, COURIER } from "../three/figure/cast";
import { GROCER } from "../three/living/cast";
import { mulberry32 } from "../three/engine/rng";
import { C } from "./core";

const refine = (s: Spec, head = 0.8, legs = 1.0): Spec => ({ ...s, build: { ...s.build, head: s.build.head * head, legs: s.build.legs * legs } });

export const ALEX: Spec = refine({ ...ALEX_BASE, name: "Alex" }, 0.8, 1.04);
export const BARISTA_D: Spec = refine(BARISTA);
export const GROCER_D: Spec = refine(GROCER);
export const COURIER_D: Spec = refine({ ...COURIER, name: "Delivery worker" });

const SKIN = ["#F3D9C2", "#EDD2B2", "#E2B894", "#D4A07A", "#C68A64", "#A8714F", "#8C5A3E", "#6E4A38", "#5A3A2A", "#F0CDB0"];
const HAIR = ["#1E1A1C", "#2E2420", "#4A3426", "#7A4A30", "#A8643E", "#C9A06E", "#B9B4AC", "#E3DED6", "#3A2A22", "#141218"];
const STYLES: Spec["hairStyle"][] = ["crop", "bob", "long", "bun", "ponytail", "curly", "buzz", "spiky", "bald", "crop", "long", "curly"];
const TOPS: Spec["top"]["kind"][] = ["tee", "sweater", "shirt", "hoodie", "knit"];
const LAYERS: NonNullable<Spec["top"]["layer"]>["kind"][] = ["overshirt", "blazer", "jacket", "cardigan"];
const TOP_C = [C.cream, "#F4F1EA", C.sage, C.paleBlue, C.terracotta, C.lavSoft, "#E8C25A", C.stone, "#9FB7C9", "#D9C3A3", "#C9765C", "#B9D6C6", "#E3889A", "#A99CCB"];
const LAYER_C = [C.navy, C.charcoal, "#6F7D6A", "#8A7060", C.slate, "#3E4A5A", "#B79F84", "#5A6E8C"];
const BOTTOM_C = [C.navy, "#3E4A5A", "#5A4E44", "#6E86A3", C.charcoal, "#8A8478", "#C9B79C", "#2E3350", "#6F7D6A"];
const SHOE_C = ["#F1ECE2", "#2B2522", "#C9A06E", "#8D8A93", "#4A3A2E", "#E9E1D3"];

/** Deterministic crowd spec #k. age: 0 adult, 1 older, 2 young. */
export const crowdSpec = (k: number): Spec => {
  const r = mulberry32(1000 + k * 7919);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const age = r() < 0.18 ? 1 : r() < 0.2 ? 2 : 0;
  const style = age === 1 ? pick(["bald", "crop", "bob", "buzz"] as Spec["hairStyle"][]) : pick(STYLES);
  const layered = r() < 0.45;
  const bag = r() < 0.35 ? { kind: pick(["backpack", "messenger", "tote"] as const), color: pick(["#7A5A3E", C.navy, C.sage, C.charcoal, C.sandstone, C.lav]) } : undefined;
  const s: Spec = {
    name: `Pedestrian ${k}`,
    skin: pick(SKIN),
    eye: pick(["#3E2618", "#4A6A5A", "#4E5A62", "#2E1E16", "#6B4228"]),
    hair: age === 1 ? pick(["#B9B4AC", "#E3DED6", "#8D8A93"]) : pick(HAIR),
    hairStyle: style,
    beard: r() < 0.18 ? pick(["full", "stubble", "mustache"] as const) : undefined,
    build: { torso: 0.94 + r() * 0.12, width: 0.84 + r() * 0.26, head: 0.95 + r() * 0.08, legs: (age === 1 ? 0.84 : 0.88) + r() * 0.12, belly: r() < 0.22 ? 0.2 + r() * 0.6 : 0 },
    face: { nose: [0.045 + r() * 0.02, 0.06 + r() * 0.025, 0.045], eyeGap: 0.068 + r() * 0.008, chin: 0.85 + r() * 0.2 },
    top: { kind: pick(TOPS), color: pick(TOP_C), layer: layered ? { kind: pick(LAYERS), color: pick(LAYER_C) } : undefined },
    bottom: { kind: r() < 0.14 ? "skirt" : r() < 0.3 ? "jeans" : r() < 0.06 ? "shorts" : "trousers", color: pick(BOTTOM_C) },
    shoes: { color: pick(SHOE_C), sole: pick(["#F1ECE2", "#2B2522", "#C9B79C"]) },
    acc: { glasses: age === 1 || r() < 0.15 ? pick(["#2B2522", "#3B3733", "#8A7060"]) : undefined, watch: r() < 0.3 ? pick(["#2B2522", "#C9A15E"]) : undefined, bag, earrings: r() < 0.15 ? "#D9B45A" : undefined, scarf: r() < 0.06 ? pick([C.terracotta, C.lavSoft]) : undefined },
  };
  return refine(s, 0.8, 1.0);
};

/** Child spec (rendered at ~0.62 scale; head kept a touch larger for age). */
export const childSpec = (k: number): Spec => {
  const s = crowdSpec(500 + k);
  return { ...s, name: `Child ${k}`, beard: undefined, build: { ...s.build, head: 1.0, legs: 0.82, belly: 0 }, top: { kind: "hoodie", color: ["#E8C25A", "#8DB7A2", "#E3889A", "#9FB7C9"][k % 4] }, bottom: { kind: k % 2 ? "shorts" : "trousers", color: "#5E8C7E" }, acc: { bag: { kind: "backpack", color: ["#E3889A", C.navy, C.lav][k % 3] } } };
};

export const CYCLIST_SPECS: Spec[] = [0, 1, 2, 3, 4].map((k) => ({ ...crowdSpec(900 + k), acc: { cap: [C.navy, C.sage, "#E8C25A", C.terracotta, C.slate][k] } }));
export const OFFICE_SPECS: Spec[] = [0, 1, 2, 3, 4, 5].map((k) => { const s = crowdSpec(700 + k); return { ...s, top: { kind: "shirt", color: ["#F4F1EA", C.paleBlue, C.cream][k % 3], layer: k % 2 ? { kind: "blazer", color: [C.navy, C.charcoal, "#5A6E8C"][k % 3] } : undefined }, bottom: { kind: "trousers", color: [C.navy, C.charcoal, "#5A4E44"][k % 3] } }; });
