/**
 * "Your Second Job" — master timeline (30 fps, 1800 frames). Single source of truth for picture and tools/audio/ep01_score.py
 * (which reads the JSON dump of this file). Line starts are frames; durations come from the recorded takes (lipdata.ts).
 */
export const FPS = 30, LEN = 1800;
export const LINES: Record<string, number> = {
  c1: 58, a1: 93,
  m1: 232, a2: 354,
  m2: 424, m3: 566, m4: 656,
  a3: 712, m5: 895,
  a4: 1005, m6: 1088, a5: 1147, m7: 1186,
  m8: 1352,
  n1: 1532, n2: 1668,
};
/** Martin's list (m2), word onsets in frames from the line start: bills, subscriptions, savings, debt, insurance, retirement. */
export const M2_WORDS = [0, 16, 45, 67, 82, 104];
export const WORD = (k: number) => LINES.m2 + M2_WORDS[k];
export const B = {
  // S1
  minuteTick: 15, laptopShut: 44, stand: 66, coat: 76, walkOut: 84, matchCut: 120, tieLoosen: 138, keys: 160, frontDoor: 168,
  // S2
  doorOpen: 182, enter: 196, freeze: 228, martinIn: 205, mediumCut: 290, clipTurn: 366, insertClip: 376, check: 394, insertEnd: 414,
  // S3
  billsRoll: WORD(0) - 4, strip: WORD(1) - 2, savings: WORD(2) - 4, conference: WORD(3) - 4, insurance: WORD(4) - 2, calendar: WORD(5) - 2,
  letterCut: 600, envelope: 612, envelopeLand: 628, bend: 636, pickUp: 648, handOver: 690,
  // S4
  s4: 705, chartTube: 768, chartWide: 785, chartUnroll: 790, chartInsert: 845, chartNames: 852, s4Medium: 880, lean: 884, glasses: 888, exodus: 962, s4End: 995,
  // S5
  s5: 995, contract: 998, envelopePlace: 1055, envelopeOpen: 1072, insertPay: 1080, insertPayEnd: 1128, point: 1180, stare: 1225, drape: 1232, s5End: 1258,
  // S6
  s6: 1258, lapse: [1258, 1280, 1302, 1324] as number[], martinEnter: 1334, review: 1346, raiseHead: 1500, lookCam: 1508, s6End: 1530,
  // S7 / S8
  s7: 1530, retract: 1664, undraw: 1690, brand: 1712, tagline: 1726, url: 1752,
};
export const SCENES = [
  { id: "S1", from: 0, to: 180 }, { id: "S2", from: 180, to: 414 }, { id: "S3", from: 414, to: 705 }, { id: "S4", from: 705, to: 995 },
  { id: "S5", from: 995, to: 1258 }, { id: "S6", from: 1258, to: 1530 }, { id: "S7", from: 1530, to: 1664 }, { id: "S8", from: 1664, to: 1800 },
];
