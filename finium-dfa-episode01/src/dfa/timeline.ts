/**
 * FiniumDFAEpisode01: "The Job You Never Applied For". 60 s, 30 fps, 1800 frames.
 * Shots follow the brief's frame map exactly (inclusive start, exclusive end below).
 * Dialogue start times are placed from the measured line durations in lipdata.ts.
 */
import { LIP } from "./lipdata";

export const FPS = 30;
export const DURATION = 1800;

export type ShotId = "s01" | "s02" | "s03" | "s04" | "s05" | "s06" | "s07" | "s08" | "s09" | "s10" | "s11" | "s12";
/** [startFrame, endFrame) per the brief. */
export const SHOTS: Record<ShotId, [number, number]> = {
  s01: [0, 90],
  s02: [90, 180],
  s03: [180, 240],
  s04: [240, 360],
  s05: [360, 600],
  s06: [600, 840],
  s07: [840, 990],
  s08: [990, 1170],
  s09: [1170, 1350],
  s10: [1350, 1530],
  s11: [1530, 1680],
  s12: [1680, 1800],
};
export const SHOT_ORDER = Object.keys(SHOTS) as ShotId[];
export const shotAt = (frame: number): ShotId => SHOT_ORDER.find((id) => frame >= SHOTS[id][0] && frame < SHOTS[id][1]) ?? "s12";
/** Shot bounds in seconds. */
export const S = (id: ShotId) => [SHOTS[id][0] / FPS, SHOTS[id][1] / FPS] as const;

/** Line id → start second. Silence after each punchline is part of the timing. */
export const CUE: Record<string, number> = {
  m1: 0.95, // "Congratulations. You've been hired." (over the stamp)
  a1: 4.1, // "I didn't apply for anything."
  m2: 6.55, // "Nobody does."   then silence to the exterior
  m3: 12.15, // the responsibilities list (J-cuts into the corridor)
  a2: 28.35, // "How big is the team?"
  m4: 29.95, // "You are the team."   staff leave in silence
  m5: 33.2, // benefits
  a3: 39.5, // "And the salary?"
  m6: 41.45, // "Zero."
  a4: 43.05, // "Right."   long pause
  m7: 45.7, // "Technically, you've been doing this for years."
  n1: 52.2, // narrator
  n2: 56.45, // narrator
};
export const lineEnd = (id: string) => CUE[id] + LIP[id].dur;

/** Item onsets inside the list lines (seconds from line start), measured from the pauses in the audio. */
export const M3_ITEMS = [1.6, 3.07, 4.63, 5.77, 6.63, 7.77];
export const M3_HEADINGS = ["INCOME ALLOCATION", "RECURRING EXPENSES", "DEBT MANAGEMENT", "SAVINGS", "SUBSCRIPTIONS", "FINANCIAL EMERGENCIES"];
export const M5_ITEMS = [1.0, 2.67, 4.85];

/** Speaker of a line, for lip sync. */
export type Who = "martin" | "alex" | "narrator";
const WHO: Record<string, Who> = Object.fromEntries(Object.entries(LIP).map(([k, v]) => [k, v.who as Who]));

/** Mouth shape for a character at time t (seconds): drives Face.open / Face.wide. */
export const mouth = (who: Who, t: number) => {
  for (const id of Object.keys(CUE)) {
    if (WHO[id] !== who) continue;
    const a = CUE[id];
    const L = LIP[id];
    if (t < a || t > a + L.dur + 0.1) continue;
    const f = (t - a) * FPS;
    const i = Math.floor(f);
    const k = f - i;
    const at = (arr: number[]) => (arr[Math.min(arr.length - 1, i)] ?? 0) * (1 - k) + (arr[Math.min(arr.length - 1, i + 1)] ?? 0) * k;
    return { open: at(L.open), round: at(L.round), wide: at(L.wide), talking: true };
  }
  return { open: 0, round: 0, wide: 0, talking: false };
};
export const speaking = (who: Who, t: number) => mouth(who, t).talking;

/** Captions: sentence case, split long lines at the pauses measured in the audio. */
export type Cap = { a: number; b: number; text: string; who: Who };
const cap = (id: string, parts?: [number, string][]): Cap[] => {
  const a = CUE[id];
  const b = lineEnd(id);
  const who = WHO[id];
  if (!parts) return [{ a, b: b + 0.25, text: LIP[id].text, who }];
  return parts.map(([off, text], i) => ({ a: a + off, b: i + 1 < parts.length ? a + parts[i + 1][0] : b + 0.25, text, who }));
};
export const CAPTIONS: Cap[] = [
  ...cap("m1"),
  ...cap("a1"),
  ...cap("m2"),
  ...cap("m3", [
    [0, "Your responsibilities include income allocation,"],
    [M3_ITEMS[1], "recurring expenses, debt management, savings,"],
    [M3_ITEMS[4], "subscriptions, and emergency financial planning."],
  ]),
  ...cap("a2"),
  ...cap("m4"),
  ...cap("m5", [
    [0, "Benefits include more responsibilities,"],
    [M5_ITEMS[1], "additional paperwork, and the occasional Sunday evening."],
  ]),
  ...cap("a3"),
  ...cap("m6"),
  ...cap("a4"),
  ...cap("m7"),
  ...cap("n1"),
  // n2 is printed on the end card verbatim, so it is not captioned twice
];

/** Story beats used by picture and sound (seconds). */
export const BEAT = {
  stampHit: 0.55,
  stampLift: 1.25,
  glasses: 6.15, // Martin adjusts glasses before "Nobody does."
  titleIn: 8.6,
  docDrop: 12.75, // the folded schedule tips off the desk
  // corridor tour
  allocation: 20.0,
  subscription: 22.0,
  savings: 24.0,
  emergency: 26.0,
  // processing chamber
  exodus: 31.25,
  emptyCut: 32.0,
  lightsOff: [32.15, 32.5, 32.82] as number[],
  brochureOpen: 33.6,
  cartIn: 36.75,
  printer: 36.8,
  sundayCircle: 38.1,
  envelopeSlide: 39.15,
  envelopeOpen: 40.4,
  matchCut: 48.9,
  laptopClose: 51.6,
  endCard: 56.0,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ss = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
export const win = (t: number, a: number, b: number) => ss((t - a) / (b - a));
export const span = (t: number, a: number, b: number, i = 0.35, o = 0.35) => Math.min(win(t, a, a + i), 1 - win(t, b - o, b));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const outBack = (x: number) => {
  const t = clamp01(x);
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
