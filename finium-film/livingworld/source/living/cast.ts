import type { Spec } from "../figure/Figure";
import { ALEX, BARISTA, CHILD, COMMUTER, COURIER, LISTENER, PARTNER, PROFESSIONAL, STUDENT } from "../figure/cast";

/** The living-world cast: 15 individually designed people. */
export const WORKER: Spec = { ...ALEX, name: "Working adult (navy overshirt)" };
export const PARENT: Spec = { ...PARTNER, name: "Parent (lavender sweater)", top: { kind: "sweater", color: "#A99CCB" }, bottom: { kind: "trousers", color: "#4E5568" } };
export const KID: Spec = { ...CHILD, name: "Child (backpack)", acc: { bag: { kind: "backpack", color: "#E3889A" } }, top: { kind: "hoodie", color: "#E8C25A" } };
export const ELDER: Spec = { ...COMMUTER, name: "Older adult (glasses)" };
export const PRO: Spec = { ...PROFESSIONAL, name: "Business professional" };
export const CAFE: Spec = { ...BARISTA, name: "Coffee shop employee" };
export const GROCER: Spec = {
  name: "Grocery employee",
  skin: "#C68A64",
  eye: "#3A2418",
  hair: "#3A2A22",
  hairStyle: "ponytail",
  build: { torso: 1.02, width: 1.0, head: 1.0, legs: 0.9, belly: 0.3 },
  face: { nose: [0.055, 0.065, 0.05], eyeGap: 0.072, eyeY: 0.175, chin: 0.92, blush: "#D98A7A" },
  top: { kind: "shirt", color: "#E9E4DA", apron: "#6E9A7A" },
  bottom: { kind: "trousers", color: "#3E4450" },
  shoes: { color: "#2B2522", sole: "#E9E1D3" },
  acc: { lanyard: "#6E9A7A", earrings: "#D9B45A" },
};
export const STUDY: Spec = { ...STUDENT, name: "Student" };
export const COURIER2: Spec = { ...COURIER, name: "Delivery worker" };
export const CYCLIST: Spec = {
  name: "Cyclist",
  skin: "#E8C2A4",
  eye: "#4A6A5A",
  hair: "#A8643E",
  hairStyle: "crop",
  beard: "stubble",
  build: { torso: 1.0, width: 0.95, head: 0.98, legs: 0.95 },
  face: { nose: [0.05, 0.075, 0.055], eyeGap: 0.073, chin: 1.05 },
  top: { kind: "tee", color: "#8DB7A2", stripe: "#F4F1EA" },
  bottom: { kind: "shorts", color: "#2E3350" },
  shoes: { color: "#E9E1D3", sole: "#8E9CD8" },
  acc: { cap: "#8E9CD8", watch: "#2B2522" },
};
export const COUPLE_A: Spec = {
  name: "Couple — A",
  skin: "#8A5A44",
  eye: "#2A1A14",
  hair: "#1A1416",
  hairStyle: "long",
  build: { torso: 0.96, width: 0.88, head: 0.97, legs: 0.93 },
  face: { nose: [0.045, 0.06, 0.045], eyeGap: 0.071, eyeY: 0.18, chin: 0.85 },
  top: { kind: "knit", color: "#E3C9A0" },
  bottom: { kind: "skirt", color: "#7A8C9E" },
  shoes: { color: "#7A5A44", sole: "#3A2A22" },
  acc: { earrings: "#E9E1D3", bag: { kind: "tote", color: "#C9765C" } },
};
export const COUPLE_B: Spec = {
  name: "Couple — B",
  skin: "#D9A88A",
  eye: "#3E2A1E",
  hair: "#2A2420",
  hairStyle: "buzz",
  beard: "full",
  build: { torso: 1.04, width: 1.06, head: 1.0, legs: 0.92 },
  face: { nose: [0.058, 0.08, 0.06], eyeGap: 0.074, chin: 1.08, ear: 1.08 },
  top: { kind: "shirt", color: "#9DB4C8", layer: { kind: "cardigan", color: "#6E6258" } },
  bottom: { kind: "jeans", color: "#3A4458" },
  shoes: { color: "#E9E1D3", sole: "#C9B79C" },
};
export const RUNNER: Spec = {
  name: "Runner",
  skin: "#5E3E30",
  eye: "#2A1A14",
  hair: "#14121A",
  hairStyle: "curly",
  build: { torso: 0.98, width: 0.9, head: 0.96, legs: 1.0 },
  face: { nose: [0.05, 0.065, 0.05], eyeGap: 0.072, eyeY: 0.18 },
  top: { kind: "tee", color: "#E3889A" },
  bottom: { kind: "shorts", color: "#2B2522" },
  shoes: { color: "#F4F1EA", sole: "#E8C25A" },
  acc: { headphones: "#2B2522", watch: "#E8C25A" },
};
export const READER: Spec = { ...LISTENER, name: "Reader", hairStyle: "bob", hair: "#7A4A30", top: { kind: "knit", color: "#B9D6C6" }, bottom: { kind: "trousers", color: "#6E6258" }, acc: { glasses: "#2B2522" } };
export const KID2: Spec = {
  name: "Child — 2",
  skin: "#F0D2B8",
  eye: "#3E5A8A",
  hair: "#C9A15E",
  hairStyle: "curly",
  build: { torso: 0.9, width: 0.95, head: 1.15, legs: 0.8 },
  face: { nose: [0.04, 0.045, 0.035], eyeGap: 0.07, eyeY: 0.165, chin: 0.85, blush: "#E39A86" },
  top: { kind: "tee", color: "#8E9CD8", stripe: "#F4F1EA" },
  bottom: { kind: "shorts", color: "#C9765C" },
  shoes: { color: "#E8C25A", sole: "#F1ECE2" },
  acc: { bag: { kind: "backpack", color: "#6EC2A0" } },
};
export const SHOPPER: Spec = { ...LISTENER, name: "Pedestrian" };
export const CAST: Spec[] = [WORKER, PARENT, KID, ELDER, PRO, CAFE, GROCER, STUDY, COURIER2, CYCLIST, COUPLE_A, COUPLE_B, RUNNER, READER, KID2, SHOPPER];
export const CHILDREN = new Set<Spec>([KID, KID2]);
