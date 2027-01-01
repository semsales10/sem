import { FPS } from "./tokens";

/**
 * Storyboard & timing manifest — the single schedule for the film.
 * Durations in seconds; the master is the scenes back to back (no overlaps),
 * and each scene performs its own hand-off so cuts read as continuous motion.
 *
 * tone:    backdrop the scene settles into (see BrandBackground)
 * energy:  0–1 musical intensity, used by the score generator
 */
export const SCENES = [
  { id: "S01", name: "ManualFinance", sec: 6, line: "Why are we still managing money like this?", tone: "porcelain", energy: 0.2 },
  { id: "S02", name: "IntroducingFinium", sec: 6, line: "Your entire financial life. Connected.", tone: "lavender", energy: 0.45 },
  { id: "S03", name: "ProgrammableMoney", sec: 7, line: "Money that knows where to go.", tone: "lavender", energy: 0.6 },
  { id: "S04", name: "Obligations", sec: 6, line: "Bills. Debt. Subscriptions.|Taken care of.", tone: "porcelain", energy: 0.62 },
  { id: "S05", name: "LifeChanges", sec: 6, line: "Life changes.|Your finances adapt.", tone: "lavenderSoft", energy: 0.6 },
  { id: "S06", name: "AgenticCommerce", sec: 7, line: "Shopping, without the shopping.", tone: "blue", energy: 0.9 },
  { id: "S07", name: "FinancialTasks", sec: 7, line: "Financial work that completes itself.", tone: "porcelain", energy: 0.95 },
  { id: "S08", name: "Simulations", sec: 6, line: "See the financial future before deciding.", tone: "lavenderSoft", energy: 0.7 },
  { id: "S09", name: "Wealth", sec: 6, line: "Everything you own.|Working together.", tone: "porcelain", energy: 0.72 },
  { id: "S10", name: "Household", sec: 6, line: "One household.|One coordinated financial life.", tone: "lavender", energy: 0.68 },
  { id: "S11", name: "Protect", sec: 6, line: "Intelligent enough to act.|Secure enough to stop.", lineLand: "Intelligent enough|to act. Secure|enough to stop.", tone: "midnight", energy: 0.55 },
  { id: "S12", name: "DigitalFinance", sec: 6, line: "Built for where finance is going.", tone: "midnightBlue", energy: 0.6 },
  { id: "S13", name: "Results", sec: 7, line: "More time. Less financial work.", tone: "porcelain", energy: 0.4 },
  { id: "S14", name: "Closing", sec: 8, line: "", tone: "blue", energy: 0.25 },
] as const;

export type SceneId = (typeof SCENES)[number]["id"];
export type Tone = (typeof SCENES)[number]["tone"];

export const sceneFrames = (id: SceneId) => {
  let start = 0;
  for (const s of SCENES) {
    const dur = s.sec * FPS;
    if (s.id === id) return { start, dur };
    start += dur;
  }
  throw new Error(id);
};

export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.sec * FPS, 0);
if (TOTAL_FRAMES !== 90 * FPS) throw new Error(`Master must be exactly 90s, got ${TOTAL_FRAMES / FPS}s`);
