/** 60 s at 30 fps = 1,800 frames. Scene boundaries follow the brief exactly. */
export const FPS = 30;
export const TOTAL = 1800;
export const SCENES = {
  s01: [0, 180], s02: [180, 360], s03: [360, 540], s04: [540, 720], s05: [720, 870], s06: [870, 1050],
  s07: [1050, 1230], s08: [1230, 1410], s09: [1410, 1560], s10: [1560, 1680], s11: [1680, 1800],
} as const;
export type SceneId = keyof typeof SCENES;

/** Narration cue start times (seconds), mirrored in tools/audio/evolution_score.py. Durations: public/audio/evolution/vo/lines.json (ElevenLabs narration) */
export const VO = [
  { id: "s01", at: 0.9, dur: 2.778, text: "For centuries, money has shaped the way we live." },
  { id: "s02", at: 6.45, dur: 3.828, text: "We built institutions to keep it, and networks to move it." },
  { id: "s03", at: 12.25, dur: 4.948, text: "Then, in a remarkably short time, it found its way into our pockets." },
  { id: "s04", at: 18.55, dur: 3.328, text: "Today, we can see much of our financial lives." },
  { id: "s05", at: 24.3, dur: 3.586, text: "And yet, seeing money is not the same as managing it." },
  { id: "s06", at: 29.4, dur: 3.499, text: "What if money could be organised around the things we actually want?" },
  { id: "s07", at: 35.25, dur: 4.275, text: "Adapting as life changes, and keeping our priorities in view." },
  { id: "s08", at: 41.2, dur: 4.475, text: "Helping with the little responsibilities that can take up so much of life." },
  { id: "s09", at: 47.6, dur: 2.19, text: "Always within the boundaries we choose." },
  { id: "s10", at: 52.2, dur: 2.224, text: "Because money is not the destination." },
  { id: "s11", at: 56.4, dur: 3.619, text: "Finium. Making your money work for you." },
] as const;

/** Caption chunks: long lines split at natural pauses; times are proportional to word position. */
export const captionChunks = () => {
  const out: { from: number; to: number; text: string }[] = [];
  const SPLIT: Record<string, string[]> = {
    s02: ["We built institutions to keep it,", "and networks to move it."],
    s03: ["Then, in a remarkably short time,", "it found its way into our pockets."],
    s05: ["And yet, seeing money", "is not the same as managing it."],
    s06: ["What if money could be organised", "around the things we actually want?"],
    s07: ["Adapting as life changes,", "and keeping our priorities in view."],
    s08: ["Helping with the little responsibilities", "that can take up so much of life."],
    s11: ["Finium.", "Making your money work for you."],
  };
  for (const v of VO) {
    const parts = SPLIT[v.id] ?? [v.text];
    const words = parts.map((p) => p.split(" ").length);
    const total = words.reduce((a, b) => a + b, 0);
    let acc = 0;
    parts.forEach((p, i) => {
      const a = v.at + (v.dur * acc) / total; acc += words[i];
      const b = v.at + (v.dur * acc) / total;
      out.push({ from: Math.round(a * FPS), to: Math.round((b + (i === parts.length - 1 ? 0.35 : 0)) * FPS), text: p });
    });
  }
  return out;
};
